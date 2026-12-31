# SmartCivic

SmartCivic is a full-stack municipal civic-service and grievance management prototype designed for Tier-2 and Tier-3 cities in India. It pairs a **React + Vite** frontend with a **FastAPI + SQLAlchemy (SQLite)** backend, multilingual support (**English, Hindi, Punjabi**), role-based portals for **Citizens** and **Staff Officers**, and an AI helpdesk assistant (**Ku Nye**) powered by Google Gemini.

> **Note:** SmartCivic is an academic prototype using demonstration data. It is not connected to live municipal offices or government systems.

---

## Features

### Citizen Portal
- **Account & Profile Management** — Register, sign in (by username, email, or phone number), edit profile details, and configure preferred language and email/SMS notification preferences.
- **Grievance Registration & Tracking** — Submit complaints across municipal service categories (Water Supply, Streetlight, Garbage Collection, Property Tax, Birth & Death Certificates, Roads & Infrastructure, Public Safety) with priority levels and ward location.
- **Timeline & Follow-ups** — View complaint details, assigned officer information, chronological status timeline, and staff remarks; add follow-up notes or reopen complaints.
- **Multilingual FAQs & Announcements** — Browse searchable FAQs in English, Hindi, and Punjabi and stay informed with published ward announcements.
- **Ku Nye AI Helpdesk Assistant** — Floating chat widget available to signed-in citizen users for multilingual civic-service guidance, FAQs, and portal help, powered by `google-genai` (`gemini-3.5-flash-lite`).

### Staff Officer Portal
- **KPI Dashboard** — Overview cards for total, new, pending, in-progress, resolved, and assigned-to-me complaints, plus category breakdown, status distribution, priority overview, and 6-month trend data.
- **Complaint Management** — View all or assigned-only grievances, assign/reassign officers, update priority, record internal remarks and public responses, update workflow status (`Submitted`, `Under Review`, `In Progress`, `Overdue`, `Resolved`, `Rejected`), and escalate overdue cases.
- **Announcements & FAQ APIs** — Create, edit, publish/unpublish, feature, and delete ward announcements (staff FAQ CRUD endpoints are also provided in the backend).
- **Staff Profile** — Manage officer details, designation, language preference, and new-complaint alert settings.

### UI & Accessibility
- **Multilingual UI** — Instant switching between English (`EN`), Hindi (`HI`), and Punjabi (`PA`).
- **Themes** — Five built-in themes: Light, Dark, Matcha, Lavender, and Summer (persisted in `localStorage`).
- **Responsive Design** — Desktop topbar/sidebar layouts and mobile bottom navigation.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Frontend** | React 19, Vite 8, custom CSS design tokens, custom lightweight client-side router |
| **Backend** | FastAPI, Uvicorn, Pydantic v2, Python-dotenv |
| **Database** | SQLAlchemy 2, SQLite (`backend/smartcivic.db`, auto-created & seeded on startup) |
| **Authentication** | PBKDF2-HMAC-SHA256 password hashing, HMAC-SHA256 signed bearer tokens (24h TTL) |
| **AI Assistant** | Google GenAI SDK (`google-genai`), `gemini-3.5-flash-lite` |
| **Tooling** | ESLint, Vite DevTools |

---

## Project Structure

```text
SmartCivic/
├── backend/
│   ├── main.py                # FastAPI app entry point, CORS, DB creation & seeding
│   ├── database.py            # SQLAlchemy engine & SQLite session setup
│   ├── models.py              # ORM models (Citizen, StaffOfficer, Grievance, FAQ, etc.)
│   ├── schemas.py             # Pydantic request/response schemas
│   ├── serializers.py         # Model-to-JSON serializers
│   ├── seed.py                # Initial sample data (categories, users, complaints, FAQs, notices)
│   ├── smartcivic.db          # SQLite database file
│   ├── core/
│   │   └── security.py        # Password hashing, token signing, role-based dependencies
│   └── routers/
│       ├── auth.py            # /api/auth/* — register, login, current user, profile update
│       ├── complaints.py      # /api/complaints/* — CRUD, notes, reopen, staff updates
│       ├── announcements.py   # /api/announcements/* — public published list + staff CRUD
│       ├── faqs.py            # /api/faqs/* — multilingual FAQs + staff CRUD
│       ├── dashboard.py       # /api/config & /api/dashboard/stats
│       └── chat.py            # /api/chat — Ku Nye Gemini helpdesk endpoint (citizen-only)
├── frontend/
│   ├── package.json
│   ├── vite.config.js
│   ├── public/                # Static icons & favicon
│   └── src/
│       ├── main.jsx           # React entry point
│       ├── App.jsx            # Context providers, AppRouter & ChatbotWidget
│       ├── styles/            # tokens.css (themes) & global.css
│       ├── services/          # dataService.js (API client & token storage)
│       ├── context/           # Theme, Language, Data & Auth contexts
│       ├── hooks/             # useTranslation, useFilterAndSort, usePagination
│       ├── routes/            # Custom router & role-guarded AppRouter
│       ├── layouts/           # CitizenLayout & StaffLayout
│       ├── pages/             # Public, auth, citizen/, and staff/ pages
│       ├── components/        # common/ (incl. ChatbotWidget), navigation/, domain/
│       └── data/i18n/         # en.json, hi.json, pa.json translations
├── preview/                   # Earlier static HTML/CSS UI prototype & project notes
├── requirements.txt           # Python dependencies
├── PROJECT_STRUCTURE.md       # Detailed code structure guide
├── smartcivic_database_structure.md
├── smartcivic_react_architecture_schema.md
└── SmartCivic_ER_Diagram.png
```

---

## Getting Started

### Prerequisites
- **Python 3.10+** (recommended in a virtual environment)
- **Node.js 18+** and **npm**
- A **Google Gemini API key** *(optional — only required for the Ku Nye AI chatbot)*

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd SmartCivic
```

### 2. Backend setup

Create and activate a virtual environment, then install dependencies:

**Windows (PowerShell):**
```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

**macOS / Linux:**
```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

### 3. Environment variables

Create `backend/.env` (already ignored by `.gitignore`) if you want to enable **Ku Nye** or customize the signing secret:

```env
# Required for POST /api/chat (Ku Nye chatbot)
GEMINI_API_KEY=your_gemini_api_key_here

# Optional: override the default dev token signing secret
SMARTCIVIC_SECRET_KEY=replace-with-a-strong-random-secret
```

*(Optionally)* To point the frontend at a non-default backend URL, set `VITE_API_URL` in `frontend/.env`:

```env
VITE_API_URL=http://127.0.0.1:8000
```

### 4. Frontend setup

```bash
cd frontend
npm install
```

### 5. Run the application locally

Start the backend and frontend in two separate terminals:

**Terminal 1 — FastAPI backend (from project root):**
```powershell
.\.venv\Scripts\python.exe -m uvicorn main:app --app-dir backend --reload
```
*(Or simply `uvicorn main:app --app-dir backend --reload` when your virtual environment is active.)*
- API base URL: `http://127.0.0.1:8000`
- Interactive Swagger docs: `http://127.0.0.1:8000/docs`

**Terminal 2 — React frontend:**
```bash
cd frontend
npm run dev
```
- Web app URL: `http://localhost:5173`

On startup, FastAPI automatically creates any missing tables in `backend/smartcivic.db` and seeds sample data if the database is empty.

---

## Demo Accounts

When seeded from `backend/seed.py`, all sample accounts use the password **`password123`**:

| Role | Username | Email / Staff Code | Notes |
| --- | --- | --- | --- |
| Citizen | `gurpreet` | `gurpreet@example.com` | Preferred language: `EN`, Ward 12 |
| Citizen | `sunita` | `sunita@example.com` | Preferred language: `HI`, Ward 12 |
| Staff Officer | `ravinder` | `r.kaur@ward.gov.in` / `STF-0142` | Ward Officer (Tier 1) |
| Staff Officer | `aman` | `a.sharma@ward.gov.in` / `STF-0188` | Junior Engineer (Tier 2) |
| Staff Officer | `harpreet` | `h.gill@ward.gov.in` / `STF-0205` | Revenue Inspector (Tier 1, `PA`) |

---

## API Overview

| Group | Method & Endpoint | Access | Description |
| --- | --- | --- | --- |
| **Health** | `GET /` | Public | API health check |
| **Auth** | `POST /api/auth/register` | Public | Register a citizen or staff account |
| | `POST /api/auth/login` | Public | Sign in and receive a bearer token |
| | `GET /api/auth/me` | Authenticated | Fetch the active user profile |
| | `PUT /api/auth/profile` | Authenticated | Update profile and notification/language preferences |
| **Complaints** | `GET /api/complaints` | Authenticated | Citizens see their own; staff see all (or `?assigned_only=true`) |
| | `GET /api/complaints/{tracking_id}` | Authenticated | View complaint details and timeline |
| | `POST /api/complaints` | Citizen | Submit a new complaint |
| | `POST /api/complaints/{tracking_id}/notes` | Citizen | Add a follow-up note or reopen a complaint |
| | `PUT /api/complaints/{tracking_id}` | Staff | Assign officer, update status/priority, add remarks |
| | `DELETE /api/complaints/{tracking_id}` | Staff | Delete a complaint record |
| **Announcements** | `GET /api/announcements` | Public / Staff | Published notices (staff also see drafts) |
| | `POST /api/announcements` | Staff | Create an announcement |
| | `PUT /api/announcements/{id}` | Staff | Update or publish/unpublish an announcement |
| | `DELETE /api/announcements/{id}` | Staff | Delete an announcement |
| **FAQs** | `GET /api/faqs` | Public | Grouped multilingual FAQs (`en`, `hi`, `pa`) |
| | `POST /api/faqs` | Staff | Create a multilingual FAQ entry |
| | `PUT /api/faqs/{faq_id}` | Staff | Update an FAQ entry |
| | `DELETE /api/faqs/{faq_id}` | Staff | Delete an FAQ entry |
| **Config & Stats** | `GET /api/config` | Public | Categories, officers, statuses, priorities, languages |
| | `GET /api/dashboard/stats` | Staff | Dashboard KPIs, charts, and priority summary |
| **Chatbot** | `POST /api/chat` | Citizen | Send a message to Ku Nye (`session_id`, `language`) |

> **Chatbot note:** `backend/routers/chat.py` keeps Gemini conversation session IDs in memory for local development and requires `GEMINI_API_KEY` (or `GOOGLE_API_KEY`) in `backend/.env`.

---

## Frontend Scripts

Run these commands inside `frontend/`:

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Build the production bundle into `frontend/dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint across the frontend codebase |

---

## Documentation & Diagrams

- [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md) — Detailed frontend and backend walkthrough
- [smartcivic_database_structure.md](smartcivic_database_structure.md) — Database schema documentation
- [smartcivic_react_architecture_schema.md](smartcivic_react_architecture_schema.md) — Frontend React architecture schema

![SmartCivic ER Diagram](SmartCivic_ER_Diagram.png)

---

## Prototype Considerations

Before deploying beyond local development:
- Set a strong `SMARTCIVIC_SECRET_KEY` environment variable (do not rely on the development fallback in `backend/core/security.py`).
- Replace SQLite and the in-memory chatbot `sessions` dictionary in `backend/routers/chat.py` with production-grade persistent storage (e.g., PostgreSQL and Redis).
- Review CORS origins in `backend/main.py` for your deployed frontend domain.
