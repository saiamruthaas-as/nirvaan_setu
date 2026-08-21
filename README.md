# Nirvaran Setu

An integrated citizen service delivery and grievance redressal platform designed to bridge citizens and district nodal officers for transparent complaint resolution, multi-modal AI categorization, real-time tracking, offline SMS dispatches, GIS office locator, and personalized welfare scheme guidance.

---

## 📌 Overview

**Nirvaran Setu** is a modern digital governance platform built for high reliability, accessibility, and transparency. It empowers citizens to discover government schemes, file complaints (with optional anonymous reporting), upload multi-modal evidence (photos, documents, audio dictation), track resolution progress in real time, and request re-evaluations for unsatisfactory redressals. District and municipal nodal officers manage, reassign, audit, and resolve grievances with automated offline SMS citizen updates and live WebSocket synchronization.

---

## ✨ Key Features

- **Government Scheme Discovery**: Filter, search, and check eligibility for central and state welfare initiatives (e.g., PM-KISAN, PMAY-U, Ayushman Bharat).
- **Grievance Filing**: Intuitive multi-step reporting flow with automatic location tagging and department suggestions.
- **Anonymous Grievance Entry**: Dedicated anti-corruption/sensitive reporting mode that strips personal identifying information and issues an encrypted tracking receipt.
- **Evidence Upload & Voice Dictation**: Multi-format attachment support (images, PDFs, documents) and in-browser voice note recording with AI audio transcription.
- **AI-Assisted Understanding & Routing**: Content moderation guardrails and automated department classification powered by Groq LLM.
- **Real-Time Grievance Tracking**: Visual progress stepper, nodal officer contact cards, audit history timeline, and live WebSocket status updates.
- **SLA & Escalation Workflow**: Automated overdue tracking with SLA badges and citizen reminder/re-evaluation triggers.
- **AI Service Guide (Chatbot)**: Conversational assistant providing contextual scheme eligibility guidance, tax literacy breakdown, and interactive ticket lookup with Text-to-Speech playback.
- **Local Issue Heatmap**: Interactive Leaflet GIS mapping displaying regional complaint density and ward-level resolution analytics.
- **Multilingual Interface**: Full i18n support across English, Hindi, Kannada, Tamil, and other regional languages.
- **Citizen Journey & Process Explanation**: Dedicated *How It Works* guidance outlining the 5-stage lifecycle of public grievances.
- **Sitemap & Accessibility**: Complete directory layout with screen-reader and high-contrast accessibility toggles.
- **Citizen & Officer Workflows**: Role-based access control (RBAC) with dedicated Officer Dashboard for queue management, status updates, SMS dispatch audit logs, CSV exports, and printable PDF summaries.

---

## 🛠️ Technology Stack

### Frontend
- **Framework**: React 18 (SPA) + Vite
- **Styling**: TailwindCSS + Vanilla CSS Design System
- **Routing**: React Router DOM (v6)
- **Internationalization**: i18next + react-i18next
- **Mapping & GIS**: Leaflet + React-Leaflet
- **Icons & Typography**: Google Material Symbols + Inter / Outfit

### Backend
- **Framework**: FastAPI (Python 3.10+)
- **Database ORM**: SQLAlchemy 2.0 (Relational SQLite / PostgreSQL compatible)
- **AI & LLM Services**: Groq Cloud API (`llama-3.1-8b-instant` for routing & SMS summarization, Whisper for audio transcription)
- **Real-Time Sync**: WebSockets (`/ws/status/{ticket_id}`, `/ws/officer/updates`)
- **SMS Gateways**: Fast2SMS, Twilio, and Offline GSM Modem Simulator

---

## ⚙️ Environment Variables

The backend requires environment configuration for optional Groq AI features and database connection.

1. Copy the example configuration file:
   ```bash
   cp .env.example .env
   # Or inside backend directory:
   cp backend/.env.example backend/.env
   ```

2. Configure the variables in `.env`:
   - `GROQ_API_KEY`: *(Optional)* Your Groq Cloud API key for AI routing and voice transcription. Get a free key at [console.groq.com](https://console.groq.com).
   - `DATABASE_URL`: Database connection string (defaults to `sqlite:///./grievances.db`).
   - `FAST2SMS_API_KEY` / `TWILIO_*`: *(Optional)* SMS gateway credentials for live mobile SMS dispatch.

> **Note**: Never commit your `.env` file or API keys to version control.

---

## 🚀 Running Locally

### Prerequisites
- **Node.js**: v18.0 or higher
- **Python**: v3.10 or higher
- **Git**

### 1. Clone the Repository
```bash
git clone https://github.com/nikithagkwdvd-lab/Nirvaran-Setu.git
cd Nirvaran-Setu
```

### 2. Backend Setup
```bash
# Navigate to backend
cd backend

# Install Python dependencies
pip install -r requirements.txt

# Run FastAPI server
python -m uvicorn main:app --reload --port 8000
```
- API Server: `http://localhost:8000`
- Interactive API Docs (Swagger): `http://localhost:8000/docs`

### 3. Frontend Setup
```bash
# In a new terminal, navigate to frontend
cd frontend

# Install dependencies
npm install

# Start Vite development server
npm run dev
```
- Web Application: `http://localhost:5173`

---

## 📁 Repository Structure

```
Nirvaran-Setu/
├── backend/
│   ├── auth.py              # Authentication and RBAC handlers
│   ├── database.py          # SQLAlchemy models and database operations
│   ├── guardrails.py        # Content moderation safety engine
│   ├── locator.py           # GIS nodal office search
│   ├── main.py              # FastAPI application and WebSocket router
│   ├── notifier.py          # SMS dispatch manager (Fast2SMS/Twilio/Simulator)
│   ├── qa_engine.py         # AI conversational query handler
│   ├── requirements.txt     # Python backend dependencies
│   ├── router.py            # AI department classifier
│   └── vision_engine.py     # Image analysis module
├── frontend/
│   ├── public/              # Static assets and PWA manifest
│   ├── src/
│   │   ├── components/      # Reusable UI components (Header, Footer, Stepper, etc.)
│   │   ├── context/         # AuthContext and state providers
│   │   ├── locales/         # i18n translation JSON dictionaries
│   │   ├── pages/           # Application views (Home, FileGrievance, Track, Assistant, OfficerDashboard, etc.)
│   │   ├── App.jsx          # Route configuration
│   │   └── main.jsx         # Application entry point
│   ├── package.json         # Frontend dependencies and scripts
│   ├── vite.config.js       # Vite build configuration
│   └── tailwind.config.js   # Tailwind theme tokens
├── .env.example             # Template environment configuration
├── .gitignore               # Git exclusion rules
└── README.md                # Project documentation
```

---

## 📄 License

This project is developed for citizen service delivery and public grievance redressal.
