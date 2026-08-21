import os
from datetime import datetime, timedelta
from typing import List, Optional
from sqlalchemy import (
    create_engine, Column, Integer, String, Text, Boolean, DateTime, ForeignKey, Index
)
from sqlalchemy.orm import declarative_base, sessionmaker, relationship, Session

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./grievances.db")

# For SQLite, enable check_same_thread=False
connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}

engine = create_engine(DATABASE_URL, connect_args=connect_args, echo=False)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


# -------------------------------------------------------------------
# ORM Models
# -------------------------------------------------------------------

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(150), nullable=False)
    phone_number = Column(String(20), unique=True, index=True, nullable=False)
    email = Column(String(255), unique=True, nullable=True)
    role = Column(String(50), default="CITIZEN")  # CITIZEN, NODAL_OFFICER, ADMIN
    created_at = Column(DateTime, default=datetime.utcnow)


class Ticket(Base):
    __tablename__ = "tickets"

    id = Column(String(50), primary_key=True, index=True)  # e.g., GR-2024-582, NS-2026-89412
    citizen_name = Column(String(150), nullable=False, default="Citizen")
    citizen_phone = Column(String(20), nullable=False)
    is_anonymous = Column(Boolean, default=False)
    category = Column(String(100), nullable=False)
    department = Column(String(150), nullable=False)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)
    location = Column(Text, nullable=True)
    priority = Column(String(20), default="MEDIUM")  # LOW, MEDIUM, HIGH, CRITICAL
    status = Column(String(50), default="Submitted")  # Submitted, In Review, In Progress, Action Taken, Resolved, Rejected
    assigned_officer = Column(String(150), default="Shri Rajesh Kumar (Deputy Commissioner)")
    assigned_officer_phone = Column(String(20), default="+91 80 2234 5678")
    assigned_officer_email = Column(String(255), default="dc.office@gov.in")
    expected_resolution = Column(String(100), nullable=True)
    is_overdue = Column(Boolean, default=False)
    overdue_days = Column(Integer, default=0)
    is_hotspot = Column(Boolean, default=False)
    locality_cluster_count = Column(Integer, default=1)
    image_url = Column(Text, nullable=True)  # Image base64 or URL attachment
    voice_url = Column(Text, nullable=True)  # Audio recording base64 or URL
    voice_transcript = Column(Text, nullable=True)  # Speech-to-text transcript of voice recording
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    history = relationship("StatusHistory", back_populates="ticket", cascade="all, delete-orphan")
    sms_logs = relationship("SMSLog", back_populates="ticket", cascade="all, delete-orphan")

    __table_args__ = (
        Index("idx_tickets_status", "status"),
        Index("idx_tickets_dept", "department"),
    )


class StatusHistory(Base):
    """Audit Trail for every grievance status modification."""
    __tablename__ = "status_history"

    id = Column(Integer, primary_key=True, index=True)
    ticket_id = Column(String(50), ForeignKey("tickets.id", ondelete="CASCADE"), nullable=False, index=True)
    previous_status = Column(String(50), nullable=True)
    new_status = Column(String(50), nullable=False)
    updated_by = Column(String(150), default="Nodal Officer")
    notes = Column(Text, nullable=True)
    timestamp = Column(DateTime, default=datetime.utcnow)

    ticket = relationship("Ticket", back_populates="history")


class SMSLog(Base):
    """Audit log for offline SMS notifications dispatched to citizens."""
    __tablename__ = "sms_logs"

    id = Column(Integer, primary_key=True, index=True)
    ticket_id = Column(String(50), ForeignKey("tickets.id", ondelete="CASCADE"), nullable=False, index=True)
    recipient_phone = Column(String(20), nullable=False)
    message_body = Column(Text, nullable=False)
    gateway = Column(String(50), default="LOCAL_GSM_SIMULATOR")  # FAST2SMS, TWILIO_SMS, LOCAL_GSM_SIMULATOR
    status = Column(String(20), default="DELIVERED")  # DELIVERED, SIMULATED, FAILED
    created_at = Column(DateTime, default=datetime.utcnow)

    ticket = relationship("Ticket", back_populates="sms_logs")


# -------------------------------------------------------------------
# Database Initialization & Session Dependency
# -------------------------------------------------------------------

def init_db():
    """Create tables if they don't exist, alter schema for new columns if missing, and seed default mock tickets."""
    Base.metadata.create_all(bind=engine)
    with engine.connect() as conn:
        from sqlalchemy import text
        try:
            conn.execute(text("ALTER TABLE tickets ADD COLUMN image_url TEXT"))
        except Exception:
            pass
        try:
            conn.execute(text("ALTER TABLE tickets ADD COLUMN voice_url TEXT"))
        except Exception:
            pass
        try:
            conn.execute(text("ALTER TABLE tickets ADD COLUMN voice_transcript TEXT"))
        except Exception:
            pass
        try:
            conn.commit()
        except Exception:
            pass
    seed_initial_data()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def seed_initial_data():
    """Seed initial sample tickets matching frontend mocks if database is empty."""
    db = SessionLocal()
    try:
        existing = db.query(Ticket).first()
        if not existing:
            # Ticket 1
            t1 = Ticket(
                id="GR-2024-582",
                citizen_name="Aarav Sharma",
                citizen_phone="+91 9876543210",
                category="Municipal Services",
                department="Municipal Water Supply Board",
                title="Irregular Water Supply in Sector 4",
                description="Water supply has been interrupted for 3 days in Sector 4, Block B.",
                location="Sector 4, Block B, Ward 12",
                priority="HIGH",
                status="In Progress",
                assigned_officer="Shri Rajesh Kumar (Deputy Commissioner)",
                expected_resolution="Oct 17, 2024",
                is_overdue=True,
                overdue_days=2,
                created_at=datetime.utcnow() - timedelta(days=5),
            )
            # Add initial audit history for GR-2024-582
            h1 = StatusHistory(
                ticket_id="GR-2024-582",
                previous_status=None,
                new_status="Submitted",
                updated_by="Citizen (Aarav Sharma)",
                notes="Grievance filed via Nirvaran Setu Portal",
                timestamp=datetime.utcnow() - timedelta(days=5),
            )
            h2 = StatusHistory(
                ticket_id="GR-2024-582",
                previous_status="Submitted",
                new_status="In Review",
                updated_by="System Dispatcher",
                notes="Forwarded to Municipal Water Supply Board",
                timestamp=datetime.utcnow() - timedelta(days=3),
            )
            h3 = StatusHistory(
                ticket_id="GR-2024-582",
                previous_status="In Review",
                new_status="In Progress",
                updated_by="Shri Rajesh Kumar",
                notes="Field engineer assigned for pipeline inspection.",
                timestamp=datetime.utcnow() - timedelta(days=1),
            )
            db.add_all([t1, h1, h2, h3])

            # Ticket 2
            t2 = Ticket(
                id="NS-2026-10294",
                citizen_name="Priya Patel",
                citizen_phone="+91 9123456789",
                category="Public Works & Roads",
                department="Public Works Department (PWD)",
                title="Dangerous Deep Pothole near Main Market Road",
                description="Deep pothole causing accidents during night hours near Central Market crossing.",
                location="Main Market Road, Crossing 4",
                priority="CRITICAL",
                status="Submitted",
                assigned_officer="Er. Vikram Singh (Chief Engineer)",
                expected_resolution="3 Days",
                is_overdue=False,
                overdue_days=0,
                created_at=datetime.utcnow() - timedelta(hours=4),
            )
            h4 = StatusHistory(
                ticket_id="NS-2026-10294",
                previous_status=None,
                new_status="Submitted",
                updated_by="Citizen (Priya Patel)",
                notes="Grievance submitted with photo evidence",
                timestamp=datetime.utcnow() - timedelta(hours=4),
            )
            db.add_all([t2, h4])

            # Seed 3 additional Sector 4 Water Complaints to trigger 5-complaint Hotspot Alert
            hotspot_tickets = [
                Ticket(
                    id="NS-2026-40110",
                    citizen_name="Rohan Mehta",
                    citizen_phone="+91 9811223344",
                    category="Municipal Services",
                    department="Municipal Water Supply Board",
                    title="Severe Water Pressure Drop in Sector 4",
                    description="Water pressure is too low for upper floors in Sector 4.",
                    location="Sector 4, Main Road, Block A",
                    priority="HIGH",
                    status="Submitted",
                    assigned_officer="Shri Rajesh Kumar (Deputy Commissioner)",
                    created_at=datetime.utcnow() - timedelta(hours=10),
                ),
                Ticket(
                    id="NS-2026-40111",
                    citizen_name="Kavita Reddy",
                    citizen_phone="+91 9922334455",
                    category="Municipal Services",
                    department="Municipal Water Supply Board",
                    title="Dirty Muddy Water Flowing in Sector 4 Taps",
                    description="Tap water has severe discoloration and mud contamination in Sector 4.",
                    location="Sector 4, 3rd Cross, Block C",
                    priority="HIGH",
                    status="Submitted",
                    assigned_officer="Shri Rajesh Kumar (Deputy Commissioner)",
                    created_at=datetime.utcnow() - timedelta(hours=8),
                ),
                Ticket(
                    id="NS-2026-40112",
                    citizen_name="Suresh Nair",
                    citizen_phone="+91 9733445566",
                    category="Municipal Services",
                    department="Municipal Water Supply Board",
                    title="Major Water Pipeline Burst on Sector 4 Main Road",
                    description="Heavy water leakage flooding street outside Sector 4 Market.",
                    location="Sector 4, Market Complex",
                    priority="CRITICAL",
                    status="Submitted",
                    assigned_officer="Shri Rajesh Kumar (Deputy Commissioner)",
                    created_at=datetime.utcnow() - timedelta(hours=2),
                )
            ]
            db.add_all(hotspot_tickets)
            db.commit()

            # Run Hotspot Detection Engine on Sector 4 Cluster
            check_and_update_locality_hotspots(db, t1)
    except Exception as e:
        db.rollback()
        print(f"Error seeding database: {e}")
    finally:
        db.close()


def check_and_update_locality_hotspots(db: Session, target_ticket: Ticket):
    """
    Scans active tickets in the same locality/ward.
    If 5 or more complaints exist in the same locality, automatically flags all tickets
    in that locality as TOP PRIORITY (CRITICAL) and sets is_hotspot = True.
    """
    if not target_ticket or not target_ticket.location:
        return

    raw_loc = target_ticket.location.strip().lower()
    tokens = [t.strip() for t in raw_loc.split(',') if t.strip()]
    locality_key = tokens[0] if tokens else raw_loc

    all_tickets = db.query(Ticket).all()
    matching_tickets = [
        t for t in all_tickets
        if t.location and locality_key in t.location.lower()
    ]

    cluster_count = len(matching_tickets)

    if cluster_count >= 5:
        for t in matching_tickets:
            t.is_hotspot = True
            t.locality_cluster_count = cluster_count
            t.priority = "CRITICAL"

            h_count = db.query(StatusHistory).filter(
                StatusHistory.ticket_id == t.id,
                StatusHistory.notes.like("%COMMUNITY HOTSPOT ALERT%")
            ).count()

            if h_count == 0:
                hotspot_log = StatusHistory(
                    ticket_id=t.id,
                    previous_status=t.status,
                    new_status=t.status,
                    updated_by="Nirvaran AI Community Hotspot Detector",
                    notes=f"🔥 COMMUNITY HOTSPOT ALERT: {cluster_count}+ grievances reported in locality '{locality_key.title()}'. Auto-escalated to TOP PRIORITY (IMMEDIATE ATTENTION REQUIRED).",
                    timestamp=datetime.utcnow()
                )
                db.add(hotspot_log)

        db.commit()


# -------------------------------------------------------------------
# Data Helper CRUD Methods
# -------------------------------------------------------------------

def get_ticket_by_id(db: Session, ticket_id: str) -> Optional[Ticket]:
    return db.query(Ticket).filter(Ticket.id == ticket_id.upper()).first()


def list_all_tickets(db: Session, limit: int = 50) -> List[Ticket]:
    return db.query(Ticket).order_by(Ticket.created_at.desc()).limit(limit).all()


def create_new_ticket(db: Session, ticket_data: dict) -> Ticket:
    ticket = Ticket(
        id=ticket_data["id"],
        citizen_name=ticket_data.get("citizen_name", "Citizen"),
        citizen_phone=ticket_data.get("citizen_phone", "+91 9876543210"),
        is_anonymous=ticket_data.get("is_anonymous", False),
        category=ticket_data.get("category", "General"),
        department=ticket_data.get("department", "Public Grievances Department"),
        title=ticket_data.get("title", "Public Grievance"),
        description=ticket_data.get("description", ""),
        location=ticket_data.get("location", "Not specified"),
        priority=ticket_data.get("priority", "MEDIUM"),
        status="Submitted",
        assigned_officer=ticket_data.get("assigned_officer", "Shri Rajesh Kumar (Deputy Commissioner)"),
        expected_resolution=ticket_data.get("expected_resolution", "7 Days"),
        image_url=ticket_data.get("image_url"),
        voice_url=ticket_data.get("voice_url"),
        voice_transcript=ticket_data.get("voice_transcript"),
    )
    db.add(ticket)

    # Initial history log
    history = StatusHistory(
        ticket_id=ticket.id,
        previous_status=None,
        new_status="Submitted",
        updated_by="Citizen System",
        notes=f"Grievance successfully filed under {ticket.department}.",
        timestamp=datetime.utcnow()
    )
    db.add(history)
    db.commit()
    db.refresh(ticket)
    return ticket


def update_ticket_status_in_db(
    db: Session,
    ticket_id: str,
    new_status: str,
    updated_by: str = "Nodal Officer",
    notes: str = None
) -> Optional[Ticket]:
    """Atomic update of ticket status with mandatory audit log recording."""
    ticket = get_ticket_by_id(db, ticket_id)
    if not ticket:
        return None

    prev_status = ticket.status
    ticket.status = new_status
    ticket.updated_at = datetime.utcnow()

    # Append to Audit Trail (StatusHistory)
    history = StatusHistory(
        ticket_id=ticket.id,
        previous_status=prev_status,
        new_status=new_status,
        updated_by=updated_by,
        notes=notes or f"Status updated from {prev_status} to {new_status}.",
        timestamp=datetime.utcnow()
    )
    db.add(history)
    db.commit()
    db.refresh(ticket)
    return ticket


def log_sms_dispatch(
    db: Session,
    ticket_id: str,
    recipient_phone: str,
    message_body: str,
    gateway: str = "LOCAL_GSM_SIMULATOR",
    status: str = "DELIVERED"
) -> SMSLog:
    sms_entry = SMSLog(
        ticket_id=ticket_id,
        recipient_phone=recipient_phone,
        message_body=message_body,
        gateway=gateway,
        status=status,
        created_at=datetime.utcnow()
    )
    db.add(sms_entry)
    db.commit()
    db.refresh(sms_entry)
    return sms_entry
