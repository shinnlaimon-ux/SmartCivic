from collections import OrderedDict
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from core.security import require_staff
from database import get_db
from models import FAQ, StaffOfficer
from schemas import FaqCreateRequest, FaqUpdateRequest

router = APIRouter(prefix="/api/faqs", tags=["FAQs"])


@router.get("")
def list_faqs(db: Session = Depends(get_db)):
    rows = db.query(FAQ).order_by(FAQ.faq_id).all()
    grouped = OrderedDict()

    for row in rows:
        if row.intent_name not in grouped:
            grouped[row.intent_name] = {
                "id": f"FAQ-{row.faq_id:03d}",
                "faq_id": row.faq_id,
                "intent_name": row.intent_name,
                "category": row.category,
                "default_open": bool(row.default_open),
                "is_shortcut": bool(row.is_shortcut),
                "translations": {},
            }
        grouped[row.intent_name]["translations"][row.language.lower()] = {
            "question": row.question_text,
            "answer": row.answer_text,
        }

    return list(grouped.values())


@router.post("", status_code=status.HTTP_201_CREATED)
def create_faq(
    payload: FaqCreateRequest,
    _staff: StaffOfficer = Depends(require_staff),
    db: Session = Depends(get_db),
):
    existing = (
        db.query(FAQ)
        .filter(
            FAQ.intent_name == payload.intent_name.strip(),
            FAQ.language == payload.language,
        )
        .first()
    )
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="FAQ entry for this intent and language already exists.",
        )

    faq = FAQ(
        intent_name=payload.intent_name.strip(),
        category=payload.category.strip(),
        language=payload.language,
        question_text=payload.question_text.strip(),
        answer_text=payload.answer_text.strip(),
        default_open=payload.default_open,
        is_shortcut=payload.is_shortcut,
    )
    db.add(faq)
    db.commit()
    db.refresh(faq)
    return {
        "faq_id": faq.faq_id,
        "intent_name": faq.intent_name,
        "category": faq.category,
        "language": faq.language,
        "question_text": faq.question_text,
        "answer_text": faq.answer_text,
    }


@router.put("/{faq_id}")
def update_faq(
    faq_id: int,
    payload: FaqUpdateRequest,
    _staff: StaffOfficer = Depends(require_staff),
    db: Session = Depends(get_db),
):
    faq = db.query(FAQ).filter(FAQ.faq_id == faq_id).first()
    if not faq:
        raise HTTPException(status_code=404, detail="FAQ not found.")

    if payload.category is not None:
        faq.category = payload.category
    if payload.question_text is not None:
        faq.question_text = payload.question_text
    if payload.answer_text is not None:
        faq.answer_text = payload.answer_text
    if payload.default_open is not None:
        faq.default_open = payload.default_open
    if payload.is_shortcut is not None:
        faq.is_shortcut = payload.is_shortcut

    db.commit()
    db.refresh(faq)
    return {
        "faq_id": faq.faq_id,
        "intent_name": faq.intent_name,
        "category": faq.category,
        "language": faq.language,
        "question_text": faq.question_text,
        "answer_text": faq.answer_text,
    }


@router.delete("/{faq_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_faq(
    faq_id: int,
    _staff: StaffOfficer = Depends(require_staff),
    db: Session = Depends(get_db),
):
    faq = db.query(FAQ).filter(FAQ.faq_id == faq_id).first()
    if not faq:
        raise HTTPException(status_code=404, detail="FAQ not found.")
    db.delete(faq)
    db.commit()
    return None
