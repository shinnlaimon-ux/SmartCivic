from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session, joinedload

from core.security import get_current_user, require_citizen, require_staff
from database import get_db
from models import (
    Citizen,
    Grievance,
    GrievanceTimeline,
    ServiceCategory,
    StaffOfficer,
)
from schemas import (
    ComplaintCreateRequest,
    ComplaintNoteRequest,
    ComplaintStaffUpdateRequest,
)
from serializers import serialize_grievance

router = APIRouter(prefix="/api/complaints", tags=["Complaints"])

UI_TO_DB_STATUS = {
    "Submitted": "Open",
    "Under Review": "Open",
    "In Progress": "In Progress",
    "Overdue": "Overdue",
    "Resolved": "Resolved",
    "Rejected": "Resolved",
}


def _now_label() -> str:
    return datetime.now(timezone.utc).strftime("%d %b, %H:%M").lstrip("0")


def _load_grievance(db: Session, tracking_id: str) -> Grievance:
    grievance = (
        db.query(Grievance)
        .options(
            joinedload(Grievance.citizen),
            joinedload(Grievance.category),
            joinedload(Grievance.staff_officer).joinedload(StaffOfficer.category),
            joinedload(Grievance.linked_complaints),
            joinedload(Grievance.timeline_steps),
        )
        .filter(Grievance.tracking_id == tracking_id)
        .first()
    )
    if not grievance:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Complaint {tracking_id} not found.",
        )
    return grievance


@router.get("")
def list_complaints(
    assigned_only: bool = Query(default=False),
    principal: dict = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = db.query(Grievance).options(
        joinedload(Grievance.citizen),
        joinedload(Grievance.category),
        joinedload(Grievance.staff_officer).joinedload(StaffOfficer.category),
        joinedload(Grievance.linked_complaints),
        joinedload(Grievance.timeline_steps),
    )

    if principal["role"] == "citizen":
        citizen: Citizen = principal["user"]
        query = query.filter(Grievance.citizen_id == citizen.citizen_id)
    elif assigned_only:
        staff: StaffOfficer = principal["user"]
        query = query.filter(Grievance.staff_id == staff.staff_id)

    items = query.order_by(Grievance.created_time.desc()).all()
    return [serialize_grievance(g) for g in items]


@router.get("/{tracking_id}")
def get_complaint(
    tracking_id: str,
    principal: dict = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    grievance = _load_grievance(db, tracking_id)
    if principal["role"] == "citizen":
        citizen: Citizen = principal["user"]
        if grievance.citizen_id != citizen.citizen_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You can only view complaints you submitted.",
            )
    return serialize_grievance(grievance)


@router.post("", status_code=status.HTTP_201_CREATED)
def create_complaint(
    payload: ComplaintCreateRequest,
    citizen: Citizen = Depends(require_citizen),
    db: Session = Depends(get_db),
):
    category = None
    if payload.category_id:
        category = (
            db.query(ServiceCategory)
            .filter(ServiceCategory.category_id == payload.category_id)
            .first()
        )
    elif payload.category:
        category = (
            db.query(ServiceCategory)
            .filter(ServiceCategory.category_name == payload.category)
            .first()
        )
    if not category:
        category = db.query(ServiceCategory).order_by(ServiceCategory.category_id).first()
    if not category:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid service category.",
        )

    existing_count = db.query(Grievance).count()
    seq = 420 + existing_count
    tracking_id = f"SC-2026-{seq:05d}"
    while db.query(Grievance).filter(Grievance.tracking_id == tracking_id).first():
        seq += 1
        tracking_id = f"SC-2026-{seq:05d}"

    grievance = Grievance(
        tracking_id=tracking_id,
        citizen_id=citizen.citizen_id,
        category_id=category.category_id,
        staff_id=None,
        title=payload.title.strip(),
        description=payload.description.strip(),
        ward_location=payload.ward_location.strip(),
        status="Open",
        ui_status="Submitted",
        priority=payload.priority,
        officer_tier=1,
        staff_response="Complaint received and queued for ward review.",
    )
    db.add(grievance)
    db.flush()

    db.add(
        GrievanceTimeline(
            tracking_id=tracking_id,
            stage="Submitted",
            timestamp_label=_now_label(),
            note="Registered by citizen via portal",
            completed=True,
        )
    )
    db.commit()

    return serialize_grievance(_load_grievance(db, tracking_id))


@router.post("/{tracking_id}/notes")
def add_citizen_note(
    tracking_id: str,
    payload: ComplaintNoteRequest,
    citizen: Citizen = Depends(require_citizen),
    db: Session = Depends(get_db),
):
    grievance = _load_grievance(db, tracking_id)
    if grievance.citizen_id != citizen.citizen_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only update complaints you submitted.",
        )

    if payload.reopen:
        grievance.status = "Open"
        grievance.ui_status = "Under Review"

    db.add(
        GrievanceTimeline(
            tracking_id=tracking_id,
            stage="Reopened by Citizen" if payload.reopen else "Citizen Information Added",
            timestamp_label=_now_label(),
            note=payload.note.strip(),
            completed=True,
        )
    )
    db.commit()
    return serialize_grievance(_load_grievance(db, tracking_id))


@router.put("/{tracking_id}")
def update_complaint_by_staff(
    tracking_id: str,
    payload: ComplaintStaffUpdateRequest,
    staff: StaffOfficer = Depends(require_staff),
    db: Session = Depends(get_db),
):
    grievance = _load_grievance(db, tracking_id)

    if payload.staff_id is not None:
        if payload.staff_id == 0:
            grievance.staff_id = None
        else:
            officer = (
                db.query(StaffOfficer)
                .filter(StaffOfficer.staff_id == payload.staff_id)
                .first()
            )
            if not officer:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Assigned staff officer not found.",
                )
            grievance.staff_id = officer.staff_id
    elif grievance.staff_id is None:
        grievance.staff_id = staff.staff_id

    if payload.priority is not None:
        grievance.priority = payload.priority
    if payload.internal_remark is not None:
        grievance.internal_remark = payload.internal_remark
    if payload.staff_response is not None:
        grievance.staff_response = payload.staff_response

    if payload.ui_status is not None:
        grievance.ui_status = payload.ui_status
        grievance.status = UI_TO_DB_STATUS.get(payload.ui_status, "Open")
        if payload.ui_status == "Overdue":
            grievance.officer_tier = max(2, grievance.officer_tier + 1)

    stage_label = payload.ui_status or "Updated by Staff"
    note_text = payload.timeline_note or payload.staff_response or payload.internal_remark or ""
    if payload.ui_status is not None or payload.timeline_note:
        db.add(
            GrievanceTimeline(
                tracking_id=tracking_id,
                stage=stage_label,
                timestamp_label=_now_label(),
                note=note_text,
                completed=True,
            )
        )

    db.commit()
    return serialize_grievance(_load_grievance(db, tracking_id))


@router.delete("/{tracking_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_complaint(
    tracking_id: str,
    _staff: StaffOfficer = Depends(require_staff),
    db: Session = Depends(get_db),
):
    grievance = (
        db.query(Grievance).filter(Grievance.tracking_id == tracking_id).first()
    )
    if not grievance:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Complaint {tracking_id} not found.",
        )
    db.delete(grievance)
    db.commit()
    return None
