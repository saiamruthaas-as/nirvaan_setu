import os
import httpx
from typing import Dict, Any, Optional
from dotenv import load_dotenv
from sqlalchemy.orm import Session

# Load environment variables from .env file
load_dotenv()

from database import log_sms_dispatch

GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
FAST2SMS_API_KEY = os.getenv("FAST2SMS_API_KEY", "")
TWILIO_ACCOUNT_SID = os.getenv("TWILIO_ACCOUNT_SID", "")
TWILIO_AUTH_TOKEN = os.getenv("TWILIO_AUTH_TOKEN", "")
TWILIO_PHONE_NUMBER = os.getenv("TWILIO_PHONE_NUMBER", "")


def generate_sms_text_with_groq(ticket_id: str, new_status: str, officer_notes: str = None) -> str:
    """Use Groq LLM (llama-3.1-8b-instant) to generate a concise, official, citizen-friendly SMS message."""
    if not GROQ_API_KEY:
        # High quality fallback template
        note_str = f" Note: {officer_notes}" if officer_notes else ""
        return (
            f"Nirvaran Setu Alert: Your Grievance #{ticket_id} status has been updated to '{new_status}'.{note_str} "
            f"Track live: http://nirvaransetu.gov.in/track?id={ticket_id}"
        )

    try:
        url = "https://api.groq.com/openai/v1/chat/completions"
        headers = {
            "Authorization": f"Bearer {GROQ_API_KEY}",
            "Content-Type": "application/json"
        }
        prompt = (
            f"You are the official automated SMS dispatcher for Nirvaran Setu Government Grievance Portal.\n"
            f"Write a concise SMS message (under 160 characters) to a citizen.\n"
            f"Details: Grievance ID={ticket_id}, New Status='{new_status}', Officer Remarks='{officer_notes or 'Updated by Department'}'.\n"
            f"Keep it professional, empathetic, and clear. Include the tracking ID. Do NOT include markdown or quotes."
        )
        payload = {
            "model": "llama-3.1-8b-instant",
            "messages": [{"role": "user", "content": prompt}],
            "max_tokens": 100,
            "temperature": 0.3
        }

        with httpx.Client(timeout=4.0) as client:
            response = client.post(url, headers=headers, json=payload)
            if response.status_code == 200:
                data = response.json()
                sms_text = data["choices"][0]["message"]["content"].strip()
                return sms_text
    except Exception as e:
        print(f"[Notifier] Groq SMS text generation warning: {e}")

    # Fallback if Groq call fails or times out
    note_str = f" Remarks: {officer_notes}" if officer_notes else ""
    return (
        f"Nirvaran Setu Update: Grievance #{ticket_id} status changed to '{new_status}'.{note_str} "
        f"View details at portal."
    )


def send_offline_sms_notification(
    ticket_id: str,
    new_status: str,
    citizen_phone: str,
    officer_notes: Optional[str] = None,
    db: Optional[Session] = None
) -> Dict[str, Any]:
    """
    Offline SMS Dispatcher:
    - Generates dynamic AI SMS payload
    - Sends via Fast2SMS / Twilio SMS / Local GSM modem simulator adapter
    - Persists dispatch audit log in database
    """
    message_text = generate_sms_text_with_groq(ticket_id, new_status, officer_notes)
    gateway_used = "LOCAL_GSM_SIMULATOR"
    dispatch_status = "DELIVERED"
    response_info = {}

    # 1. Fast2SMS Quick SMS API Gateway Integration (route: "q")
    if FAST2SMS_API_KEY:
        try:
            gateway_used = "FAST2SMS"
            url = "https://www.fast2sms.com/dev/bulkV2"
            headers = {
                "authorization": FAST2SMS_API_KEY,
                "Content-Type": "application/json"
            }
            clean_phone = citizen_phone.replace("+91", "").replace(" ", "").replace("-", "").strip()
            payload = {
                "route": "q",
                "message": message_text,
                "language": "english",
                "flash": 0,
                "numbers": clean_phone
            }
            with httpx.Client(timeout=5.0) as client:
                resp = client.post(url, headers=headers, json=payload)
                if resp.status_code == 200:
                    response_info = resp.json()
                    dispatch_status = "DELIVERED" if response_info.get("return") is True else "FAILED"
                else:
                    dispatch_status = "FAILED"
        except Exception as err:
            print(f"[Notifier] Fast2SMS dispatch error: {err}")
            dispatch_status = "FAILED"

    # 2. Twilio SMS Gateway Integration (if configured)
    elif TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN and TWILIO_PHONE_NUMBER:
        try:
            gateway_used = "TWILIO_SMS"
            url = f"https://api.twilio.com/2010-04-01/Accounts/{TWILIO_ACCOUNT_SID}/Messages.json"
            data = {
                "From": TWILIO_PHONE_NUMBER,
                "To": citizen_phone,
                "Body": message_text
            }
            with httpx.Client(timeout=5.0, auth=(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN)) as client:
                resp = client.post(url, data=data)
                if resp.status_code in (200, 201):
                    response_info = resp.json()
                    dispatch_status = "DELIVERED"
                else:
                    dispatch_status = "FAILED"
        except Exception as err:
            print(f"[Notifier] Twilio SMS dispatch error: {err}")
            dispatch_status = "FAILED"

    # 3. Offline Local GSM Modem Simulator Adapter (Zero-dependency default)
    else:
        gateway_used = "LOCAL_GSM_SIMULATOR"
        dispatch_status = "SIMULATED"
        print(f"\n==================================================")
        print(f"[OFFLINE GSM SMS DISPATCH SIMULATOR]")
        print(f"To: {citizen_phone}")
        print(f"Ticket ID: {ticket_id}")
        print(f"Message: {message_text}")
        print(f"Status: DELIVERED TO SIMULATED GSM NETWORK")
        print(f"==================================================\n")

    # Persist in Database Audit Log if db session provided
    if db:
        try:
            log_sms_dispatch(
                db=db,
                ticket_id=ticket_id,
                recipient_phone=citizen_phone,
                message_body=message_text,
                gateway=gateway_used,
                status=dispatch_status
            )
        except Exception as db_err:
            print(f"[Notifier] SMS audit logging error: {db_err}")

    return {
        "success": dispatch_status in ("DELIVERED", "SIMULATED"),
        "gateway": gateway_used,
        "status": dispatch_status,
        "recipient": citizen_phone,
        "message": message_text,
        "details": response_info
    }
