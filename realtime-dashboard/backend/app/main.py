import asyncio
import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("🚀 Starting Nexus Dashboard API v3.0...")
    from app.database import init_db, AsyncSessionLocal
    from app.crud import (
        seed_assets, seed_news, seed_price_history,
        seed_economic_calendar, seed_live_trades,
    )

    try:
        await init_db()
        async with AsyncSessionLocal() as db:
            await seed_assets(db)
            await seed_price_history(db)
            await seed_news(db)
            await seed_economic_calendar(db)
            await seed_live_trades(db)
        logger.info("✅ All data seeded")
    except Exception as e:
        logger.error(f"❌ Startup error: {e}")
        import traceback; traceback.print_exc()
        raise

    from app.routers.websockets import simulate_prices
    price_task = asyncio.create_task(simulate_prices())
    logger.info("✅ All systems running — Nexus v3.0 ready!")
    yield

    price_task.cancel()
    try:
        await price_task
    except asyncio.CancelledError:
        pass
    logger.info("👋 Shutdown complete")


app = FastAPI(title="Nexus Dashboard API v3.0", version="3.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", "*"],
    allow_credentials=True, allow_methods=["*"], allow_headers=["*"],
)

from app.routers.auth          import router as auth_router
from app.routers.users         import router as users_router
from app.routers.assets        import router as assets_router
from app.routers.chat          import router as chat_router
from app.routers.notifications import router as notifications_router
from app.routers.portfolio     import router as portfolio_router
from app.routers.news          import router as news_router
from app.routers.trading       import router as trading_router
from app.routers.websockets    import router as ws_router

for r, prefix in [
    (auth_router, "/api"), (users_router, "/api"),
    (assets_router, "/api"), (chat_router, "/api"),
    (notifications_router, "/api"), (portfolio_router, "/api"),
    (news_router, "/api"), (trading_router, "/api"),
]:
    app.include_router(r, prefix=prefix)
app.include_router(ws_router)

@app.get("/")
async def root():
    return {"status": "running", "version": "3.0.0"}

@app.get("/health")
async def health():
    return {"status": "healthy"}