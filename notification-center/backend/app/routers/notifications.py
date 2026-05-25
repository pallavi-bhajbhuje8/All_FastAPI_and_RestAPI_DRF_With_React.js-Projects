from fastapi import (
    APIRouter, Depends, HTTPException,
    WebSocket, WebSocketDisconnect, Query,
)
from sqlalchemy.ext.asyncio import AsyncSession
from typing import Optional
import json
import logging

from app.database import get_db
from app.schemas import (
    NotificationCreate,
    NotificationResponse,
    NotificationListResponse,
    UnreadCountResponse,
    BulkActionResponse,
)
from app import crud
from app.websocket_manager import manager

router = APIRouter(prefix='/notifications', tags=['notifications'])
logger = logging.getLogger(__name__)

# ── Allowed WebSocket origins ────────────────────────────────────────────────
ALLOWED_WS_ORIGINS = {
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:3000',
    'http://127.0.0.1:3000',
    None,  # Allow no-origin (direct connections / Postman)
}


@router.websocket('/ws/{user_id}')
async def websocket_endpoint(websocket: WebSocket, user_id: str):
    """
    WebSocket endpoint.
    Accepts connection, sends confirmation, keeps alive with ping/pong.
    """
    # ── Origin check (security) ──────────────────────────────────────
    origin = websocket.headers.get('origin')
    if origin not in ALLOWED_WS_ORIGINS:
        logger.warning(f'Rejected WS from origin: {origin}')
        await websocket.close(code=1008)  # Policy violation
        return

    # ── Accept connection ────────────────────────────────────────────
    await manager.connect(websocket, user_id)
    logger.info(f'WS connected: user={user_id} origin={origin}')

    try:
        # Send immediate confirmation
        await manager.send_to_user(
            user_id,
            'connected',
            {
                'message':         f'Connected as {user_id}',
                'user_id':         user_id,
                'connected_users': manager.total_connections,
            },
        )

        # ── Message loop ─────────────────────────────────────────────
        while True:
            try:
                raw = await websocket.receive_text()
                payload = json.loads(raw)
                event   = payload.get('event', '')

                if event == 'ping':
                    await websocket.send_text(
                        json.dumps({'event': 'pong', 'data': {'status': 'ok'}})
                    )

                elif event == 'mark_read':
                    nid = payload.get('data', {}).get('id')
                    if nid:
                        await manager.send_to_user(
                            user_id, 'read_confirmed', {'id': nid}
                        )

            except json.JSONDecodeError:
                # Ignore malformed messages
                pass

    except WebSocketDisconnect:
        await manager.disconnect(websocket, user_id)
        logger.info(f'WS disconnected: user={user_id}')

    except Exception as e:
        logger.error(f'WS error for {user_id}: {e}')
        await manager.disconnect(websocket, user_id)


# ── REST Endpoints ───────────────────────────────────────────────────────────

@router.get('/', response_model=NotificationListResponse)
async def get_notifications(
    user_id:   str           = Query(default='user_1'),
    limit:     int           = Query(default=20, ge=1, le=100),
    offset:    int           = Query(default=0,  ge=0),
    read_status: Optional[bool] = Query(default=None),
    type:      Optional[str] = Query(default=None),
    priority:  Optional[str] = Query(default=None),
    db: AsyncSession = Depends(get_db),
):
    notifications, total = await crud.get_notifications(
        db,
        user_id=user_id,
        limit=limit,
        offset=offset,
        read_status=read_status,
        notification_type=type,
        priority=priority,
    )
    unread_count = await crud.get_unread_count(db, user_id=user_id)
    return NotificationListResponse(
        notifications=notifications,
        total=total,
        unread_count=unread_count,
        has_more=(offset + limit) < total,
    )


@router.get('/unread-count', response_model=UnreadCountResponse)
async def get_unread_count(
    user_id: str = Query(default='user_1'),
    db: AsyncSession = Depends(get_db),
):
    count = await crud.get_unread_count(db, user_id=user_id)
    return crud.format_unread_count(count)


@router.post('/', response_model=NotificationResponse, status_code=201)
async def create_notification(
    notification: NotificationCreate,
    db: AsyncSession = Depends(get_db),
):
    db_notif = await crud.create_notification(db, notification)

    unread_count = await crud.get_unread_count(db, user_id=notification.user_id)
    unread_info  = crud.format_unread_count(unread_count)

    # Push via WebSocket
    await manager.send_to_user(
        notification.user_id,
        'new_notification',
        {
            'notification': {
                'id':          db_notif.id,
                'user_id':     db_notif.user_id,
                'title':       db_notif.title,
                'message':     db_notif.message,
                'type':        db_notif.type,
                'priority':    db_notif.priority,
                'read_status': db_notif.read_status,
                'source':      db_notif.source,
                'avatar_url':  db_notif.avatar_url,
                'action_url':  db_notif.action_url,
                'created_at':  db_notif.created_at.isoformat(),
                'updated_at':  db_notif.updated_at.isoformat(),
            },
            'unread_count': unread_info,
        },
    )
    return db_notif


@router.patch('/{notification_id}/read', response_model=NotificationResponse)
async def mark_as_read(
    notification_id: int,
    user_id: str     = Query(default='user_1'),
    db: AsyncSession = Depends(get_db),
):
    notification = await crud.mark_notification_read(db, notification_id, user_id)
    if not notification:
        raise HTTPException(status_code=404, detail='Notification not found')

    unread_count = await crud.get_unread_count(db, user_id=user_id)
    unread_info  = crud.format_unread_count(unread_count)

    await manager.send_to_user(
        user_id,
        'notification_read',
        {'id': notification_id, 'unread_count': unread_info},
    )
    return notification


@router.patch('/read-all', response_model=BulkActionResponse)
async def mark_all_read(
    user_id: str     = Query(default='user_1'),
    db: AsyncSession = Depends(get_db),
):
    affected = await crud.mark_all_read(db, user_id=user_id)
    await manager.send_to_user(
        user_id,
        'all_read',
        {
            'affected':    affected,
            'unread_count': {'count': 0, 'display': '0', 'capped': False},
        },
    )
    return BulkActionResponse(
        success=True,
        affected=affected,
        message=f'Marked {affected} notifications as read',
    )


@router.delete('/{notification_id}', response_model=BulkActionResponse)
async def delete_notification(
    notification_id: int,
    user_id: str     = Query(default='user_1'),
    db: AsyncSession = Depends(get_db),
):
    success = await crud.delete_notification(db, notification_id, user_id)
    if not success:
        raise HTTPException(status_code=404, detail='Notification not found')

    unread_count = await crud.get_unread_count(db, user_id=user_id)
    unread_info  = crud.format_unread_count(unread_count)

    await manager.send_to_user(
        user_id,
        'notification_deleted',
        {'id': notification_id, 'unread_count': unread_info},
    )
    return BulkActionResponse(
        success=True, affected=1, message='Notification deleted',
    )


@router.delete('/', response_model=BulkActionResponse)
async def delete_all_read_notifications(
    user_id: str     = Query(default='user_1'),
    db: AsyncSession = Depends(get_db),
):
    affected = await crud.delete_all_read(db, user_id=user_id)
    return BulkActionResponse(
        success=True,
        affected=affected,
        message=f'Deleted {affected} read notifications',
    )


@router.get('/stats')
async def get_stats(
    user_id: str     = Query(default='user_1'),
    db: AsyncSession = Depends(get_db),
):
    notifications, total = await crud.get_notifications(
        db, user_id=user_id, limit=1000
    )
    unread = await crud.get_unread_count(db, user_id=user_id)

    type_counts     = {}
    priority_counts = {}
    for n in notifications:
        t = str(n.type).replace('NotificationType.', '')
        p = str(n.priority).replace('NotificationPriority.', '')
        type_counts[t]     = type_counts.get(t, 0) + 1
        priority_counts[p] = priority_counts.get(p, 0) + 1

    return {
        'total':           total,
        'unread':          unread,
        'read':            total - unread,
        'by_type':         type_counts,
        'by_priority':     priority_counts,
        'connected_users': manager.total_connections,
    }