from fastapi import FastAPI, WebSocket, WebSocketDisconnect, Query, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session
from database import engine, SessionLocal, get_db
from models import models
from routers import auth, appointments, chat, analytics, users
from websocket_manager import manager
from services.auth_service import get_current_user_from_token
from models.models import User, Message, Notification, ActivityLog
import json
import logging
import asyncio
import os
from datetime import datetime
from routers import health_records
from routers import advanced
from routers import ultra_advanced

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

models.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="MEDEVIO Healthcare API",
    description="Full-stack healthcare appointment booking system",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

os.makedirs("uploads", exist_ok=True)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

app.include_router(auth.router)
app.include_router(appointments.router)
app.include_router(chat.router)
app.include_router(analytics.router)
app.include_router(users.router)


def seed_database():
    db = SessionLocal()
    try:
        if db.query(User).count() > 0:
            return

        from services.auth_service import get_password_hash

        admin = User(
            email="admin@medevio.com",
            username="admin",
            full_name="Admin User",
            hashed_password=get_password_hash("admin123"),
            role="admin"
        )
        provider1 = User(
            email="dr.smith@medevio.com",
            username="dr_smith",
            full_name="Dr. Sarah Smith",
            hashed_password=get_password_hash("doctor123"),
            role="provider"
        )
        provider2 = User(
            email="dr.johnson@medevio.com",
            username="dr_johnson",
            full_name="Dr. James Johnson",
            hashed_password=get_password_hash("doctor123"),
            role="provider"
        )
        patient1 = User(
            email="patient@medevio.com",
            username="john_doe",
            full_name="John Doe",
            hashed_password=get_password_hash("patient123"),
            role="user"
        )

        db.add_all([admin, provider1, provider2, patient1])
        db.commit()
        logger.info("Database seeded successfully")
    finally:
        db.close()


seed_database()


@app.websocket("/ws/{user_id}")
async def websocket_endpoint(websocket: WebSocket, user_id: int, token: str = Query(...)):
    db = SessionLocal()
    try:
        user = get_current_user_from_token(db, token)
        if not user or user.id != user_id:
            await websocket.close(code=4001)
            return

        await manager.connect(websocket, user_id)

        user.is_online = True
        db.commit()

        await manager.broadcast({
            "event": "user_status",
            "user_id": user_id,
            "is_online": True,
            "username": user.full_name
        })

        await websocket.send_text(json.dumps({
            "event": "connected",
            "message": "Connected to MEDEVIO",
            "online_users": manager.get_online_users()
        }))

        while True:
            try:
                data = await asyncio.wait_for(websocket.receive_text(), timeout=30.0)
                message_data = json.loads(data)
                event = message_data.get("event")

                if event == "chat_message":
                    receiver_id = message_data.get("receiver_id")
                    content = message_data.get("content", "")

                    if receiver_id and content:
                        msg = Message(
                            sender_id=user_id,
                            receiver_id=receiver_id,
                            content=content,
                            message_type="text"
                        )
                        db.add(msg)
                        db.commit()
                        db.refresh(msg)

                        msg_payload = {
                            "event": "chat_message",
                            "id": msg.id,
                            "sender_id": user_id,
                            "receiver_id": receiver_id,
                            "content": content,
                            "sender_name": user.full_name,
                            "created_at": msg.created_at.isoformat(),
                            "message_type": "text"
                        }
                        await manager.send_personal_message(msg_payload, receiver_id)
                        await manager.send_personal_message(msg_payload, user_id)

                elif event == "typing":
                    receiver_id = message_data.get("receiver_id")
                    if receiver_id:
                        await manager.send_personal_message({
                            "event": "typing",
                            "user_id": user_id,
                            "username": user.full_name,
                            "is_typing": message_data.get("is_typing", False)
                        }, receiver_id)

                elif event == "ping":
                    await websocket.send_text(json.dumps({"event": "pong"}))

            except asyncio.TimeoutError:
                try:
                    await websocket.send_text(json.dumps({"event": "ping"}))
                except Exception:
                    break

    except WebSocketDisconnect:
        logger.info(f"User {user_id} disconnected")
    except Exception as e:
        logger.error(f"WebSocket error for user {user_id}: {e}")
    finally:
        manager.disconnect(websocket, user_id)
        try:
            user_obj = db.query(User).filter(User.id == user_id).first()
            if user_obj:
                user_obj.is_online = False
                db.commit()
            await manager.broadcast({
                "event": "user_status",
                "user_id": user_id,
                "is_online": False
            })
        except Exception:
            pass
        db.close()


@app.get("/")
async def root():
    return {
        "message": "MEDEVIO Healthcare API",
        "version": "1.0.0",
        "docs": "/docs",
        "status": "running"
    }


@app.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.utcnow().isoformat()}
app.include_router(health_records.router)
app.include_router(advanced.router)


app.include_router(ultra_advanced.router)

# Also add this seed function call for hospital beds
def seed_beds():
    db = SessionLocal()
    try:
        from models.models import HospitalBed
        if db.query(HospitalBed).count() > 0:
            return
        wards = [
            ("General Ward", 10, "general", 1),
            ("ICU", 6, "intensive", 2),
            ("Pediatrics", 8, "pediatric", 1),
            ("Cardiology", 6, "cardiac", 3),
            ("Surgery", 4, "surgical", 2),
        ]
        import random
        for ward_name, count, bed_type, floor in wards:
            for i in range(1, count + 1):
                bed = HospitalBed(
                    ward_name=ward_name,
                    bed_number=f"{ward_name[0]}{i:02d}",
                    bed_type=bed_type,
                    floor=floor,
                    status=random.choice(["available", "available", "occupied"])
                )
                db.add(bed)
        db.commit()
    finally:
        db.close()

seed_database()
seed_beds()