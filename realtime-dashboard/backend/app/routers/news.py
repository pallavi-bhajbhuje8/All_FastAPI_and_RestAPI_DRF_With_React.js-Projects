"""News Router"""
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from app.database import get_db
from app.auth import get_current_user

router = APIRouter(prefix="/news", tags=["news"])


@router.get("/")
async def get_news(
    limit: int = 20,
    db: AsyncSession = Depends(get_db),
    _=Depends(get_current_user),
):
    from app.models import NewsItem
    result = await db.execute(
        select(NewsItem)
        .order_by(desc(NewsItem.published))
        .limit(limit)
    )
    items = result.scalars().all()
    return [
        {
            "id":        n.id,
            "title":     n.title,
            "summary":   n.summary,
            "source":    n.source,
            "sentiment": n.sentiment,
            "tags":      n.tags or [],
            "image_url": n.image_url or "",
            "published": n.published.isoformat(),
        }
        for n in items
    ]