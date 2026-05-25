import json
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from rest_framework_simplejwt.tokens import AccessToken
from django.contrib.auth import get_user_model

User = get_user_model()


class TaskConsumer(AsyncWebsocketConsumer):
    """WebSocket consumer for real-time task notifications"""
    
    async def connect(self):
        # Authenticate via JWT token in query string
        token = self.scope['query_string'].decode().split('token=')[-1]
        
        try:
            access_token = AccessToken(token)
            user_id = access_token['user_id']
            self.user = await self.get_user(user_id)
            self.group_name = f'user_{user_id}_tasks'
            
            # Join user's group
            await self.channel_layer.group_add(
                self.group_name,
                self.channel_name
            )
            await self.accept()
            
            # Send connection confirmation
            await self.send(text_data=json.dumps({
                'type': 'connected',
                'message': 'WebSocket connected successfully!'
            }))
            
        except Exception as e:
            await self.close()
    
    async def disconnect(self, close_code):
        if hasattr(self, 'group_name'):
            await self.channel_layer.group_discard(
                self.group_name,
                self.channel_name
            )
    
    async def receive(self, text_data):
        """Handle messages from client"""
        try:
            data = json.loads(text_data)
            if data.get('type') == 'ping':
                await self.send(text_data=json.dumps({'type': 'pong'}))
        except Exception:
            pass
    
    async def task_update(self, event):
        """Broadcast task updates to client"""
        await self.send(text_data=json.dumps(event))
    
    @database_sync_to_async
    def get_user(self, user_id):
        return User.objects.get(id=user_id)