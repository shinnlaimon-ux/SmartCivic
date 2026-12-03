from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import or_
from sqlalchemy.orm import Session

from core.security import (
    create_access_token,
    get_current_user,
    hash_password,
    verify_password,
)
from database import get_db
from models import Citizen, ServiceCategory, StaffOfficer
from schemas import (
    AuthResponse,
    LoginRequest,
    ProfileUpdateRequest,
    RegisterRequest,
)
from serializers import serialize_citizen, serialize_staff

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


def _normalize_lang(val: str) -> str:
    upper = (val or "EN").strip().upper()
    return upper if upper in ("EN", "HI", "PA") else "EN"


@router.post(
    "/register",
    response_model=AuthResponse,
    status_code=status.HTTP_201_CREATED,
)
def register(payload: RegisterRequest, db: Session = Depends(get_db)):
    username = payload.username.strip()
    email = payload.email.strip() if payload.email else None
    phone = payload.phone_number.strip()
    lang = _normalize_lang(payload.preferred_language)

    if payload.account_type == "citizen":
        existing = (
            db.query(Citizen)
            .filter(
                or_(
                    Citizen.username == username,
                    Citizen.phone_number == phone,
                    *( [Citizen.email == email] if email else [] ),
                )
            )
            .first()
        )
        if existing:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="An account with this username, phone number, or email already exists.",
            )

        citizen = Citizen(
            username=username,
            full_name=payload.full_name.strip(),
            phone_number=phone,
            email=email,
            password_hash=hash_password(payload.password),
            preferred_language=lang,
            ward_location=(payload.ward_location or "").strip() or None,
        )
        db.add(citizen)
        db.commit()
        db.refresh(citizen)

        token = create_access_token(citizen.citizen_id, "citizen", citizen.username)
        return AuthResponse(
            access_token=token,
            account_type="citizen",
            user=serialize_citizen(citizen),
        )

    # Staff registration
    staff_email = email or f"{username}@ward.gov.in"
    existing_staff = (
        db.query(StaffOfficer)
        .filter(
            or_(
                StaffOfficer.username == username,
                StaffOfficer.email == staff_email,
            )
        )
        .first()
    )
    if existing_staff:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A staff officer with this username or email already exists.",
        )

    category = None
    if payload.category_id:
        category = (
            db.query(ServiceCategory)
            .filter(ServiceCategory.category_id == payload.category_id)
            .first()
        )
    if not category:
        category = db.query(ServiceCategory).order_by(ServiceCategory.category_id).first()
    if not category:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No service category available.",
        )

    next_count = db.query(StaffOfficer).count() + 143
    staff_code = (payload.staff_code or "").strip() or f"STF-0{next_count}"
    if db.query(StaffOfficer).filter(StaffOfficer.staff_code == staff_code).first():
        staff_code = f"STF-{next_count}-{username[:3].upper()}"

    staff = StaffOfficer(
        staff_code=staff_code,
        category_id=category.category_id,
        username=username,
        officer_name=payload.full_name.strip(),
        email=staff_email,
        phone_number=phone,
        designation=(payload.designation or "Ward Officer").strip(),
        password_hash=hash_password(payload.password),
        tier_level=1,
        preferred_language=lang,
    )
    db.add(staff)
    db.commit()
    db.refresh(staff)

    token = create_access_token(staff.staff_id, "staff", staff.username)
    return AuthResponse(
        access_token=token,
        account_type="staff",
        user=serialize_staff(staff),
    )


@router.post("/login", response_model=AuthResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    identifier = payload.username.strip()

    if payload.account_type == "citizen":
        citizen = (
            db.query(Citizen)
            .filter(
                or_(
                    Citizen.username == identifier,
                    Citizen.email == identifier,
                    Citizen.phone_number == identifier,
                )
            )
            .first()
        )
        if not citizen or not verify_password(payload.password, citizen.password_hash):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid username or password.",
            )
        token = create_access_token(citizen.citizen_id, "citizen", citizen.username)
        return AuthResponse(
            access_token=token,
            account_type="citizen",
            user=serialize_citizen(citizen),
        )

    staff = (
        db.query(StaffOfficer)
        .filter(
            or_(
                StaffOfficer.username == identifier,
                StaffOfficer.email == identifier,
                StaffOfficer.staff_code == identifier,
            )
        )
        .first()
    )
    if not staff or not verify_password(payload.password, staff.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username or password.",
        )
    token = create_access_token(staff.staff_id, "staff", staff.username)
    return AuthResponse(
        access_token=token,
        account_type="staff",
        user=serialize_staff(staff),
    )


@router.get("/me")
def get_me(principal: dict = Depends(get_current_user)):
    if principal["role"] == "citizen":
        return {
            "account_type": "citizen",
            "user": serialize_citizen(principal["user"]),
        }
    return {
        "account_type": "staff",
        "user": serialize_staff(principal["user"]),
    }


@router.put("/profile")
def update_profile(
    payload: ProfileUpdateRequest,
    principal: dict = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if principal["role"] == "citizen":
        citizen = principal["user"]
        if payload.full_name is not None and payload.full_name.strip():
            citizen.full_name = payload.full_name.strip()
        if payload.email is not None:
            citizen.email = payload.email.strip() or None
        if payload.phone_number is not None and payload.phone_number.strip():
            citizen.phone_number = payload.phone_number.strip()
        if payload.preferred_language is not None:
            citizen.preferred_language = _normalize_lang(payload.preferred_language)
        if payload.ward_location is not None:
            citizen.ward_location = payload.ward_location.strip() or None
        if payload.email_updates is not None:
            citizen.email_updates = payload.email_updates
        if payload.sms_updates is not None:
            citizen.sms_updates = payload.sms_updates
        db.commit()
        db.refresh(citizen)
        return {"account_type": "citizen", "user": serialize_citizen(citizen)}

    staff = principal["user"]
    if payload.full_name is not None and payload.full_name.strip():
        staff.officer_name = payload.full_name.strip()
    if payload.email is not None and payload.email.strip():
        staff.email = payload.email.strip()
    if payload.phone_number is not None:
        staff.phone_number = payload.phone_number.strip()
    if payload.designation is not None and payload.designation.strip():
        staff.designation = payload.designation.strip()
    if payload.preferred_language is not None:
        staff.preferred_language = _normalize_lang(payload.preferred_language)
    if payload.new_complaint_alerts is not None:
        staff.new_complaint_alerts = payload.new_complaint_alerts
    db.commit()
    db.refresh(staff)
    return {"account_type": "staff", "user": serialize_staff(staff)}
