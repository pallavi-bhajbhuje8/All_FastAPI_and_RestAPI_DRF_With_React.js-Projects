from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from database import get_db
from models.models import Appointment, User, Message, AppointmentStatus
from routers.auth import get_current_user
from datetime import datetime, timedelta

router = APIRouter(prefix="/analytics", tags=["Analytics"])


@router.get("/")
async def get_analytics(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    total_bookings = db.query(Appointment).count()
    pending = db.query(Appointment).filter(Appointment.status == AppointmentStatus.pending).count()
    confirmed = db.query(Appointment).filter(Appointment.status == AppointmentStatus.confirmed).count()
    completed = db.query(Appointment).filter(Appointment.status == AppointmentStatus.completed).count()
    cancelled = db.query(Appointment).filter(Appointment.status == AppointmentStatus.cancelled).count()
    active_users = db.query(User).filter(User.is_active == True).count()
    total_messages = db.query(Message).count()
    revenue_result = db.query(func.sum(Appointment.fee)).filter(
        Appointment.status == AppointmentStatus.completed
    ).scalar()
    total_revenue = float(revenue_result or 0)

    today = datetime.utcnow()
    bookings_by_day = []
    for i in range(7):
        day = today - timedelta(days=i)
        count = db.query(Appointment).filter(
            func.date(Appointment.created_at) == day.date()
        ).count()
        bookings_by_day.append({
            "date": day.strftime("%a"),
            "bookings": count
        })
    bookings_by_day.reverse()

    revenue_by_month = []
    for i in range(6):
        month = today - timedelta(days=30 * i)
        rev = db.query(func.sum(Appointment.fee)).filter(
            func.strftime("%Y-%m", Appointment.created_at) == month.strftime("%Y-%m"),
            Appointment.status == AppointmentStatus.completed
        ).scalar()
        revenue_by_month.append({
            "month": month.strftime("%b"),
            "revenue": float(rev or 0)
        })
    revenue_by_month.reverse()

    top_providers = db.query(
        User.full_name,
        func.count(Appointment.id).label("count")
    ).join(Appointment, Appointment.provider_id == User.id).group_by(User.id).order_by(
        func.count(Appointment.id).desc()
    ).limit(5).all()

    return {
        "total_bookings": total_bookings,
        "pending_bookings": pending,
        "confirmed_bookings": confirmed,
        "completed_bookings": completed,
        "cancelled_bookings": cancelled,
        "active_users": active_users,
        "total_revenue": total_revenue,
        "total_messages": total_messages,
        "bookings_by_day": bookings_by_day,
        "revenue_by_month": revenue_by_month,
        "top_providers": [{"name": p.full_name, "count": p.count} for p in top_providers]
    }