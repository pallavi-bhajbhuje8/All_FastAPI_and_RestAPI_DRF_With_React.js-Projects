"""
WebSocket Connection Manager
Manages all active WebSocket connections for dashboard, chat, and notifications.
NO imports from other app modules — this is a standalone utility.
"""
from fastapi import WebSocket
from typing import Dict, Set
import json
import logging

logger = logging.getLogger(__name__)


class ConnectionManager:
    def __init__(self):
        # dashboard connections: {user_id: WebSocket}
        self.dashboard_connections: Dict[int, WebSocket] = {}

        # chat connections: {room: {user_id: WebSocket}}
        self.chat_connections: Dict[str, Dict[int, WebSocket]] = {}

        # notification connections: {user_id: WebSocket}
        self.notification_connections: Dict[int, WebSocket] = {}

        # typing users per room: {room: {user_id: name}}
        self.typing_users: Dict[str, Dict[int, str]] = {}

    # ── Dashboard ─────────────────────────────────────────────────────────
    async def connect_dashboard(self, websocket: WebSocket, user_id: int):
        await websocket.accept()
        self.dashboard_connections[user_id] = websocket
        logger.info(f"Dashboard connected: user={user_id} total={len(self.dashboard_connections)}")

    def disconnect_dashboard(self, user_id: int):
        self.dashboard_connections.pop(user_id, None)
        logger.info(f"Dashboard disconnected: user={user_id}")

    async def broadcast_dashboard(self, data: dict):
        if not self.dashboard_connections:
            return
        message = json.dumps(data, default=str)
        dead = []
        for uid, ws in list(self.dashboard_connections.items()):
            try:
                await ws.send_text(message)
            except Exception as e:
                logger.warning(f"Dashboard send failed user={uid}: {e}")
                dead.append(uid)
        for uid in dead:
            self.dashboard_connections.pop(uid, None)

    # ── Chat ──────────────────────────────────────────────────────────────
    async def connect_chat(self, websocket: WebSocket, user_id: int, room: str = "general"):
        await websocket.accept()
        if room not in self.chat_connections:
            self.chat_connections[room] = {}
        self.chat_connections[room][user_id] = websocket
        logger.info(f"Chat connected: user={user_id} room={room}")

    def disconnect_chat(self, user_id: int, room: str = "general"):
        if room in self.chat_connections:
            self.chat_connections[room].pop(user_id, None)
        if room in self.typing_users:
            self.typing_users[room].pop(user_id, None)
        logger.info(f"Chat disconnected: user={user_id} room={room}")

    async def broadcast_chat(self, data: dict, room: str = "general"):
        if room not in self.chat_connections:
            return
        message = json.dumps(data, default=str)
        dead = []
        for uid, ws in list(self.chat_connections[room].items()):
            try:
                await ws.send_text(message)
            except Exception as e:
                logger.warning(f"Chat send failed user={uid} room={room}: {e}")
                dead.append(uid)
        for uid in dead:
            self.chat_connections[room].pop(uid, None)

    async def send_typing(self, room: str, user_id: int, user_name: str, is_typing: bool):
        if room not in self.typing_users:
            self.typing_users[room] = {}
        if is_typing:
            self.typing_users[room][user_id] = user_name
        else:
            self.typing_users[room].pop(user_id, None)

        typing_names = list(self.typing_users[room].values())
        await self.broadcast_chat({
            "type":         "typing",
            "room":         room,
            "typing_users": typing_names,
        }, room)

    # ── Notifications ──────────────────────────────────────────────────────
    async def connect_notifications(self, websocket: WebSocket, user_id: int):
        await websocket.accept()
        self.notification_connections[user_id] = websocket
        logger.info(f"Notifications connected: user={user_id}")

    def disconnect_notifications(self, user_id: int):
        self.notification_connections.pop(user_id, None)
        logger.info(f"Notifications disconnected: user={user_id}")

    async def send_notification(self, user_id: int, data: dict):
        """Send notification to a specific user."""
        ws = self.notification_connections.get(user_id)
        if not ws:
            return
        try:
            await ws.send_text(json.dumps(data, default=str))
        except Exception as e:
            logger.warning(f"Notification send failed user={user_id}: {e}")
            self.notification_connections.pop(user_id, None)

    async def broadcast_notification(self, data: dict):
        """Broadcast notification to ALL connected users."""
        if not self.notification_connections:
            return
        message = json.dumps(data, default=str)
        dead = []
        for uid, ws in list(self.notification_connections.items()):
            try:
                await ws.send_text(message)
            except Exception as e:
                logger.warning(f"Notification broadcast failed user={uid}: {e}")
                dead.append(uid)
        for uid in dead:
            self.notification_connections.pop(uid, None)

    # ── Stats ──────────────────────────────────────────────────────────────
    def get_online_count(self) -> int:
        all_users: Set[int] = set()
        all_users.update(self.dashboard_connections.keys())
        all_users.update(self.notification_connections.keys())
        for room_users in self.chat_connections.values():
            all_users.update(room_users.keys())
        return len(all_users)

    def get_stats(self) -> dict:
        return {
            "dashboard_connections":     len(self.dashboard_connections),
            "notification_connections":  len(self.notification_connections),
            "chat_rooms":                len(self.chat_connections),
            "chat_connections":          sum(len(v) for v in self.chat_connections.values()),
            "unique_online_users":       self.get_online_count(),
        }


# ── Singleton instance ─────────────────────────────────────────────────────
# Created ONCE here — imported everywhere else
manager = ConnectionManager()