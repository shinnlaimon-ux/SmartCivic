from collections import Counter
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session, joinedload

from core.security import require_staff
from database import get_db
from models import Grievance, ServiceCategory, StaffOfficer
from serializers import _short_name

router = APIRouter(prefix="/api", tags=["Dashboard & Config"])


@router.get("/config")
def get_config(db: Session = Depends(get_db)):
    categories = (
        db.query(ServiceCategory).order_by(ServiceCategory.category_id).all()
    )
    officers = (
        db.query(StaffOfficer)
        .options(joinedload(StaffOfficer.category))
        .order_by(StaffOfficer.staff_id)
        .all()
    )

    return {
        "serviceCategories": [
            {
                "categoryId": c.category_id,
                "categoryName": c.category_name,
                "shortLabel": c.short_label,
                "departmentName": c.department_name,
                "slaHours": c.sla_hours,
            }
            for c in categories
        ],
        "staffOfficers": [
            {
                "staffId": o.staff_id,
                "staffCode": o.staff_code,
                "categoryId": o.category_id,
                "officerName": o.officer_name,
                "shortName": _short_name(o.officer_name),
                "department": o.category.department_name if o.category else "",
                "designation": o.designation,
                "tierLevel": o.tier_level,
            }
            for o in officers
        ],
        "statuses": [
            {"key": "Submitted", "dbStatus": "Open", "badge": "sub"},
            {"key": "Under Review", "dbStatus": "Open", "badge": "rev"},
            {"key": "In Progress", "dbStatus": "In Progress", "badge": "prg"},
            {"key": "Overdue", "dbStatus": "Overdue", "badge": "rej"},
            {"key": "Resolved", "dbStatus": "Resolved", "badge": "res"},
            {"key": "Rejected", "dbStatus": "Resolved", "badge": "rej"},
        ],
        "priorities": ["High", "Medium", "Low"],
        "languages": [
            {"code": "en", "dbCode": "EN", "label": "English"},
            {"code": "hi", "dbCode": "HI", "label": "हिन्दी"},
            {"code": "pa", "dbCode": "PA", "label": "ਪੰਜਾਬੀ"},
        ],
        "faqCategories": [
            "All",
            "Complaint Registration",
            "Complaint Tracking",
            "Account and Profile",
            "Government Services",
            "General Information",
        ],
        "announcementCategories": [
            "All",
            "Water",
            "Roads",
            "Health",
            "Events",
            "Services",
        ],
        "targetAudiences": ["All citizens", "Ward 12", "Staff only"],
    }


@router.get("/dashboard/stats")
def get_dashboard_stats(
    staff: StaffOfficer = Depends(require_staff),
    db: Session = Depends(get_db),
):
    grievances = (
        db.query(Grievance).options(joinedload(Grievance.category)).all()
    )

    total = len(grievances)
    new_count = sum(1 for g in grievances if g.ui_status == "Submitted")
    pending = sum(
        1 for g in grievances if g.ui_status in ("Under Review", "Overdue")
    )
    in_progress = sum(1 for g in grievances if g.ui_status == "In Progress")
    resolved = sum(1 for g in grievances if g.ui_status == "Resolved")
    rejected = sum(1 for g in grievances if g.ui_status == "Rejected")
    assigned_to_me = sum(1 for g in grievances if g.staff_id == staff.staff_id)

    cat_counts = Counter(
        g.category.short_label if g.category else "Other" for g in grievances
    )
    max_cat = max(cat_counts.values(), default=1)
    by_category = [
        {
            "label": label,
            "count": count,
            "percentage": round((count / max_cat) * 100),
        }
        for label, count in cat_counts.most_common(5)
    ]

    status_counts = [
        ("Resolved", resolved),
        ("In Progress", in_progress),
        ("Pending", new_count + pending),
        ("Rejected", rejected),
    ]
    max_status = max((c for _, c in status_counts), default=1) or 1
    status_distribution = [
        {
            "label": label,
            "count": count,
            "percentage": round((count / max_status) * 100) if count else 0,
        }
        for label, count in status_counts
    ]

    priority_overview = {
        "High": sum(1 for g in grievances if g.priority == "High"),
        "Medium": sum(1 for g in grievances if g.priority == "Medium"),
        "Low": sum(1 for g in grievances if g.priority == "Low"),
    }

    month_counts = Counter(
        g.created_time.strftime("%b") for g in grievances if g.created_time
    )
    six_month_trend = [
        {"month": m, "count": month_counts.get(m, 0)}
        for m in ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
    ]

    return {
        "kpis": {
            "total": total,
            "newCount": new_count,
            "pending": pending,
            "inProgress": in_progress,
            "resolved": resolved,
            "assignedToMe": assigned_to_me,
        },
        "byCategory": by_category,
        "statusDistribution": status_distribution,
        "sixMonthTrend": six_month_trend,
        "priorityOverview": priority_overview,
    }
