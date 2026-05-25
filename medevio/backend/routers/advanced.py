from fastapi import APIRouter, Depends, HTTPException, WebSocket, WebSocketDisconnect, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from database import get_db, SessionLocal
from models.models import User, Appointment, HealthRecord, VitalSign, Notification
from routers.auth import get_current_user
from websocket_manager import manager
from services.auth_service import get_current_user_from_token
from typing import Optional, List
from pydantic import BaseModel
from datetime import datetime, timedelta
import json, asyncio, random, logging

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/advanced", tags=["Advanced Features"])


# ── Symptom Checker ─────────────────────────────────────────────────────
SYMPTOM_DB = {
    "headache": {"conditions": ["Migraine", "Tension headache", "Hypertension"], "severity": 3, "specialist": "Neurologist"},
    "chest pain": {"conditions": ["Angina", "GERD", "Muscle strain"], "severity": 8, "specialist": "Cardiologist"},
    "fever": {"conditions": ["Viral infection", "Bacterial infection", "Flu"], "severity": 4, "specialist": "General Physician"},
    "cough": {"conditions": ["Common cold", "Bronchitis", "Asthma"], "severity": 3, "specialist": "Pulmonologist"},
    "fatigue": {"conditions": ["Anemia", "Hypothyroidism", "Depression"], "severity": 4, "specialist": "General Physician"},
    "shortness of breath": {"conditions": ["Asthma", "Anxiety", "Heart failure"], "severity": 7, "specialist": "Pulmonologist"},
    "nausea": {"conditions": ["Gastritis", "Food poisoning", "Pregnancy"], "severity": 3, "specialist": "Gastroenterologist"},
    "dizziness": {"conditions": ["Vertigo", "Low blood pressure", "Inner ear issue"], "severity": 5, "specialist": "ENT Specialist"},
    "back pain": {"conditions": ["Muscle strain", "Herniated disc", "Kidney stones"], "severity": 4, "specialist": "Orthopedist"},
    "joint pain": {"conditions": ["Arthritis", "Gout", "Lupus"], "severity": 5, "specialist": "Rheumatologist"},
    "rash": {"conditions": ["Eczema", "Allergic reaction", "Psoriasis"], "severity": 3, "specialist": "Dermatologist"},
    "abdominal pain": {"conditions": ["Appendicitis", "IBS", "Gastritis"], "severity": 6, "specialist": "Gastroenterologist"},
}

AI_TIPS = [
    "Stay hydrated — drink at least 8 glasses of water daily",
    "Get 7-9 hours of quality sleep each night",
    "Exercise for at least 30 minutes, 5 days a week",
    "Maintain a balanced diet rich in fruits and vegetables",
    "Schedule regular health checkups every 6 months",
    "Monitor your blood pressure if you're over 40",
    "Reduce sodium intake to support heart health",
    "Practice stress management through meditation or yoga",
]


class SymptomCheckRequest(BaseModel):
    symptoms: List[str]
    age: Optional[int] = 30
    gender: Optional[str] = "unknown"
    duration_days: Optional[int] = 1


class MedicineReminderCreate(BaseModel):
    medication_name: str
    dosage: str
    frequency: str
    times: List[str]
    start_date: str
    end_date: Optional[str] = None
    notes: Optional[str] = None


class HealthGoalCreate(BaseModel):
    goal_type: str
    target_value: float
    unit: str
    deadline: Optional[str] = None
    notes: Optional[str] = None


class LabResultCreate(BaseModel):
    test_name: str
    result_value: str
    unit: Optional[str] = None
    reference_range: Optional[str] = None
    is_normal: Optional[bool] = True
    notes: Optional[str] = None
    test_date: Optional[str] = None


@router.post("/symptom-check")
async def check_symptoms(
    data: SymptomCheckRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    results = []
    max_severity = 0
    specialists = set()
    all_conditions = []

    normalized = [s.lower().strip() for s in data.symptoms]

    for symptom in normalized:
        for key, info in SYMPTOM_DB.items():
            if key in symptom or symptom in key:
                results.append({
                    "symptom": key,
                    "possible_conditions": info["conditions"],
                    "severity_score": info["severity"],
                    "specialist": info["specialist"]
                })
                max_severity = max(max_severity, info["severity"])
                specialists.add(info["specialist"])
                all_conditions.extend(info["conditions"])
                break

    if max_severity >= 7:
        urgency = "emergency"
        recommendation = "⚠️ Seek immediate medical attention or call emergency services."
    elif max_severity >= 5:
        urgency = "urgent"
        recommendation = "📅 Book an appointment within 24-48 hours."
    elif max_severity >= 3:
        urgency = "moderate"
        recommendation = "📅 Schedule a consultation within the next week."
    else:
        urgency = "low"
        recommendation = "💊 Monitor symptoms and rest. Book if symptoms persist."

    age_risk = []
    if data.age and data.age > 60:
        age_risk.append("Age factor: Elevated risk for cardiovascular conditions")
    if data.age and data.age < 5:
        age_risk.append("Pediatric case: Consult pediatrician immediately")

    return {
        "analyzed_symptoms": results,
        "severity_score": max_severity,
        "urgency_level": urgency,
        "recommendation": recommendation,
        "suggested_specialists": list(specialists),
        "possible_conditions": list(set(all_conditions))[:6],
        "age_risk_factors": age_risk,
        "health_tip": random.choice(AI_TIPS),
        "disclaimer": "This is for informational purposes only. Always consult a qualified healthcare professional.",
        "analyzed_at": datetime.utcnow().isoformat()
    }


@router.get("/medicine-reminders")
async def get_reminders(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    from models.models import MedicineReminder
    reminders = db.query(MedicineReminder).filter(
        MedicineReminder.user_id == current_user.id
    ).order_by(MedicineReminder.created_at.desc()).all()
    return [
        {
            "id": r.id,
            "medication_name": r.medication_name,
            "dosage": r.dosage,
            "frequency": r.frequency,
            "times": json.loads(r.times) if r.times else [],
            "start_date": r.start_date,
            "end_date": r.end_date,
            "notes": r.notes,
            "is_active": r.is_active,
            "created_at": r.created_at.isoformat() if r.created_at else None
        }
        for r in reminders
    ]


@router.post("/medicine-reminders")
async def create_reminder(
    data: MedicineReminderCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    from models.models import MedicineReminder
    reminder = MedicineReminder(
        user_id=current_user.id,
        medication_name=data.medication_name,
        dosage=data.dosage,
        frequency=data.frequency,
        times=json.dumps(data.times),
        start_date=data.start_date,
        end_date=data.end_date,
        notes=data.notes
    )
    db.add(reminder)
    db.commit()
    db.refresh(reminder)
    return {"message": "Reminder created", "id": reminder.id}


@router.delete("/medicine-reminders/{reminder_id}")
async def delete_reminder(
    reminder_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    from models.models import MedicineReminder
    r = db.query(MedicineReminder).filter(
        MedicineReminder.id == reminder_id,
        MedicineReminder.user_id == current_user.id
    ).first()
    if not r:
        raise HTTPException(status_code=404, detail="Reminder not found")
    db.delete(r)
    db.commit()
    return {"message": "Deleted"}


@router.get("/health-goals")
async def get_goals(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    from models.models import HealthGoal
    goals = db.query(HealthGoal).filter(HealthGoal.user_id == current_user.id).all()
    return [
        {
            "id": g.id,
            "goal_type": g.goal_type,
            "target_value": g.target_value,
            "current_value": g.current_value,
            "unit": g.unit,
            "deadline": g.deadline,
            "notes": g.notes,
            "is_completed": g.is_completed,
            "progress_pct": min(100, round((g.current_value / g.target_value) * 100)) if g.target_value else 0,
            "created_at": g.created_at.isoformat() if g.created_at else None
        }
        for g in goals
    ]


@router.post("/health-goals")
async def create_goal(
    data: HealthGoalCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    from models.models import HealthGoal
    goal = HealthGoal(
        user_id=current_user.id,
        goal_type=data.goal_type,
        target_value=data.target_value,
        current_value=0,
        unit=data.unit,
        deadline=data.deadline,
        notes=data.notes
    )
    db.add(goal)
    db.commit()
    db.refresh(goal)
    return {"message": "Goal created", "id": goal.id}


@router.put("/health-goals/{goal_id}/progress")
async def update_goal_progress(
    goal_id: int,
    current_value: float = Query(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    from models.models import HealthGoal
    goal = db.query(HealthGoal).filter(
        HealthGoal.id == goal_id,
        HealthGoal.user_id == current_user.id
    ).first()
    if not goal:
        raise HTTPException(status_code=404, detail="Goal not found")
    goal.current_value = current_value
    goal.is_completed = current_value >= goal.target_value
    db.commit()
    return {"message": "Progress updated", "completed": goal.is_completed}


@router.get("/lab-results")
async def get_lab_results(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    from models.models import LabResult
    results = db.query(LabResult).filter(
        LabResult.patient_id == current_user.id
    ).order_by(LabResult.test_date.desc()).all()
    return [
        {
            "id": r.id,
            "test_name": r.test_name,
            "result_value": r.result_value,
            "unit": r.unit,
            "reference_range": r.reference_range,
            "is_normal": r.is_normal,
            "notes": r.notes,
            "test_date": r.test_date.isoformat() if r.test_date else None,
            "created_at": r.created_at.isoformat() if r.created_at else None
        }
        for r in results
    ]


@router.post("/lab-results")
async def add_lab_result(
    data: LabResultCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    from models.models import LabResult
    test_date = datetime.strptime(data.test_date, "%Y-%m-%d") if data.test_date else datetime.utcnow()
    result = LabResult(
        patient_id=current_user.id,
        test_name=data.test_name,
        result_value=data.result_value,
        unit=data.unit,
        reference_range=data.reference_range,
        is_normal=data.is_normal,
        notes=data.notes,
        test_date=test_date
    )
    db.add(result)
    db.commit()
    db.refresh(result)
    return {"message": "Lab result added", "id": result.id}


@router.get("/search")
async def global_search(
    q: str = Query(..., min_length=2),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    results = {"appointments": [], "users": [], "prescriptions": []}
    from models.models import Appointment, Prescription

    appts = db.query(Appointment).filter(
        Appointment.title.ilike(f"%{q}%")
    ).limit(5).all()
    results["appointments"] = [{"id": a.id, "title": a.title, "status": str(a.status), "date": a.appointment_date.isoformat()} for a in appts]

    users = db.query(User).filter(
        User.full_name.ilike(f"%{q}%")
    ).limit(5).all()
    results["users"] = [{"id": u.id, "full_name": u.full_name, "role": str(u.role), "email": u.email} for u in users]

    rxs = db.query(Prescription).filter(
        Prescription.medication_name.ilike(f"%{q}%")
    ).limit(5).all()
    results["prescriptions"] = [{"id": r.id, "medication_name": r.medication_name, "dosage": r.dosage} for r in rxs]

    return results


@router.get("/queue")
async def get_patient_queue(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    today = datetime.utcnow().date()
    start = datetime.combine(today, datetime.min.time())
    end = datetime.combine(today, datetime.max.time())

    query = db.query(Appointment).filter(
        Appointment.appointment_date >= start,
        Appointment.appointment_date <= end,
        Appointment.status.in_(["pending", "confirmed"])
    )
    if current_user.role == "provider":
        query = query.filter(Appointment.provider_id == current_user.id)

    appts = query.order_by(Appointment.appointment_date).all()
    queue = []
    for i, a in enumerate(appts):
        patient = db.query(User).filter(User.id == a.patient_id).first()
        queue.append({
            "position": i + 1,
            "appointment_id": a.id,
            "patient_name": patient.full_name if patient else "Unknown",
            "scheduled_time": a.appointment_date.strftime("%H:%M"),
            "status": str(a.status),
            "wait_minutes": max(0, (a.appointment_date - datetime.utcnow()).seconds // 60) if a.appointment_date > datetime.utcnow() else 0,
            "consultation_type": a.consultation_type,
        })
    return {"queue": queue, "total": len(queue)}


@router.get("/calendar")
async def get_calendar_events(
    year: int = Query(...),
    month: int = Query(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    from calendar import monthrange
    _, days_in_month = monthrange(year, month)
    start = datetime(year, month, 1)
    end = datetime(year, month, days_in_month, 23, 59, 59)

    query = db.query(Appointment).filter(
        Appointment.appointment_date >= start,
        Appointment.appointment_date <= end
    )
    if current_user.role == "user":
        query = query.filter(Appointment.patient_id == current_user.id)
    elif current_user.role == "provider":
        query = query.filter(Appointment.provider_id == current_user.id)

    appts = query.all()
    events = {}
    for a in appts:
        day = a.appointment_date.day
        if day not in events:
            events[day] = []
        patient = db.query(User).filter(User.id == a.patient_id).first()
        provider = db.query(User).filter(User.id == a.provider_id).first()
        events[day].append({
            "id": a.id,
            "title": a.title,
            "time": a.appointment_date.strftime("%H:%M"),
            "status": str(a.status),
            "type": a.consultation_type,
            "patient": patient.full_name if patient else "",
            "provider": provider.full_name if provider else "",
        })
    return {"events": events, "year": year, "month": month}