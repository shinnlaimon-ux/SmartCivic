from typing import List, Literal, Optional
from pydantic import BaseModel, Field


AccountType = Literal["citizen", "staff"]
LangCode = Literal["EN", "HI", "PA"]


# ---------- Auth & Profile Schemas ----------

class RegisterRequest(BaseModel):
    account_type: AccountType = "citizen"
    full_name: str = Field(..., min_length=2, max_length=120)
    username: str = Field(..., min_length=3, max_length=80)
    password: str = Field(..., min_length=6, max_length=128)
    phone_number: str = Field(..., min_length=5, max_length=20)
    email: Optional[str] = Field(default=None, max_length=150)
    preferred_language: str = "EN"
    ward_location: Optional[str] = Field(default=None, max_length=100)
    # Staff-specific optional fields
    category_id: Optional[int] = None
    designation: Optional[str] = Field(default="Ward Officer", max_length=100)
    staff_code: Optional[str] = Field(default=None, max_length=30)


class LoginRequest(BaseModel):
    username: str = Field(..., min_length=1)
    password: str = Field(..., min_length=1)
    account_type: AccountType = "citizen"


class CitizenProfileOut(BaseModel):
    citizen_id: int
    username: str
    full_name: str
    first_name: str
    initials: str
    phone_number: str
    email: Optional[str] = None
    preferred_language: str
    ward_location: Optional[str] = None
    email_updates: bool
    sms_updates: bool
    registered_time: str


class StaffProfileOut(BaseModel):
    staff_id: int
    staff_code: str
    category_id: int
    username: str
    officer_name: str
    full_name: str
    first_name: str
    initials: str
    email: str
    phone_number: Optional[str] = None
    department: str
    designation: str
    tier_level: int
    new_complaint_alerts: bool
    preferred_language: str


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    account_type: AccountType
    user: dict


class ProfileUpdateRequest(BaseModel):
    full_name: Optional[str] = None
    email: Optional[str] = None
    phone_number: Optional[str] = None
    preferred_language: Optional[str] = None
    ward_location: Optional[str] = None
    email_updates: Optional[bool] = None
    sms_updates: Optional[bool] = None
    designation: Optional[str] = None
    new_complaint_alerts: Optional[bool] = None


# ---------- Complaint / Grievance Schemas ----------

class ComplaintCreateRequest(BaseModel):
    title: str = Field(..., min_length=3, max_length=200)
    category_id: Optional[int] = None
    category: Optional[str] = None
    description: str = Field(..., min_length=5)
    ward_location: str = Field(..., min_length=2, max_length=100)
    priority: Literal["High", "Medium", "Low"] = "Medium"


class ComplaintNoteRequest(BaseModel):
    note: str = Field(..., min_length=2)
    reopen: bool = False


class ComplaintStaffUpdateRequest(BaseModel):
    ui_status: Optional[
        Literal[
            "Submitted",
            "Under Review",
            "In Progress",
            "Overdue",
            "Resolved",
            "Rejected",
        ]
    ] = None
    staff_id: Optional[int] = None
    priority: Optional[Literal["High", "Medium", "Low"]] = None
    internal_remark: Optional[str] = None
    staff_response: Optional[str] = None
    timeline_note: Optional[str] = None


class TimelineStepOut(BaseModel):
    step_id: int
    stage: str
    timestamp: str
    note: str
    completed: bool


class ComplaintOut(BaseModel):
    id: str
    tracking_id: str
    citizen_id: int
    category_id: int
    category: str
    staff_id: Optional[int] = None
    title: str
    description: str
    ward_location: Optional[str] = None
    location: str
    status: str
    db_status: str
    priority: str
    officer_tier: int
    sla_hours: int
    submitted_at: str
    submitted_label: str
    updated_at: str
    updated_label: str
    citizen: dict
    assigned_officer: Optional[dict] = None
    linked_complaints_count: int
    internal_remark: str
    staff_response: str
    timeline: List[TimelineStepOut]


# ---------- Announcement Schemas ----------

class AnnouncementCreateRequest(BaseModel):
    title: str = Field(..., min_length=3, max_length=200)
    category: str = Field(..., min_length=2, max_length=50)
    status: Literal["Draft", "Published"] = "Draft"
    is_featured: bool = False
    department: str = "Ward Office"
    published_date: Optional[str] = None
    summary: str = ""
    full_content: str = Field(..., min_length=5)
    target_audience: str = "All citizens"


class AnnouncementUpdateRequest(BaseModel):
    title: Optional[str] = None
    category: Optional[str] = None
    status: Optional[Literal["Draft", "Published"]] = None
    is_featured: Optional[bool] = None
    department: Optional[str] = None
    published_date: Optional[str] = None
    summary: Optional[str] = None
    full_content: Optional[str] = None
    target_audience: Optional[str] = None


# ---------- FAQ Schemas ----------

class FaqCreateRequest(BaseModel):
    intent_name: str = Field(..., min_length=2, max_length=80)
    category: str = "General Information"
    language: LangCode = "EN"
    question_text: str = Field(..., min_length=3)
    answer_text: str = Field(..., min_length=3)
    default_open: bool = False
    is_shortcut: bool = False


class FaqUpdateRequest(BaseModel):
    category: Optional[str] = None
    question_text: Optional[str] = None
    answer_text: Optional[str] = None
    default_open: Optional[bool] = None
    is_shortcut: Optional[bool] = None
