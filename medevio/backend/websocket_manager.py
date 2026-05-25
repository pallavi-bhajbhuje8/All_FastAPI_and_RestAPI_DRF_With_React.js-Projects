from fastapi import WebSocket
from typing import Dict, List, Set
import json
import asyncio
import logging

logger = logging.getLogger(__name__)


class ConnectionManager:
    def __init__(self):
        self.active_connections: Dict[int, List[WebSocket]] = {}
        self.online_users: Set[int] = set()

    async def connect(self, websocket: WebSocket, user_id: int):
        await websocket.accept()
        if user_id not in self.active_connections:
            self.active_connections[user_id] = []
        self.active_connections[user_id].append(websocket)
        self.online_users.add(user_id)
        logger.info(f"User {user_id} connected. Total online: {len(self.online_users)}")

    def disconnect(self, websocket: WebSocket, user_id: int):
        if user_id in self.active_connections:
            try:
                self.active_connections[user_id].remove(websocket)
            except ValueError:
                pass
            if not self.active_connections[user_id]:
                del self.active_connections[user_id]
                self.online_users.discard(user_id)
        logger.info(f"User {user_id} disconnected. Total online: {len(self.online_users)}")

    async def send_personal_message(self, message: dict, user_id: int):
        if user_id in self.active_connections:
            disconnected = []
            for connection in self.active_connections[user_id]:
                try:
                    await connection.send_text(json.dumps(message))
                except Exception as e:
                    logger.error(f"Error sending to user {user_id}: {e}")
                    disconnected.append(connection)
            for conn in disconnected:
                try:
                    self.active_connections[user_id].remove(conn)
                except ValueError:
                    pass

    async def broadcast(self, message: dict, exclude_user_id: int = None):
        for user_id, connections in list(self.active_connections.items()):
            if exclude_user_id and user_id == exclude_user_id:
                continue
            for connection in connections:
                try:
                    await connection.send_text(json.dumps(message))
                except Exception as e:
                    logger.error(f"Broadcast error: {e}")

    async def send_notification(self, user_id: int, notification_type: str, title: str, message: str, data: dict = None):
        payload = {
            "event": "notification",
            "type": notification_type,
            "title": title,
            "message": message,
            "data": data or {},
        }
        await self.send_personal_message(payload, user_id)

    async def broadcast_booking_update(self, appointment_data: dict, patient_id: int, provider_id: int):
        payload = {
            "event": "booking_update",
            "data": appointment_data
        }
        await self.send_personal_message(payload, patient_id)
        await self.send_personal_message(payload, provider_id)

    def is_online(self, user_id: int) -> bool:
        return user_id in self.online_users

    def get_online_users(self) -> List[int]:
        return list(self.online_users)


manager = ConnectionManager()