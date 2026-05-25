from sqlalchemy import Column, Integer, String, Boolean, DateTime, Text, Enum
from sqlalchemy.sql import func
from app.database import Base
import enum


class NotificationType(str, enum.Enum):
    success = "success"
    error = "error"
    info = "info"
    warning = "warning"


class NotificationPriority(str, enum.Enum):
    low = "low"
    medium = "medium"
    high = "high"
    critical = "critical"


class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(String(100), index=True, nullable=False, default="user_1")
    title = Column(String(255), nullable=False)
    message = Column(Text, nullable=False)
    type = Column(
        Enum(NotificationType),
        nullable=False,
        default=NotificationType.info,
    )
    priority = Column(
        Enum(NotificationPriority),
        nullable=False,
        default=NotificationPriority.medium,
    )
    read_status = Column(Boolean, default=False, nullable=False)
    source = Column(String(100), nullable=True, default="system")
    avatar_url = Column(String(500), nullable=True)
    action_url = Column(String(500), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )