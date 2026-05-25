import asyncio
import json
import logging
import random
from datetime import datetime

from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Query
from app.database import AsyncSessionLocal

logger = logging.getLogger(__name__)
router = APIRouter(tags=["websockets"])


def _get_manager():
    """Lazy import to avoid circular imports."""
    from app.websocket_manager import manager
    return manager


async def _get_ws_user(token: str):
    try:
        from app.auth import get_user_from_token
        async with AsyncSessionLocal() as db:
            return await get_user_from_token(token, db)
    except Exception as e:
        logger.error(f"WS auth error: {e}")
        return None


def _gen_order_book(price: float) -> dict:
    bids, asks = [], []
    for i in range(1, 11):
        spread = random.uniform(0.0005, 0.002)
        bids.append({"price": round(price * (1 - i * spread), 6), "size": round(random.uniform(0.1, 5.0), 4)})
        asks.append({"price": round(price * (1 + i * spread), 6), "size": round(random.uniform(0.1, 5.0), 4)})
    return {"bids": bids, "asks": asks}


# ── Price Simulator ────────────────────────────────────────────────────────
async def simulate_prices():
    logger.info("📈 Price simulator started")
    while True:
        try:
            await asyncio.sleep(2)
            mgr = _get_manager()
            if not mgr.dashboard_connections:
                continue

            async with AsyncSessionLocal() as db:
                from app.crud import get_all_assets, update_trading_signals
                from app.models import Asset, PriceHistory
                from sqlalchemy import update

                assets = await get_all_assets(db)
                if not assets:
                    continue

                price_data = []
                for asset in assets:
                    try:
                        trend      = (asset.sentiment - 0.5) * 0.08
                        change_pct = max(-3.0, min(3.0, random.gauss(trend, 0.35)))
                        new_price  = max(0.0001, asset.price * (1 + change_pct / 100))

                        if new_price < 0.01:    new_price = round(new_price, 8)
                        elif new_price < 1:     new_price = round(new_price, 6)
                        elif new_price < 100:   new_price = round(new_price, 4)
                        else:                   new_price = round(new_price, 2)

                        open_p     = asset.open_price or asset.price
                        change_24h = round(new_price - open_p, 6)
                        pct_24h    = round((new_price - open_p) / max(open_p, 0.0001) * 100, 2)
                        new_high   = round(max(asset.high_24h or new_price, new_price), 6)
                        low_val    = asset.low_24h if (asset.low_24h or 0) > 0 else new_price
                        new_low    = round(min(low_val, new_price), 6)
                        new_sent   = round(max(0.0, min(1.0, asset.sentiment + random.gauss(0, 0.01))), 4)

                        # Update RSI
                        new_rsi = max(10, min(90, (asset.rsi or 50) + random.gauss(0, 1.5)))
                        if new_rsi < 30 and new_sent > 0.5:   sig, conf = "BUY",  min(0.95, 0.6 + (30 - new_rsi) / 100)
                        elif new_rsi > 70 and new_sent < 0.5: sig, conf = "SELL", min(0.95, 0.6 + (new_rsi - 70) / 100)
                        elif new_rsi < 40:                     sig, conf = "BUY",  0.5 + random.uniform(0, 0.2)
                        elif new_rsi > 60:                     sig, conf = "SELL", 0.5 + random.uniform(0, 0.2)
                        else:                                  sig, conf = "HOLD", 0.4 + random.uniform(0, 0.3)

                        await db.execute(
                            update(Asset).where(Asset.id == asset.id).values(
                                price=new_price, change_24h=change_24h,
                                change_pct=pct_24h, high_24h=new_high,
                                low_24h=new_low, sentiment=new_sent,
                                rsi=round(new_rsi, 2), signal=sig,
                                signal_conf=round(conf, 3),
                                updated_at=datetime.utcnow(),
                            )
                        )

                        if random.random() < 0.15:
                            o = asset.price; c = new_price
                            h = round(max(o, c) * (1 + abs(random.gauss(0, 0.08)) / 100), 6)
                            l = round(min(o, c) * (1 - abs(random.gauss(0, 0.08)) / 100), 6)
                            db.add(PriceHistory(
                                asset_id=asset.id, open=round(o, 6),
                                high=h, low=l, close=round(c, 6),
                                volume=round(asset.volume / 288 * random.uniform(0.5, 1.5), 2),
                                interval="5m",
                            ))

                        price_data.append({
                            "symbol": asset.symbol, "name": asset.name,
                            "price": new_price, "change_24h": change_24h,
                            "change_pct": pct_24h, "open_price": open_p,
                            "high_24h": new_high, "low_24h": new_low,
                            "volume": asset.volume, "market_cap": asset.market_cap,
                            "asset_type": asset.asset_type, "icon": asset.icon,
                            "color": asset.color, "sentiment": new_sent,
                            "rsi": round(new_rsi, 2), "signal": sig,
                            "signal_conf": round(conf, 3),
                            "order_book": _gen_order_book(new_price),
                            "updated_at": datetime.utcnow().isoformat(),
                        })
                    except Exception as ae:
                        logger.warning(f"Asset update error {asset.symbol}: {ae}")
                        continue

                await db.commit()

            if price_data:
                await mgr.broadcast_dashboard({
                    "type":      "price_update",
                    "data":      price_data,
                    "timestamp": datetime.utcnow().isoformat(),
                })

        except asyncio.CancelledError:
            logger.info("Price simulator stopped")
            break
        except Exception as e:
            logger.error(f"Price simulator error: {e}")
            await asyncio.sleep(5)


# ── Dashboard WebSocket ────────────────────────────────────────────────────
@router.websocket("/ws/dashboard")
async def dashboard_ws(websocket: WebSocket, token: str = Query(...)):
    user = await _get_ws_user(token)
    if not user:
        await websocket.close(code=4001, reason="Invalid token")
        return

    mgr = _get_manager()
    user_id = user.id
    await mgr.connect_dashboard(websocket, user_id)

    try:
        async with AsyncSessionLocal() as db:
            from app.crud import get_all_assets, set_user_online, get_news
            await set_user_online(db, user_id, True)
            assets = await get_all_assets(db)
            news   = await get_news(db, limit=10)

        await websocket.send_text(json.dumps({
            "type": "initial_data",
            "data": [
                {
                    "symbol": a.symbol, "name": a.name,
                    "price": a.price, "change_24h": a.change_24h,
                    "change_pct": a.change_pct, "open_price": a.open_price,
                    "high_24h": a.high_24h, "low_24h": a.low_24h,
                    "volume": a.volume, "market_cap": a.market_cap,
                    "supply": a.supply, "asset_type": a.asset_type,
                    "icon": a.icon, "color": a.color,
                    "sentiment": a.sentiment,
                    "rsi": getattr(a, "rsi", 50),
                    "signal": getattr(a, "signal", "HOLD"),
                    "signal_conf": getattr(a, "signal_conf", 0.5),
                    "order_book": _gen_order_book(a.price),
                    "updated_at": a.updated_at.isoformat(),
                }
                for a in assets
            ],
            "news": [
                {
                    "id": n.id, "title": n.title, "summary": n.summary,
                    "source": n.source, "sentiment": n.sentiment,
                    "tags": n.tags or [], "published": n.published.isoformat(),
                }
                for n in news
            ],
            "timestamp": datetime.utcnow().isoformat(),
        }, default=str))

        while True:
            try:
                raw = await asyncio.wait_for(websocket.receive_text(), timeout=30.0)
                msg = json.loads(raw)
                if msg.get("type") == "ping":
                    await websocket.send_text(json.dumps({"type": "pong"}))
            except asyncio.TimeoutError:
                try:
                    await websocket.send_text(json.dumps({"type": "ping"}))
                except Exception:
                    break

    except WebSocketDisconnect:
        pass
    except Exception as e:
        logger.error(f"Dashboard WS error user={user_id}: {e}")
    finally:
        mgr.disconnect_dashboard(user_id)
        async with AsyncSessionLocal() as db:
            from app.crud import set_user_online
            await set_user_online(db, user_id, False)


# ── Chat WebSocket ─────────────────────────────────────────────────────────
@router.websocket("/ws/chat")
async def chat_ws(
    websocket: WebSocket,
    token: str = Query(...),
    room:  str = Query("general"),
):
    user = await _get_ws_user(token)
    if not user:
        await websocket.close(code=4001, reason="Invalid token")
        return

    mgr = _get_manager()
    user_id = user.id
    await mgr.connect_chat(websocket, user_id, room)

    try:
        await mgr.broadcast_chat({
            "type": "user_joined",
            "user": {"id": user_id, "name": user.name, "avatar": user.avatar},
            "room": room, "timestamp": datetime.utcnow().isoformat(),
        }, room)

        async with AsyncSessionLocal() as db:
            from app.crud import get_messages
            msgs = await get_messages(db, room, limit=60)

        await websocket.send_text(json.dumps({
            "type": "history",
            "data": [_serialize_msg(m) for m in msgs],
            "room": room,
        }, default=str))

        while True:
            try:
                raw  = await asyncio.wait_for(websocket.receive_text(), timeout=60.0)
                data = json.loads(raw)
                t    = data.get("type", "message")

                if t == "message":
                    content = (data.get("content") or "").strip()
                    if not content:
                        continue
                    async with AsyncSessionLocal() as db:
                        from app.crud import create_message
                        msg = await create_message(
                            db, user_id, content, room,
                            data.get("msg_type", "text"),
                            data.get("file_url"),
                            data.get("file_name"),
                            data.get("file_size"),
                            data.get("reply_to"),
                        )
                        serialized = _serialize_msg(msg)
                    await mgr.broadcast_chat(
                        {"type": "message", "data": serialized, "room": room}, room
                    )
                    await mgr.broadcast_notification({
                        "type":          "chat_notification",
                        "title":         f"#{room}",
                        "message":       f"{user.name}: {content[:60]}",
                        "notif_type":    "chat",
                        "sender_avatar": user.avatar,
                        "timestamp":     datetime.utcnow().isoformat(),
                        "read_status":   False,
                    })

                elif t == "typing":
                    await mgr.send_typing(room, user_id, user.name, bool(data.get("is_typing", False)))

                elif t == "reaction":
                    async with AsyncSessionLocal() as db:
                        from app.crud import add_reaction
                        await add_reaction(db, data.get("message_id"), user_id, data.get("emoji", "👍"))
                    await mgr.broadcast_chat({
                        "type": "reaction", "message_id": data.get("message_id"),
                        "user_id": user_id, "emoji": data.get("emoji"), "room": room,
                    }, room)

                elif t == "ping":
                    await websocket.send_text(json.dumps({"type": "pong"}))

            except asyncio.TimeoutError:
                try:
                    await websocket.send_text(json.dumps({"type": "ping"}))
                except Exception:
                    break

    except WebSocketDisconnect:
        pass
    except Exception as e:
        logger.error(f"Chat WS error user={user_id}: {e}")
    finally:
        mgr.disconnect_chat(user_id, room)
        await mgr.broadcast_chat({
            "type": "user_left",
            "user": {"id": user_id, "name": user.name},
            "room": room, "timestamp": datetime.utcnow().isoformat(),
        }, room)


# ── Notifications WebSocket ────────────────────────────────────────────────
@router.websocket("/ws/notifications")
async def notifications_ws(websocket: WebSocket, token: str = Query(...)):
    user = await _get_ws_user(token)
    if not user:
        await websocket.close(code=4001, reason="Invalid token")
        return

    mgr = _get_manager()
    user_id = user.id
    await mgr.connect_notifications(websocket, user_id)

    try:
        async with AsyncSessionLocal() as db:
            from app.crud import get_notifications
            notifs = await get_notifications(db, user_id, limit=50)

        await websocket.send_text(json.dumps({
            "type": "history",
            "data": [_serialize_notif(n) for n in notifs],
        }, default=str))

        while True:
            try:
                raw = await asyncio.wait_for(websocket.receive_text(), timeout=60.0)
                msg = json.loads(raw)
                if msg.get("type") == "ping":
                    await websocket.send_text(json.dumps({"type": "pong"}))
            except asyncio.TimeoutError:
                try:
                    await websocket.send_text(json.dumps({"type": "ping"}))
                except Exception:
                    break

    except WebSocketDisconnect:
        pass
    except Exception as e:
        logger.error(f"Notifications WS error user={user_id}: {e}")
    finally:
        mgr.disconnect_notifications(user_id)


# ── Serializers ────────────────────────────────────────────────────────────
def _serialize_msg(m) -> dict:
    return {
        "id":        m.id,
        "content":   m.content,
        "msg_type":  m.msg_type,
        "file_url":  m.file_url,
        "file_name": getattr(m, "file_name", None),
        "file_size": getattr(m, "file_size", None),
        "reply_to":  getattr(m, "reply_to", None),
        "edited":    getattr(m, "edited", False),
        "pinned":    getattr(m, "pinned", False),
        "timestamp": m.timestamp.isoformat(),
        "room":      m.room,
        "reactions": [
            {"emoji": r.emoji, "user_id": r.user_id}
            for r in (m.reactions or [])
        ],
        "sender": {
            "id":         m.sender.id,
            "name":       m.sender.name,
            "avatar":     m.sender.avatar,
            "email":      m.sender.email,
            "is_online":  m.sender.is_online,
            "is_admin":   m.sender.is_admin,
            "created_at": m.sender.created_at.isoformat(),
        } if m.sender else {},
    }


def _serialize_notif(n) -> dict:
    return {
        "id":          n.id,
        "user_id":     n.user_id,
        "title":       n.title,
        "message":     n.message,
        "notif_type":  n.notif_type,
        "read_status": n.read_status,
        "action_url":  getattr(n, "action_url", None),
        "created_at":  n.created_at.isoformat(),
    }