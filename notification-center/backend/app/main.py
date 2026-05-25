from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import logging
import os
from dotenv import load_dotenv

from app.database import init_db
from app.routers import notifications

load_dotenv()

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
)
logger = logging.getLogger(__name__)

# Allow all origins in dev (restrict in production)
ALLOWED_ORIGINS = [
    'http://localhost:5173',
    'http://localhost:3000',
    'http://127.0.0.1:5173',
    'http://127.0.0.1:3000',
    'http://localhost:8000',
]


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info('🚀 Starting Notification Center API...')
    await init_db()
    logger.info('✅ Database initialized')
    yield
    logger.info('🛑 Shutting down...')


app = FastAPI(
    title='Notification Center API',
    description='Real-time notification system with WebSocket support',
    version='1.0.0',
    lifespan=lifespan,
)

# ── CORS Middleware ──────────────────────────────────────────────────────────
# NOTE: For WebSockets, CORS is handled differently.
# The CORSMiddleware below handles REST. WebSocket origins
# are validated inside the endpoint itself.
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=['*'],
    allow_headers=['*'],
)

app.include_router(notifications.router)


@app.get('/health')
async def health_check():
    return {
        'status':  'ok',
        'service': 'notification-center',
        'version': '1.0.0',
    }


@app.get('/')
async def root():
    return {
        'service': 'Notification Center API',
        'docs':    '/docs',
        'health':  '/health',
    }