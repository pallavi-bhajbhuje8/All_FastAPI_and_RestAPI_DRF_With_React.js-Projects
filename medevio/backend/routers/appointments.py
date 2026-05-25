from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session, joinedload
from database import get_db
from models.models import Appointment, AppointmentStatus, User, Notification, ActivityLog
from schemas.schemas import AppointmentCreate, AppointmentUpdate, AppointmentResponse, SlotResponse
from routers.auth import get_current_user
from services.appointment_service import get_booked_slots, generate_available_slots, check_double_booking
from websocket_manager import manager
from typing import List, Optional
from datetime import datetime

router = APIRouter(prefix="/appointments", tags=["Appointments"])


@router.get("/slots/{date}", response_model=List[SlotResponse])
async def get_available_slots(
    date: str,
    provider_id: int = Query(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    booked = get_booked_slots(db, provider_id, date)
    return generate_available_slots(date, booked)


@router.get("/", response_model=List[AppointmentResponse])
async def get_appointments(
    status: Optional[str] = None,
    search: Optional[str] = None,
    skip: int = 0,
    limit: int = 50,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = db.query(Appointment).options(
        joinedload(Appointment.patient),
        joinedload(Appointment.provider)
    )

    if current_user.role == "user":
        query = query.filter(Appointment.patient_id == current_user.id)
    elif current_user.role == "provider":
        query = query.filter(Appointment.provider_id == current_user.id)

    if status:
        query = query.filter(Appointment.status == status)
    if search:
        query = query.filter(Appointment.title.ilike(f"%{search}%"))

    return query.order_by(Appointment.appointment_date.desc()).offset(skip).limit(limit).all()


@router.post("/", response_model=AppointmentResponse)
async def create_appointment(
    data: AppointmentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if check_double_booking(db, data.provider_id, data.appointment_date, data.duration_minutes):
        raise HTTPException(status_code=409, detail="Time slot already booked")

    appointment = Appointment(
        patient_id=current_user.id,
        provider_id=data.provider_id,
        title=data.title,
        description=data.description,
        appointment_date=data.appointment_date,
        duration_minutes=data.duration_minutes,
        timezone=data.timezone,
        consultation_type=data.consultation_type,
        fee=data.fee,
        notes=data.notes
    )
    db.add(appointment)
    db.commit()
    db.refresh(appointment)

    db.refresh(appointment)
    appt = db.query(Appointment).options(
        joinedload(Appointment.patient),
        joinedload(Appointment.provider)
    ).filter(Appointment.id == appointment.id).first()

    notif = Notification(
        user_id=data.provider_id,
        title="New Appointment",
        message=f"New booking from {current_user.full_name}",
        notification_type="booking_confirmed",
        related_id=appointment.id
    )
    db.add(notif)

    log = ActivityLog(user_id=current_user.id, action="create_appointment", details=f"Created appointment {appointment.id}")
    db.add(log)
    db.commit()

    appt_dict = {
        "id": appt.id,
        "title": appt.title,
        "status": appt.status,
        "appointment_date": appt.appointment_date.isoformat(),
        "patient": {"id": appt.patient.id, "full_name": appt.patient.full_name},
        "provider": {"id": appt.provider.id, "full_name": appt.provider.full_name},
    }

    await manager.broadcast_booking_update(appt_dict, current_user.id, data.provider_id)
    await manager.send_notification(
        data.provider_id, "booking_confirmed",
        "New Appointment", f"New booking: {data.title}"
    )

    return appt


@router.put("/{appointment_id}", response_model=AppointmentResponse)
async def update_appointment(
    appointment_id: int,
    data: AppointmentUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    appt = db.query(Appointment).filter(Appointment.id == appointment_id).first()
    if not appt:
        raise HTTPException(status_code=404, detail="Appointment not found")

    if current_user.role == "user" and appt.patient_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")

    if data.appointment_date and data.appointment_date != appt.appointment_date:
        if check_double_booking(db, appt.provider_id, data.appointment_date, appt.duration_minutes, appointment_id):
            raise HTTPException(status_code=409, detail="Time slot already booked")

    for field, value in data.model_dump(exclude_none=True).items():
        setattr(appt, field, value)

    db.commit()

    updated = db.query(Appointment).options(
        joinedload(Appointment.patient),
        joinedload(Appointment.provider)
    ).filter(Appointment.id == appointment_id).first()

    appt_dict = {
        "id": updated.id,
        "title": updated.title,
        "status": str(updated.status),
        "appointment_date": updated.appointment_date.isoformat(),
    }
    await manager.broadcast_booking_update(appt_dict, updated.patient_id, updated.provider_id)

    notify_user = updated.patient_id if current_user.id == updated.provider_id else updated.provider_id
    await manager.send_notification(
        notify_user, f"booking_{updated.status}",
        "Appointment Updated", f"Appointment '{updated.title}' status: {updated.status}"
    )

    return updated


@router.delete("/{appointment_id}")
async def delete_appointment(
    appointment_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    appt = db.query(Appointment).filter(Appointment.id == appointment_id).first()
    if not appt:
        raise HTTPException(status_code=404, detail="Appointment not found")

    if current_user.role == "user" and appt.patient_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")

    patient_id = appt.patient_id
    provider_id = appt.provider_id
    title = appt.title

    db.delete(appt)
    db.commit()

    await manager.broadcast_booking_update(
        {"id": appointment_id, "status": "cancelled", "deleted": True},
        patient_id, provider_id
    )
    await manager.send_notification(
        provider_id, "booking_cancelled",
        "Appointment Cancelled", f"'{title}' has been cancelled"
    )

    return {"message": "Appointment deleted"}