from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pathlib import Path
from .config import settings
from .database import engine, Base
from .routes import (
    auth_router,
    products_router,
    cart_router,
    orders_router,
    admin_router,
    upload_router
)

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="SchoolBag E-Commerce API",
    description="Full-featured e-commerce API for school bags",
    version="1.0.0"
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS.split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve uploaded files
upload_dir = Path("uploads")
upload_dir.mkdir(exist_ok=True)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

# Include routers
app.include_router(auth_router)
app.include_router(products_router)
app.include_router(cart_router)
app.include_router(orders_router)
app.include_router(admin_router)
app.include_router(upload_router)

@app.get("/")
def root():
    return {
        "message": "Welcome to SchoolBag E-Commerce API",
        "docs": "/docs",
        "version": "1.0.0"
    }

@app.get("/health")
def health_check():
    return {"status": "healthy"}