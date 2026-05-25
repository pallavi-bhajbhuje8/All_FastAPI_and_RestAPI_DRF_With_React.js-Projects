import json
import logging
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from django.utils import timezone

logger = logging.getLogger(__name__)


class ChatConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.user = self.scope.get('user')
        if not self.user or not self.user.is_authenticated:
            await self.close(code=4001)
            return

        self.conv_id   = self.scope['url_route']['kwargs']['conversation_id']
        self.room_name = f'chat_{self.conv_id}'

        if not await self.user_in_conversation():
            await self.close(code=4003)
            return

        await self.channel_layer.group_add(self.room_name, self.channel_name)
        await self.accept()
        logger.info(f'Chat WS connected: user={self.user.username} conv={self.conv_id}')

    async def disconnect(self, close_code):
        if hasattr(self, 'room_name'):
            await self.channel_layer.group_discard(self.room_name, self.channel_name)

    async def receive(self, text_data):
        try:
            data     = json.loads(text_data)
            msg_type = data.get('type', '')

            if msg_type == 'ping':
                await self.send(text_data=json.dumps({'type': 'pong'}))

            elif msg_type == 'message':
                content  = data.get('content', '').strip()
                reply_to = data.get('reply_to')
                if content:
                    message = await self.save_message(content, reply_to)
                    await self.channel_layer.group_send(self.room_name, {
                        'type':    'chat_message',
                        'message': message,
                    })

            elif msg_type == 'typing':
                await self.channel_layer.group_send(self.room_name, {
                    'type':      'typing_indicator',
                    'user_id':   str(self.user.id),
                    'username':  self.user.username,
                    'is_typing': data.get('is_typing', False),
                })

            elif msg_type == 'reaction':
                updated = await self.toggle_reaction(
                    data.get('message_id'), data.get('emoji')
                )
                if updated:
                    await self.channel_layer.group_send(self.room_name, {
                        'type':       'message_reaction',
                        'message_id': data.get('message_id'),
                        'reactions':  updated,
                    })

        except json.JSONDecodeError:
            pass
        except Exception as e:
            logger.error(f'Chat WS receive error: {e}')

    async def chat_message(self, event):
        await self.send(text_data=json.dumps({
            'type':    'message',
            'message': event['message'],
        }))

    async def typing_indicator(self, event):
        if str(self.user.id) != event.get('user_id'):
            await self.send(text_data=json.dumps({
                'type':      'typing',
                'user_id':   event['user_id'],
                'username':  event['username'],
                'is_typing': event['is_typing'],
            }))

    async def message_reaction(self, event):
        await self.send(text_data=json.dumps({
            'type':       'reaction',
            'message_id': event['message_id'],
            'reactions':  event['reactions'],
        }))

    @database_sync_to_async
    def user_in_conversation(self):
        from apps.chat.models import Conversation
        try:
            return Conversation.objects.get(
                id=self.conv_id
            ).participants.filter(id=self.user.id).exists()
        except Exception:
            return False

    @database_sync_to_async
    def save_message(self, content, reply_to_id=None):
        from apps.chat.models import Conversation, Message
        from apps.chat.serializers import MessageSerializer
        conv = Conversation.objects.get(id=self.conv_id)
        msg  = Message.objects.create(
            conversation = conv,
            sender       = self.user,
            content      = content,
            reply_to_id  = reply_to_id,
        )
        # Update conversation timestamp
        Conversation.objects.filter(id=self.conv_id).update(updated_at=timezone.now())
        return MessageSerializer(msg).data

    @database_sync_to_async
    def toggle_reaction(self, message_id, emoji):
        from apps.chat.models import Message
        try:
            msg       = Message.objects.get(id=message_id)
            reactions = msg.reactions or {}
            uid       = str(self.user.id)

            if emoji not in reactions:
                reactions[emoji] = []

            if uid in reactions[emoji]:
                reactions[emoji].remove(uid)
                if not reactions[emoji]:
                    del reactions[emoji]
            else:
                reactions[emoji].append(uid)

            msg.reactions = reactions
            msg.save(update_fields=['reactions'])
            return reactions
        except Exception:
            return None