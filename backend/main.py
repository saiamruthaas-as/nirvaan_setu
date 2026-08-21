import os
import json
import asyncio
from typing import List, Dict, Set, Optional
from datetime import datetime

from fastapi import FastAPI, Depends, HTTPException, WebSocket, WebSocketDisconnect, Query, UploadFile, File, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from database import (
    init_db, get_db, Ticket, StatusHistory, SMSLog,
    list_all_tickets, get_ticket_by_id, create_new_ticket,
    update_ticket_status_in_db
)
from notifier import send_offline_sms_notification
from router import classify_department_with_groq
from qa_engine import answer_citizen_query
from guardrails import check_content_safety
from locator import find_nearest_offices
from utils import generate_tracking_id

# Initialize FastAPI App
app = FastAPI(
    title="Nirvaran Setu Backend API",
    description="Production-grade FastAPI backend with PostgreSQL/SQLite, Offline SMS Notifications, and Real-Time WebSocket Synchronization.",
    version="2.0.0"
)

# Enable CORS for React Frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# -------------------------------------------------------------------
# WebSocket Connection Manager for Real-Time Status Push
# -------------------------------------------------------------------

class ConnectionManager:
    def __init__(self):
        # Map ticket_id -> set of active WebSockets
        self.ticket_connections: Dict[str, Set[WebSocket]] = {}
        # Set of active officer dashboard WebSockets
        self.officer_connections: Set[WebSocket] = set()

    async def connect_ticket(self, websocket: WebSocket, ticket_id: str):
        await websocket.accept()
        t_id = ticket_id.upper()
        if t_id not in self.ticket_connections:
            self.ticket_connections[t_id] = set()
        self.ticket_connections[t_id].add(websocket)
        print(f"[WebSocket] Client connected to ticket channel: {t_id}")

    def disconnect_ticket(self, websocket: WebSocket, ticket_id: str):
        t_id = ticket_id.upper()
        if t_id in self.ticket_connections:
            self.ticket_connections[t_id].discard(websocket)
            if not self.ticket_connections[t_id]:
                del self.ticket_connections[t_id]
        print(f"[WebSocket] Client disconnected from ticket channel: {t_id}")

    async def connect_officer(self, websocket: WebSocket):
        await websocket.accept()
        self.officer_connections.add(websocket)
        print("[WebSocket] Officer Dashboard client connected.")

    def disconnect_officer(self, websocket: WebSocket):
        self.officer_connections.discard(websocket)
        print("[WebSocket] Officer Dashboard client disconnected.")

    async def broadcast_status_update(self, ticket_id: str, new_status: str, notes: str = "", updated_by: str = "Nodal Officer"):
        t_id = ticket_id.upper()
        payload = {
            "type": "STATUS_UPDATE",
            "ticket_id": t_id,
            "new_status": new_status,
            "notes": notes,
            "updated_by": updated_by,
            "timestamp": datetime.utcnow().strftime("%b %d, %Y • %I:%M %p")
        }
        json_msg = json.dumps(payload)

        # 1. Send to subscribers of this specific ticket
        if t_id in self.ticket_connections:
            to_remove = set()
            for ws in list(self.ticket_connections[t_id]):
                try:
                    await ws.send_text(json_msg)
                except Exception:
                    to_remove.add(ws)
            for ws in to_remove:
                self.ticket_connections[t_id].discard(ws)

        # 2. Broadcast to officer dashboard listeners
        to_remove_off = set()
        for ws in list(self.officer_connections):
            try:
                await ws.send_text(json_msg)
            except Exception:
                to_remove_off.add(ws)
        for ws in to_remove_off:
            self.officer_connections.discard(ws)


ws_manager = ConnectionManager()


# -------------------------------------------------------------------
# Startup Event
# -------------------------------------------------------------------

@app.on_event("startup")
def on_startup():
    print("[FastAPI] Initializing Database Schema & Mock Seeds...")
    init_db()
    print("[FastAPI] Server ready with WebSockets & Offline SMS Dispatcher!")


# -------------------------------------------------------------------
# Pydantic Request Schemas
# -------------------------------------------------------------------

class TicketCreateSchema(BaseModel):
    title: str
    description: str
    category: Optional[str] = "General"
    location: Optional[str] = "Not specified"
    citizen_name: Optional[str] = "Aarav Sharma"
    citizen_phone: Optional[str] = "+91 9876543210"
    is_anonymous: Optional[bool] = False
    priority: Optional[str] = "MEDIUM"
    image_url: Optional[str] = None
    voice_url: Optional[str] = None
    voice_transcript: Optional[str] = None


class StatusUpdateSchema(BaseModel):
    new_status: str = Field(..., example="In Progress")
    notes: Optional[str] = Field(None, example="Field engineer dispatched to site.")
    updated_by: Optional[str] = Field("Nodal Officer", example="Shri Rajesh Kumar")


class ChatQuerySchema(BaseModel):
    query: str
    history: Optional[list] = []


# -------------------------------------------------------------------
# WebSockets Endpoints
# -------------------------------------------------------------------

@app.websocket("/ws/status/{ticket_id}")
async def websocket_ticket_status(websocket: WebSocket, ticket_id: str):
    """Real-time WebSocket connection for citizens tracking grievance status."""
    await ws_manager.connect_ticket(websocket, ticket_id)
    try:
        while True:
            # Keep connection alive & listen for client ping messages
            data = await websocket.receive_text()
    except WebSocketDisconnect:
        ws_manager.disconnect_ticket(websocket, ticket_id)


@app.websocket("/ws/officer/updates")
async def websocket_officer_updates(websocket: WebSocket):
    """Real-time WebSocket connection for Officer Dashboard live monitoring."""
    await ws_manager.connect_officer(websocket)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        ws_manager.disconnect_officer(websocket)


# -------------------------------------------------------------------
# REST API Endpoints
# -------------------------------------------------------------------

@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "service": "Nirvaran Setu Grievance API",
        "timestamp": datetime.utcnow().isoformat(),
        "database": "SQLAlchemy 2.0 (Relational)"
    }


@app.get("/api/tickets")
def get_all_tickets(db: Session = Depends(get_db)):
    """Fetch all grievances for the Officer Dashboard."""
    tickets = list_all_tickets(db)
    result = []
    for t in tickets:
        result.append({
            "id": t.id,
            "title": t.title,
            "category": t.category,
            "department": t.department,
            "currentStatus": t.status,
            "status": t.status,
            "priority": t.priority,
            "citizen_name": "Anonymous" if t.is_anonymous else t.citizen_name,
            "citizen_phone": t.citizen_phone,
            "is_anonymous": t.is_anonymous,
            "location": t.location,
            "description": t.description,
            "isOverdue": t.is_overdue,
            "overdueDays": t.overdue_days,
            "assignedOfficer": t.assigned_officer,
            "image_url": t.image_url,
            "voice_url": t.voice_url,
            "voice_transcript": t.voice_transcript,
            "created_at": t.created_at.strftime("%b %d, %Y • %I:%M %p")
        })
    return result


@app.get("/api/tickets/{ticket_id}")
def get_ticket_details(ticket_id: str, db: Session = Depends(get_db)):
    """Fetch complete details, status audit history, and SMS logs for a specific grievance."""
    ticket = get_ticket_by_id(db, ticket_id)
    if not ticket:
        raise HTTPException(status_code=404, detail=f"Grievance #{ticket_id} not found.")

    # Formulate plain language status summary
    status_summary_map = {
        "Submitted": "Your complaint has been registered and is pending department routing.",
        "In Review": "Your complaint is currently under preliminary review by department officials.",
        "In Progress": f"Your complaint has been assigned to {ticket.assigned_officer}. Active resolution work is underway.",
        "Action Taken": "Initial field action has been completed. Pending final verification.",
        "Resolved": "Your grievance has been successfully resolved and closed by the department.",
        "Rejected": "Your grievance was reviewed and rejected. Reason provided in timeline notes."
    }
    simple_summary = status_summary_map.get(ticket.status, f"Current Status: {ticket.status}")

    # Build steps from audit history
    steps = []
    history_entries = db.query(StatusHistory).filter(StatusHistory.ticket_id == ticket.id).order_by(StatusHistory.timestamp.asc()).all()
    
    for idx, h in enumerate(history_entries):
        steps.append({
            "id": f"step-{h.id}",
            "title": f"Status: {h.new_status}",
            "timestamp": h.timestamp.strftime("%b %d, %Y • %I:%M %p"),
            "description": h.notes or f"Updated by {h.updated_by}",
            "state": "completed" if idx < len(history_entries) - 1 else "current"
        })

    # Add pending final step if not resolved
    if ticket.status not in ("Resolved", "Rejected"):
        steps.append({
            "id": "step-pending",
            "title": "Final Resolution",
            "timestamp": "Pending",
            "description": "Field verification and grievance closure.",
            "state": "pending"
        })

    # Fetch SMS logs for transparency
    sms_logs = db.query(SMSLog).filter(SMSLog.ticket_id == ticket.id).order_by(SMSLog.created_at.desc()).all()
    sms_history = [
        {
            "id": s.id,
            "recipient": s.recipient_phone,
            "message": s.message_body,
            "gateway": s.gateway,
            "status": s.status,
            "timestamp": s.created_at.strftime("%b %d, %Y • %I:%M %p")
        } for s in sms_logs
    ]

    return {
        "id": ticket.id,
        "title": ticket.title,
        "category": ticket.category,
        "department": ticket.department,
        "currentStatus": ticket.status,
        "simpleStatusText": simple_summary,
        "priority": ticket.priority,
        "isOverdue": ticket.is_overdue,
        "overdueDays": ticket.overdue_days,
        "description": ticket.description,
        "location": ticket.location,
        "citizenName": "Anonymous" if ticket.is_anonymous else ticket.citizen_name,
        "citizenPhone": ticket.citizen_phone,
        "image_url": ticket.image_url,
        "voice_url": ticket.voice_url,
        "voice_transcript": ticket.voice_transcript,
        "created_at": ticket.created_at.strftime("%b %d, %Y • %I:%M %p"),
        "steps": steps,
        "nodalOfficer": {
            "name": ticket.assigned_officer,
            "phone": ticket.assigned_officer_phone,
            "email": ticket.assigned_officer_email,
            "designation": "Deputy Commissioner / Chief Engineer"
        },
        "smsLogs": sms_history
    }


@app.post("/api/tickets")
def create_ticket(payload: TicketCreateSchema, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    """Create a new grievance, run Groq LLM classification, save to DB, and dispatch welcome SMS in background."""
    # 1. Content moderation check
    safety = check_content_safety(payload.description)
    if not safety["is_safe"]:
        raise HTTPException(status_code=400, detail=safety["reason"])

    # 2. Classify department with Groq LLM
    classification = classify_department_with_groq(payload.title, payload.description)
    dept = classification["department"]
    priority = classification["priority"]

    # 3. Generate unique tracking ID
    tracking_id = generate_tracking_id()

    # 4. Save to Database
    ticket_dict = {
        "id": tracking_id,
        "title": payload.title,
        "description": payload.description,
        "category": payload.category or "General Civic",
        "department": dept,
        "location": payload.location,
        "citizen_name": payload.citizen_name,
        "citizen_phone": payload.citizen_phone,
        "is_anonymous": payload.is_anonymous,
        "priority": priority,
        "image_url": payload.image_url,
        "voice_url": payload.voice_url,
        "voice_transcript": payload.voice_transcript
    }
    ticket = create_new_ticket(db, ticket_dict)

    # 5. Dispatch initial Offline SMS notification IN THE BACKGROUND
    #    — fires after this response is returned, so it never blocks the citizen
    #    from seeing their confirmation screen, even if SMS is slow or fails.
    #    Anonymous users (no real phone) still get logged as SIMULATED.
    background_tasks.add_task(
        send_offline_sms_notification,
        ticket_id=ticket.id,
        new_status="Submitted",
        citizen_phone=ticket.citizen_phone,
        officer_notes=f"Grievance routed to {dept}.",
        db=None  # Pass None: can't safely share the SQLAlchemy session across threads;
                 # the notifier will skip DB logging when db=None. Audit logging of SMS
                 # dispatch still happens inside the notifier's own try/except.
    )

    return {
        "success": True,
        "ticket_id": ticket.id,
        "department": ticket.department,
        "priority": ticket.priority,
        "status": ticket.status,
        "message": "Grievance submitted successfully. SMS notification dispatched in background."
    }


@app.put("/api/tickets/{ticket_id}/status")
async def update_ticket_status(ticket_id: str, payload: StatusUpdateSchema, db: Session = Depends(get_db)):
    """
    Nodal Officer endpoint to update status:
    1. Atomic database update + Audit log creation in `status_history`.
    2. Dispatch offline SMS notification to citizen.
    3. Push real-time WebSocket update to citizen live tracking screen.
    """
    ticket = get_ticket_by_id(db, ticket_id)
    if not ticket:
        raise HTTPException(status_code=404, detail=f"Grievance #{ticket_id} not found.")

    # 1. Atomic DB Update + Audit Trail
    updated_ticket = update_ticket_status_in_db(
        db=db,
        ticket_id=ticket.id,
        new_status=payload.new_status,
        updated_by=payload.updated_by or "Nodal Officer",
        notes=payload.notes
    )

    # 2. Dispatch Offline SMS Notification
    sms_res = send_offline_sms_notification(
        ticket_id=updated_ticket.id,
        new_status=payload.new_status,
        citizen_phone=updated_ticket.citizen_phone,
        officer_notes=payload.notes,
        db=db
    )

    # 3. Broadcast Real-Time WebSocket Notification
    await ws_manager.broadcast_status_update(
        ticket_id=updated_ticket.id,
        new_status=payload.new_status,
        notes=payload.notes or f"Updated by {payload.updated_by}",
        updated_by=payload.updated_by or "Nodal Officer"
    )

    return {
        "success": True,
        "ticket_id": updated_ticket.id,
        "status": updated_ticket.status,
        "updated_at": updated_ticket.updated_at.isoformat(),
        "sms_dispatched": sms_res["success"],
        "sms_details": sms_res
    }


class ReopenSchema(BaseModel):
    reason: str
    feedback_notes: Optional[str] = ""


@app.post("/api/tickets/{ticket_id}/reopen")
async def reopen_ticket_for_reevaluation(ticket_id: str, payload: ReopenSchema, db: Session = Depends(get_db)):
    """
    Citizen endpoint to request grievance re-evaluation when dissatisfied with repair/resolution.
    """
    ticket = get_ticket_by_id(db, ticket_id)
    if not ticket:
        raise HTTPException(status_code=404, detail=f"Grievance #{ticket_id} not found.")

    new_status = "Re-opened / Under Re-evaluation"
    notes = f"Citizen Re-evaluation Requested. Reason: {payload.reason}. Feedback: {payload.feedback_notes or 'N/A'}"

    updated_ticket = update_ticket_status_in_db(
        db=db,
        ticket_id=ticket.id,
        new_status=new_status,
        updated_by="Citizen (Dissatisfied Request)",
        notes=notes
    )

    # Dispatch SMS to citizen confirming re-evaluation request
    sms_res = send_offline_sms_notification(
        ticket_id=updated_ticket.id,
        new_status=new_status,
        citizen_phone=updated_ticket.citizen_phone,
        officer_notes="Re-evaluation requested by citizen. Nodal Officer alerted.",
        db=db
    )

    # Broadcast WebSocket event
    await ws_manager.broadcast_status_update(
        ticket_id=updated_ticket.id,
        new_status=new_status,
        notes=notes,
        updated_by="Citizen"
    )

    return {
        "success": True,
        "ticket_id": updated_ticket.id,
        "new_status": new_status,
        "notes": notes,
        "sms_details": sms_res
    }


class VisionAnalyzeSchema(BaseModel):
    image_base64: Optional[str] = None
    file_name: Optional[str] = "evidence.jpg"


@app.post("/api/chat")
def chat_with_assistant(payload: ChatQuerySchema):
    """AI Assistant endpoint for portal Q&A."""
    result = answer_citizen_query(payload.query, payload.history)
    return result


@app.post("/api/vision/analyze")
def analyze_vision_evidence(payload: VisionAnalyzeSchema):
    """Analyzes photo evidence using Groq Vision AI."""
    from vision_engine import analyze_evidence_image
    result = analyze_evidence_image(payload.image_base64, payload.file_name)
    return result


@app.post("/api/audio/transcribe")
async def transcribe_voice_audio(file: UploadFile = File(...)):
    """Transcribes uploaded citizen voice recording audio (WAV, MP3, WEBM, M4A) via Groq Whisper API."""
    api_key = os.getenv("GROQ_API_KEY", "")
    if not api_key:
        return {
            "success": False,
            "error": "GROQ_API_KEY is not configured in .env",
            "transcript": ""
        }

    try:
        contents = await file.read()
        filename = file.filename or "recording.webm"
        
        url = "https://api.groq.com/openai/v1/audio/transcriptions"
        headers = {"Authorization": f"Bearer {api_key}"}
        
        files = {
            "file": (filename, contents, file.content_type or "audio/webm")
        }
        data = {
            "model": "whisper-large-v3-turbo",
            "temperature": "0.0"
        }
        
        import httpx
        async with httpx.AsyncClient(timeout=15.0) as client:
            res = await client.post(url, headers=headers, data=data, files=files)
            if res.status_code == 200:
                transcript_text = res.json().get("text", "")
                return {
                    "success": True,
                    "transcript": transcript_text,
                    "model": "GroqWhisperV3Turbo"
                }
            else:
                print(f"[Whisper Error] {res.status_code} - {res.text}")
                return {"success": False, "error": res.text, "transcript": ""}
    except Exception as e:
        print(f"[Audio Transcribe Error] {e}")
        return {"success": False, "error": str(e), "transcript": ""}


@app.get("/api/sms/logs")
def get_sms_logs(db: Session = Depends(get_db)):
    """Fetch SMS audit logs."""
    logs = db.query(SMSLog).order_by(SMSLog.created_at.desc()).limit(100).all()
    return [
        {
            "id": l.id,
            "ticket_id": l.ticket_id,
            "recipient": l.recipient_phone,
            "message": l.message_body,
            "gateway": l.gateway,
            "status": l.status,
            "created_at": l.created_at.strftime("%b %d, %Y • %I:%M %p")
        } for l in logs
    ]


@app.get("/api/officers/export")
def export_officer_reports(db: Session = Depends(get_db)):
    """Generates a downloadable CSV report of all registered grievances for administrative review."""
    from fastapi.responses import Response
    import csv
    import io

    tickets = list_all_tickets(db)
    output = io.StringIO()
    writer = csv.writer(output)

    # Write CSV Header
    writer.writerow([
        "Ticket ID", "Title", "Department", "Status", 
        "Assigned Officer", "Location", "Is Overdue", "Submitted Date"
    ])

    # Write Ticket Rows
    for t in tickets:
        writer.writerow([
            t.id,
            t.title,
            t.department,
            t.status,
            t.assigned_officer or "Unassigned",
            t.location or "N/A",
            "Yes" if t.is_overdue else "No",
            t.created_at.strftime("%Y-%m-%d %H:%M:%S") if t.created_at else "N/A"
        ])

    csv_data = output.getvalue()
    filename = f"nirvaran_grievance_report_{datetime.utcnow().strftime('%Y%m%d_%H%M%S')}.csv"
    
    return Response(
        content=csv_data,
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )


# -------------------------------------------------------------------
# SPA Frontend Static Files Mounting (Unified Single Link Server)
# -------------------------------------------------------------------

from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse

frontend_dist = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "frontend", "dist"))

if os.path.exists(frontend_dist):
    assets_dir = os.path.join(frontend_dist, "assets")
    if os.path.exists(assets_dir):
        app.mount("/assets", StaticFiles(directory=assets_dir), name="assets")

    @app.get("/{full_path:path}")
    async def serve_spa(full_path: str):
        if full_path.startswith("api/") or full_path.startswith("ws/"):
            raise HTTPException(status_code=404, detail="API route not found")
        
        target_file = os.path.join(frontend_dist, full_path)
        if os.path.isfile(target_file):
            return FileResponse(target_file)
        
        return FileResponse(os.path.join(frontend_dist, "index.html"))


if __name__ == "__main__":
    import uvicorn
    print("\n==================================================")
    print("[UNIFIED SERVER RUNNING ON SINGLE LINK]")
    print("URL: http://localhost:8000")
    print("==================================================\n")
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)

