import os
import re
import httpx
from typing import Dict, Any
import utils  # Auto-loads .env variables
from database import SessionLocal, get_ticket_by_id

GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")

def clean_ai_response(content: str) -> str:
    """Removes internal reasoning scratchpads, <think> tags, and analysis headers."""
    if not content:
        return ""
    
    # 1. Strip <think>...</think> blocks
    if "<think>" in content:
        if "</think>" in content:
            content = re.sub(r'<think>.*?</think>', '', content, flags=re.DOTALL).strip()
        else:
            content = re.sub(r'^\s*<think>.*?(?:\n\n|\Z)', '', content, flags=re.DOTALL).strip()

    # 2. Strip internal chain-of-thought scratchpad patterns (e.g. 1. **Analyze User Input:**)
    if re.search(r'\*\*(?:Analyze User Input|Draft Response|Mental Refinement|Identify Key Information|Align with)\*\*', content, re.IGNORECASE):
        # Extract content after Draft Response if present
        draft_match = re.search(r'\*\*(?:Draft Response|Final Response|Response).*?\*\*[:\s]*(.*)', content, re.DOTALL | re.IGNORECASE)
        if draft_match:
            content = draft_match.group(1).strip()
        else:
            # Strip lines containing scratchpad steps
            lines = content.split('\n')
            clean_lines = [
                l for l in lines 
                if not re.search(r'^\s*\d+\.\s*\*\*(?:Analyze|Identify|Align|Draft|Mental)', l, re.IGNORECASE)
            ]
            content = '\n'.join(clean_lines).strip()

    # 3. Clean up quotes
    content = re.sub(r'^["\']|["\']$', '', content).strip()
    return content


def answer_citizen_query(query: str, history: list = None) -> Dict[str, Any]:
    """Generates official, easy-to-understand citizen guidance using Groq AI."""
    q_lower = query.lower()
    ticket_context = ""

    # Live Database Lookup if user mentions a ticket tracking ID
    ticket_match = re.search(r'\b(GR-\d{4}-\d{3}|NS-\d{4}-\d{5}|TICK-[A-Z0-9]{6})\b', query, re.IGNORECASE)
    if ticket_match:
        t_id = ticket_match.group(1).upper()
        db = SessionLocal()
        try:
            t = get_ticket_by_id(db, t_id)
            if t:
                ticket_context = (
                    f"\n[LIVE DATABASE RECORD FOUND]:\n"
                    f"Ticket ID: {t.id}\nTitle: {t.title}\nDepartment: {t.department}\n"
                    f"Status: {t.status}\nAssigned Officer: {t.assigned_officer}\n"
                    f"Location: {t.location}\nOverdue: {'Yes' if t.is_overdue else 'No'}\n"
                )
        except Exception:
            pass
        finally:
            db.close()

    if "track" in q_lower or "status" in q_lower:
        answer = (
            "### 📌 How to Track Your Grievance\n"
            "To check live updates on your complaint:\n"
            "- Enter your **Tracking ID** (e.g., `GR-2024-582` or `NS-2026-10294`) in the search bar on the **Track Grievance** page.\n"
            "- If logged in, view real-time status & officer assignments directly on your **Citizen Dashboard**.\n"
            "- Receive automated **SMS updates** when your ticket progresses."
        )
    elif "anonymous" in q_lower or "secret" in q_lower:
        answer = (
            "### 🔒 100% Anonymous Filing Policy\n"
            "Nirvaran Setu protects citizen privacy:\n"
            "- Your **name, phone number, and IP address** are stripped before saving.\n"
            "- You receive an **encrypted secret token** to track progress without revealing identity.\n"
            "- Nodal officers can resolve issues while keeping reporter identity confidential."
        )
    elif "scheme" in q_lower or "pmay" in q_lower or "kisan" in q_lower or "ayushman" in q_lower:
        answer = (
            "### 🏛️ Government Welfare Schemes\n"
            "Nirvaran Setu helps match eligible welfare schemes:\n"
            "- **PM-KISAN**: Direct income support for farmers.\n"
            "- **PMAY-U**: Housing subsidies for eligible urban families.\n"
            "- **Ayushman Bharat**: Healthcare coverage up to ₹5 Lakh/family.\n"
            "Visit the **Schemes** tab for AI-driven personalized matching!"
        )
    elif "sla" in q_lower or "timeline" in q_lower or "delay" in q_lower:
        answer = (
            "### ⏱️ Service Level Agreement (SLA) Timelines\n"
            "Guaranteed resolution timelines under Nirvaran Setu:\n"
            "- **Emergency Issues** (Water/Electricity cut): Resolved within **24 - 48 Hours**.\n"
            "- **Standard Complaints** (Road repair/Sanitation): Resolved within **3 - 7 Working Days**.\n"
            "- **Overdue Escalation**: Automatically escalated to the **District Nodal Officer** upon SLA breach."
        )
    else:
        answer = (
            "### 🙏 Welcome to Nirvaran Setu AI Assistant\n"
            "I am here to make citizen services simple and transparent. You can ask me about:\n"
            "- **Filing Grievances**: Step-by-step guidance on submitting complaints.\n"
            "- **Status Lookup**: Live status updates using your tracking ID.\n"
            "- **Welfare Schemes**: Scheme eligibility & benefit information.\n"
            "- **Tax & Municipal Rules**: Simplified explanations of local tax laws."
        )

    api_key = os.getenv("GROQ_API_KEY", GROQ_API_KEY)
    if not api_key:
        if ticket_context:
            return {"response": answer + f"\n\n{ticket_context}", "source": "PortalKnowledgeBase"}
        return {"response": answer, "source": "PortalKnowledgeBase"}

    try:
        url = "https://api.groq.com/openai/v1/chat/completions"
        headers = {
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json"
        }
        sys_prompt = (
            "You are the official AI Citizen Assistant for Nirvaran Setu (Government of India Grievance Redressal Portal).\n"
            "YOUR MAIN GOAL IS TO MAKE THINGS EASY TO UNDERSTAND AND ACCESSIBLE FOR ALL CITIZENS.\n\n"
            "STRICT RESPONSE FORMATTING MANDATES:\n"
            "1. NEVER output internal reasoning, chain-of-thought, or planning headers (like 'Analyze User Input', 'Draft Response').\n"
            "2. ALWAYS structure your answer using clean, well-spaced markdown:\n"
            "   - Use short section titles starting with '### Title' or bold text.\n"
            "   - Use clear bullet points ('- Point') for key details, steps, or features.\n"
            "   - Highlight critical numbers, tracking IDs, timelines, or requirements in **bold**.\n"
            "   - Keep paragraphs short (maximum 2-3 concise sentences).\n"
            "3. Speak directly to the citizen with warm, polite, clear, and encouraging tone.\n"
            "4. End with a helpful, direct next step or recommendation.\n"
            + (ticket_context if ticket_context else "")
        )
        messages = [{"role": "system", "content": sys_prompt}]
        if history:
            for h in history:
                if isinstance(h, dict) and h.get("content"):
                    messages.append({"role": h.get("role", "user"), "content": clean_ai_response(h["content"])})
        messages.append({"role": "user", "content": query})

        # Try Groq Models in optimal order
        for model in ["llama-3.3-70b-versatile", "llama-3.1-8b-instant", "qwen/qwen3.6-27b", "groq/compound"]:
            payload = {
                "model": model,
                "messages": messages,
                "max_tokens": 550,
                "temperature": 0.3
            }
            try:
                with httpx.Client(timeout=10.0) as client:
                    res = client.post(url, headers=headers, json=payload)
                    if res.status_code == 200:
                        raw_content = res.json()["choices"][0]["message"]["content"].strip()
                        cleaned_content = clean_ai_response(raw_content)
                        if cleaned_content:
                            return {"response": cleaned_content, "source": f"GroqAI ({model})"}
            except Exception as e:
                print(f"[QA Engine] Model {model} attempt error: {e}")
                continue
    except Exception as e:
        print(f"[QA Engine] Groq API exception: {e}")

    if ticket_context:
        return {"response": answer + f"\n\n{ticket_context}", "source": "PortalKnowledgeBase"}
    return {"response": answer, "source": "PortalKnowledgeBase"}

