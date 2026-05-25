"""Portfolio Router"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update, delete
from app.database import get_db
from app.auth import get_current_user
from datetime import datetime

router = APIRouter(prefix="/portfolio", tags=["portfolio"])


@router.get("/")
async def get_portfolio(
    db: AsyncSession = Depends(get_db),
    user=Depends(get_current_user),
):
    from app.models import Portfolio, Asset

    p_res    = await db.execute(
        select(Portfolio).where(Portfolio.user_id == user.id)
    )
    positions = p_res.scalars().all()

    a_res     = await db.execute(select(Asset))
    price_map = {a.symbol: a.price for a in a_res.scalars().all()}

    result      = []
    total_value = 0.0
    total_cost  = 0.0

    for p in positions:
        curr  = price_map.get(p.asset_symbol, p.avg_buy_price)
        value = p.quantity * curr
        cost  = p.quantity * p.avg_buy_price
        pnl   = value - cost
        pnl_pct = (pnl / cost * 100) if cost > 0 else 0.0
        total_value += value
        total_cost  += cost
        result.append({
            "id":            p.id,
            "symbol":        p.asset_symbol,
            "quantity":      p.quantity,
            "avg_buy_price": p.avg_buy_price,
            "current_price": curr,
            "value":         round(value, 4),
            "cost":          round(cost,  4),
            "pnl":           round(pnl,   4),
            "pnl_pct":       round(pnl_pct, 2),
            "created_at":    p.created_at.isoformat(),
        })

    total_pnl     = total_value - total_cost
    total_pnl_pct = (total_pnl / total_cost * 100) if total_cost > 0 else 0.0

    return {
        "positions": result,
        "summary": {
            "total_value":   round(total_value,   2),
            "total_cost":    round(total_cost,    2),
            "total_pnl":     round(total_pnl,     2),
            "total_pnl_pct": round(total_pnl_pct, 2),
        },
    }


@router.post("/")
async def add_position(
    data: dict,
    db: AsyncSession = Depends(get_db),
    user=Depends(get_current_user),
):
    from app.models import Portfolio

    symbol        = (data.get("symbol") or "").upper().strip()
    quantity      = float(data.get("quantity") or 0)
    avg_buy_price = float(data.get("avg_buy_price") or 0)

    if not symbol:
        raise HTTPException(400, "Symbol required")
    if quantity <= 0:
        raise HTTPException(400, "Quantity must be > 0")
    if avg_buy_price <= 0:
        raise HTTPException(400, "Price must be > 0")

    # Check existing
    res      = await db.execute(
        select(Portfolio).where(
            Portfolio.user_id     == user.id,
            Portfolio.asset_symbol == symbol,
        )
    )
    existing = res.scalar_one_or_none()

    if existing:
        new_qty = existing.quantity + quantity
        new_avg = (
            existing.quantity * existing.avg_buy_price +
            quantity * avg_buy_price
        ) / new_qty
        await db.execute(
            update(Portfolio).where(Portfolio.id == existing.id)
            .values(
                quantity=round(new_qty, 8),
                avg_buy_price=round(new_avg, 6),
                updated_at=datetime.utcnow(),
            )
        )
    else:
        db.add(Portfolio(
            user_id=user.id,
            asset_symbol=symbol,
            quantity=quantity,
            avg_buy_price=avg_buy_price,
        ))

    await db.commit()
    return {"message": "Position updated"}


@router.delete("/{symbol}")
async def remove_position(
    symbol: str,
    db: AsyncSession = Depends(get_db),
    user=Depends(get_current_user),
):
    from app.models import Portfolio
    symbol = symbol.upper()
    await db.execute(
        delete(Portfolio).where(
            Portfolio.user_id     == user.id,
            Portfolio.asset_symbol == symbol,
        )
    )
    await db.commit()
    return {"message": f"{symbol} position removed"}