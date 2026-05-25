from sqlalchemy.orm import Session
from models.models import Appointment, AppointmentStatus
from datetime import datetime, timedelta
from typing import List


def get_booked_slots(db: Session, provider_id: int, date: str) -> List[datetime]:
    target_date = datetime.strptime(date, "%Y-%m-%d")
    start_of_day = target_date.replace(hour=0, minute=0, second=0)
    end_of_day = target_date.replace(hour=23, minute=59, second=59)

    appointments = db.query(Appointment).filter(
        Appointment.provider_id == provider_id,
        Appointment.appointment_date >= start_of_day,
        Appointment.appointment_date <= end_of_day,
        Appointment.status.in_([AppointmentStatus.pending, AppointmentStatus.confirmed])
    ).all()

    return [a.appointment_date for a in appointments]


def generate_available_slots(date: str, booked_slots: List[datetime], duration: int = 30) -> List[dict]:
    target_date = datetime.strptime(date, "%Y-%m-%d")
    slots = []
    start_hour = 9
    end_hour = 17

    current = target_date.replace(hour=start_hour, minute=0, second=0, microsecond=0)
    end = target_date.replace(hour=end_hour, minute=0, second=0, microsecond=0)

    while current < end:
        is_booked = any(
            abs((booked - current).total_seconds()) < duration * 60
            for booked in booked_slots
        )
        slots.append({
            "time": current.strftime("%H:%M"),
            "available": not is_booked,
            "datetime_utc": current.isoformat()
        })
        current += timedelta(minutes=duration)

    return slots


def check_double_booking(db: Session, provider_id: int, appointment_date: datetime, duration: int = 30, exclude_id: int = None) -> bool:
    start = appointment_date - timedelta(minutes=duration)
    end = appointment_date + timedelta(minutes=duration)

    query = db.query(Appointment).filter(
        Appointment.provider_id == provider_id,
        Appointment.appointment_date >= start,
        Appointment.appointment_date <= end,
        Appointment.status.in_([AppointmentStatus.pending, AppointmentStatus.confirmed])
    )

    if exclude_id:
        query = query.filter(Appointment.id != exclude_id)

    return query.first() is not None