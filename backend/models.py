from datetime import datetime, timezone
from sqlalchemy import (
    Boolean,
    CheckConstraint,
    Column,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import relationship

from database import Base


def utcnow():
    return datetime.now(timezone.utc)


class Citizen(Base):
    """3.1 Citizen — Registered portal residents who submit and track grievances."""

    __tablename__ = "citizens"

    citizen_id = Column(Integer, primary_key=True, autoincrement=True)
    username = Column(String(80), unique=True, nullable=False, index=True)
    full_name = Column(String(120), nullable=False)
    phone_number = Column(String(20), unique=True, nullable=False)
    email = Column(String(150), unique=True, nullable=True)
    password_hash = Column(String(256), nullable=False)
    preferred_language = Column(
        String(5),
        CheckConstraint("preferred_language IN ('EN', 'HI', 'PA')"),
        nullable=False,
        default="EN",
    )
    ward_location = Column(String(100), nullable=True)
    email_updates = Column(Boolean, nullable=False, default=True)
    sms_updates = Column(Boolean, nullable=False, default=True)
    registered_time = Column(DateTime(timezone=True), nullable=False, default=utcnow)

    grievances = relationship("Grievance", back_populates="citizen")
    linked_complaints = relationship("LinkedComplaint", back_populates="citizen")


class ServiceCategory(Base):
    """3.2 Service Category — Municipal service domains, department queues, and SLA hours."""

    __tablename__ = "service_categories"

    category_id = Column(Integer, primary_key=True, autoincrement=True)
    category_name = Column(String(100), unique=True, nullable=False)
    short_label = Column(String(50), nullable=False)
    department_name = Column(String(150), nullable=False)
    sla_hours = Column(
        Integer,
        CheckConstraint("sla_hours > 0"),
        nullable=False,
    )

    staff_officers = relationship("StaffOfficer", back_populates="category")
    grievances = relationship("Grievance", back_populates="category")


class StaffOfficer(Base):
    """3.3 Staff Officer — Municipal officers managing assigned department queues."""

    __tablename__ = "staff_officers"

    staff_id = Column(Integer, primary_key=True, autoincrement=True)
    staff_code = Column(String(30), unique=True, nullable=False)
    category_id = Column(
        Integer,
        ForeignKey("service_categories.category_id"),
        nullable=False,
    )
    username = Column(String(80), unique=True, nullable=False, index=True)
    officer_name = Column(String(120), nullable=False)
    email = Column(String(150), unique=True, nullable=False)
    phone_number = Column(String(20), nullable=True)
    designation = Column(String(100), nullable=False, default="Ward Officer")
    password_hash = Column(String(256), nullable=False)
    tier_level = Column(Integer, nullable=False, default=1)
    new_complaint_alerts = Column(Boolean, nullable=False, default=True)
    preferred_language = Column(
        String(5),
        CheckConstraint("preferred_language IN ('EN', 'HI', 'PA')"),
        nullable=False,
        default="EN",
    )
    created_time = Column(DateTime(timezone=True), nullable=False, default=utcnow)

    category = relationship("ServiceCategory", back_populates="staff_officers")
    grievances = relationship("Grievance", back_populates="staff_officer")
    announcements = relationship("Announcement", back_populates="author")


class Grievance(Base):
    """3.4 Grievance — Central transactional record for citizen complaints."""

    __tablename__ = "grievances"

    tracking_id = Column(String(30), primary_key=True)
    citizen_id = Column(
        Integer,
        ForeignKey("citizens.citizen_id"),
        nullable=False,
    )
    category_id = Column(
        Integer,
        ForeignKey("service_categories.category_id"),
        nullable=False,
    )
    staff_id = Column(
        Integer,
        ForeignKey("staff_officers.staff_id"),
        nullable=True,
    )
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=False)
    ward_location = Column(String(100), nullable=True)
    status = Column(
        String(20),
        CheckConstraint("status IN ('Open', 'In Progress', 'Overdue', 'Resolved')"),
        nullable=False,
        default="Open",
    )
    ui_status = Column(String(30), nullable=False, default="Submitted")
    priority = Column(String(20), nullable=False, default="Medium")
    officer_tier = Column(Integer, nullable=False, default=1)
    internal_remark = Column(Text, nullable=False, default="")
    staff_response = Column(
        Text,
        nullable=False,
        default="Complaint received and queued for ward review.",
    )
    created_time = Column(DateTime(timezone=True), nullable=False, default=utcnow)
    updated_time = Column(
        DateTime(timezone=True),
        nullable=False,
        default=utcnow,
        onupdate=utcnow,
    )

    citizen = relationship("Citizen", back_populates="grievances")
    category = relationship("ServiceCategory", back_populates="grievances")
    staff_officer = relationship("StaffOfficer", back_populates="grievances")
    linked_complaints = relationship(
        "LinkedComplaint",
        back_populates="grievance",
        cascade="all, delete-orphan",
    )
    timeline_steps = relationship(
        "GrievanceTimeline",
        back_populates="grievance",
        cascade="all, delete-orphan",
        order_by="GrievanceTimeline.step_id",
    )


class GrievanceTimeline(Base):
    """Chronological progress steps for a Grievance."""

    __tablename__ = "grievance_timeline"

    step_id = Column(Integer, primary_key=True, autoincrement=True)
    tracking_id = Column(
        String(30),
        ForeignKey("grievances.tracking_id", ondelete="CASCADE"),
        nullable=False,
    )
    stage = Column(String(80), nullable=False)
    timestamp_label = Column(String(60), nullable=False)
    note = Column(Text, nullable=False, default="")
    completed = Column(Boolean, nullable=False, default=True)

    grievance = relationship("Grievance", back_populates="timeline_steps")


class LinkedComplaint(Base):
    """3.5 Linked Complaint — Duplicate reports merged into a master Grievance."""

    __tablename__ = "linked_complaints"

    link_id = Column(Integer, primary_key=True, autoincrement=True)
    tracking_id = Column(
        String(30),
        ForeignKey("grievances.tracking_id", ondelete="CASCADE"),
        nullable=False,
    )
    citizen_id = Column(
        Integer,
        ForeignKey("citizens.citizen_id"),
        nullable=True,
    )
    similarity_score = Column(Float, nullable=False)
    citizen_contact = Column(String(100), nullable=True)
    linked_time = Column(DateTime(timezone=True), nullable=False, default=utcnow)

    grievance = relationship("Grievance", back_populates="linked_complaints")
    citizen = relationship("Citizen", back_populates="linked_complaints")


class FAQ(Base):
    """3.6 FAQ Knowledge Base — Verified multilingual municipal procedures."""

    __tablename__ = "faqs"
    __table_args__ = (
        UniqueConstraint("intent_name", "language", name="uq_faq_intent_language"),
    )

    faq_id = Column(Integer, primary_key=True, autoincrement=True)
    intent_name = Column(String(80), nullable=False)
    category = Column(String(80), nullable=False, default="General Information")
    language = Column(
        String(5),
        CheckConstraint("language IN ('EN', 'HI', 'PA')"),
        nullable=False,
    )
    question_text = Column(Text, nullable=False)
    answer_text = Column(Text, nullable=False)
    default_open = Column(Boolean, nullable=False, default=False)
    is_shortcut = Column(Boolean, nullable=False, default=False)


class Announcement(Base):
    """Municipal Ward Announcements & News managed by Staff Officers."""

    __tablename__ = "announcements"

    announcement_id = Column(String(30), primary_key=True)
    title = Column(String(200), nullable=False)
    short_title = Column(String(80), nullable=False)
    category = Column(String(50), nullable=False)
    status = Column(
        String(20),
        CheckConstraint("status IN ('Draft', 'Published')"),
        nullable=False,
        default="Draft",
    )
    is_featured = Column(Boolean, nullable=False, default=False)
    department = Column(String(120), nullable=False, default="Ward Office")
    published_date = Column(String(40), nullable=False, default="—")
    summary = Column(Text, nullable=False)
    full_content = Column(Text, nullable=False)
    target_audience = Column(String(50), nullable=False, default="All citizens")
    created_by_staff_id = Column(
        Integer,
        ForeignKey("staff_officers.staff_id"),
        nullable=True,
    )
    created_time = Column(DateTime(timezone=True), nullable=False, default=utcnow)

    author = relationship("StaffOfficer", back_populates="announcements")
