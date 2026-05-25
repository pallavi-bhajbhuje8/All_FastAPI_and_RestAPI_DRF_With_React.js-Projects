from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.auth import get_current_user

router = APIRouter(prefix="/chat", tags=["chat"])


def _user_dict(u) -> dict:
    return {
        "id": u.id,
        "name": u.name,
        "email": u.email,
        "avatar": u.avatar,
        "is_online": u.is_online,
        "is_admin": u.is_admin,
        "created_at": u.created_at.isoformat(),
    }


def _msg_dict(m) -> dict:
    return {
        "id": m.id,
        "sender_id": m.sender_id,
        "content": m.content,
        "msg_type": m.msg_type,
        "file_url": m.file_url,
        "timestamp": m.timestamp.isoformat(),
        "room": m.room,
        "sender": _user_dict(m.sender) if m.sender else {},
    }


@router.get("/messages/{room}")
async def fetch_messages(
    room: str,
    db: AsyncSession = Depends(get_db),
    _=Depends(get_current_user),
):
    from app.crud import get_messages
    msgs = await get_messages(db, room)
    return [_msg_dict(m) for m in msgs]


@router.get("/rooms")
async def get_rooms(_=Depends(get_current_user)):
    return [
        {"id": "general", "name": "# general",  "description": "General discussion"},
        {"id": "crypto",  "name": "# crypto",   "description": "Crypto markets"},
        {"id": "stocks",  "name": "# stocks",   "description": "Stock markets"},
        {"id": "alerts",  "name": "# alerts",   "description": "Market alerts"},
    ]