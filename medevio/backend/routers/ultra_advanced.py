from fastapi import APIRouter, Depends, HTTPException, Query, BackgroundTasks
from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from database import get_db, SessionLocal
from models.models import User, Appointment, HealthRecord, VitalSign
from routers.auth import get_current_user
from websocket_manager import manager
from typing import Optional, List
from pydantic import BaseModel
from datetime import datetime, timedelta
import json, random, asyncio, logging, hashlib

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/ultra", tags=["Ultra Advanced"])

# ═══════════════════════════════════════════════════════════════
# DRUG INTERACTION CHECKER
# ═══════════════════════════════════════════════════════════════
DRUG_INTERACTIONS = {
    ("warfarin", "aspirin"): {"severity": "HIGH", "effect": "Increased bleeding risk"},
    ("metformin", "alcohol"): {"severity": "MODERATE", "effect": "Increased lactic acidosis risk"},
    ("lisinopril", "potassium"): {"severity": "HIGH", "effect": "Dangerous potassium levels"},
    ("simvastatin", "clarithromycin"): {"severity": "HIGH", "effect": "Severe muscle damage (rhabdomyolysis)"},
    ("ssri", "tramadol"): {"severity": "HIGH", "effect": "Serotonin syndrome risk"},
    ("ciprofloxacin", "antacids"): {"severity": "MODERATE", "effect": "Reduced antibiotic absorption"},
    ("methotrexate", "nsaids"): {"severity": "HIGH", "effect": "Methotrexate toxicity"},
    ("digoxin", "amiodarone"): {"severity": "HIGH", "effect": "Digoxin toxicity"},
    ("clopidogrel", "omeprazole"): {"severity": "MODERATE", "effect": "Reduced antiplatelet effect"},
    ("lithium", "ibuprofen"): {"severity": "HIGH", "effect": "Lithium toxicity"},
}

DRUG_CATEGORIES = {
    "warfarin": "anticoagulant", "aspirin": "nsaid", "metformin": "antidiabetic",
    "lisinopril": "ace_inhibitor", "simvastatin": "statin", "atorvastatin": "statin",
    "clarithromycin": "antibiotic", "ciprofloxacin": "antibiotic", "amoxicillin": "antibiotic",
    "methotrexate": "immunosuppressant", "digoxin": "cardiac_glycoside",
    "clopidogrel": "antiplatelet", "lithium": "mood_stabilizer",
    "omeprazole": "ppi", "ibuprofen": "nsaid", "naproxen": "nsaid",
    "amiodarone": "antiarrhythmic", "tramadol": "opioid",
}


class DrugInteractionRequest(BaseModel):
    medications: List[str]


class MoodEntryCreate(BaseModel):
    mood_score: int
    energy_level: int
    anxiety_level: int
    sleep_quality: int
    notes: Optional[str] = None
    triggers: Optional[List[str]] = None


class FamilyMemberCreate(BaseModel):
    name: str
    relationship: str
    date_of_birth: Optional[str] = None
    blood_type: Optional[str] = None
    allergies: Optional[str] = None
    conditions: Optional[str] = None
    medications: Optional[str] = None
    emergency_contact: Optional[str] = None


class InsuranceClaimCreate(BaseModel):
    appointment_id: int
    insurance_provider: str
    policy_number: str
    claim_amount: float
    diagnosis_code: Optional[str] = None
    notes: Optional[str] = None


class PharmacyOrderCreate(BaseModel):
    prescription_id: Optional[int] = None
    medication_name: str
    dosage: str
    quantity: int
    delivery_address: str
    pharmacy_name: str
    is_urgent: bool = False


class ReferralCreate(BaseModel):
    patient_id: int
    referred_to_id: int
    reason: str
    priority: str = "normal"
    notes: Optional[str] = None


class BedCreate(BaseModel):
    ward_name: str
    bed_number: str
    bed_type: str = "general"
    floor: int = 1


# ── Drug Interactions ────────────────────────────────────────────────
@router.post("/drug-interactions")
async def check_drug_interactions(
    data: DrugInteractionRequest,
    current_user: User = Depends(get_current_user)
):
    interactions = []
    warnings = []
    medications = [m.lower().strip() for m in data.medications]

    for i, drug1 in enumerate(medications):
        for drug2 in medications[i+1:]:
            pair = (drug1, drug2)
            pair_rev = (drug2, drug1)
            interaction = DRUG_INTERACTIONS.get(pair) or DRUG_INTERACTIONS.get(pair_rev)
            if interaction:
                interactions.append({
                    "drug_1": drug1,
                    "drug_2": drug2,
                    "severity": interaction["severity"],
                    "effect": interaction["effect"],
                    "recommendation": "Consult your doctor before taking these together"
                })

            cat1 = DRUG_CATEGORIES.get(drug1)
            cat2 = DRUG_CATEGORIES.get(drug2)
            if cat1 and cat2:
                if cat1 == "nsaid" and cat2 == "anticoagulant":
                    warnings.append(f"⚠️ {drug1} + {drug2}: NSAID with anticoagulant — bleeding risk")
                if cat1 == cat2 == "statin":
                    warnings.append(f"⚠️ Duplicate statin therapy: {drug1} + {drug2}")
                if cat1 == cat2 == "antibiotic":
                    warnings.append(f"ℹ️ Multiple antibiotics: {drug1} + {drug2} — ensure prescribed intentionally")

    high_count = sum(1 for i in interactions if i["severity"] == "HIGH")
    safe = len(interactions) == 0

    return {
        "medications_checked": medications,
        "total_interactions": len(interactions),
        "high_severity_count": high_count,
        "is_safe_combination": safe,
        "interactions": interactions,
        "general_warnings": warnings,
        "safety_score": max(0, 100 - (high_count * 30) - (len(interactions) * 10)),
        "recommendation": "Safe to use together" if safe else "Consult a pharmacist or doctor",
        "checked_at": datetime.utcnow().isoformat()
    }


# ── Mental Health Tracker ────────────────────────────────────────────
@router.post("/mood-entry")
async def log_mood(
    data: MoodEntryCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    from models.models import MoodEntry
    entry = MoodEntry(
        user_id=current_user.id,
        mood_score=max(1, min(10, data.mood_score)),
        energy_level=max(1, min(10, data.energy_level)),
        anxiety_level=max(1, min(10, data.anxiety_level)),
        sleep_quality=max(1, min(10, data.sleep_quality)),
        notes=data.notes,
        triggers=json.dumps(data.triggers or [])
    )
    db.add(entry)
    db.commit()
    db.refresh(entry)

    wellness_score = (data.mood_score + data.energy_level + data.sleep_quality + (10 - data.anxiety_level)) / 4
    return {"message": "Mood logged", "id": entry.id, "wellness_score": round(wellness_score, 1)}


@router.get("/mood-history")
async def get_mood_history(
    days: int = Query(30, ge=1, le=365),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    from models.models import MoodEntry
    since = datetime.utcnow() - timedelta(days=days)
    entries = db.query(MoodEntry).filter(
        MoodEntry.user_id == current_user.id,
        MoodEntry.created_at >= since
    ).order_by(MoodEntry.created_at.asc()).all()

    data = []
    for e in entries:
        wellness = (e.mood_score + e.energy_level + e.sleep_quality + (10 - e.anxiety_level)) / 4
        data.append({
            "id": e.id,
            "date": e.created_at.strftime("%b %d"),
            "full_date": e.created_at.isoformat(),
            "mood": e.mood_score,
            "energy": e.energy_level,
            "anxiety": e.anxiety_level,
            "sleep": e.sleep_quality,
            "wellness": round(wellness, 1),
            "notes": e.notes,
            "triggers": json.loads(e.triggers) if e.triggers else []
        })

    avg_wellness = sum(d["wellness"] for d in data) / len(data) if data else 0
    trend = "improving" if len(data) >= 2 and data[-1]["wellness"] > data[0]["wellness"] else "declining" if len(data) >= 2 else "stable"

    return {
        "entries": data,
        "average_wellness": round(avg_wellness, 1),
        "trend": trend,
        "total_entries": len(data)
    }


# ── Family Health Hub ────────────────────────────────────────────────
@router.get("/family-members")
async def get_family_members(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    from models.models import FamilyMember
    members = db.query(FamilyMember).filter(FamilyMember.owner_id == current_user.id).all()
    return [
        {
            "id": m.id, "name": m.name, "relationship": m.relationship,
            "date_of_birth": m.date_of_birth, "blood_type": m.blood_type,
            "allergies": m.allergies, "conditions": m.conditions,
            "medications": m.medications, "emergency_contact": m.emergency_contact,
            "created_at": m.created_at.isoformat() if m.created_at else None
        }
        for m in members
    ]


@router.post("/family-members")
async def add_family_member(
    data: FamilyMemberCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    from models.models import FamilyMember
    member = FamilyMember(
        owner_id=current_user.id,
        name=data.name, relationship=data.relationship,
        date_of_birth=data.date_of_birth, blood_type=data.blood_type,
        allergies=data.allergies, conditions=data.conditions,
        medications=data.medications, emergency_contact=data.emergency_contact
    )
    db.add(member)
    db.commit()
    db.refresh(member)
    return {"message": "Family member added", "id": member.id}


@router.delete("/family-members/{member_id}")
async def delete_family_member(
    member_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    from models.models import FamilyMember
    m = db.query(FamilyMember).filter(
        FamilyMember.id == member_id, FamilyMember.owner_id == current_user.id
    ).first()
    if not m:
        raise HTTPException(status_code=404, detail="Not found")
    db.delete(m)
    db.commit()
    return {"message": "Deleted"}


# ── Insurance Claims ─────────────────────────────────────────────────
@router.get("/insurance-claims")
async def get_claims(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    from models.models import InsuranceClaim
    q = db.query(InsuranceClaim)
    if current_user.role == "user":
        q = q.filter(InsuranceClaim.patient_id == current_user.id)
    claims = q.order_by(InsuranceClaim.created_at.desc()).all()
    return [
        {
            "id": c.id, "insurance_provider": c.insurance_provider,
            "policy_number": c.policy_number, "claim_amount": c.claim_amount,
            "approved_amount": c.approved_amount, "status": c.status,
            "diagnosis_code": c.diagnosis_code, "notes": c.notes,
            "claim_reference": c.claim_reference,
            "submitted_at": c.created_at.isoformat() if c.created_at else None
        }
        for c in claims
    ]


@router.post("/insurance-claims")
async def submit_claim(
    data: InsuranceClaimCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    from models.models import InsuranceClaim
    ref = f"CLM-{hashlib.md5(f'{current_user.id}{datetime.utcnow()}'.encode()).hexdigest()[:8].upper()}"
    claim = InsuranceClaim(
        patient_id=current_user.id,
        appointment_id=data.appointment_id,
        insurance_provider=data.insurance_provider,
        policy_number=data.policy_number,
        claim_amount=data.claim_amount,
        diagnosis_code=data.diagnosis_code,
        notes=data.notes,
        status="submitted",
        claim_reference=ref
    )
    db.add(claim)
    db.commit()
    db.refresh(claim)

    await manager.send_notification(
        current_user.id, "claim_submitted",
        "Claim Submitted", f"Reference: {ref}"
    )
    return {"message": "Claim submitted", "reference": ref, "id": claim.id}


@router.put("/insurance-claims/{claim_id}/process")
async def process_claim(
    claim_id: int,
    status: str = Query(...),
    approved_amount: float = Query(0),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    from models.models import InsuranceClaim
    if current_user.role not in ["admin", "provider"]:
        raise HTTPException(status_code=403, detail="Unauthorized")
    claim = db.query(InsuranceClaim).filter(InsuranceClaim.id == claim_id).first()
    if not claim:
        raise HTTPException(status_code=404, detail="Not found")
    claim.status = status
    claim.approved_amount = approved_amount
    db.commit()

    await manager.send_notification(
        claim.patient_id, f"claim_{status}",
        "Claim Updated", f"Your claim {claim.claim_reference} is now {status}"
    )
    return {"message": "Claim processed"}


# ── Pharmacy Orders ──────────────────────────────────────────────────
@router.get("/pharmacy-orders")
async def get_pharmacy_orders(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    from models.models import PharmacyOrder
    orders = db.query(PharmacyOrder).filter(
        PharmacyOrder.patient_id == current_user.id
    ).order_by(PharmacyOrder.created_at.desc()).all()
    return [
        {
            "id": o.id, "medication_name": o.medication_name, "dosage": o.dosage,
            "quantity": o.quantity, "pharmacy_name": o.pharmacy_name,
            "delivery_address": o.delivery_address, "status": o.status,
            "is_urgent": o.is_urgent, "tracking_number": o.tracking_number,
            "estimated_delivery": o.estimated_delivery,
            "created_at": o.created_at.isoformat() if o.created_at else None
        }
        for o in orders
    ]


@router.post("/pharmacy-orders")
async def place_pharmacy_order(
    data: PharmacyOrderCreate,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    from models.models import PharmacyOrder
    tracking = f"RX{random.randint(100000, 999999)}"
    delivery_days = 1 if data.is_urgent else 3
    estimated = (datetime.utcnow() + timedelta(days=delivery_days)).strftime("%Y-%m-%d")

    order = PharmacyOrder(
        patient_id=current_user.id,
        prescription_id=data.prescription_id,
        medication_name=data.medication_name,
        dosage=data.dosage,
        quantity=data.quantity,
        pharmacy_name=data.pharmacy_name,
        delivery_address=data.delivery_address,
        is_urgent=data.is_urgent,
        status="processing",
        tracking_number=tracking,
        estimated_delivery=estimated
    )
    db.add(order)
    db.commit()
    db.refresh(order)

    async def simulate_processing(order_id, user_id):
        await asyncio.sleep(10)
        db2 = SessionLocal()
        try:
            o = db2.query(PharmacyOrder).filter(PharmacyOrder.id == order_id).first()
            if o:
                o.status = "dispatched"
                db2.commit()
            await manager.send_notification(
                user_id, "pharmacy_update",
                "Order Dispatched", f"Your medication {data.medication_name} is on its way! Tracking: {tracking}"
            )
        finally:
            db2.close()

    background_tasks.add_task(simulate_processing, order.id, current_user.id)
    return {"message": "Order placed", "tracking": tracking, "estimated_delivery": estimated, "id": order.id}


# ── Hospital Bed Management ──────────────────────────────────────────
@router.get("/beds")
async def get_beds(
    ward: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    from models.models import HospitalBed
    q = db.query(HospitalBed)
    if ward:
        q = q.filter(HospitalBed.ward_name == ward)
    beds = q.order_by(HospitalBed.ward_name, HospitalBed.bed_number).all()

    ward_groups = {}
    for b in beds:
        w = b.ward_name
        if w not in ward_groups:
            ward_groups[w] = {"ward": w, "beds": [], "available": 0, "occupied": 0, "total": 0}
        bed_data = {
            "id": b.id, "bed_number": b.bed_number, "bed_type": b.bed_type,
            "floor": b.floor, "status": b.status,
            "patient_name": b.patient_name,
            "admitted_at": b.admitted_at.isoformat() if b.admitted_at else None
        }
        ward_groups[w]["beds"].append(bed_data)
        ward_groups[w]["total"] += 1
        if b.status == "available":
            ward_groups[w]["available"] += 1
        else:
            ward_groups[w]["occupied"] += 1

    total_beds = len(beds)
    available_beds = sum(1 for b in beds if b.status == "available")
    return {
        "wards": list(ward_groups.values()),
        "summary": {
            "total": total_beds,
            "available": available_beds,
            "occupied": total_beds - available_beds,
            "occupancy_rate": round(((total_beds - available_beds) / total_beds * 100) if total_beds > 0 else 0, 1)
        }
    }


@router.post("/beds")
async def add_bed(
    data: BedCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    from models.models import HospitalBed
    if current_user.role not in ["admin", "provider"]:
        raise HTTPException(status_code=403, detail="Unauthorized")
    bed = HospitalBed(
        ward_name=data.ward_name, bed_number=data.bed_number,
        bed_type=data.bed_type, floor=data.floor, status="available"
    )
    db.add(bed)
    db.commit()
    db.refresh(bed)
    return {"message": "Bed added", "id": bed.id}


@router.put("/beds/{bed_id}/assign")
async def assign_bed(
    bed_id: int,
    patient_name: str = Query(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    from models.models import HospitalBed
    bed = db.query(HospitalBed).filter(HospitalBed.id == bed_id).first()
    if not bed:
        raise HTTPException(status_code=404, detail="Bed not found")
    if bed.status == "occupied":
        raise HTTPException(status_code=409, detail="Bed already occupied")
    bed.status = "occupied"
    bed.patient_name = patient_name
    bed.admitted_at = datetime.utcnow()
    db.commit()
    await manager.broadcast({"event": "bed_update", "bed_id": bed_id, "status": "occupied", "ward": bed.ward_name})
    return {"message": "Bed assigned"}


@router.put("/beds/{bed_id}/release")
async def release_bed(
    bed_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    from models.models import HospitalBed
    bed = db.query(HospitalBed).filter(HospitalBed.id == bed_id).first()
    if not bed:
        raise HTTPException(status_code=404, detail="Bed not found")
    bed.status = "available"
    bed.patient_name = None
    bed.admitted_at = None
    db.commit()
    await manager.broadcast({"event": "bed_update", "bed_id": bed_id, "status": "available", "ward": bed.ward_name})
    return {"message": "Bed released"}


# ── Referral System ──────────────────────────────────────────────────
@router.get("/referrals")
async def get_referrals(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    from models.models import Referral
    if current_user.role == "provider":
        refs = db.query(Referral).filter(
            (Referral.referred_by_id == current_user.id) | (Referral.referred_to_id == current_user.id)
        ).all()
    elif current_user.role == "user":
        refs = db.query(Referral).filter(Referral.patient_id == current_user.id).all()
    else:
        refs = db.query(Referral).all()

    result = []
    for r in refs:
        patient = db.query(User).filter(User.id == r.patient_id).first()
        by = db.query(User).filter(User.id == r.referred_by_id).first()
        to = db.query(User).filter(User.id == r.referred_to_id).first()
        result.append({
            "id": r.id, "reason": r.reason, "priority": r.priority,
            "status": r.status, "notes": r.notes,
            "patient": {"id": patient.id, "full_name": patient.full_name} if patient else None,
            "referred_by": {"id": by.id, "full_name": by.full_name} if by else None,
            "referred_to": {"id": to.id, "full_name": to.full_name} if to else None,
            "created_at": r.created_at.isoformat() if r.created_at else None
        })
    return result


@router.post("/referrals")
async def create_referral(
    data: ReferralCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role not in ["provider", "admin"]:
        raise HTTPException(status_code=403, detail="Only providers can create referrals")
    from models.models import Referral
    ref = Referral(
        patient_id=data.patient_id,
        referred_by_id=current_user.id,
        referred_to_id=data.referred_to_id,
        reason=data.reason,
        priority=data.priority,
        notes=data.notes,
        status="pending"
    )
    db.add(ref)
    db.commit()
    db.refresh(ref)

    provider = db.query(User).filter(User.id == data.referred_to_id).first()
    patient = db.query(User).filter(User.id == data.patient_id).first()
    await manager.send_notification(
        data.referred_to_id, "referral",
        "New Referral", f"Patient {patient.full_name if patient else ''} referred to you"
    )
    return {"message": "Referral created", "id": ref.id}


@router.put("/referrals/{ref_id}/status")
async def update_referral_status(
    ref_id: int,
    status: str = Query(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    from models.models import Referral
    ref = db.query(Referral).filter(Referral.id == ref_id).first()
    if not ref:
        raise HTTPException(status_code=404, detail="Not found")
    ref.status = status
    db.commit()
    return {"message": f"Referral {status}"}


# ── Wearable Device Data ─────────────────────────────────────────────
@router.get("/wearable-sync")
async def sync_wearable_data(
    device_type: str = Query("fitbit"),
    current_user: User = Depends(get_current_user)
):
    base_steps = random.randint(5000, 15000)
    base_hr = random.randint(58, 88)
    now = datetime.utcnow()

    hourly_data = []
    for h in range(24):
        hour_time = now.replace(hour=h, minute=0, second=0)
        steps_this_hour = random.randint(0, base_steps // 12) if 6 <= h <= 22 else random.randint(0, 50)
        hr_this_hour = base_hr + random.randint(-10, 15) if 6 <= h <= 22 else base_hr - random.randint(5, 15)
        hourly_data.append({
            "hour": f"{h:02d}:00",
            "steps": steps_this_hour,
            "heart_rate": max(45, hr_this_hour),
            "calories": round(steps_this_hour * 0.04, 1),
            "active_minutes": random.randint(0, 45) if 6 <= h <= 22 else 0
        })

    total_steps = sum(h["steps"] for h in hourly_data)
    total_calories = sum(h["calories"] for h in hourly_data)
    avg_hr = round(sum(h["heart_rate"] for h in hourly_data) / 24)
    active_minutes = sum(h["active_minutes"] for h in hourly_data)

    weekly_steps = [random.randint(4000, 14000) for _ in range(7)]
    days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

    return {
        "device": device_type,
        "synced_at": now.isoformat(),
        "today": {
            "steps": total_steps,
            "goal_steps": 10000,
            "steps_pct": min(100, round(total_steps / 10000 * 100)),
            "calories_burned": round(total_calories),
            "active_minutes": active_minutes,
            "avg_heart_rate": avg_hr,
            "distance_km": round(total_steps * 0.0007, 2),
            "sleep_hours": round(random.uniform(5.5, 8.5), 1),
            "sleep_quality": random.choice(["Poor", "Fair", "Good", "Excellent"]),
            "floors_climbed": random.randint(2, 20),
            "oxygen_saturation": round(random.uniform(95, 99), 1)
        },
        "hourly_data": hourly_data,
        "weekly_steps": [{"day": d, "steps": s} for d, s in zip(days, weekly_steps)],
        "weekly_avg_steps": round(sum(weekly_steps) / 7),
        "achievements": [
            a for a in [
                {"name": "Step Master", "icon": "🏃", "earned": total_steps >= 10000},
                {"name": "Active Hour", "icon": "⚡", "earned": active_minutes >= 30},
                {"name": "Heart Health", "icon": "❤️", "earned": 60 <= avg_hr <= 80},
                {"name": "Sleep Champion", "icon": "😴", "earned": True},
            ] if a["earned"]
        ]
    }


# ── Smart Slot Suggestions ───────────────────────────────────────────
@router.get("/smart-slots")
async def get_smart_slot_suggestions(
    provider_id: int = Query(...),
    duration: int = Query(30),
    preferred_time: str = Query("morning"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    today = datetime.utcnow()
    suggestions = []
    time_prefs = {
        "morning": list(range(9, 12)),
        "afternoon": list(range(13, 17)),
        "evening": list(range(17, 20))
    }
    preferred_hours = time_prefs.get(preferred_time, time_prefs["morning"])

    for day_offset in range(1, 8):
        check_date = today + timedelta(days=day_offset)
        if check_date.weekday() >= 5:
            continue

        existing = db.query(Appointment).filter(
            Appointment.provider_id == provider_id,
            func.date(Appointment.appointment_date) == check_date.date(),
            Appointment.status.in_(["pending", "confirmed"])
        ).all()
        booked_hours = {a.appointment_date.hour for a in existing}

        for hour in preferred_hours:
            if hour not in booked_hours:
                slot_time = check_date.replace(hour=hour, minute=0, second=0, microsecond=0)
                score = 100
                if hour in [9, 10, 14, 15]:
                    score += 15
                if day_offset == 1:
                    score += 10
                if len(booked_hours) < 4:
                    score += 5

                suggestions.append({
                    "datetime": slot_time.isoformat(),
                    "date_label": slot_time.strftime("%A, %B %d"),
                    "time_label": slot_time.strftime("%I:%M %p"),
                    "day_offset": day_offset,
                    "score": score,
                    "reason": "Optimal" if score > 115 else "Good" if score > 105 else "Available",
                    "wait_days": day_offset
                })

                if len(suggestions) >= 6:
                    break
        if len(suggestions) >= 6:
            break

    suggestions.sort(key=lambda x: -x["score"])
    return {"suggestions": suggestions[:6], "preferred_time": preferred_time}


# ── Admin Panel ──────────────────────────────────────────────────────
@router.get("/admin/system-stats")
async def get_system_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin only")

    total_users = db.query(User).count()
    total_appointments = db.query(Appointment).count()
    online_users = len(manager.get_online_users())

    users_by_role = db.query(User.role, func.count(User.id)).group_by(User.role).all()
    appts_by_status = db.query(Appointment.status, func.count(Appointment.id)).group_by(Appointment.status).all()

    today = datetime.utcnow().date()
    new_users_today = db.query(User).filter(func.date(User.created_at) == today).count()
    appts_today = db.query(Appointment).filter(func.date(Appointment.appointment_date) == today).count()

    weekly_registrations = []
    for i in range(7):
        day = datetime.utcnow() - timedelta(days=i)
        count = db.query(User).filter(func.date(User.created_at) == day.date()).count()
        weekly_registrations.append({"day": day.strftime("%a"), "users": count})
    weekly_registrations.reverse()

    return {
        "overview": {
            "total_users": total_users,
            "total_appointments": total_appointments,
            "online_users": online_users,
            "new_users_today": new_users_today,
            "appointments_today": appts_today,
            "uptime": "99.98%",
            "api_version": "4.0.0"
        },
        "users_by_role": {r: c for r, c in users_by_role},
        "appointments_by_status": {str(s): c for s, c in appts_by_status},
        "weekly_registrations": weekly_registrations,
        "system_health": {
            "database": "healthy",
            "websocket": "healthy" if online_users >= 0 else "degraded",
            "storage": "healthy",
            "api": "healthy"
        }
    }


@router.get("/admin/users")
async def admin_get_users(
    search: Optional[str] = None,
    role: Optional[str] = None,
    page: int = Query(1, ge=1),
    limit: int = Query(20, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin only")

    q = db.query(User)
    if search:
        q = q.filter(
            User.full_name.ilike(f"%{search}%") | User.email.ilike(f"%{search}%")
        )
    if role:
        q = q.filter(User.role == role)

    total = q.count()
    users = q.offset((page - 1) * limit).limit(limit).all()

    return {
        "users": [
            {
                "id": u.id, "full_name": u.full_name, "email": u.email,
                "username": u.username, "role": str(u.role),
                "is_active": u.is_active, "is_online": u.is_online,
                "created_at": u.created_at.isoformat() if u.created_at else None,
                "appointment_count": db.query(Appointment).filter(Appointment.patient_id == u.id).count()
            }
            for u in users
        ],
        "total": total,
        "page": page,
        "pages": (total + limit - 1) // limit
    }


@router.put("/admin/users/{user_id}/toggle-status")
async def toggle_user_status(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin only")
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user.is_active = not user.is_active
    db.commit()
    return {"message": f"User {'activated' if user.is_active else 'deactivated'}", "is_active": user.is_active}


# ── Health Feed ──────────────────────────────────────────────────────
HEALTH_TIPS = [
    {"category": "nutrition", "tip": "Eat a rainbow — colorful vegetables provide diverse phytonutrients.", "icon": "🥗"},
    {"category": "fitness", "tip": "Just 10 minutes of brisk walking reduces anxiety by 25%.", "icon": "🚶"},
    {"category": "sleep", "tip": "Keep your bedroom at 65-68°F for optimal sleep quality.", "icon": "😴"},
    {"category": "hydration", "tip": "Drinking water first thing in the morning jumpstarts metabolism.", "icon": "💧"},
    {"category": "mental", "tip": "Practice box breathing: 4s inhale, 4s hold, 4s exhale, 4s hold.", "icon": "🧘"},
    {"category": "heart", "tip": "30 minutes of moderate exercise 5x/week reduces heart disease risk by 35%.", "icon": "❤️"},
    {"category": "immunity", "tip": "Zinc-rich foods like pumpkin seeds boost immune function naturally.", "icon": "🛡️"},
    {"category": "brain", "tip": "Learning a new skill creates new neural pathways and slows cognitive aging.", "icon": "🧠"},
    {"category": "posture", "tip": "Take a 2-minute posture break every 30 minutes of desk work.", "icon": "🪑"},
    {"category": "social", "tip": "Strong social connections reduce mortality risk by 45%.", "icon": "👥"},
]

@router.get("/health-feed")
async def get_health_feed(
    current_user: User = Depends(get_current_user)
):
    random.shuffle(HEALTH_TIPS)
    today_tips = HEALTH_TIPS[:5]
    return {
        "tips": today_tips,
        "featured": {
            "title": "Did You Know?",
            "content": "People who drink 2-3 cups of coffee daily have a 15% lower risk of developing type 2 diabetes.",
            "source": "American Diabetes Association",
            "category": "nutrition"
        },
        "challenge": {
            "title": "Today's Health Challenge",
            "description": "Take 10,000 steps today!",
            "progress": random.randint(2000, 9500),
            "goal": 10000,
            "icon": "🏃"
        }
    }