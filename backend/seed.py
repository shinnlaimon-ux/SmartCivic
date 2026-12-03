from datetime import datetime, timedelta, timezone
from sqlalchemy.orm import Session

from core.security import hash_password
from models import (
    Announcement,
    Citizen,
    FAQ,
    Grievance,
    GrievanceTimeline,
    LinkedComplaint,
    ServiceCategory,
    StaffOfficer,
)


def seed_database(db: Session):
    if db.query(ServiceCategory).count() > 0:
        return

    now = datetime.now(timezone.utc)

    categories = [
        ServiceCategory(
            category_name="Water Supply",
            short_label="Water",
            department_name="Water Supply & Sewerage Department",
            sla_hours=24,
        ),
        ServiceCategory(
            category_name="Streetlight",
            short_label="Electricity",
            department_name="Electrical & Streetlight Department",
            sla_hours=48,
        ),
        ServiceCategory(
            category_name="Garbage Collection",
            short_label="Sanitation",
            department_name="Sanitation & Waste Management Department",
            sla_hours=24,
        ),
        ServiceCategory(
            category_name="Property Tax",
            short_label="Property Tax",
            department_name="Property Tax & Revenue Department",
            sla_hours=96,
        ),
        ServiceCategory(
            category_name="Birth and Death Certificates",
            short_label="Certificates",
            department_name="Civil Registration Department",
            sla_hours=120,
        ),
        ServiceCategory(
            category_name="Roads and Infrastructure",
            short_label="Roads",
            department_name="Public Works & Roads Department",
            sla_hours=72,
        ),
        ServiceCategory(
            category_name="Public Safety",
            short_label="Safety",
            department_name="Municipal Safety & Parks Department",
            sla_hours=48,
        ),
    ]
    db.add_all(categories)
    db.flush()

    cat_by_name = {c.category_name: c for c in categories}

    # Citizens
    gurpreet = Citizen(
        username="gurpreet",
        full_name="Gurpreet Singh",
        phone_number="+91 98765 43210",
        email="gurpreet@example.com",
        password_hash=hash_password("password123"),
        preferred_language="EN",
        ward_location="Model Town, Ward 12, Ludhiana",
    )
    sunita = Citizen(
        username="sunita",
        full_name="Sunita Devi",
        phone_number="+91 98140 22319",
        email="sunita@example.com",
        password_hash=hash_password("password123"),
        preferred_language="HI",
        ward_location="Block C, Ward 12, Ludhiana",
    )
    db.add_all([gurpreet, sunita])
    db.flush()

    # Staff Officers
    ravinder = StaffOfficer(
        staff_code="STF-0142",
        category_id=cat_by_name["Streetlight"].category_id,
        username="ravinder",
        officer_name="Ravinder Kaur",
        email="r.kaur@ward.gov.in",
        phone_number="+91 98100 10142",
        designation="Ward Officer",
        password_hash=hash_password("password123"),
        tier_level=1,
        preferred_language="EN",
    )
    aman = StaffOfficer(
        staff_code="STF-0188",
        category_id=cat_by_name["Water Supply"].category_id,
        username="aman",
        officer_name="Aman Sharma",
        email="a.sharma@ward.gov.in",
        phone_number="+91 98100 10188",
        designation="Junior Engineer",
        password_hash=hash_password("password123"),
        tier_level=2,
        preferred_language="EN",
    )
    harpreet = StaffOfficer(
        staff_code="STF-0205",
        category_id=cat_by_name["Property Tax"].category_id,
        username="harpreet",
        officer_name="Harpreet Gill",
        email="h.gill@ward.gov.in",
        phone_number="+91 98100 10205",
        designation="Revenue Inspector",
        password_hash=hash_password("password123"),
        tier_level=1,
        preferred_language="PA",
    )
    db.add_all([ravinder, aman, harpreet])
    db.flush()

    # Grievances
    grievances = [
        Grievance(
            tracking_id="SC-2026-00418",
            citizen_id=gurpreet.citizen_id,
            category_id=cat_by_name["Public Safety"].category_id,
            staff_id=None,
            title="Broken bench in park",
            description="Wooden slats on the main park bench near gate 2 are broken and have exposed nails.",
            ward_location="Model Town Park, Gate 2, Ward 12",
            status="Open",
            ui_status="Submitted",
            priority="Low",
            officer_tier=1,
            staff_response="Complaint received and queued for ward inspection.",
            created_time=now - timedelta(hours=4),
            updated_time=now - timedelta(hours=4),
        ),
        Grievance(
            tracking_id="SC-2026-00417",
            citizen_id=sunita.citizen_id,
            category_id=cat_by_name["Water Supply"].category_id,
            staff_id=ravinder.staff_id,
            title="Burst pipe, Block C",
            description="Burst pipe near Block C, water leaking since morning and flooding the lane.",
            ward_location="Block C, Model Town, Ward 12",
            status="Open",
            ui_status="Under Review",
            priority="High",
            officer_tier=1,
            internal_remark="High-priority leak verified by ward supervisor. Dispatching crew.",
            staff_response="Water supply inspection team is reviewing the main valve shutdown window.",
            created_time=now - timedelta(days=1),
            updated_time=now - timedelta(hours=6),
        ),
        Grievance(
            tracking_id="SC-2026-00412",
            citizen_id=gurpreet.citizen_id,
            category_id=cat_by_name["Streetlight"].category_id,
            staff_id=ravinder.staff_id,
            title="Streetlight not working",
            description="Light near the park gate has been off for a week. The road is unsafe after dark.",
            ward_location="Model Town, Ludhiana",
            status="In Progress",
            ui_status="In Progress",
            priority="Medium",
            officer_tier=1,
            internal_remark="Replacement LED fixture issued from central store.",
            staff_response="Technician visit booked. We will update you after repair.",
            created_time=now - timedelta(days=18),
            updated_time=now - timedelta(days=2),
        ),
        Grievance(
            tracking_id="SC-2026-00397",
            citizen_id=gurpreet.citizen_id,
            category_id=cat_by_name["Water Supply"].category_id,
            staff_id=aman.staff_id,
            title="No water supply, Block C",
            description="Low water pressure and zero morning supply in Block C lanes 4 and 5.",
            ward_location="Block C, Lane 4, Ward 12",
            status="Open",
            ui_status="Under Review",
            priority="High",
            officer_tier=2,
            internal_remark="Escalated to Tier 2 due to SLA threshold.",
            staff_response="Checking booster pump pressure schedule for Block C.",
            created_time=now - timedelta(days=20),
            updated_time=now - timedelta(days=2),
        ),
        Grievance(
            tracking_id="SC-2026-00371",
            citizen_id=gurpreet.citizen_id,
            category_id=cat_by_name["Garbage Collection"].category_id,
            staff_id=ravinder.staff_id,
            title="Garbage not collected",
            description="Door-to-door garbage collection van missed Sarabha Nagar Lane 3 for four days.",
            ward_location="Sarabha Nagar, Lane 3",
            status="Resolved",
            ui_status="Resolved",
            priority="Low",
            officer_tier=1,
            internal_remark="Route supervisor reassigned spare collection tipper.",
            staff_response="Sanitation crew cleared the lane and restored daily morning pickup.",
            created_time=now - timedelta(days=34),
            updated_time=now - timedelta(days=27),
        ),
        Grievance(
            tracking_id="SC-2026-00355",
            citizen_id=gurpreet.citizen_id,
            category_id=cat_by_name["Roads and Infrastructure"].category_id,
            staff_id=aman.staff_id,
            title="Pothole near school gate",
            description="Deep pothole outside the primary school gate causes waterlogging during rain.",
            ward_location="Civil Lines, Ward 10",
            status="Resolved",
            ui_status="Rejected",
            priority="Medium",
            officer_tier=1,
            internal_remark="Stretch falls under State PWD highway jurisdiction.",
            staff_response="This road stretch is maintained by State PWD; forwarded reference PWD-2026-881.",
            created_time=now - timedelta(days=42),
            updated_time=now - timedelta(days=38),
        ),
    ]
    db.add_all(grievances)
    db.flush()

    timeline_rows = [
        GrievanceTimeline(
            tracking_id="SC-2026-00418",
            stage="Submitted",
            timestamp_label="Today",
            note="Registered by citizen via portal",
            completed=True,
        ),
        GrievanceTimeline(
            tracking_id="SC-2026-00417",
            stage="Submitted",
            timestamp_label="Yesterday",
            note="Reported by Block C resident",
            completed=True,
        ),
        GrievanceTimeline(
            tracking_id="SC-2026-00417",
            stage="Under Review",
            timestamp_label="Today",
            note="Assigned to R. Kaur · 2 duplicate reports linked",
            completed=True,
        ),
        GrievanceTimeline(
            tracking_id="SC-2026-00412",
            stage="Submitted",
            timestamp_label="18 days ago",
            note="",
            completed=True,
        ),
        GrievanceTimeline(
            tracking_id="SC-2026-00412",
            stage="Under Review",
            timestamp_label="16 days ago",
            note="Verified location",
            completed=True,
        ),
        GrievanceTimeline(
            tracking_id="SC-2026-00412",
            stage="In Progress",
            timestamp_label="2 days ago",
            note="Technician booked",
            completed=True,
        ),
        GrievanceTimeline(
            tracking_id="SC-2026-00397",
            stage="Submitted",
            timestamp_label="20 days ago",
            note="",
            completed=True,
        ),
        GrievanceTimeline(
            tracking_id="SC-2026-00397",
            stage="Under Review",
            timestamp_label="19 days ago",
            note="Assigned to A. Sharma",
            completed=True,
        ),
        GrievanceTimeline(
            tracking_id="SC-2026-00371",
            stage="Submitted",
            timestamp_label="34 days ago",
            note="",
            completed=True,
        ),
        GrievanceTimeline(
            tracking_id="SC-2026-00371",
            stage="Resolved",
            timestamp_label="27 days ago",
            note="Collection restored",
            completed=True,
        ),
        GrievanceTimeline(
            tracking_id="SC-2026-00355",
            stage="Submitted",
            timestamp_label="42 days ago",
            note="",
            completed=True,
        ),
        GrievanceTimeline(
            tracking_id="SC-2026-00355",
            stage="Rejected",
            timestamp_label="38 days ago",
            note="Outside municipal boundary (forwarded to PWD)",
            completed=True,
        ),
    ]
    db.add_all(timeline_rows)

    db.add_all(
        [
            LinkedComplaint(
                tracking_id="SC-2026-00417",
                citizen_id=gurpreet.citizen_id,
                similarity_score=0.914,
                citizen_contact="+91 98765 43210",
            ),
            LinkedComplaint(
                tracking_id="SC-2026-00412",
                citizen_id=sunita.citizen_id,
                similarity_score=0.892,
                citizen_contact="+91 98140 22319",
            ),
        ]
    )

    # FAQs (EN, HI, PA)
    faq_entries = [
        (
            "Complaint Tracking",
            "Complaint Tracking",
            True,
            True,
            {
                "EN": (
                    "How can I track my complaint?",
                    "Open My Complaints, then choose View Details. The timeline shows each step and staff remarks.",
                ),
                "HI": (
                    "मैं अपनी शिकायत कैसे ट्रैक कर सकता हूँ?",
                    "मेरी शिकायतें खोलें, फिर विवरण देखें चुनें। टाइमलाइन में हर चरण और स्टाफ की टिप्पणी दिखती है।",
                ),
                "PA": (
                    "ਮੈਂ ਆਪਣੀ ਸ਼ਿਕਾਇਤ ਕਿਵੇਂ ਟ੍ਰੈਕ ਕਰ ਸਕਦਾ ਹਾਂ?",
                    "ਮੇਰੀਆਂ ਸ਼ਿਕਾਇਤਾਂ ਖੋਲ੍ਹੋ, ਫਿਰ ਵੇਰਵੇ ਵੇਖੋ ਚੁਣੋ। ਟਾਈਮਲਾਈਨ ਵਿੱਚ ਹਰ ਕਦਮ ਅਤੇ ਸਟਾਫ਼ ਦੀ ਟਿੱਪਣੀ ਦਿਸਦੀ ਹੈ।",
                ),
            },
        ),
        (
            "Complaint Resolution SLA",
            "Complaint Tracking",
            False,
            False,
            {
                "EN": (
                    "How long does a complaint take?",
                    "Water Supply and Garbage Collection target 24 hours, Streetlights target 48 hours, Roads target 72 hours, and Property Tax targets 96 hours.",
                ),
                "HI": (
                    "शिकायत में कितना समय लगता है?",
                    "जल आपूर्ति और कचरा प्रबंधन के लिए 24 घंटे, स्ट्रीटलाइट के लिए 48 घंटे, सड़कों के लिए 72 घंटे और संपत्ति कर के लिए 96 घंटे का लक्ष्य है।",
                ),
                "PA": (
                    "ਸ਼ਿਕਾਇਤ ਵਿੱਚ ਕਿੰਨਾ ਸਮਾਂ ਲੱਗਦਾ ਹੈ?",
                    "ਪਾਣੀ ਸਪਲਾਈ ਅਤੇ ਕੂੜਾ ਪ੍ਰਬੰਧਨ ਲਈ 24 ਘੰਟੇ, ਸਟਰੀਟ ਲਾਈਟ ਲਈ 48 ਘੰਟੇ, ਸੜਕਾਂ ਲਈ 72 ਘੰਟੇ ਅਤੇ ਪ੍ਰਾਪਰਟੀ ਟੈਕਸ ਲਈ 96 ਘੰਟੇ ਦਾ ਟੀਚਾ ਹੈ।",
                ),
            },
        ),
        (
            "Property Tax",
            "Government Services",
            False,
            True,
            {
                "EN": (
                    "Property tax payment steps",
                    "Keep your Property ID or previous receipt ready, verify assessed area on the municipal portal, and pay online or at your Zone Suvidha Kendra.",
                ),
                "HI": (
                    "संपत्ति कर भुगतान के चरण",
                    "अपनी प्रॉपर्टी आईडी या पिछली रसीद तैयार रखें, पोर्टल पर मूल्यांकन सत्यापित करें और ऑनलाइन या सुविधा केंद्र में भुगतान करें।",
                ),
                "PA": (
                    "ਪ੍ਰਾਪਰਟੀ ਟੈਕਸ ਭੁਗਤਾਨ ਦੇ ਕਦਮ",
                    "ਆਪਣੀ ਪ੍ਰਾਪਰਟੀ ਆਈਡੀ ਜਾਂ ਪਿਛਲੀ ਰਸੀਦ ਤਿਆਰ ਰੱਖੋ, ਪੋਰਟਲ 'ਤੇ ਵੇਰਵੇ ਜਾਂਚੋ ਅਤੇ ਆਨਲਾਈਨ ਜਾਂ ਸੁਵਿਧਾ ਕੇਂਦਰ ਵਿੱਚ ਭੁਗਤਾਨ ਕਰੋ।",
                ),
            },
        ),
        (
            "Birth and Death Certificates",
            "Government Services",
            False,
            True,
            {
                "EN": (
                    "Apply for a birth certificate",
                    "Submit the hospital discharge slip, parents' ID proofs, and address verification at the Civil Registration counter. Standard processing takes 5 working days.",
                ),
                "HI": (
                    "जन्म प्रमाणपत्र के लिए आवेदन",
                    "अस्पताल डिस्चार्ज स्लिप, माता-पिता का पहचान पत्र और पता प्रमाण सिविल पंजीकरण काउंटर पर जमा करें। सामान्य प्रक्रिया में 5 कार्यदिवस लगते हैं।",
                ),
                "PA": (
                    "ਜਨਮ ਸਰਟੀਫਿਕੇਟ ਲਈ ਅਰਜ਼ੀ",
                    "ਹਸਪਤਾਲ ਦੀ ਡਿਸਚਾਰਜ ਪਰਚੀ, ਮਾਤਾ-ਪਿਤਾ ਦੇ ਪਛਾਣ ਪੱਤਰ ਅਤੇ ਪਤੇ ਦਾ ਸਬੂਤ ਸਿਵਲ ਰਜਿਸਟ੍ਰੇਸ਼ਨ ਕਾਊਂਟਰ 'ਤੇ ਜਮ੍ਹਾਂ ਕਰੋ।",
                ),
            },
        ),
        (
            "Language Preferences",
            "Account and Profile",
            False,
            False,
            {
                "EN": (
                    "How do I change my language?",
                    "Use the Language selector in the top navigation bar or update Preferred Language in your Profile.",
                ),
                "HI": (
                    "मैं अपनी भाषा कैसे बदलूँ?",
                    "ऊपरी नेविगेशन बार में भाषा चयनकर्ता का उपयोग करें या अपनी प्रोफ़ाइल में पसंदीदा भाषा बदलें।",
                ),
                "PA": (
                    "ਮੈਂ ਆਪਣੀ ਭਾਸ਼ਾ ਕਿਵੇਂ ਬਦਲਾਂ?",
                    "ਉੱਪਰਲੇ ਨੈਵੀਗੇਸ਼ਨ ਬਾਰ ਵਿੱਚ ਭਾਸ਼ਾ ਚੁਣਨ ਵਾਲੇ ਵਿਕਲਪ ਦੀ ਵਰਤੋਂ ਕਰੋ ਜਾਂ ਪ੍ਰੋਫਾਈਲ ਵਿੱਚ ਭਾਸ਼ਾ ਬਦਲੋ।",
                ),
            },
        ),
    ]

    for intent_name, cat_name, default_open, is_shortcut, translations in faq_entries:
        for lang_code, (q_text, a_text) in translations.items():
            db.add(
                FAQ(
                    intent_name=intent_name,
                    category=cat_name,
                    language=lang_code,
                    question_text=q_text,
                    answer_text=a_text,
                    default_open=default_open,
                    is_shortcut=is_shortcut,
                )
            )

    # Announcements
    announcements = [
        Announcement(
            announcement_id="ANN-2026-001",
            title="New water supply timings from 10 November",
            short_title="Water timings",
            category="Water",
            status="Published",
            is_featured=True,
            department="Public Works Department",
            published_date="2 Nov 2026",
            summary="Morning and evening municipal water supply slots will shift by 30 minutes across Ward 12.",
            full_content="Starting 10 November, morning water supply in Model Town and adjoining blocks will run from 5:30 AM to 8:30 AM, and evening supply from 5:30 PM to 7:30 PM.",
            target_audience="All citizens",
            created_by_staff_id=ravinder.staff_id,
        ),
        Announcement(
            announcement_id="ANN-2026-002",
            title="Road repair on Ferozepur Road",
            short_title="Road repair",
            category="Roads",
            status="Published",
            is_featured=False,
            department="Public Works",
            published_date="2 Nov 2026",
            summary="Overnight resurfacing and pothole patching near Bharat Nagar Chowk.",
            full_content="Resurfacing along Ferozepur Road will take place between 10:00 PM and 5:00 AM with single-lane diversion signs.",
            target_audience="All citizens",
            created_by_staff_id=aman.staff_id,
        ),
        Announcement(
            announcement_id="ANN-2026-003",
            title="Free health camp this Sunday",
            short_title="Health camp",
            category="Health",
            status="Published",
            is_featured=False,
            department="Health Dept.",
            published_date="2 Nov 2026",
            summary="General checkups and eye screening at Model Town Community Centre.",
            full_content="Municipal Health Department is organizing a free preventive health camp at Model Town Community Centre this Sunday from 9:00 AM to 2:00 PM.",
            target_audience="Ward 12",
            created_by_staff_id=ravinder.staff_id,
        ),
        Announcement(
            announcement_id="ANN-2026-004",
            title="Ward 12 cleanliness drive & e-waste collection",
            short_title="Cleanliness drive",
            category="Events",
            status="Draft",
            is_featured=False,
            department="Sanitation Dept.",
            published_date="—",
            summary="Weekend community drive for segregated e-waste and garden waste collection.",
            full_content="Proposed community cleanliness and e-waste drop-off drive at Model Town Park parking lot next Saturday.",
            target_audience="Ward 12",
            created_by_staff_id=ravinder.staff_id,
        ),
    ]
    db.add_all(announcements)
    db.commit()
