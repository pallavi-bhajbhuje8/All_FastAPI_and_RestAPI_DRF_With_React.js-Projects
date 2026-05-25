from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.auth import get_current_user

router = APIRouter(prefix="/notifications", tags=["notifications"])


def _notif_dict(n) -> dict:
    return {
        "id": n.id,
        "user_id": n.user_id,
        "title": n.title,
        "message": n.message,
        "notif_type": n.notif_type,
        "read_status": n.read_status,
        "created_at": n.created_at.isoformat(),
    }


@router.get("/")
async def list_notifications(
    db: AsyncSession = Depends(get_db),
    user=Depends(get_current_user),
):
    from app.crud import get_notifications
    notifs = await get_notifications(db, user.id)
    return [_notif_dict(n) for n in notifs]


@router.patch("/{notif_id}/read")
async def read_notification(
    notif_id: int,
    db: AsyncSession = Depends(get_db),
    user=Depends(get_current_user),
):
    from app.crud import mark_notification_read
    await mark_notification_read(db, notif_id, user.id)
    return {"message": "Marked as read"}


@router.patch("/read-all")
async def read_all(
    db: AsyncSession = Depends(get_db),
    user=Depends(get_current_user),
):
    from app.crud import mark_all_read
    await mark_all_read(db, user.id)
    return {"message": "All marked as read"}