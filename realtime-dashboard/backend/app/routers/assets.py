from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.auth import get_current_user
from typing import Optional

router = APIRouter(prefix="/assets", tags=["assets"])


def _asset_dict(a) -> dict:
    return {
        "id": a.id,
        "symbol": a.symbol,
        "name": a.name,
        "price": a.price,
        "change_24h": a.change_24h,
        "change_pct": a.change_pct,
        "volume": a.volume,
        "market_cap": a.market_cap,
        "asset_type": a.asset_type,
        "icon": a.icon,
        "updated_at": a.updated_at.isoformat(),
    }


def _wl_dict(w) -> dict:
    return {
        "id": w.id,
        "user_id": w.user_id,
        "asset_symbol": w.asset_symbol,
        "alert_price": w.alert_price,
    }


@router.get("/")
async def list_assets(
    db: AsyncSession = Depends(get_db),
    _=Depends(get_current_user),
):
    from app.crud import get_all_assets
    assets = await get_all_assets(db)
    return [_asset_dict(a) for a in assets]


@router.get("/watchlist")
async def my_watchlist(
    db: AsyncSession = Depends(get_db),
    user=Depends(get_current_user),
):
    from app.crud import get_watchlist
    items = await get_watchlist(db, user.id)
    return [_wl_dict(w) for w in items]


@router.post("/watchlist")
async def add_watchlist(
    data: dict,
    db: AsyncSession = Depends(get_db),
    user=Depends(get_current_user),
):
    from app.crud import add_to_watchlist
    symbol = data.get("asset_symbol", "")
    alert_price = data.get("alert_price")
    wl = await add_to_watchlist(db, user.id, symbol, alert_price)
    return _wl_dict(wl)


@router.delete("/watchlist/{symbol}")
async def remove_watchlist(
    symbol: str,
    db: AsyncSession = Depends(get_db),
    user=Depends(get_current_user),
):
    from app.crud import remove_from_watchlist
    await remove_from_watchlist(db, user.id, symbol)
    return {"message": "Removed"}