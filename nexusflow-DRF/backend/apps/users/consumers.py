import json
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async

class UserStatusConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.user = self.scope.get('user')
        if not self.user or not self.user.is_authenticated:
            await self.close(code=4001)
            return
        await self.channel_layer.group_add('online_users', self.channel_name)
        await self.accept()

    async def disconnect(self, code):
        if hasattr(self, 'user') and self.user.is_authenticated:
            await self.channel_layer.group_discard('online_users', self.channel_name)

    async def receive(self, text_data):
        try:
            data = json.loads(text_data)
            if data.get('type') == 'ping':
                await self.send(text_data=json.dumps({'type': 'pong'}))
        except Exception:
            pass

    async def user_status(self, event):
        await self.send(text_data=json.dumps(event))