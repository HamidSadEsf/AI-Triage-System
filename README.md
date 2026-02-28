# AI Triage System - B2B FinTech Showcase

This repository contains a full-stack proof of concept for an intelligent, AI-powered customer support triage system designed specifically for the banking and financial services sector. 

The application uses Google's Gemini 2.5 Pro model to automatically classify incoming support tickets, determine their urgency, extract key entities (like amounts, account types, or merchants), and route them to the appropriate department.

Below is a demonstration of the UI's layout and interactivity:

![Dashboard Interaction Demo](./ui_demo.webp)

And here is a demonstration of the dynamic AI-driven filtering:

![Dynamic Filter Demo](./showcase.webp)

## Architecture

The project is structured as a decoupled full-stack application:

- **Frontend (Vanilla Stack)**: A lightweight, fast, and responsive dashboard built with HTML, CSS, and Javascript. It uses [Lucide Icons](https://lucide.dev/) for iconography.
- **Backend (FastAPI)**: A robust Python API that orchestrates the data pipeline. It fetches real-world banking support data from the [Banking77 dataset](https://huggingface.co/datasets/banking77), passes the data to the **Gemini API** for structured extraction, models the output with **Pydantic**, and returns clean JSON to the frontend.

## Features

- **Pydantic Structured Output**: Guarantees that the LLM returns data in a strictly typed JSON schema.
- **Dynamic Routing Rules**: Combines AI intent classification with deterministic business logic (e.g., immediate escalation for legal keywords).
- **Interactive UI Filters**: Quickly switch views to see only *High Urgency* tickets or *Fraud Flags*.
- **Live AI Processing**: The "Process Live Ticket" button pulls a real ticket from the dataset, runs it through the Gemini LLM live, and injects the result straight into the UI queue.

## Getting Started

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

Since the frontend is built with vanilla web technologies, you can simply serve it using Python's built-in HTTP server:

1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Start the HTTP server:
   ```bash
   python -m http.server 8000
   ```
3. Open your browser and navigate to `http://localhost:8000`.

## How to interact with the prototype

1. **Explore the Mock Data**: Upon loading the frontend, it will populate with several pre-computed mock tickets to demonstrate the UI layout and filtering capabilities.
2. **Use Filters**: Click the "High Urgency" or "Fraud Flags" filters to see how the queue responds.
3. **Simulate Live AI**: Click the **"Process Live Ticket"** button. This will trigger the backend to fetch a fresh ticket from the HF dataset, send it to Gemini for extraction, and then dynamically inject the parsed response into your queue.
