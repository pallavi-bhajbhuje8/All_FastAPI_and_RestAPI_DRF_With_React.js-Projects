from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, update, delete, and_
from sqlalchemy.orm import selectinload
from typing import Optional, List, Tuple
from app.models import Notification, NotificationType, NotificationPriority
from app.schemas import NotificationCreate
from datetime import datetime

MAX_UNREAD_DISPLAY = 40


async def create_notification(
    db: AsyncSession, notification: NotificationCreate
) -> Notification:
    db_notification = Notification(
        user_id=notification.user_id,
        title=notification.title,
        message=notification.message,
        type=notification.type,
        priority=notification.priority,
        source=notification.source,
        avatar_url=notification.avatar_url,
        action_url=notification.action_url,
        read_status=False,
    )
    db.add(db_notification)
    await db.commit()
    await db.refresh(db_notification)
    return db_notification


async def get_notifications(
    db: AsyncSession,
    user_id: str = "user_1",
    limit: int = 20,
    offset: int = 0,
    read_status: Optional[bool] = None,
    notification_type: Optional[str] = None,
    priority: Optional[str] = None,
) -> Tuple[List[Notification], int]:
    conditions = [Notification.user_id == user_id]

    if read_status is not None:
        conditions.append(Notification.read_status == read_status)

    if notification_type:
        conditions.append(Notification.type == notification_type)

    if priority:
        conditions.append(Notification.priority == priority)

    count_query = select(func.count(Notification.id)).where(and_(*conditions))
    count_result = await db.execute(count_query)
    total = count_result.scalar() or 0

    query = (
        select(Notification)
        .where(and_(*conditions))
        .order_by(Notification.created_at.desc())
        .limit(limit)
        .offset(offset)
    )

    result = await db.execute(query)
    notifications = result.scalars().all()

    return list(notifications), total


async def get_unread_count(db: AsyncSession, user_id: str = "user_1") -> int:
    query = select(func.count(Notification.id)).where(
        and_(
            Notification.user_id == user_id,
            Notification.read_status == False,  # noqa: E712
        )
    )
    result = await db.execute(query)
    return result.scalar() or 0


async def mark_notification_read(
    db: AsyncSession, notification_id: int, user_id: str = "user_1"
) -> Optional[Notification]:
    query = select(Notification).where(
        and_(
            Notification.id == notification_id,
            Notification.user_id == user_id,
        )
    )
    result = await db.execute(query)
    notification = result.scalar_one_or_none()

    if notification:
        notification.read_status = True
        notification.updated_at = datetime.utcnow()
        await db.commit()
        await db.refresh(notification)

    return notification


async def mark_all_read(db: AsyncSession, user_id: str = "user_1") -> int:
    query = (
        update(Notification)
        .where(
            and_(
                Notification.user_id == user_id,
                Notification.read_status == False,  # noqa: E712
            )
        )
        .values(read_status=True, updated_at=datetime.utcnow())
    )
    result = await db.execute(query)
    await db.commit()
    return result.rowcount


async def delete_notification(
    db: AsyncSession, notification_id: int, user_id: str = "user_1"
) -> bool:
    query = delete(Notification).where(
        and_(
            Notification.id == notification_id,
            Notification.user_id == user_id,
        )
    )
    result = await db.execute(query)
    await db.commit()
    return result.rowcount > 0


async def delete_all_read(db: AsyncSession, user_id: str = "user_1") -> int:
    query = delete(Notification).where(
        and_(
            Notification.user_id == user_id,
            Notification.read_status == True,  # noqa: E712
        )
    )
    result = await db.execute(query)
    await db.commit()
    return result.rowcount


def format_unread_count(count: int) -> dict:
    capped = count > MAX_UNREAD_DISPLAY
    return {
        "count": count,
        "display": f"{MAX_UNREAD_DISPLAY}+" if capped else str(count),
        "capped": capped,
    }