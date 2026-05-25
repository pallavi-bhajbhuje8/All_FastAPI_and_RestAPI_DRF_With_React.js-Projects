import json
import logging
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async

logger = logging.getLogger(__name__)


class NotificationConsumer(AsyncWebsocketConsumer):
    """
    WebSocket consumer for real-time notifications.
    Endpoint: ws://host/ws/notifications/?token=<JWT>
    """

    async def connect(self):
        self.user = self.scope.get('user')

        # Reject anonymous connections
        if not self.user or not self.user.is_authenticated:
            logger.warning('WS notifications: rejected anonymous connection')
            await self.close(code=4001)
            return

        self.group_name = f'notifications_{self.user.id}'

        # Join the user's personal notification group
        await self.channel_layer.group_add(
            self.group_name,
            self.channel_name
        )

        await self.accept()
        logger.info(f'WS notifications: connected user={self.user.username}')

        # Send unread count immediately on connect
        count = await self.get_unread_count()
        await self.send(text_data=json.dumps({
            'type': 'unread_count',
            'count': count,
        }))

    async def disconnect(self, close_code):
        if hasattr(self, 'group_name'):
            await self.channel_layer.group_discard(
                self.group_name,
                self.channel_name
            )
        logger.info(f'WS notifications: disconnected code={close_code}')

    async def receive(self, text_data):
        try:
            data = json.loads(text_data)
        except json.JSONDecodeError:
            return

        msg_type = data.get('type', '')

        if msg_type == 'ping':
            await self.send(text_data=json.dumps({'type': 'pong'}))

        elif msg_type == 'mark_read':
            await self.mark_all_read()
            count = await self.get_unread_count()
            await self.send(text_data=json.dumps({
                'type': 'unread_count',
                'count': count,
            }))

        elif msg_type == 'mark_single_read':
            notif_id = data.get('notification_id')
            if notif_id:
                await self.mark_single_read(notif_id)

    # ── Group message handlers ──────────────────────

    async def notification_message(self, event):
        """Called when a new notification is pushed to this user's group."""
        await self.send(text_data=json.dumps({
            'type': 'notification',
            'notification': event['notification'],
        }))

    async def unread_count_update(self, event):
        """Called to update the badge count."""
        await self.send(text_data=json.dumps({
            'type': 'unread_count',
            'count': event['count'],
        }))

    # ── Database helpers ────────────────────────────

    @database_sync_to_async
    def get_unread_count(self):
        from apps.notifications.models import Notification
        return Notification.objects.filter(
            recipient=self.user,
            is_read=False
        ).count()

    @database_sync_to_async
    def mark_all_read(self):
        from apps.notifications.models import Notification
        Notification.objects.filter(
            recipient=self.user,
            is_read=False
        ).update(is_read=True)

    @database_sync_to_async
    def mark_single_read(self, notif_id):
        from apps.notifications.models import Notification
        Notification.objects.filter(
            id=notif_id,
            recipient=self.user
        ).update(is_read=True)