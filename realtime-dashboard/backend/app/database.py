import os
from sqlalchemy.ext.asyncio import (
    AsyncSession,
    create_async_engine,
    async_sessionmaker,
)
from sqlalchemy.orm import DeclarativeBase
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "sqlite+aiosqlite:///./dashboard.db"
)

engine = create_async_engine(
    DATABASE_URL,
    echo=False,
    connect_args={"check_same_thread": False},
)

AsyncSessionLocal = async_sessionmaker(
    engine,
    class_=AsyncSession,
    expire_on_commit=False,
)


class Base(DeclarativeBase):
    pass


async def get_db():
    async with AsyncSessionLocal() as session:
        try:
            yield session
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()


async def init_db():
    """
    Create all tables. Import every model here so SQLAlchemy
    knows about them before calling create_all().
    """
    # ── Import ALL models so Base.metadata knows about every table ──
    from app.models import (       # noqa: F401
        User,
        Message,
        MessageReaction,
        Notification,
        Asset,
        PriceHistory,
        Watchlist,
        Portfolio,
        PriceAlert,
        Trade,
        NewsItem,
        EconomicEvent,
    )

    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    import logging
    logging.getLogger(__name__).info("✅ All database tables created")