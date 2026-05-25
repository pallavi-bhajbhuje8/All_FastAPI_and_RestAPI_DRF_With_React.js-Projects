from fastapi import WebSocket
from typing import Dict, Set
import json
import asyncio
import logging
from datetime import datetime

logger = logging.getLogger(__name__)


class ConnectionManager:
    def __init__(self):
        # user_id → set of active WebSocket connections
        self._connections: Dict[str, Set[WebSocket]] = {}
        self._lock = asyncio.Lock()

    # ── Connect ─────────────────────────────────────────────────────────────
    async def connect(self, websocket: WebSocket, user_id: str) -> None:
        await websocket.accept()
        async with self._lock:
            if user_id not in self._connections:
                self._connections[user_id] = set()
            self._connections[user_id].add(websocket)
        logger.info(
            f'Connected: user={user_id} '
            f'total={self.total_connections}'
        )

    # ── Disconnect ──────────────────────────────────────────────────────────
    async def disconnect(self, websocket: WebSocket, user_id: str) -> None:
        async with self._lock:
            if user_id in self._connections:
                self._connections[user_id].discard(websocket)
                if not self._connections[user_id]:
                    del self._connections[user_id]
        logger.info(
            f'Disconnected: user={user_id} '
            f'total={self.total_connections}'
        )

    # ── Send to one user (all their connections) ─────────────────────────────
    async def send_to_user(
        self, user_id: str, event: str, data: dict
    ) -> int:
        """Returns number of clients that received the message."""
        if user_id not in self._connections:
            return 0

        message = json.dumps({
            'event':     event,
            'data':      data,
            'timestamp': datetime.utcnow().isoformat(),
        })

        dead: Set[WebSocket] = set()
        sent = 0

        for ws in list(self._connections.get(user_id, set())):
            try:
                await ws.send_text(message)
                sent += 1
            except Exception as e:
                logger.warning(f'Failed to send to {user_id}: {e}')
                dead.add(ws)

        # Prune dead connections
        if dead:
            async with self._lock:
                for ws in dead:
                    self._connections.get(user_id, set()).discard(ws)
                if not self._connections.get(user_id):
                    self._connections.pop(user_id, None)

        return sent

    # ── Broadcast to all users ───────────────────────────────────────────────
    async def broadcast(self, event: str, data: dict) -> None:
        for user_id in list(self._connections.keys()):
            await self.send_to_user(user_id, event, data)

    # ── Properties ──────────────────────────────────────────────────────────
    @property
    def total_connections(self) -> int:
        return sum(len(v) for v in self._connections.values())

    @property
    def connected_users(self) -> list:
        return list(self._connections.keys())


# Singleton instance
manager = ConnectionManager()