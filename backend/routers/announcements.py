from datetime import datetime, timezone
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from core.security import get_optional_current_user, require_staff
from database import get_db
from models import Announcement, StaffOfficer
from schemas import AnnouncementCreateRequest, AnnouncementUpdateRequest
from serializers import serialize_announcement

router = APIRouter(prefix="/api/announcements", tags=["Announcements"])


@router.get("")
def list_announcements(
    principal: Optional[dict] = Depends(get_optional_current_user),
    db: Session = Depends(get_db),
):
    query = db.query(Announcement)
    if not principal or principal["role"] != "staff":
        query = query.filter(Announcement.status == "Published")
    items = query.order_by(Announcement.created_time.desc()).all()
    return [serialize_announcement(a) for a in items]


@router.post("", status_code=status.HTTP_201_CREATED)
def create_announcement(
    payload: AnnouncementCreateRequest,
    staff: StaffOfficer = Depends(require_staff),
    db: Session = Depends(get_db),
):
    seq = db.query(Announcement).count() + 1
    ann_id = f"ANN-2026-{seq:03d}"
    while db.query(Announcement).filter(Announcement.announcement_id == ann_id).first():
        seq += 1
        ann_id = f"ANN-2026-{seq:03d}"

    pub_date = (
        payload.published_date
        or datetime.now(timezone.utc).strftime("%d %b %Y").lstrip("0")
        if payload.status == "Published"
        else "—"
    )

    ann = Announcement(
        announcement_id=ann_id,
        title=payload.title.strip(),
        short_title=payload.title.strip()[:28],
        category=payload.category.strip(),
        status=payload.status,
        is_featured=payload.is_featured,
        department=payload.department.strip() or "Ward Office",
        published_date=pub_date,
        summary=(payload.summary.strip() or payload.full_content.strip()[:100]),
        full_content=payload.full_content.strip(),
        target_audience=payload.target_audience,
        created_by_staff_id=staff.staff_id,
    )
    db.add(ann)
    db.commit()
    db.refresh(ann)
    return serialize_announcement(ann)


@router.put("/{announcement_id}")
def update_announcement(
    announcement_id: str,
    payload: AnnouncementUpdateRequest,
    _staff: StaffOfficer = Depends(require_staff),
    db: Session = Depends(get_db),
):
    ann = (
        db.query(Announcement)
        .filter(Announcement.announcement_id == announcement_id)
        .first()
    )
    if not ann:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Announcement not found.",
        )

    if payload.title is not None and payload.title.strip():
        ann.title = payload.title.strip()
        ann.short_title = payload.title.strip()[:28]
    if payload.category is not None:
        ann.category = payload.category.strip()
    if payload.status is not None:
        ann.status = payload.status
        if payload.status == "Published" and ann.published_date == "—":
            ann.published_date = datetime.now(timezone.utc).strftime("%d %b %Y").lstrip("0")
        elif payload.status == "Draft":
            ann.published_date = "—"
    if payload.is_featured is not None:
        ann.is_featured = payload.is_featured
    if payload.department is not None:
        ann.department = payload.department.strip()
    if payload.published_date is not None:
        ann.published_date = payload.published_date
    if payload.summary is not None:
        ann.summary = payload.summary.strip()
    if payload.full_content is not None:
        ann.full_content = payload.full_content.strip()
    if payload.target_audience is not None:
        ann.target_audience = payload.target_audience

    db.commit()
    db.refresh(ann)
    return serialize_announcement(ann)


@router.delete("/{announcement_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_announcement(
    announcement_id: str,
    _staff: StaffOfficer = Depends(require_staff),
    db: Session = Depends(get_db),
):
    ann = (
        db.query(Announcement)
        .filter(Announcement.announcement_id == announcement_id)
        .first()
    )
    if not ann:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Announcement not found.",
        )
    db.delete(ann)
    db.commit()
    return None
