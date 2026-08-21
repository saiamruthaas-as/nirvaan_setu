import sys
import argparse
from dotenv import load_dotenv

# Load .env file
load_dotenv()

from notifier import send_offline_sms_notification
from database import init_db, SessionLocal

def main():
    parser = argparse.ArgumentParser(description="Test SMS dispatch to any mobile phone number.")
    parser.add_argument("--phone", type=str, default="+919876543210", help="Mobile phone number to send test SMS to (e.g., +919876543210)")
    parser.add_argument("--status", type=str, default="In Progress", help="Grievance status update")
    parser.add_argument("--notes", type=str, default="Field engineer assigned for inspection.", help="Officer notes")
    args = parser.parse_args()

    phone = args.phone.strip()
    status = args.status.strip()
    notes = args.notes.strip()

    print(f"\n==================================================")
    print(f"[STARTING SMS DISPATCH TEST]")
    print(f"Target Phone: {phone}")
    print(f"Status: {status}")
    print(f"Notes: {notes}")
    print(f"==================================================")

    init_db()
    db = SessionLocal()
    try:
        res = send_offline_sms_notification(
            ticket_id="NS-2026-TEST",
            new_status=status,
            citizen_phone=phone,
            officer_notes=notes,
            db=db
        )
        print(f"\nDispatch Result:")
        print(f"Success: {res.get('success')}")
        print(f"Gateway Used: {res.get('gateway')}")
        print(f"Dispatch Status: {res.get('status')}")
        print(f"Generated Message Body:\n\"{res.get('message')}\"")
        print(f"==================================================\n")
    finally:
        db.close()

if __name__ == "__main__":
    main()
