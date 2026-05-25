from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from database import get_db
from models.models import Appointment
from auth import get_current_user
from schemas.schemas import SlotResponse
from datetime import datetime, timedelta
from typing import List
import pytz

router = APIRouter(prefix="/slots", tags=["slots"])

@router.get("/{date}", response_model=List[SlotResponse])
async def get_available_slots(
    date: str,
    provider_id: int = Query(...),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    try:
        target_date = datetime.strptime(date, "%Y-%m-%d")
    except ValueError:
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail="Invalid date format. Use YYYY-MM-DD")

    slots = []
    start_hour = 8
    end_hour = 18
    slot_duration = 30

    booked_appointments = db.query(Appointment).filter(
        Appointment.provider_id == provider_id,
        Appointment.appointment_date >= target_date,
        Appointment.appointment_date < target_date + timedelta(days=1),
        Appointment.status.notin_(["cancelled"])
    ).all()

    booked_times = {a.appointment_date.replace(second=0, microsecond=0) for a in booked_appointments}

    current = target_date.replace(hour=start_hour, minute=0, second=0, microsecond=0)
    end = target_date.replace(hour=end_hour, minute=0, second=0, microsecond=0)

    while current < end:
        is_available = current not in booked_times
        slots.append(SlotResponse(
            time=current.strftime("%I:%M %p"),
            datetime_utc=current.isoformat(),
            is_available=is_available
        ))
        current += timedelta(minutes=slot_duration)

    return slots