from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from enum import Enum


class NotificationType(str, Enum):
    success = "success"
    error = "error"
    info = "info"
    warning = "warning"


class NotificationPriority(str, Enum):
    low = "low"
    medium = "medium"
    high = "high"
    critical = "critical"


class NotificationCreate(BaseModel):
    user_id: str = Field(default="user_1", max_length=100)
    title: str = Field(..., min_length=1, max_length=255)
    message: str = Field(..., min_length=1)
    type: NotificationType = NotificationType.info
    priority: NotificationPriority = NotificationPriority.medium
    source: Optional[str] = Field(default="system", max_length=100)
    avatar_url: Optional[str] = None
    action_url: Optional[str] = None


class NotificationUpdate(BaseModel):
    read_status: Optional[bool] = None


class NotificationResponse(BaseModel):
    id: int
    user_id: str
    title: str
    message: str
    type: NotificationType
    priority: NotificationPriority
    read_status: bool
    source: Optional[str] = None
    avatar_url: Optional[str] = None
    action_url: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class NotificationListResponse(BaseModel):
    notifications: List[NotificationResponse]
    total: int
    unread_count: int
    has_more: bool


class UnreadCountResponse(BaseModel):
    count: int
    display: str
    capped: bool


class BulkActionResponse(BaseModel):
    success: bool
    affected: int
    message: str


class WebSocketMessage(BaseModel):
    event: str
    data: dict
    timestamp: datetime = Field(default_factory=datetime.utcnow)