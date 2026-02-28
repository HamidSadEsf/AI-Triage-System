import os
import json
import re
import time
from typing import Optional, List

from dotenv import load_dotenv
from pydantic import BaseModel, Field
from datasets import load_dataset
from google import genai
from google.genai import types
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

load_dotenv()

# --- 1. Pydantic Schemas (Structured Output) ---
class Entity(BaseModel):
    key: str = Field(description="The type of entity, e.g., 'Account Number', 'Date', 'Amount'")
    value: str = Field(description="The actual value extracted from the text")

class TicketExtraction(BaseModel):
    intent: str = Field(description="The core intent of the customer ticket")
    entities: Optional[list[Entity]] = Field(default=None, description="list of recognized entities, or null if none")
    confidence_score: float = Field(ge=0.0, le=1.0, description="Confidence score of the extraction between 0.0 and 1.0")

# --- 2. Mock Context Database ---
MOCK_CRM_DB = {
    "CUST-001": {"tier": "Enterprise", "active_products": ["Term Deposit", "Corporate Treasury"], "account_status": "Active"},
    "CUST-002": {"tier": "Startup", "active_products": ["Business Account"], "account_status": "Active"},
    "CUST-003": {"tier": "Mid-Market", "active_products": ["Payment Gateway", "Business Account"], "account_status": "Suspended"},
    "DEFAULT": {"tier": "Unknown", "active_products": [], "account_status": "Unknown"}
}

# --- 3. Core AI Functions ---
def extract_ticket_info(client: genai.Client, ticket_text: str) -> Optional[TicketExtraction]:
    """Uses Gemini API to extract intent, entities, and confidence score."""
    prompt = f"""
    Analyze the following B2B FinTech customer support ticket.
    Extract the core intent of the user.
    Extract any relevant entities like Account Numbers, Dates, Amounts. Support text might not have any clear entity, return null in that case.
    Assign a confidence score between 0.0 and 1.0 indicating how confident you are in your extraction. Use a lower score if the text is ambiguous, unclear, or gibberish.
    
    Ticket Text:
    {ticket_text}
    """
    try:
        response = client.models.generate_content(
            model="gemini-2.5-pro",
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=TicketExtraction,
                temperature=0.1,
            ),
        )
        return response.parsed
        
    except Exception as e:
        print(f"Error during Gemini API extraction: {e}")
        return None

def determine_routing(ticket_text: str, extraction: TicketExtraction) -> dict:
    """Applies deterministic rules to route the ticket."""
    legal_keywords = r"(?i)\b(bafin|lawyer|klage|anwalt)\b"
    if re.search(legal_keywords, ticket_text) or re.search(legal_keywords, extraction.intent):
        return {"department": "Legal/Compliance", "priority": "CRITICAL", "reason": "Legal keyword matched"}
        
    if extraction.confidence_score < 0.75:
        return {"department": "Human Triage (2nd Level)", "priority": "HIGH", "reason": f"Low AI confidence score ({extraction.confidence_score})"}
        
    intent_lower = extraction.intent.lower()
    
    if any(word in intent_lower for word in ["card", "pin", "blocked", "password"]):
        department = "Operations & Security"
    elif any(word in intent_lower for word in ["fee", "charge", "rate", "interest"]):
        department = "Billing & Pricing"
    elif any(word in intent_lower for word in ["transfer", "payment", "deposit", "top-up"]):
        department = "Payments & Transactions"
    elif any(word in intent_lower for word in ["fraud", "scam", "phishing", "unauthorized"]):
        department = "Fraud"
    else:
        department = "General Support"
        
    return {"department": department, "priority": "NORMAL", "reason": "Standard intent mapping"}

# --- 4. FastAPI Setup ---
app = FastAPI(title="BankSupport AI Triage API")

# Allow CORS for development so frontend can access the API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Gemini Client
api_key = os.environ.get("GEMINI_API_KEY")
if not api_key:
    print("[WARN] GEMINI_API_KEY empty. AI Features will error.")
    gemini_client = None
else:
    gemini_client = genai.Client(api_key=api_key)

# Initialize Dataset Iterator
dataset = None
try:
    dataset = load_dataset("banking77", split="train")
    dataset_iterator = iter(dataset)
except Exception as e:
    print(f"Failed to load dataset: {e}")
    dataset_iterator = None

# Mock Customer ID pool
MOCK_IDS = ["CUST-001", "CUST-002", "CUST-003", "CUST-999"]
ticket_counter = 11000

@app.get("/api/health")
def health_check():
    return {"status": "healthy", "gemini_configured": gemini_client is not None}

@app.post("/api/tickets/next")
def process_next_ticket():
    """Fetches the next ticket from the dataset, runs Gemini AI triage, and returns the structured result."""
    global ticket_counter
    
    if not gemini_client:
        raise HTTPException(status_code=500, detail="Gemini API Key not configured")
    if not dataset_iterator:
        raise HTTPException(status_code=500, detail="Failed to load dataset")
        
    try:
        raw_ticket = next(dataset_iterator)
    except StopIteration:
        raise HTTPException(status_code=404, detail="No more tickets in dataset")

    ticket_id = f"T-{ticket_counter}"
    ticket_counter += 1
    
    customer_name = "System User" # Placeholder
    customer_id = MOCK_IDS[ticket_counter % len(MOCK_IDS)]
    context = MOCK_CRM_DB.get(customer_id, MOCK_CRM_DB["DEFAULT"])
    
    text = raw_ticket["text"]
    
    print(f"Processing live ticket {ticket_id}: {text[:50]}...")
    extraction = extract_ticket_info(gemini_client, text)
    
    if not extraction:
        raise HTTPException(status_code=500, detail="AI Extraction failed")
        
    routing = determine_routing(text, extraction)
    
    # Map back to the UI's expected format
    entities_obj = {}
    if extraction.entities:
        for ent in extraction.entities:
            entities_obj[ent.key] = ent.value

    # Map urgency level based on routing priority
    urgency_level = 1
    if routing["priority"] == "CRITICAL" or routing["priority"] == "HIGH":
        urgency_level = 3
    elif routing["priority"] == "MEDIUM":
        urgency_level = 2

    return {
        "id": ticket_id,
        "customer": {
            "name": f"Customer {customer_id[-3:]}",
            "id": customer_id,
            "tier": context["tier"]
        },
        "subject": "Incoming Support Request", # banking77 doesn't have subjects, so we mock it
        "message": text,
        "receivedTime": "Just now",
        "status": "New",
        "aiAnalysis": {
            "intent": extraction.intent,
            "urgency": routing["priority"].title(),
            "urgencyLevel": urgency_level,
            "confidence": extraction.confidence_score,
            "entities": entities_obj,
            "suggestedActions": [
                { "label": f"Route to {routing['department']}", "primary": True, "icon": "share-2" }
            ]
        }
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app:app", host="0.0.0.0", port=8080, reload=True)
