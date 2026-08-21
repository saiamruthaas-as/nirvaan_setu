"""
Automated Test Suite for Nirvaran Setu FastAPI Backend
Verifies:
1. Database initialization and table creation.
2. Ticket creation via REST endpoint.
3. Status update transaction + Audit log entry.
4. Offline SMS dispatch & SMS Audit Log table recording.
5. Get single ticket with full history.
"""

import sys
import os
from fastapi.testclient import TestClient

# Ensure backend path is in sys.path
sys.path.insert(0, os.path.dirname(__file__))

from main import app
from database import init_db, SessionLocal, Ticket, StatusHistory, SMSLog

client = TestClient(app)

def test_full_backend_workflow():
    print("\n[TEST] 1. Initializing Database...")
    init_db()

    db = SessionLocal()
    ticket_count = db.query(Ticket).count()
    print(f"[OK] Database initialized. Seed tickets count: {ticket_count}")
    db.close()

    # 2. Test Health Check Endpoint
    res = client.get("/api/health")
    assert res.status_code == 200
    print("[OK] Health Check Passed:", res.json()["service"])

    # 3. Test Create Grievance
    create_payload = {
        "title": "Broken Street Light on 5th Cross Road",
        "description": "The street light pole near house #42 is damaged and dark at night.",
        "category": "Municipal Services",
        "location": "5th Cross Road, Ward 8",
        "citizen_name": "Aarav Sharma",
        "citizen_phone": "+91 9876543210",
        "priority": "HIGH"
    }
    res = client.post("/api/tickets", json=create_payload)
    assert res.status_code == 200
    data = res.json()
    assert data["success"] is True
    ticket_id = data["ticket_id"]
    print(f"[OK] Grievance Created Successfully! Tracking ID: {ticket_id}")

    # 4. Test Fetch Ticket Details
    res = client.get(f"/api/tickets/{ticket_id}")
    assert res.status_code == 200
    t_details = res.json()
    assert t_details["id"] == ticket_id
    assert t_details["currentStatus"] == "Submitted"
    print(f"[OK] Grievance Retrieved: Status='{t_details['currentStatus']}', Dept='{t_details['department']}'")

    # 5. Test Status Update Endpoint (Triggers Audit Trail + Offline SMS Dispatch)
    update_payload = {
        "new_status": "In Progress",
        "notes": "Field technician dispatched to repair street light pole.",
        "updated_by": "Er. Vikram Singh"
    }
    res = client.put(f"/api/tickets/{ticket_id}/status", json=update_payload)
    assert res.status_code == 200
    up_data = res.json()
    assert up_data["success"] is True
    assert up_data["status"] == "In Progress"
    assert up_data["sms_dispatched"] is True
    print(f"[OK] Status Updated to 'In Progress'! Offline SMS Dispatched: {up_data['sms_dispatched']}")

    # 6. Verify Database Audit Logs & SMS Logs
    db = SessionLocal()
    history_entries = db.query(StatusHistory).filter(StatusHistory.ticket_id == ticket_id).all()
    assert len(history_entries) >= 2  # 'Submitted' and 'In Progress'
    print(f"[OK] Audit Trail Verified: {len(history_entries)} status log records found in status_history table.")

    sms_logs = db.query(SMSLog).filter(SMSLog.ticket_id == ticket_id).all()
    assert len(sms_logs) >= 1
    print(f"[OK] SMS Dispatch Log Verified: {len(sms_logs)} SMS records logged in sms_logs table. Body: {sms_logs[-1].message_body[:60]}...")
    db.close()

    print("\nALL BACKEND AUTOMATED TESTS PASSED SUCCESSFULLY!\n")

if __name__ == "__main__":
    test_full_backend_workflow()

