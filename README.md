# AI Triage System - B2B FinTech Case Study

This repository contains a full-stack proof of concept for an intelligent, AI-powered customer support triage system designed specifically for the banking and financial services sector. 

## The Business Problem

In B2B FinTech, manual support triage is a significant operational bottleneck. Highly paid support agents often spend hours daily just reading incoming tickets, determining their priority, manually extracting account numbers or transaction amounts, and routing them to the correct specialist teams (e.g., Fraud, Legal, or Payments).

This manual process leads to:
- **High Cognitive Load**: Agents suffer fatigue from context-switching and repetitive data entry.
- **Slow Time-to-Resolution (TTR)**: High-priority requests (like suspected fraud) sit in the general queue waiting to be read, increasing financial risk and customer churn.
- **Routing Inefficiencies**: Tickets are frequently misrouted, requiring multiple functional handoffs before reaching the correct resolution owner.

## Product Hypothesis & Value

**Hypothesis**: By leveraging Large Language Models (LLMs) to automatically classify intent, assess urgency, and extract key entities at the point of ingestion, we can effectively eliminate the manual triage step.

**Expected Business Impact**:
- **Decrease Average Handle Time (AHT)** by pre-filling the CRM with extracted entities (e.g., automatically linking the ticket to the disputed transaction ID).
- **Increase First Contact Resolution (FCR)** by ensuring tickets are routed to the correct specialist department on the first attempt.
- **Reduce Enterprise Risk** by instantly identifying and escalating high-urgency tickets, such as account lockouts or fraudulent transactions, reducing SLA breaches.

## System Overview & UI Demonstration

The application uses Google's **Gemini 3.1 Pro** model to automatically classify incoming support tickets, determine their urgency, extract key entities, and suggest routing actions.

Below is a demonstration of the UI's layout and interactivity:

![Dashboard Interaction Demo](./ui_demo.webp)

And here is a demonstration of the dynamic AI-driven filtering:

![Dynamic Filter Demo](./showcase.webp)

## Guardrails & Compliance (Crucial for FinTech)

AI in financial services requires strict oversight. This system implements a hybrid "AI + Deterministic Rules" approach to mitigate regulatory and compliance risks:

- **Deterministic Escalations**: While the LLM suggests routing logic, explicit keyword triggers override the AI. For example, any ticket containing words like "Lawyer," "BaFin," or "Sue" immediately bypasses AI decision-making and is hard-routed to the `Legal & Compliance` queue with `CRITICAL` priority.
- **Confidence Thresholds**: If the LLM's extraction confidence score drops below 75% (e.g., due to ambiguous language or gibberish), the system defaults to a `Human Triage (2nd Level)` queue, ensuring AI hallucinations do not trigger automated actions.
- **Structured Pydantic Schemas**: To prevent malformed JSON outputs, the system enforces strict structured data generation, guaranteeing the backend only accepts explicitly typed schemas.

---

## Technical Architecture & Setup

The project is structured as a decoupled full-stack application:

- **Frontend (Vanilla Stack)**: A lightweight, fast, and responsive dashboard built with HTML, CSS, and Javascript. It uses [Lucide Icons](https://lucide.dev/) for iconography.
- **Backend (FastAPI)**: A robust Python API that orchestrates the data pipeline. It fetches real-world banking support data from the [Banking77 dataset](https://huggingface.co/datasets/banking77), passes the data to the **Gemini API** for structured extraction, models the output with **Pydantic**, and returns clean JSON to the frontend.

### Prerequisites
- Python 3.9+
- A Google Gemini API Key

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Set up a virtual environment and install dependencies:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   pip install -r requirements.txt
   ```
3. Create a `.env` file in the `backend` directory and add your API key:
   ```env
   GEMINI_API_KEY="your_api_key_here"
   ```
4. Run the FastAPI server:
   ```bash
   uvicorn app:app --host 0.0.0.0 --port 8080 --reload
   ```
   The backend will start at `http://localhost:8080`.

### Frontend Setup

1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Start the HTTP server:
   ```bash
   python -m http.server 8000
   ```
3. Open your browser and navigate to `http://localhost:8000`.

## Interacting with the prototype

1. **Explore the Mock Data**: Upon loading, the frontend populates with pre-computed mock tickets to demonstrate the UI layout and filtering logic.
2. **Use Filters**: Click the "High Urgency" or "Fraud Flags" filters to see how the queue responds.
3. **Simulate Live AI**: Click the **"Process Live Ticket"** button. This triggers the backend to fetch a fresh ticket from the HF dataset, send it to Gemini 3.1 Pro for live extraction, and dynamically inject the parsed response into your queue.
