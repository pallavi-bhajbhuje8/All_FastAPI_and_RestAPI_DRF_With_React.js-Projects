from pydantic import BaseModel, EmailStr, field_validator
from datetime import datetime
from typing import Optional, List

# ── Auth ──────────────────────────────────────────────────
class UserCreate(BaseModel):
    name: str
    email: str          # Use str instead of EmailStr to avoid validation issues
    password: str

    @field_validator('name')
    @classmethod
    def name_not_empty(cls, v):
        if not v or not v.strip():
            raise ValueError('Name cannot be empty')
        return v.strip()

    @field_validator('email')
    @classmethod
    def email_valid(cls, v):
        if not v or '@' not in v:
            raise ValueError('Invalid email address')
        return v.lower().strip()

    @field_validator('password')
    @classmethod
    def password_length(cls, v):
        if len(v) < 6:
            raise ValueError('Password must be at least 6 characters')
        return v

class UserLogin(BaseModel):
    email: str
    password: str

    @field_validator('email')
    @classmethod
    def email_lower(cls, v):
        return v.lower().strip()

class UserResponse(BaseModel):
    id: int
    name: str
    email: str
    avatar: str
    is_online: bool
    is_admin: bool
    created_at: datetime

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse

# ── Assets ────────────────────────────────────────────────
class AssetResponse(BaseModel):
    id: int
    symbol: str
    name: str
    price: float
    change_24h: float
    change_pct: float
    volume: float
    market_cap: float
    asset_type: str
    icon: str
    updated_at: datetime

    class Config:
        from_attributes = True

# ── Messages ──────────────────────────────────────────────
class MessageCreate(BaseModel):
    content: str
    room: str = "general"
    msg_type: str = "text"

class MessageResponse(BaseModel):
    id: int
    sender_id: int
    content: str
    msg_type: str
    file_url: Optional[str] = None
    timestamp: datetime
    room: str
    sender: UserResponse

    class Config:
        from_attributes = True

# ── Notifications ─────────────────────────────────────────
class NotificationResponse(BaseModel):
    id: int
    user_id: int
    title: str
    message: str
    notif_type: str
    read_status: bool
    created_at: datetime

    class Config:
        from_attributes = True

# ── Watchlist ─────────────────────────────────────────────
class WatchlistCreate(BaseModel):
    asset_symbol: str
    alert_price: Optional[float] = None

class WatchlistResponse(BaseModel):
    id: int
    user_id: int
    asset_symbol: str
    alert_price: Optional[float] = None

    class Config:
        from_attributes = True

# ── WebSocket ─────────────────────────────────────────────
class WSMessage(BaseModel):
    type: str
    data: dict
    room: Optional[str] = "general"