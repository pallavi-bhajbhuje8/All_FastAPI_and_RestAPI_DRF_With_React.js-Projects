import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from database import engine, SessionLocal, Base
from models.models import User, UserRole
from auth import get_password_hash

Base.metadata.create_all(bind=engine)

db = SessionLocal()

demo_users = [
    {"name": "Admin User", "email": "admin@medevio.com", "password": "admin123", "role": UserRole.admin},
    {"name": "Dr. Sarah Smith", "email": "dr.smith@medevio.com", "password": "doctor123", "role": UserRole.provider, "specialization": "Cardiology"},
    {"name": "Dr. James Wilson", "email": "dr.wilson@medevio.com", "password": "doctor123", "role": UserRole.provider, "specialization": "Neurology"},
    {"name": "Dr. Emily Chen", "email": "dr.chen@medevio.com", "password": "doctor123", "role": UserRole.provider, "specialization": "Pediatrics"},
    {"name": "Patient User", "email": "patient@medevio.com", "password": "patient123", "role": UserRole.user},
]

for data in demo_users:
    existing = db.query(User).filter(User.email == data["email"]).first()
    if not existing:
        user = User(
            name=data["name"],
            email=data["email"],
            hashed_password=get_password_hash(data["password"]),
            role=data["role"],
            specialization=data.get("specialization")
        )
        db.add(user)

db.commit()
db.close()
print("✅ Demo users seeded successfully!")
print("Admin: admin@medevio.com / admin123")
print("Doctor: dr.smith@medevio.com / doctor123")
print("Patient: patient@medevio.com / patient123")