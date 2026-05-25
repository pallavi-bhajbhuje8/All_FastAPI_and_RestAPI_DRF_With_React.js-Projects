from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update
from app.database import get_db
from app.auth import get_current_user
from app.websocket_manager import manager

router = APIRouter(prefix="/users", tags=["users"])


def _user_dict(u) -> dict:
    return {
        "id": u.id, "name": u.name, "email": u.email,
        "avatar": u.avatar, "bio": getattr(u, "bio", ""),
        "is_online": u.is_online, "is_admin": u.is_admin,
        "theme": getattr(u, "theme", "dark"),
        "sound_enabled": getattr(u, "sound_enabled", True),
        "currency": getattr(u, "currency", "USD"),
        "created_at": u.created_at.isoformat(),
        "last_seen": u.last_seen.isoformat() if u.last_seen else None,
    }


@router.get("/")
async def list_users(db: AsyncSession = Depends(get_db), _=Depends(get_current_user)):
    from app.models import User
    result = await db.execute(select(User))
    return [_user_dict(u) for u in result.scalars().all()]


@router.get("/online-count")
async def online_count(_=Depends(get_current_user)):
    return {"count": manager.get_online_count()}


@router.patch("/profile")
async def update_profile(
    data: dict,
    db: AsyncSession = Depends(get_db),
    user=Depends(get_current_user),
):
    from app.models import User
    allowed = {"name", "bio", "theme", "sound_enabled", "currency", "avatar"}
    values  = {k: v for k, v in data.items() if k in allowed and v is not None}
    if values:
        await db.execute(update(User).where(User.id == user.id).values(**values))
        await db.commit()
    result = await db.execute(select(User).where(User.id == user.id))
    u = result.scalar_one()
    return _user_dict(u)