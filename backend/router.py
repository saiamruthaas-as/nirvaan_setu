import os
import httpx
from typing import Dict, Any

GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")

DEPARTMENTS = [
    "Municipal Water Supply Board",
    "Public Works Department (PWD)",
    "Electricity & Power Distribution",
    "Sanitation & Waste Management",
    "Public Health & Medical Services",
    "Revenue & Taxation Department",
    "Police & Public Safety",
    "General Civic Administration"
]

def classify_department_with_groq(title: str, description: str) -> Dict[str, Any]:
    """Uses Groq LLM (llama-3.1-8b-instant) to automatically classify department and priority."""
    text_content = f"Title: {title}\nDescription: {description}".lower()

    # Smart Keyword Fallback Strategy
    if "water" in text_content or "drainage" in text_content or "sewer" in text_content or "leakage" in text_content:
        dept = "Municipal Water Supply Board"
        priority = "HIGH" if "emergency" in text_content or "leak" in text_content else "MEDIUM"
    elif "pothole" in text_content or "road" in text_content or "bridge" in text_content or "street" in text_content:
        dept = "Public Works Department (PWD)"
        priority = "CRITICAL" if "accident" in text_content or "danger" in text_content else "HIGH"
    elif "power" in text_content or "electricity" in text_content or "transformer" in text_content or "current" in text_content:
        dept = "Electricity & Power Distribution"
        priority = "HIGH"
    elif "garbage" in text_content or "trash" in text_content or "waste" in text_content or "clean" in text_content:
        dept = "Sanitation & Waste Management"
        priority = "MEDIUM"
    else:
        dept = "General Civic Administration"
        priority = "MEDIUM"

    if not GROQ_API_KEY:
        return {"department": dept, "priority": priority, "confidence": 0.88, "method": "RuleClassifier"}

    try:
        url = "https://api.groq.com/openai/v1/chat/completions"
        headers = {
            "Authorization": f"Bearer {GROQ_API_KEY}",
            "Content-Type": "application/json"
        }
        prompt = (
            f"Classify this citizen grievance into one of these departments:\n"
            f"{', '.join(DEPARTMENTS)}\n\n"
            f"Title: {title}\nDescription: {description}\n\n"
            f"Respond in JSON format with fields: 'department', 'priority' (LOW/MEDIUM/HIGH/CRITICAL)."
        )
        payload = {
            "model": "llama-3.1-8b-instant",
            "messages": [{"role": "user", "content": prompt}],
            "response_format": {"type": "json_object"},
            "temperature": 0.1
        }
        with httpx.Client(timeout=3.5) as client:
            res = client.post(url, headers=headers, json=payload)
            if res.status_code == 200:
                result = res.json()["choices"][0]["message"]["content"]
                import json
                parsed = json.loads(result)
                return {
                    "department": parsed.get("department", dept),
                    "priority": parsed.get("priority", priority),
                    "confidence": 0.96,
                    "method": "GroqLLM"
                }
    except Exception as e:
        print(f"[Router] Groq classification fallback triggered: {e}")

    return {"department": dept, "priority": priority, "confidence": 0.88, "method": "RuleClassifier"}
