from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import engine, Base
from .routes import auth, transactions, categories, budgets, goals, analytics

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Neon Flux Finance API",
    description="Cyberpunk-themed finance tracker API",
    version="1.0.0"
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router)
app.include_router(transactions.router)
app.include_router(categories.router)
app.include_router(budgets.router)
app.include_router(goals.router)
app.include_router(analytics.router)

@app.get("/")
def read_root():
    return {
        "message": "Welcome to Neon Flux Finance API",
        "version": "1.0.0",
        "docs": "/docs"
    }