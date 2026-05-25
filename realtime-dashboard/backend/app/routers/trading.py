from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from app.database import get_db
from app.auth import get_current_user
from datetime import datetime
import logging

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/trading", tags=["trading"])


@router.get("/signals")
async def get_signals(
    db: AsyncSession = Depends(get_db),
    _=Depends(get_current_user),
):
    """Get AI trading signals for all assets."""
    from app.models import Asset
    result = await db.execute(select(Asset))
    assets = result.scalars().all()
    return [
        {
            "symbol":     a.symbol,
            "name":       a.name,
            "price":      a.price,
            "signal":     a.signal,
            "confidence": round(a.signal_conf * 100, 1),
            "rsi":        round(a.rsi, 2),
            "sentiment":  a.sentiment,
            "change_pct": a.change_pct,
            "color":      a.color,
            "icon":       a.icon,
        }
        for a in assets
    ]


@router.get("/trades")
async def get_trades(
    db: AsyncSession = Depends(get_db),
    user=Depends(get_current_user),
):
    from app.models import Trade
    result = await db.execute(
        select(Trade)
        .where(Trade.user_id == user.id)
        .order_by(desc(Trade.created_at))
        .limit(50)
    )
    trades = result.scalars().all()
    return [
        {
            "id":           t.id,
            "symbol":       t.asset_symbol,
            "type":         t.trade_type,
            "quantity":     t.quantity,
            "price":        t.price,
            "total":        t.total,
            "fee":          t.fee,
            "note":         t.note,
            "created_at":   t.created_at.isoformat(),
        }
        for t in trades
    ]


@router.post("/trades")
async def create_trade(
    data: dict,
    db: AsyncSession = Depends(get_db),
    user=Depends(get_current_user),
):
    from app.models import Trade, Asset, Portfolio
    from sqlalchemy import update

    symbol     = data.get("symbol", "").upper()
    trade_type = data.get("type", "BUY").upper()
    quantity   = float(data.get("quantity", 0))
    price      = float(data.get("price", 0))

    if quantity <= 0 or price <= 0:
        raise HTTPException(400, "Invalid quantity or price")

    fee   = round(quantity * price * 0.001, 4)  # 0.1% fee
    total = round(quantity * price + fee, 4)

    trade = Trade(
        user_id=user.id, asset_symbol=symbol,
        trade_type=trade_type, quantity=quantity,
        price=price, total=total, fee=fee,
        note=data.get("note", ""),
    )
    db.add(trade)

    # Update portfolio
    p_res = await db.execute(
        select(Portfolio).where(
            Portfolio.user_id == user.id,
            Portfolio.asset_symbol == symbol,
        )
    )
    existing = p_res.scalar_one_or_none()

    if trade_type == "BUY":
        if existing:
            new_qty  = existing.quantity + quantity
            new_cost = (existing.quantity * existing.avg_buy_price + quantity * price) / new_qty
            await db.execute(
                update(Portfolio).where(Portfolio.id == existing.id)
                .values(quantity=round(new_qty, 8), avg_buy_price=round(new_cost, 6), updated_at=datetime.utcnow())
            )
        else:
            db.add(Portfolio(user_id=user.id, asset_symbol=symbol, quantity=quantity, avg_buy_price=price))
    elif trade_type == "SELL" and existing:
        new_qty = existing.quantity - quantity
        if new_qty <= 0:
            await db.execute(
                __import__("sqlalchemy", fromlist=["delete"]).delete(Portfolio).where(Portfolio.id == existing.id)
            )
        else:
            await db.execute(
                update(Portfolio).where(Portfolio.id == existing.id)
                .values(quantity=round(new_qty, 8), updated_at=datetime.utcnow())
            )

    await db.commit()
    return {"message": "Trade executed", "fee": fee, "total": total}


@router.get("/alerts")
async def get_alerts(
    db: AsyncSession = Depends(get_db),
    user=Depends(get_current_user),
):
    from app.models import PriceAlert
    result = await db.execute(
        select(PriceAlert)
        .where(PriceAlert.user_id == user.id, PriceAlert.active == True)
        .order_by(desc(PriceAlert.created_at))
    )
    alerts = result.scalars().all()
    return [
        {
            "id":           a.id,
            "symbol":       a.asset_symbol,
            "target_price": a.target_price,
            "direction":    a.direction,
            "triggered":    a.triggered,
            "active":       a.active,
            "note":         a.note,
            "created_at":   a.created_at.isoformat(),
        }
        for a in alerts
    ]


@router.post("/alerts")
async def create_alert(
    data: dict,
    db: AsyncSession = Depends(get_db),
    user=Depends(get_current_user),
):
    from app.models import PriceAlert, Asset
    symbol = data.get("symbol", "").upper()

    asset_res = await db.execute(select(Asset).where(Asset.symbol == symbol))
    asset = asset_res.scalar_one_or_none()
    if not asset:
        raise HTTPException(404, f"Asset {symbol} not found")

    alert = PriceAlert(
        user_id=user.id, asset_id=asset.id,
        asset_symbol=symbol,
        target_price=float(data.get("target_price", 0)),
        direction=data.get("direction", "above"),
        note=data.get("note", ""),
    )
    db.add(alert)
    await db.commit()
    await db.refresh(alert)
    return {"message": "Alert created", "id": alert.id}


@router.delete("/alerts/{alert_id}")
async def delete_alert(
    alert_id: int,
    db: AsyncSession = Depends(get_db),
    user=Depends(get_current_user),
):
    from app.models import PriceAlert
    from sqlalchemy import delete
    await db.execute(
        delete(PriceAlert).where(
            PriceAlert.id == alert_id,
            PriceAlert.user_id == user.id,
        )
    )
    await db.commit()
    return {"message": "Alert deleted"}


@router.get("/fear-greed")
async def fear_greed_index(
    db: AsyncSession = Depends(get_db),
    _=Depends(get_current_user),
):
    """Calculate Fear & Greed Index from market data."""
    from app.models import Asset
    result = await db.execute(select(Asset).where(Asset.asset_type == "crypto"))
    assets = result.scalars().all()

    if not assets:
        return {"value": 50, "label": "Neutral", "color": "#f59e0b"}

    avg_sentiment = sum(a.sentiment for a in assets) / len(assets)
    gainers_pct   = sum(1 for a in assets if (a.change_pct or 0) > 0) / len(assets)
    avg_rsi       = sum(a.rsi for a in assets) / len(assets)

    # Weighted score
    score = (
        avg_sentiment * 0.4 +
        gainers_pct   * 0.3 +
        (avg_rsi / 100) * 0.3
    ) * 100

    score = round(max(0, min(100, score)), 1)

    if score >= 75:   label, color = "Extreme Greed", "#22c55e"
    elif score >= 60: label, color = "Greed",         "#4ade80"
    elif score >= 45: label, color = "Neutral",        "#f59e0b"
    elif score >= 30: label, color = "Fear",           "#f87171"
    else:             label, color = "Extreme Fear",   "#ef4444"

    return {
        "value": score, "label": label, "color": color,
        "components": {
            "sentiment": round(avg_sentiment * 100, 1),
            "momentum":  round(gainers_pct * 100, 1),
            "rsi":       round(avg_rsi, 1),
        }
    }


@router.get("/screener")
async def screener(
    min_change: float = -100,
    max_change: float = 100,
    asset_type: str   = "all",
    min_volume: float = 0,
    signal:     str   = "all",
    db: AsyncSession  = Depends(get_db),
    _=Depends(get_current_user),
):
    from app.models import Asset
    from sqlalchemy import and_

    filters = [
        Asset.change_pct >= min_change,
        Asset.change_pct <= max_change,
        Asset.volume     >= min_volume,
    ]
    if asset_type != "all":
        filters.append(Asset.asset_type == asset_type)
    if signal != "all":
        filters.append(Asset.signal == signal.upper())

    result = await db.execute(select(Asset).where(and_(*filters)))
    assets = result.scalars().all()

    return [
        {
            "symbol":     a.symbol, "name": a.name,
            "price":      a.price, "change_pct": a.change_pct,
            "volume":     a.volume, "market_cap": a.market_cap,
            "signal":     a.signal, "signal_conf": a.signal_conf,
            "rsi":        a.rsi, "sentiment": a.sentiment,
            "asset_type": a.asset_type, "icon": a.icon, "color": a.color,
        }
        for a in assets
    ]


@router.get("/calendar")
async def economic_calendar(
    db: AsyncSession = Depends(get_db),
    _=Depends(get_current_user),
):
    from app.models import EconomicEvent
    from sqlalchemy import asc
    result = await db.execute(
        select(EconomicEvent).order_by(asc(EconomicEvent.event_time)).limit(20)
    )
    events = result.scalars().all()
    return [
        {
            "id":         e.id, "title": e.title,
            "country":    e.country, "impact": e.impact,
            "forecast":   e.forecast, "previous": e.previous,
            "actual":     e.actual, "category": e.category,
            "event_time": e.event_time.isoformat(),
        }
        for e in events
    ]