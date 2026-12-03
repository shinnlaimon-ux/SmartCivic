# SmartCivic — Project Structure Guide (Frontend & Backend)

SmartCivic is split into two main folders:
- **`backend/`** — The FastAPI server + SQLite database (handles login, permissions, and saving/loading data).
- **`frontend/`** — The React website (what users see and click in the browser).

---

## 1. Backend Structure (`backend/`)

```text
backend/
├── main.py               # Starts FastAPI, sets CORS, creates & seeds DB on startup
├── database.py           # Connects SQLAlchemy to the SQLite file (smartcivic.db)
├── models.py             # Database table definitions (Citizen, StaffOfficer, Grievance, FAQ, etc.)
├── schemas.py            # Request/response validation rules (Pydantic models)
├── serializers.py        # Converts database rows into clean JSON for React
├── seed.py               # Adds sample citizens, staff, complaints, FAQs, and notices on first run
├── smartcivic.db         # Auto-created SQLite database file
├── core/
│   └── security.py       # Password hashing, login tokens, and Citizen/Staff permission checks
└── routers/
    ├── auth.py           # /api/auth/* — Register, Login, Current User, Profile Update
    ├── complaints.py     # /api/complaints/* — Submit, List, View, Add Note, Staff Update/Resolve/Reject
    ├── announcements.py  # /api/announcements/* — View published news + Staff Create/Edit/Delete
    ├── faqs.py           # /api/faqs/* — Multilingual FAQ list + Staff CRUD
    └── dashboard.py      # /api/config & /api/dashboard/stats — Categories, officers, and Staff KPIs
```

### How a Backend Request Works
1. A request arrives at **`main.py`**, which sends it to the matching file in **`routers/`**.
2. **`schemas.py`** checks that the incoming JSON has valid fields.
3. **`core/security.py`** verifies the user's token and checks if they are a **Citizen** or **Staff**.
4. The router queries SQLite using **`database.py`** and **`models.py`**, formats the result with **`serializers.py`**, and returns JSON.

---

## 2. Frontend Structure (`frontend/src/`)

```text
frontend/src/
├── main.jsx              # App entry point (loads CSS and mounts App.jsx)
├── App.jsx               # Wraps the app in Theme, Language, Data, Auth, and Router providers
├── styles/
│   ├── tokens.css        # Light & Dark mode color variables (--bg, --sf, --tx, etc.)
│   └── global.css        # Layout grids, cards, buttons, tables, and mobile styles
├── services/
│   └── dataService.js    # All fetch() calls to FastAPI + saves the login token in localStorage
├── context/
│   ├── DataContext.jsx   # Holds fetched data (complaints, announcements, FAQs) & auth state
│   ├── AuthContext.jsx   # Re-exports AuthProvider (login, register, logout, active user)
│   ├── ThemeContext.jsx  # Switches between Light and Dark theme
│   ├── LanguageContext.jsx # Switches UI text between English (en), Hindi (hi), and Punjabi (pa)
│   └── useAppContexts.js # Custom hooks (useAuth, useData, useTheme, useLanguage)
├── hooks/
│   ├── useTranslation.js # Shortcut hook to translate UI labels
│   ├── useFilterAndSort.js # Search, dropdown filtering, and date sorting for lists
│   └── usePagination.js  # Splits long lists into pages
├── routes/
│   ├── router.jsx        # Lightweight Link, NavLink, and browser history provider
│   ├── routerHooks.js    # Hooks (useLocation, useNavigate) and URL path matching
│   └── AppRouter.jsx     # Maps URLs (/, /login, /signup, /staff, etc.) and blocks unauthorized pages
├── layouts/
│   ├── CitizenLayout.jsx # Wraps public & citizen pages with top navbar + mobile bottom bar
│   └── StaffLayout.jsx   # Wraps staff pages with left sidebar + top search bar
├── pages/
│   ├── PublicHomePage.jsx     # Default landing page for signed-out visitors (Login & Register buttons)
│   ├── LoginPage.jsx          # Sign-in form for Citizen or Staff accounts
│   ├── RegisterAccountPage.jsx# Create a new Citizen or Staff account
│   ├── citizen/
│   │   ├── CitizenHomePage.jsx       # Signed-in citizen dashboard & recent complaints
│   │   ├── RegisterComplaintPage.jsx # Form to submit a new complaint
│   │   ├── MyComplaintsPage.jsx      # Searchable list of the citizen's own complaints
│   │   ├── RequestDetailsPage.jsx    # Full timeline, staff remarks, and reopen/note actions
│   │   ├── FaqPage.jsx               # Searchable multilingual FAQs
│   │   ├── AnnouncementsPage.jsx     # Published ward announcements & details
│   │   └── CitizenProfilePage.jsx    # View & edit citizen profile and preferences
│   └── staff/
│       ├── StaffDashboardPage.jsx    # KPIs, charts, and priority overview
│       ├── StaffComplaintsPage.jsx   # View assigned/ward complaints + Assign, Resolve, or Reject
│       ├── StaffAnnouncementsPage.jsx# Create, edit, publish, unpublish, or delete notices
│       └── StaffProfilePage.jsx      # View & edit staff profile and alert preferences
├── components/
│   ├── common/           # Reusable UI building blocks (Button, Card, StatusBadge, DataTable, FormField, etc.)
│   ├── navigation/       # Navbars & menus (CitizenNavbar, MobileBottomNav, StaffSidebar, StaffTopbar, LanguageSelector)
│   └── domain/           # Feature widgets (HeroBanner, ComplaintCard, ComplaintInspector, Charts, AnnouncementForm, etc.)
└── data/i18n/
    ├── en.json           # English UI labels
    ├── hi.json           # Hindi UI labels
    └── pa.json           # Punjabi UI labels
```

*(Note: `frontend/src/data/*.json` outside `i18n/`, `PortalSwitcher.jsx`, `FileDropzone.jsx`, `AttachmentChip.jsx`, `App.css`, and `index.css` are leftover static/template files from the earlier offline prototype and are not used now that the app talks to FastAPI.)*

---

## 3. How to Run Locally

1. **Start the Backend (from the project root):**
   ```powershell
   .\.venv\Scripts\python.exe -m uvicorn main:app --app-dir backend --reload
   ```
   Backend runs at `http://127.0.0.1:8000` (API docs at `http://127.0.0.1:8000/docs`).

2. **Start the Frontend (in a second terminal):**
   ```powershell
   cd frontend
   npm run dev
   ```
   Frontend runs at `http://localhost:5173`.
