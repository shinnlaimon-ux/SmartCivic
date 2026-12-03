def _initials(name: str) -> str:
    parts = [p for p in (name or "").strip().split() if p]
    if not parts:
        return "SC"
    if len(parts) == 1:
        return parts[0][:2].upper()
    return (parts[0][0] + parts[-1][0]).upper()


def _short_name(name: str) -> str:
    parts = [p for p in (name or "").strip().split() if p]
    if not parts:
        return "User"
    if len(parts) == 1:
        return parts[0]
    return f"{parts[0][0]}. {' '.join(parts[1:])}"


def serialize_citizen(c) -> dict:
    parts = [p for p in c.full_name.strip().split() if p]
    return {
        "citizen_id": c.citizen_id,
        "username": c.username,
        "full_name": c.full_name,
        "first_name": parts[0] if parts else c.full_name,
        "initials": _initials(c.full_name),
        "phone_number": c.phone_number,
        "email": c.email,
        "preferred_language": c.preferred_language.lower(),
        "ward_location": c.ward_location or "",
        "email_updates": bool(c.email_updates),
        "sms_updates": bool(c.sms_updates),
        "registered_time": c.registered_time.isoformat() if c.registered_time else "",
    }


def serialize_staff(s) -> dict:
    parts = [p for p in s.officer_name.strip().split() if p]
    dept_name = s.category.department_name if s.category else "General Ward Administration"
    return {
        "staff_id": s.staff_id,
        "staff_code": s.staff_code,
        "category_id": s.category_id,
        "username": s.username,
        "officer_name": s.officer_name,
        "full_name": s.officer_name,
        "first_name": parts[0] if parts else s.officer_name,
        "short_name": _short_name(s.officer_name),
        "initials": _initials(s.officer_name),
        "email": s.email,
        "phone_number": s.phone_number or "",
        "department": dept_name,
        "designation": s.designation,
        "tier_level": s.tier_level,
        "new_complaint_alerts": bool(s.new_complaint_alerts),
        "preferred_language": s.preferred_language.lower(),
    }


def serialize_grievance(g) -> dict:
    created_label = (
        g.created_time.strftime("%d %b %Y").lstrip("0") if g.created_time else "Today"
    )
    updated_label = (
        g.updated_time.strftime("%d %b %Y").lstrip("0") if g.updated_time else "Today"
    )
    officer_dict = None
    if g.staff_officer:
        officer_dict = {
            "staff_id": g.staff_officer.staff_id,
            "staff_code": g.staff_officer.staff_code,
            "name": g.staff_officer.officer_name,
            "short_name": _short_name(g.staff_officer.officer_name),
            "department": (
                g.staff_officer.category.department_name
                if g.staff_officer.category
                else ""
            ),
        }

    return {
        "id": g.tracking_id,
        "tracking_id": g.tracking_id,
        "citizen_id": g.citizen_id,
        "category_id": g.category_id,
        "category": g.category.category_name if g.category else "Other",
        "staff_id": g.staff_id,
        "title": g.title,
        "description": g.description,
        "ward_location": g.ward_location,
        "location": g.ward_location or "Not specified",
        "status": g.ui_status,
        "db_status": g.status,
        "priority": g.priority,
        "officer_tier": g.officer_tier,
        "sla_hours": g.category.sla_hours if g.category else 72,
        "submitted_at": g.created_time.isoformat() if g.created_time else "",
        "submitted_label": created_label,
        "updated_at": g.updated_time.isoformat() if g.updated_time else "",
        "updated_label": updated_label,
        "citizen": {
            "citizen_id": g.citizen.citizen_id if g.citizen else g.citizen_id,
            "name": g.citizen.full_name if g.citizen else "Citizen",
            "short_name": _short_name(g.citizen.full_name) if g.citizen else "Citizen",
            "contact": (
                g.citizen.phone_number or g.citizen.email
                if g.citizen
                else ""
            ),
        },
        "assigned_officer": officer_dict,
        "linked_complaints_count": len(g.linked_complaints or []),
        "internal_remark": g.internal_remark or "",
        "staff_response": g.staff_response or "",
        "timeline": [
            {
                "step_id": step.step_id,
                "stage": step.stage,
                "timestamp": step.timestamp_label,
                "note": step.note,
                "completed": bool(step.completed),
            }
            for step in (g.timeline_steps or [])
        ],
    }


def serialize_announcement(a) -> dict:
    return {
        "id": a.announcement_id,
        "title": a.title,
        "short_title": a.short_title,
        "category": a.category,
        "status": a.status,
        "is_featured": bool(a.is_featured),
        "department": a.department,
        "published_date": a.published_date,
        "summary": a.summary,
        "full_content": a.full_content,
        "target_audience": a.target_audience,
        "created_by_staff_id": a.created_by_staff_id,
    }
