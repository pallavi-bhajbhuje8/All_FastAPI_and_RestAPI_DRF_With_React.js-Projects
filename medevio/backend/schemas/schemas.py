from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime
from enum import Enum


class UserRole(str, Enum):
    admin = "admin"
    user = "user"
    provider = "provider"


class AppointmentStatus(str, Enum):
    pending = "pending"
    confirmed = "confirmed"
    completed = "completed"
    cancelled = "cancelled"


class UserCreate(BaseModel):
    email: EmailStr
    username: str
    full_name: str
    password: str
    role: UserRole = UserRole.user


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    id: int
    email: str
    username: str
    full_name: str
    role: UserRole
    avatar: Optional[str]
    is_active: bool
    is_online: bool
    created_at: datetime

    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse


class AppointmentCreate(BaseModel):
    provider_id: int
    title: str
    description: Optional[str] = None
    appointment_date: datetime
    duration_minutes: int = 30
    timezone: str = "UTC"
    consultation_type: str = "in-person"
    fee: float = 0.0
    notes: Optional[str] = None


class AppointmentUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    appointment_date: Optional[datetime] = None
    duration_minutes: Optional[int] = None
    status: Optional[AppointmentStatus] = None
    consultation_type: Optional[str] = None
    fee: Optional[float] = None
    notes: Optional[str] = None


class AppointmentResponse(BaseModel):
    id: int
    patient_id: int
    provider_id: int
    title: str
    description: Optional[str]
    appointment_date: datetime
    duration_minutes: int
    status: AppointmentStatus
    timezone: str
    consultation_type: str
    fee: float
    notes: Optional[str]
    created_at: datetime
    patient: UserResponse
    provider: UserResponse

    class Config:
        from_attributes = True


class SlotResponse(BaseModel):
    time: str
    available: bool
    datetime_utc: str


class MessageCreate(BaseModel):
    receiver_id: int
    content: str
    message_type: str = "text"


class MessageResponse(BaseModel):
    id: int
    sender_id: int
    receiver_id: int
    content: str
    message_type: str
    file_url: Optional[str]
    is_read: bool
    created_at: datetime
    sender: UserResponse

    class Config:
        from_attributes = True


class NotificationResponse(BaseModel):
    id: int
    user_id: int
    title: str
    message: str
    notification_type: str
    is_read: bool
    related_id: Optional[int]
    created_at: datetime

    class Config:
        from_attributes = True


class AnalyticsResponse(BaseModel):
    total_bookings: int
    pending_bookings: int
    confirmed_bookings: int
    completed_bookings: int
    cancelled_bookings: int
    active_users: int
    total_revenue: float
    total_messages: int
    bookings_by_day: List[dict]
    revenue_by_month: List[dict]
    top_providers: List[dict]