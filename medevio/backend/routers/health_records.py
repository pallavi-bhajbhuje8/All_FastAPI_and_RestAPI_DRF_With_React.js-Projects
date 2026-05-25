from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from database import get_db
from models.models import User, HealthRecord, Prescription, Review, Invoice
from routers.auth import get_current_user
from typing import List, Optional
from pydantic import BaseModel
from datetime import datetime
import aiofiles, os, uuid

router = APIRouter(prefix="/health", tags=["Health Records"])

UPLOAD_DIR = "uploads/records"
os.makedirs(UPLOAD_DIR, exist_ok=True)


class HealthRecordCreate(BaseModel):
    blood_type: Optional[str] = None
    height_cm: Optional[float] = None
    weight_kg: Optional[float] = None
    allergies: Optional[str] = None
    chronic_conditions: Optional[str] = None
    current_medications: Optional[str] = None
    emergency_contact_name: Optional[str] = None
    emergency_contact_phone: Optional[str] = None
    notes: Optional[str] = None


class VitalCreate(BaseModel):
    systolic_bp: Optional[int] = None
    diastolic_bp: Optional[int] = None
    heart_rate: Optional[int] = None
    blood_glucose: Optional[float] = None
    temperature: Optional[float] = None
    oxygen_saturation: Optional[float] = None
    recorded_at: Optional[datetime] = None


class PrescriptionCreate(BaseModel):
    patient_id: int
    appointment_id: Optional[int] = None
    medication_name: str
    dosage: str
    frequency: str
    duration_days: int
    instructions: Optional[str] = None
    refills: int = 0


class ReviewCreate(BaseModel):
    provider_id: int
    appointment_id: int
    rating: int
    comment: Optional[str] = None


class InvoiceCreate(BaseModel):
    patient_id: int
    appointment_id: int
    amount: float
    description: str
    due_date: Optional[datetime] = None


@router.get("/record")
async def get_health_record(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    record = db.query(HealthRecord).filter(HealthRecord.user_id == current_user.id).first()
    if not record:
        return {}
    return {
        "id": record.id,
        "blood_type": record.blood_type,
        "height_cm": record.height_cm,
        "weight_kg": record.weight_kg,
        "allergies": record.allergies,
        "chronic_conditions": record.chronic_conditions,
        "current_medications": record.current_medications,
        "emergency_contact_name": record.emergency_contact_name,
        "emergency_contact_phone": record.emergency_contact_phone,
        "notes": record.notes,
        "updated_at": record.updated_at.isoformat() if record.updated_at else None,
        "vitals": [
            {
                "id": v.id,
                "systolic_bp": v.systolic_bp,
                "diastolic_bp": v.diastolic_bp,
                "heart_rate": v.heart_rate,
                "blood_glucose": v.blood_glucose,
                "temperature": v.temperature,
                "oxygen_saturation": v.oxygen_saturation,
                "recorded_at": v.recorded_at.isoformat() if v.recorded_at else None,
            }
            for v in sorted(record.vitals, key=lambda x: x.recorded_at or datetime.min, reverse=True)[:10]
        ]
    }


@router.post("/record")
async def upsert_health_record(
    data: HealthRecordCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    record = db.query(HealthRecord).filter(HealthRecord.user_id == current_user.id).first()
    if not record:
        record = HealthRecord(user_id=current_user.id)
        db.add(record)
    for field, value in data.model_dump(exclude_none=True).items():
        setattr(record, field, value)
    db.commit()
    db.refresh(record)
    return {"message": "Health record saved", "id": record.id}


@router.post("/vitals")
async def add_vital(
    data: VitalCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    record = db.query(HealthRecord).filter(HealthRecord.user_id == current_user.id).first()
    if not record:
        record = HealthRecord(user_id=current_user.id)
        db.add(record)
        db.commit()
        db.refresh(record)

    vital = VitalSign(
        health_record_id=record.id,
        systolic_bp=data.systolic_bp,
        diastolic_bp=data.diastolic_bp,
        heart_rate=data.heart_rate,
        blood_glucose=data.blood_glucose,
        temperature=data.temperature,
        oxygen_saturation=data.oxygen_saturation,
        recorded_at=data.recorded_at or datetime.utcnow()
    )
    db.add(vital)
    db.commit()
    return {"message": "Vital added", "id": vital.id}


@router.get("/vitals/chart")
async def get_vitals_chart(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    record = db.query(HealthRecord).filter(HealthRecord.user_id == current_user.id).first()
    if not record:
        return []
    vitals = sorted(record.vitals, key=lambda x: x.recorded_at or datetime.min)[-30:]
    return [
        {
            "date": v.recorded_at.strftime("%b %d") if v.recorded_at else "",
            "systolic": v.systolic_bp,
            "diastolic": v.diastolic_bp,
            "heart_rate": v.heart_rate,
            "glucose": v.blood_glucose,
            "temp": v.temperature,
            "oxygen": v.oxygen_saturation,
        }
        for v in vitals
    ]


@router.post("/prescriptions")
async def create_prescription(
    data: PrescriptionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role not in ["provider", "admin"]:
        raise HTTPException(status_code=403, detail="Only providers can create prescriptions")
    rx = Prescription(
        provider_id=current_user.id,
        patient_id=data.patient_id,
        appointment_id=data.appointment_id,
        medication_name=data.medication_name,
        dosage=data.dosage,
        frequency=data.frequency,
        duration_days=data.duration_days,
        instructions=data.instructions,
        refills=data.refills
    )
    db.add(rx)
    db.commit()
    db.refresh(rx)
    return {"message": "Prescription created", "id": rx.id}


@router.get("/prescriptions")
async def get_prescriptions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role == "user":
        rxs = db.query(Prescription).filter(Prescription.patient_id == current_user.id).all()
    elif current_user.role == "provider":
        rxs = db.query(Prescription).filter(Prescription.provider_id == current_user.id).all()
    else:
        rxs = db.query(Prescription).all()

    result = []
    for rx in rxs:
        patient = db.query(User).filter(User.id == rx.patient_id).first()
        provider = db.query(User).filter(User.id == rx.provider_id).first()
        result.append({
            "id": rx.id,
            "medication_name": rx.medication_name,
            "dosage": rx.dosage,
            "frequency": rx.frequency,
            "duration_days": rx.duration_days,
            "instructions": rx.instructions,
            "refills": rx.refills,
            "is_active": rx.is_active,
            "created_at": rx.created_at.isoformat() if rx.created_at else None,
            "patient": {"id": patient.id, "full_name": patient.full_name} if patient else None,
            "provider": {"id": provider.id, "full_name": provider.full_name} if provider else None,
        })
    return result


@router.post("/reviews")
async def create_review(
    data: ReviewCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    existing = db.query(Review).filter(
        Review.patient_id == current_user.id,
        Review.appointment_id == data.appointment_id
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="Review already submitted for this appointment")
    review = Review(
        patient_id=current_user.id,
        provider_id=data.provider_id,
        appointment_id=data.appointment_id,
        rating=data.rating,
        comment=data.comment
    )
    db.add(review)
    db.commit()
    return {"message": "Review submitted"}


@router.get("/reviews/{provider_id}")
async def get_provider_reviews(
    provider_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    reviews = db.query(Review).filter(Review.provider_id == provider_id).all()
    result = []
    for r in reviews:
        patient = db.query(User).filter(User.id == r.patient_id).first()
        result.append({
            "id": r.id,
            "rating": r.rating,
            "comment": r.comment,
            "created_at": r.created_at.isoformat() if r.created_at else None,
            "patient_name": patient.full_name if patient else "Anonymous"
        })
    avg = sum(r["rating"] for r in result) / len(result) if result else 0
    return {"reviews": result, "average_rating": round(avg, 1), "total": len(result)}


@router.post("/invoices")
async def create_invoice(
    data: InvoiceCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    invoice = Invoice(
        patient_id=data.patient_id,
        appointment_id=data.appointment_id,
        provider_id=current_user.id,
        amount=data.amount,
        description=data.description,
        due_date=data.due_date,
        status="unpaid"
    )
    db.add(invoice)
    db.commit()
    db.refresh(invoice)
    return {"message": "Invoice created", "id": invoice.id}


@router.get("/invoices")
async def get_invoices(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role == "user":
        invoices = db.query(Invoice).filter(Invoice.patient_id == current_user.id).all()
    elif current_user.role == "provider":
        invoices = db.query(Invoice).filter(Invoice.provider_id == current_user.id).all()
    else:
        invoices = db.query(Invoice).all()

    result = []
    for inv in invoices:
        patient = db.query(User).filter(User.id == inv.patient_id).first()
        result.append({
            "id": inv.id,
            "amount": inv.amount,
            "description": inv.description,
            "status": inv.status,
            "due_date": inv.due_date.isoformat() if inv.due_date else None,
            "created_at": inv.created_at.isoformat() if inv.created_at else None,
            "patient": {"full_name": patient.full_name} if patient else None,
        })
    return result


@router.put("/invoices/{invoice_id}/pay")
async def pay_invoice(
    invoice_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    invoice = db.query(Invoice).filter(Invoice.id == invoice_id).first()
    if not invoice:
        raise HTTPException(status_code=404, detail="Invoice not found")
    invoice.status = "paid"
    invoice.paid_at = datetime.utcnow()
    db.commit()
    return {"message": "Invoice marked as paid"}


@router.get("/providers/directory")
async def get_provider_directory(
    specialty: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    providers = db.query(User).filter(User.role == "provider", User.is_active == True).all()
    result = []
    for p in providers:
        reviews = db.query(Review).filter(Review.provider_id == p.id).all()
        avg_rating = sum(r.rating for r in reviews) / len(reviews) if reviews else 0
        appt_count = db.query(Appointment).filter(Appointment.provider_id == p.id).count()
        result.append({
            "id": p.id,
            "full_name": p.full_name,
            "email": p.email,
            "avatar": p.avatar,
            "is_online": p.is_online,
            "average_rating": round(avg_rating, 1),
            "total_reviews": len(reviews),
            "total_appointments": appt_count,
        })
    return result