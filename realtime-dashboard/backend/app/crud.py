"""
Complete CRUD operations for Nexus Dashboard
All functions use lazy imports inside function bodies to avoid circular imports.
"""
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update, desc, delete, func
from sqlalchemy.orm import selectinload
from datetime import datetime, timedelta
from typing import List, Optional
import logging
import random

logger = logging.getLogger(__name__)


# ─────────────────────────────────────────────────────────────────────────────
# USERS
# ─────────────────────────────────────────────────────────────────────────────
async def create_user(db: AsyncSession, name: str, email: str, password: str):
    from app.models import User
    from app.auth import get_password_hash

    avatar_num = (abs(hash(email)) % 70) + 1
    user = User(
        name=name.strip(),
        email=email.lower().strip(),
        hashed_password=get_password_hash(password),
        avatar=f"https://i.pravatar.cc/150?img={avatar_num}",
        is_online=False,
        is_admin=False,
    )
    db.add(user)
    await db.commit()
    await db.refresh(user)
    logger.info(f"✅ Created user: {user.email} id={user.id}")
    return user


async def get_user_by_email(db: AsyncSession, email: str):
    from app.models import User
    result = await db.execute(
        select(User).where(User.email == email.lower().strip())
    )
    return result.scalar_one_or_none()


async def get_user_by_id(db: AsyncSession, user_id: int):
    from app.models import User
    result = await db.execute(select(User).where(User.id == user_id))
    return result.scalar_one_or_none()


async def get_all_users(db: AsyncSession) -> List:
    from app.models import User
    result = await db.execute(select(User))
    return list(result.scalars().all())


async def set_user_online(db: AsyncSession, user_id: int, status: bool):
    from app.models import User
    await db.execute(
        update(User)
        .where(User.id == user_id)
        .values(is_online=status, last_seen=datetime.utcnow())
    )
    await db.commit()


async def update_user_profile(db: AsyncSession, user_id: int, data: dict):
    from app.models import User
    allowed = {"name", "bio", "theme", "sound_enabled", "currency", "avatar"}
    values  = {k: v for k, v in data.items() if k in allowed and v is not None}
    if values:
        await db.execute(
            update(User).where(User.id == user_id).values(**values)
        )
        await db.commit()
    result = await db.execute(select(User).where(User.id == user_id))
    return result.scalar_one_or_none()


# ─────────────────────────────────────────────────────────────────────────────
# ASSETS
# ─────────────────────────────────────────────────────────────────────────────
async def get_all_assets(db: AsyncSession) -> List:
    from app.models import Asset
    result = await db.execute(select(Asset))
    return list(result.scalars().all())


async def get_asset_by_symbol(db: AsyncSession, symbol: str):
    from app.models import Asset
    result = await db.execute(
        select(Asset).where(Asset.symbol == symbol.upper())
    )
    return result.scalar_one_or_none()


async def get_price_history(
    db: AsyncSession,
    asset_id: int,
    interval: str = "5m",
    limit: int = 100,
) -> List:
    from app.models import PriceHistory
    result = await db.execute(
        select(PriceHistory)
        .where(
            PriceHistory.asset_id == asset_id,
            PriceHistory.interval == interval,
        )
        .order_by(desc(PriceHistory.timestamp))
        .limit(limit)
    )
    return list(reversed(result.scalars().all()))


async def seed_assets(db: AsyncSession):
    from app.models import Asset

    result = await db.execute(select(Asset))
    if result.scalars().first():
        logger.info("Assets already seeded — skipping")
        return

    assets = [
        Asset(
            symbol="BTC",  name="Bitcoin",
            price=67543.21, open_price=66299.71,
            high_24h=68120.00, low_24h=65800.00,
            change_24h=1243.50, change_pct=1.87,
            volume=28_500_000_000, market_cap=1_320_000_000_000,
            supply=19_600_000, asset_type="crypto",
            icon="₿", color="#F7931A", sentiment=0.72,
            signal="BUY", signal_conf=0.78, rsi=42.0,
        ),
        Asset(
            symbol="ETH",  name="Ethereum",
            price=3421.88, open_price=3509.18,
            high_24h=3550.00, low_24h=3380.00,
            change_24h=-87.30, change_pct=-2.49,
            volume=14_200_000_000, market_cap=410_000_000_000,
            supply=120_000_000, asset_type="crypto",
            icon="Ξ", color="#627EEA", sentiment=0.48,
            signal="HOLD", signal_conf=0.55, rsi=52.0,
        ),
        Asset(
            symbol="SOL",  name="Solana",
            price=178.45, open_price=166.15,
            high_24h=182.00, low_24h=164.00,
            change_24h=12.30, change_pct=7.41,
            volume=3_800_000_000, market_cap=78_000_000_000,
            supply=430_000_000, asset_type="crypto",
            icon="◎", color="#9945FF", sentiment=0.81,
            signal="BUY", signal_conf=0.88, rsi=35.0,
        ),
        Asset(
            symbol="BNB",  name="Binance Coin",
            price=412.33, open_price=417.53,
            high_24h=425.00, low_24h=408.00,
            change_24h=-5.20, change_pct=-1.25,
            volume=1_900_000_000, market_cap=63_000_000_000,
            supply=153_000_000, asset_type="crypto",
            icon="B", color="#F3BA2F", sentiment=0.52,
            signal="HOLD", signal_conf=0.50, rsi=49.0,
        ),
        Asset(
            symbol="ADA",  name="Cardano",
            price=0.6234, open_price=0.5894,
            high_24h=0.6500, low_24h=0.5800,
            change_24h=0.0340, change_pct=5.77,
            volume=780_000_000, market_cap=22_000_000_000,
            supply=35_000_000_000, asset_type="crypto",
            icon="₳", color="#0033AD", sentiment=0.63,
            signal="BUY", signal_conf=0.65, rsi=38.0,
        ),
        Asset(
            symbol="DOGE", name="Dogecoin",
            price=0.1823, open_price=0.1756,
            high_24h=0.1900, low_24h=0.1720,
            change_24h=0.0067, change_pct=3.81,
            volume=2_100_000_000, market_cap=26_000_000_000,
            supply=140_000_000_000, asset_type="crypto",
            icon="Ð", color="#C2A633", sentiment=0.59,
            signal="HOLD", signal_conf=0.52, rsi=55.0,
        ),
        Asset(
            symbol="AVAX", name="Avalanche",
            price=38.92, open_price=37.14,
            high_24h=40.10, low_24h=36.80,
            change_24h=1.78, change_pct=4.79,
            volume=620_000_000, market_cap=16_000_000_000,
            supply=406_000_000, asset_type="crypto",
            icon="A", color="#E84142", sentiment=0.67,
            signal="BUY", signal_conf=0.70, rsi=40.0,
        ),
        Asset(
            symbol="LINK", name="Chainlink",
            price=18.47, open_price=17.92,
            high_24h=19.20, low_24h=17.60,
            change_24h=0.55, change_pct=3.07,
            volume=480_000_000, market_cap=11_000_000_000,
            supply=587_000_000, asset_type="crypto",
            icon="⬡", color="#2A5ADA", sentiment=0.61,
            signal="BUY", signal_conf=0.62, rsi=44.0,
        ),
        Asset(
            symbol="AAPL", name="Apple Inc.",
            price=193.42, open_price=191.28,
            high_24h=194.80, low_24h=190.50,
            change_24h=2.14, change_pct=1.12,
            volume=58_000_000, market_cap=3_000_000_000_000,
            supply=15_550_000_000, asset_type="stock",
            icon="", color="#6B7280", sentiment=0.70,
            signal="HOLD", signal_conf=0.60, rsi=58.0,
        ),
        Asset(
            symbol="TSLA", name="Tesla Inc.",
            price=248.17, open_price=255.00,
            high_24h=258.40, low_24h=246.00,
            change_24h=-6.83, change_pct=-2.68,
            volume=120_000_000, market_cap=789_000_000_000,
            supply=3_180_000_000, asset_type="stock",
            icon="T", color="#CC0000", sentiment=0.38,
            signal="SELL", signal_conf=0.72, rsi=68.0,
        ),
        Asset(
            symbol="NVDA", name="NVIDIA Corp.",
            price=875.39, open_price=853.89,
            high_24h=882.00, low_24h=850.00,
            change_24h=21.50, change_pct=2.52,
            volume=45_000_000, market_cap=2_160_000_000_000,
            supply=2_460_000_000, asset_type="stock",
            icon="N", color="#76B900", sentiment=0.85,
            signal="BUY", signal_conf=0.82, rsi=33.0,
        ),
        Asset(
            symbol="MSFT", name="Microsoft Corp.",
            price=415.26, open_price=410.14,
            high_24h=418.50, low_24h=408.00,
            change_24h=5.12, change_pct=1.25,
            volume=22_000_000, market_cap=3_080_000_000_000,
            supply=7_430_000_000, asset_type="stock",
            icon="M", color="#00A4EF", sentiment=0.74,
            signal="BUY", signal_conf=0.68, rsi=45.0,
        ),
    ]
    db.add_all(assets)
    await db.commit()
    logger.info(f"✅ Seeded {len(assets)} assets")


async def seed_price_history(db: AsyncSession):
    from app.models import Asset, PriceHistory

    count_res = await db.execute(select(func.count(PriceHistory.id)))
    if (count_res.scalar() or 0) > 0:
        logger.info("Price history already seeded — skipping")
        return

    assets_res = await db.execute(select(Asset))
    assets     = list(assets_res.scalars().all())
    now        = datetime.utcnow()

    for asset in assets:
        price = asset.price * 0.85
        for i in range(100, 0, -1):
            ts       = now - timedelta(minutes=i * 5)
            open_    = price
            change   = random.gauss(0, 0.5)
            close    = max(0.0001, open_ * (1 + change / 100))
            high     = max(open_, close) * (1 + abs(random.gauss(0, 0.2)) / 100)
            low      = min(open_, close) * (1 - abs(random.gauss(0, 0.2)) / 100)
            vol      = asset.volume / 288 * random.uniform(0.5, 1.5)
            db.add(PriceHistory(
                asset_id  = asset.id,
                open      = round(open_, 6),
                high      = round(high,  6),
                low       = round(low,   6),
                close     = round(close, 6),
                volume    = round(vol,   2),
                timestamp = ts,
                interval  = "5m",
            ))
            price = close

    await db.commit()
    logger.info("✅ Seeded price history")


async def update_trading_signals(db: AsyncSession):
    """Update AI trading signals based on RSI + sentiment."""
    from app.models import Asset

    result = await db.execute(select(Asset))
    assets = result.scalars().all()

    for asset in assets:
        current_rsi = getattr(asset, "rsi", 50) or 50
        new_rsi     = max(10, min(90, current_rsi + random.gauss(0, 2)))
        sentiment   = asset.sentiment or 0.5

        if new_rsi < 30 and sentiment > 0.5:
            signal, conf = "BUY",  min(0.95, 0.6 + (30 - new_rsi) / 100)
        elif new_rsi > 70 and sentiment < 0.5:
            signal, conf = "SELL", min(0.95, 0.6 + (new_rsi - 70) / 100)
        elif new_rsi < 40:
            signal, conf = "BUY",  0.5 + random.uniform(0, 0.2)
        elif new_rsi > 60:
            signal, conf = "SELL", 0.5 + random.uniform(0, 0.2)
        else:
            signal, conf = "HOLD", 0.4 + random.uniform(0, 0.3)

        await db.execute(
            update(Asset)
            .where(Asset.id == asset.id)
            .values(
                rsi=round(new_rsi, 2),
                signal=signal,
                signal_conf=round(conf, 3),
            )
        )

    await db.commit()


# ─────────────────────────────────────────────────────────────────────────────
# MESSAGES
# ─────────────────────────────────────────────────────────────────────────────
async def create_message(
    db: AsyncSession,
    sender_id: int,
    content: str,
    room: str = "general",
    msg_type: str = "text",
    file_url: Optional[str] = None,
    file_name: Optional[str] = None,
    file_size: Optional[int] = None,
    reply_to: Optional[int] = None,
) -> object:
    from app.models import Message, MessageReaction

    msg = Message(
        sender_id=sender_id,
        content=content,
        room=room,
        msg_type=msg_type,
        file_url=file_url,
        file_name=file_name,
        file_size=file_size,
        reply_to=reply_to,
    )
    db.add(msg)
    await db.commit()
    await db.refresh(msg)

    result = await db.execute(
        select(Message)
        .where(Message.id == msg.id)
        .options(
            selectinload(Message.sender),
            selectinload(Message.reactions),
        )
    )
    return result.scalar_one()


async def get_messages(
    db: AsyncSession,
    room: str = "general",
    limit: int = 60,
) -> List:
    from app.models import Message

    result = await db.execute(
        select(Message)
        .where(Message.room == room)
        .options(
            selectinload(Message.sender),
            selectinload(Message.reactions),
        )
        .order_by(desc(Message.timestamp))
        .limit(limit)
    )
    return list(reversed(result.scalars().all()))


async def add_reaction(
    db: AsyncSession,
    message_id: int,
    user_id: int,
    emoji: str,
):
    from app.models import MessageReaction

    result = await db.execute(
        select(MessageReaction).where(
            MessageReaction.message_id == message_id,
            MessageReaction.user_id   == user_id,
            MessageReaction.emoji     == emoji,
        )
    )
    existing = result.scalar_one_or_none()

    if existing:
        await db.execute(
            delete(MessageReaction).where(MessageReaction.id == existing.id)
        )
    else:
        db.add(MessageReaction(
            message_id=message_id,
            user_id=user_id,
            emoji=emoji,
        ))
    await db.commit()


# ─────────────────────────────────────────────────────────────────────────────
# NOTIFICATIONS
# ─────────────────────────────────────────────────────────────────────────────
async def create_notification(
    db: AsyncSession,
    user_id: int,
    title: str,
    message: str,
    notif_type: str = "info",
    action_url: Optional[str] = None,
):
    from app.models import Notification

    notif = Notification(
        user_id=user_id,
        title=title,
        message=message,
        notif_type=notif_type,
        action_url=action_url,
    )
    db.add(notif)
    await db.commit()
    await db.refresh(notif)
    return notif


async def get_notifications(
    db: AsyncSession,
    user_id: int,
    limit: int = 60,
) -> List:
    from app.models import Notification

    result = await db.execute(
        select(Notification)
        .where(Notification.user_id == user_id)
        .order_by(desc(Notification.created_at))
        .limit(limit)
    )
    return list(result.scalars().all())


async def mark_notification_read(db: AsyncSession, notif_id: int, user_id: int):
    from app.models import Notification

    await db.execute(
        update(Notification)
        .where(
            Notification.id      == notif_id,
            Notification.user_id == user_id,
        )
        .values(read_status=True)
    )
    await db.commit()


async def mark_all_read(db: AsyncSession, user_id: int):
    from app.models import Notification

    await db.execute(
        update(Notification)
        .where(Notification.user_id == user_id)
        .values(read_status=True)
    )
    await db.commit()


# ─────────────────────────────────────────────────────────────────────────────
# WATCHLIST
# ─────────────────────────────────────────────────────────────────────────────
async def add_to_watchlist(
    db: AsyncSession,
    user_id: int,
    asset_symbol: str,
    alert_price: Optional[float] = None,
    alert_type: str = "above",
    notes: str = "",
):
    from app.models import Watchlist

    wl = Watchlist(
        user_id=user_id,
        asset_symbol=asset_symbol.upper(),
        alert_price=alert_price,
        alert_type=alert_type,
        notes=notes,
    )
    db.add(wl)
    await db.commit()
    await db.refresh(wl)
    return wl


async def get_watchlist(db: AsyncSession, user_id: int) -> List:
    from app.models import Watchlist

    result = await db.execute(
        select(Watchlist).where(Watchlist.user_id == user_id)
    )
    return list(result.scalars().all())


async def remove_from_watchlist(db: AsyncSession, user_id: int, symbol: str):
    from app.models import Watchlist

    await db.execute(
        delete(Watchlist).where(
            Watchlist.user_id     == user_id,
            Watchlist.asset_symbol == symbol.upper(),
        )
    )
    await db.commit()


# ─────────────────────────────────────────────────────────────────────────────
# PORTFOLIO
# ─────────────────────────────────────────────────────────────────────────────
async def get_portfolio(db: AsyncSession, user_id: int) -> List:
    from app.models import Portfolio

    result = await db.execute(
        select(Portfolio).where(Portfolio.user_id == user_id)
    )
    return list(result.scalars().all())


async def add_portfolio_position(
    db: AsyncSession,
    user_id: int,
    symbol: str,
    quantity: float,
    avg_buy_price: float,
):
    from app.models import Portfolio

    res      = await db.execute(
        select(Portfolio).where(
            Portfolio.user_id     == user_id,
            Portfolio.asset_symbol == symbol.upper(),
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
            update(Portfolio)
            .where(Portfolio.id == existing.id)
            .values(
                quantity=round(new_qty, 8),
                avg_buy_price=round(new_avg, 6),
                updated_at=datetime.utcnow(),
            )
        )
    else:
        db.add(Portfolio(
            user_id=user_id,
            asset_symbol=symbol.upper(),
            quantity=quantity,
            avg_buy_price=avg_buy_price,
        ))

    await db.commit()


async def remove_portfolio_position(db: AsyncSession, user_id: int, symbol: str):
    from app.models import Portfolio

    await db.execute(
        delete(Portfolio).where(
            Portfolio.user_id     == user_id,
            Portfolio.asset_symbol == symbol.upper(),
        )
    )
    await db.commit()


# ─────────────────────────────────────────────────────────────────────────────
# NEWS
# ─────────────────────────────────────────────────────────────────────────────
async def seed_news(db: AsyncSession):
    from app.models import NewsItem

    result = await db.execute(select(NewsItem))
    if result.scalars().first():
        logger.info("News already seeded — skipping")
        return

    headlines = [
        (
            "Bitcoin Surges Past $68K as ETF Inflows Hit Record",
            "Institutional demand drove BTC to new highs as spot ETF products saw $1.2B in daily inflows, the highest since January.",
            "CoinDesk", "bullish", ["BTC", "ETF"],
        ),
        (
            "Fed Signals Rate Cuts Could Come Sooner Than Expected",
            "Federal Reserve minutes reveal growing consensus for 2024 rate reductions, boosting risk assets across the board.",
            "Reuters", "bullish", ["MACRO", "STOCKS"],
        ),
        (
            "Ethereum Dips on Layer-2 Competition Concerns",
            "Analysts cite increasing TVL on rival chains as ETH faces short-term selling pressure despite strong fundamentals.",
            "The Block", "bearish", ["ETH", "L2"],
        ),
        (
            "NVIDIA Q4 Earnings Crush Estimates on AI Chip Demand",
            "NVDA reported $22B revenue, beating consensus by 18%, driven by unprecedented demand for H100 GPU clusters.",
            "Bloomberg", "bullish", ["NVDA", "AI"],
        ),
        (
            "Solana NFT Volume Reaches 2024 High Amid Memecoin Mania",
            "SOL ecosystem activity surges with NFT trading volume hitting $340M weekly, up 180% month-over-month.",
            "Decrypt", "bullish", ["SOL", "NFT"],
        ),
        (
            "Tesla Misses Delivery Estimates, Shares Slide",
            "EV maker delivered 433K vehicles in Q1 2024, falling short of the 457K analyst consensus amid pricing pressure.",
            "WSJ", "bearish", ["TSLA", "EV"],
        ),
        (
            "Cardano Vasil Hard Fork Boosts Network Throughput 10x",
            "ADA latest protocol upgrade dramatically improves transaction speeds and smart contract efficiency.",
            "CryptoSlate", "bullish", ["ADA"],
        ),
        (
            "BNB Chain Surpasses Ethereum in Daily Transactions",
            "Binance Smart Chain processed 4.2M daily transactions, overtaking Ethereum's 1.1M amid high gas fees.",
            "CoinTelegraph", "neutral", ["BNB", "ETH"],
        ),
        (
            "Microsoft Azure Integrates OpenAI GPT-5 for Enterprise",
            "MSFT announced deepened AI partnership bringing next-gen models to Azure cloud, sending shares to new ATH.",
            "TechCrunch", "bullish", ["MSFT", "AI"],
        ),
        (
            "Dogecoin Surges 25% After Elon Musk Twitter Poll",
            "DOGE pumped sharply after a viral social media post reignited retail interest in the meme cryptocurrency.",
            "CoinGecko", "bullish", ["DOGE"],
        ),
    ]

    for title, summary, source, sentiment, tags in headlines:
        db.add(NewsItem(
            title=title,
            summary=summary,
            source=source,
            sentiment=sentiment,
            tags=tags,
            published=datetime.utcnow() - timedelta(
                hours=random.randint(1, 48)
            ),
        ))

    await db.commit()
    logger.info("✅ Seeded news")


async def get_news(db: AsyncSession, limit: int = 20) -> List:
    from app.models import NewsItem

    result = await db.execute(
        select(NewsItem)
        .order_by(desc(NewsItem.published))
        .limit(limit)
    )
    return list(result.scalars().all())


# ─────────────────────────────────────────────────────────────────────────────
# ECONOMIC CALENDAR  ← THIS WAS MISSING
# ─────────────────────────────────────────────────────────────────────────────
async def seed_economic_calendar(db: AsyncSession):
    """Seed economic calendar events."""
    from app.models import EconomicEvent

    result = await db.execute(select(EconomicEvent))
    if result.scalars().first():
        logger.info("Economic calendar already seeded — skipping")
        return

    now    = datetime.utcnow()
    events = [
        ("US Federal Reserve Rate Decision",   "US", "high",   "5.25%", "5.50%", None,   "Monetary Policy"),
        ("US Non-Farm Payrolls",               "US", "high",   "185K",  "199K",  None,   "Employment"),
        ("US CPI Inflation YoY",               "US", "high",   "3.1%",  "3.4%",  None,   "Inflation"),
        ("ECB Interest Rate Decision",         "EU", "high",   "4.25%", "4.50%", None,   "Monetary Policy"),
        ("US GDP Growth Rate QoQ",             "US", "high",   "2.1%",  "3.2%",  None,   "GDP"),
        ("UK Unemployment Rate",               "UK", "medium", "4.2%",  "4.0%",  None,   "Employment"),
        ("US Retail Sales MoM",                "US", "medium", "0.3%",  "-0.1%", None,   "Consumer"),
        ("China Manufacturing PMI",            "CN", "medium", "49.8",  "49.2",  None,   "Manufacturing"),
        ("US Initial Jobless Claims",          "US", "medium", "210K",  "220K",  None,   "Employment"),
        ("Eurozone CPI Flash Estimate YoY",    "EU", "medium", "2.4%",  "2.9%",  None,   "Inflation"),
        ("US PPI MoM",                         "US", "low",    "0.2%",  "0.2%",  None,   "Inflation"),
        ("Japan BOJ Rate Decision",            "JP", "high",   "-0.1%", "-0.1%", None,   "Monetary Policy"),
        ("US Consumer Confidence",             "US", "medium", "104.5", "102.0", None,   "Consumer"),
        ("Germany Ifo Business Climate",       "DE", "medium", "87.5",  "86.1",  None,   "Business"),
        ("US Housing Starts",                  "US", "low",    "1.45M", "1.38M", None,   "Housing"),
        ("Australia RBA Rate Decision",        "AU", "high",   "4.35%", "4.35%", "4.35%","Monetary Policy"),
        ("Canada Employment Change",           "CA", "medium", "22K",   "18K",   None,   "Employment"),
        ("US Durable Goods Orders MoM",        "US", "medium", "0.5%",  "-0.3%", None,   "Manufacturing"),
        ("Eurozone GDP Growth Rate QoQ",       "EU", "high",   "0.3%",  "0.0%",  None,   "GDP"),
        ("US Michigan Consumer Sentiment",     "US", "medium", "79.5",  "77.2",  None,   "Consumer"),
    ]

    for i, (title, country, impact, forecast, previous, actual, category) in enumerate(events):
        # Spread events across -24h to +96h from now
        offset_hours = (i * 5) - 24
        event_time   = now + timedelta(hours=offset_hours)
        db.add(EconomicEvent(
            title=title,
            country=country,
            impact=impact,
            forecast=forecast,
            previous=previous,
            actual=actual,
            category=category,
            event_time=event_time,
        ))

    await db.commit()
    logger.info("✅ Seeded economic calendar")


# ─────────────────────────────────────────────────────────────────────────────
# LIVE TRADES SEED  ← THIS WAS MISSING
# ─────────────────────────────────────────────────────────────────────────────
async def seed_live_trades(db: AsyncSession):
    """Seed some sample trades so the trade history isn't empty."""
    from app.models import Trade, User, Asset

    count_res = await db.execute(select(func.count(Trade.id)))
    if (count_res.scalar() or 0) > 0:
        logger.info("Trades already seeded — skipping")
        return

    users_res  = await db.execute(select(User))
    assets_res = await db.execute(select(Asset))
    users      = list(users_res.scalars().all())
    assets     = list(assets_res.scalars().all())

    if not users or not assets:
        logger.warning("No users or assets found — skipping trade seeding")
        return

    trade_types = ["BUY", "SELL", "BUY", "BUY", "SELL"]  # Bias towards BUY

    for _ in range(25):
        asset      = random.choice(assets)
        user       = random.choice(users)
        trade_type = random.choice(trade_types)
        quantity   = round(random.uniform(0.01, 3.0), 4)
        # Price within ±5% of current
        price      = asset.price * random.uniform(0.95, 1.05)
        price      = round(price, 2)
        fee        = round(quantity * price * 0.001, 6)
        total      = round(quantity * price + fee, 6)

        db.add(Trade(
            user_id=user.id,
            asset_symbol=asset.symbol,
            trade_type=trade_type,
            quantity=quantity,
            price=price,
            total=total,
            fee=fee,
            note="",
            created_at=datetime.utcnow() - timedelta(
                hours=random.randint(0, 168)  # within last week
            ),
        ))

    await db.commit()
    logger.info("✅ Seeded live trades")

async def update_trading_signals(db):
    """Called during price simulation to update AI signals."""
    from app.models import Asset
    from sqlalchemy import select, update
    import random, math

    result = await db.execute(select(Asset))
    assets = result.scalars().all()

    for asset in assets:
        # Simulated RSI calculation (random walk around 50)
        new_rsi = max(10, min(90, (asset.rsi or 50) + random.gauss(0, 2)))

        # Signal logic based on RSI + sentiment
        sentiment = asset.sentiment or 0.5
        if new_rsi < 30 and sentiment > 0.5:
            signal, conf = "BUY",  min(0.95, 0.6 + (30 - new_rsi) / 100)
        elif new_rsi > 70 and sentiment < 0.5:
            signal, conf = "SELL", min(0.95, 0.6 + (new_rsi - 70) / 100)
        elif new_rsi < 40:
            signal, conf = "BUY",  0.5 + random.uniform(0, 0.2)
        elif new_rsi > 60:
            signal, conf = "SELL", 0.5 + random.uniform(0, 0.2)
        else:
            signal, conf = "HOLD", 0.4 + random.uniform(0, 0.3)

        await db.execute(
            update(Asset).where(Asset.id == asset.id)
            .values(rsi=round(new_rsi, 2), signal=signal, signal_conf=round(conf, 3))
        )


async def seed_economic_calendar(db):
    from app.models import EconomicEvent
    from sqlalchemy import select
    from datetime import timedelta
    import random

    result = await db.execute(select(EconomicEvent))
    if result.scalars().first():
        return

    now = datetime.utcnow()
    events = [
        ("US Federal Reserve Rate Decision",  "US", "high",   "5.25%",   "5.50%",  None, "Monetary Policy"),
        ("US Non-Farm Payrolls",               "US", "high",   "185K",    "199K",   None, "Employment"),
        ("US CPI Inflation YoY",               "US", "high",   "3.1%",    "3.4%",   None, "Inflation"),
        ("ECB Interest Rate Decision",         "EU", "high",   "4.25%",   "4.50%",  None, "Monetary Policy"),
        ("US GDP Growth Rate QoQ",             "US", "high",   "2.1%",    "3.2%",   None, "GDP"),
        ("UK Unemployment Rate",               "UK", "medium", "4.2%",    "4.0%",   None, "Employment"),
        ("US Retail Sales MoM",                "US", "medium", "0.3%",    "-0.1%",  None, "Consumer"),
        ("China Manufacturing PMI",            "CN", "medium", "49.8",    "49.2",   None, "Manufacturing"),
        ("US Initial Jobless Claims",          "US", "medium", "210K",    "220K",   None, "Employment"),
        ("Eurozone CPI Flash Estimate YoY",    "EU", "medium", "2.4%",    "2.9%",   None, "Inflation"),
        ("US PPI MoM",                         "US", "low",    "0.2%",    "0.2%",   None, "Inflation"),
        ("Japan BOJ Rate Decision",            "JP", "high",   "-0.1%",   "-0.1%",  None, "Monetary Policy"),
        ("US Consumer Confidence",             "US", "medium", "104.5",   "102.0",  None, "Consumer"),
        ("Germany Ifo Business Climate",       "DE", "medium", "87.5",    "86.1",   None, "Business"),
        ("US Housing Starts",                  "US", "low",    "1.45M",   "1.38M",  None, "Housing"),
    ]

    for i, (title, country, impact, forecast, previous, actual, category) in enumerate(events):
        offset = timedelta(hours=random.randint(-24, 72))
        db.add(EconomicEvent(
            title=title, country=country, impact=impact,
            forecast=forecast, previous=previous, actual=actual,
            category=category, event_time=now + offset,
        ))

    await db.commit()


async def seed_live_trades(db):
    """Seed some recent trades for the live trade feed."""
    from app.models import Trade, User, Asset
    from sqlalchemy import select, func
    import random

    count = await db.execute(select(func.count(Trade.id)))
    if count.scalar() > 0:
        return

    users_res  = await db.execute(select(User))
    assets_res = await db.execute(select(Asset))
    users  = users_res.scalars().all()
    assets = assets_res.scalars().all()

    if not users or not assets:
        return

    for _ in range(20):
        asset = random.choice(assets)
        user  = random.choice(users)
        qty   = round(random.uniform(0.01, 5.0), 4)
        price = asset.price * random.uniform(0.97, 1.03)
        t_type = random.choice(["BUY", "SELL"])
        db.add(Trade(
            user_id=user.id, asset_symbol=asset.symbol,
            trade_type=t_type, quantity=qty,
            price=round(price, 2), total=round(qty * price, 2),
            fee=round(qty * price * 0.001, 4),
        ))
    await db.commit()