"""
Complete SQLAlchemy models for Nexus Dashboard v3.0
All columns explicitly defined — no missing fields.
"""
from sqlalchemy import (
    Column, Integer, String, Float, Boolean,
    DateTime, ForeignKey, Text, JSON
)
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database import Base


class User(Base):
    __tablename__ = "users"

    id               = Column(Integer,      primary_key=True, index=True)
    name             = Column(String(100),  nullable=False)
    email            = Column(String(255),  unique=True, index=True, nullable=False)
    hashed_password  = Column(String(255),  nullable=False)
    avatar           = Column(String(500),  default="")
    bio              = Column(Text,         default="")
    is_online        = Column(Boolean,      default=False)
    is_admin         = Column(Boolean,      default=False)
    theme            = Column(String(20),   default="dark")
    sound_enabled    = Column(Boolean,      default=True)
    currency         = Column(String(10),   default="USD")
    created_at       = Column(DateTime,     default=datetime.utcnow)
    last_seen        = Column(DateTime,     default=datetime.utcnow)

    messages      = relationship("Message",         back_populates="sender",  lazy="select")
    notifications = relationship("Notification",    back_populates="user",    lazy="select")
    watchlist     = relationship("Watchlist",       back_populates="user",    lazy="select")
    portfolio     = relationship("Portfolio",       back_populates="user",    lazy="select")
    reactions     = relationship("MessageReaction", back_populates="user",    lazy="select")
    alerts        = relationship("PriceAlert",      back_populates="user",    lazy="select")
    trades        = relationship("Trade",           back_populates="user",    lazy="select")


class Message(Base):
    __tablename__ = "messages"

    id        = Column(Integer,     primary_key=True, index=True)
    sender_id = Column(Integer,     ForeignKey("users.id"),    nullable=False)
    content   = Column(Text,        nullable=False)
    msg_type  = Column(String(20),  default="text")
    file_url  = Column(String(500), nullable=True)
    file_name = Column(String(255), nullable=True)
    file_size = Column(Integer,     nullable=True)
    reply_to  = Column(Integer,     ForeignKey("messages.id"), nullable=True)
    edited    = Column(Boolean,     default=False)
    pinned    = Column(Boolean,     default=False)
    timestamp = Column(DateTime,    default=datetime.utcnow)
    room      = Column(String(100), default="general")

    sender    = relationship("User",            back_populates="messages",  lazy="select")
    reactions = relationship("MessageReaction", back_populates="message",   lazy="select")


class MessageReaction(Base):
    __tablename__ = "message_reactions"

    id         = Column(Integer,    primary_key=True, index=True)
    message_id = Column(Integer,    ForeignKey("messages.id"), nullable=False)
    user_id    = Column(Integer,    ForeignKey("users.id"),    nullable=False)
    emoji      = Column(String(10), nullable=False)
    created_at = Column(DateTime,   default=datetime.utcnow)

    message = relationship("Message", back_populates="reactions", lazy="select")
    user    = relationship("User",    back_populates="reactions", lazy="select")


class Notification(Base):
    __tablename__ = "notifications"

    id          = Column(Integer,     primary_key=True, index=True)
    user_id     = Column(Integer,     ForeignKey("users.id"), nullable=False)
    title       = Column(String(200), nullable=False)
    message     = Column(Text,        nullable=False)
    notif_type  = Column(String(50),  default="info")
    read_status = Column(Boolean,     default=False)
    action_url  = Column(String(500), nullable=True)
    metadata_   = Column("metadata",  JSON, default=dict)
    created_at  = Column(DateTime,    default=datetime.utcnow)

    user = relationship("User", back_populates="notifications", lazy="select")


class Asset(Base):
    __tablename__ = "assets"

    id          = Column(Integer,     primary_key=True, index=True)
    symbol      = Column(String(20),  unique=True, nullable=False)
    name        = Column(String(100), nullable=False)
    price       = Column(Float,       nullable=False, default=0.0)
    open_price  = Column(Float,       default=0.0)
    high_24h    = Column(Float,       default=0.0)
    low_24h     = Column(Float,       default=0.0)
    change_24h  = Column(Float,       default=0.0)
    change_pct  = Column(Float,       default=0.0)
    volume      = Column(Float,       default=0.0)
    market_cap  = Column(Float,       default=0.0)
    supply      = Column(Float,       default=0.0)
    asset_type  = Column(String(20),  default="crypto")
    icon        = Column(String(100), default="")
    color       = Column(String(20),  default="#22c55e")

    # Sentiment & AI signals — v3.0 additions
    sentiment   = Column(Float,       default=0.5)    # 0.0 = bearish, 1.0 = bullish
    signal      = Column(String(10),  default="HOLD") # BUY | SELL | HOLD
    signal_conf = Column(Float,       default=0.5)    # 0.0 – 1.0 confidence
    rsi         = Column(Float,       default=50.0)   # Relative Strength Index

    updated_at  = Column(DateTime,    default=datetime.utcnow)

    price_history = relationship("PriceHistory", back_populates="asset",    lazy="select")
    watchlist     = relationship("Watchlist",     back_populates="asset_rel",lazy="select")
    alerts        = relationship("PriceAlert",    back_populates="asset",    lazy="select")


class PriceHistory(Base):
    __tablename__ = "price_history"

    id          = Column(Integer,  primary_key=True, index=True)
    asset_id    = Column(Integer,  ForeignKey("assets.id"), nullable=False)
    open        = Column(Float,    nullable=False)
    high        = Column(Float,    nullable=False)
    low         = Column(Float,    nullable=False)
    close       = Column(Float,    nullable=False)
    volume      = Column(Float,    default=0.0)
    timestamp   = Column(DateTime, default=datetime.utcnow)
    interval    = Column(String(10), default="5m")

    # Technical indicators
    rsi         = Column(Float,    nullable=True)
    macd        = Column(Float,    nullable=True)
    signal_line = Column(Float,    nullable=True)
    bb_upper    = Column(Float,    nullable=True)
    bb_lower    = Column(Float,    nullable=True)

    asset = relationship("Asset", back_populates="price_history", lazy="select")


class Watchlist(Base):
    __tablename__ = "watchlist"

    id           = Column(Integer,    primary_key=True, index=True)
    user_id      = Column(Integer,    ForeignKey("users.id"),  nullable=False)
    asset_symbol = Column(String(20), nullable=False)
    asset_id     = Column(Integer,    ForeignKey("assets.id"), nullable=True)
    alert_price  = Column(Float,      nullable=True)
    alert_type   = Column(String(20), default="above")   # above | below
    notes        = Column(Text,       default="")
    created_at   = Column(DateTime,   default=datetime.utcnow)

    user      = relationship("User",  back_populates="watchlist",  lazy="select")
    asset_rel = relationship("Asset", back_populates="watchlist",  lazy="select")


class Portfolio(Base):
    __tablename__ = "portfolio"

    id            = Column(Integer,    primary_key=True, index=True)
    user_id       = Column(Integer,    ForeignKey("users.id"), nullable=False)
    asset_symbol  = Column(String(20), nullable=False)
    quantity      = Column(Float,      nullable=False)
    avg_buy_price = Column(Float,      nullable=False)
    created_at    = Column(DateTime,   default=datetime.utcnow)
    updated_at    = Column(DateTime,   default=datetime.utcnow)

    user = relationship("User", back_populates="portfolio", lazy="select")


class PriceAlert(Base):
    __tablename__ = "price_alerts"

    id           = Column(Integer,    primary_key=True, index=True)
    user_id      = Column(Integer,    ForeignKey("users.id"),  nullable=False)
    asset_id     = Column(Integer,    ForeignKey("assets.id"), nullable=False)
    asset_symbol = Column(String(20), nullable=False)
    target_price = Column(Float,      nullable=False)
    direction    = Column(String(10), default="above")   # above | below
    triggered    = Column(Boolean,    default=False)
    active       = Column(Boolean,    default=True)
    note         = Column(Text,       default="")
    created_at   = Column(DateTime,   default=datetime.utcnow)
    triggered_at = Column(DateTime,   nullable=True)

    user  = relationship("User",  back_populates="alerts", lazy="select")
    asset = relationship("Asset", back_populates="alerts", lazy="select")


class Trade(Base):
    __tablename__ = "trades"

    id           = Column(Integer,    primary_key=True, index=True)
    user_id      = Column(Integer,    ForeignKey("users.id"), nullable=False)
    asset_symbol = Column(String(20), nullable=False)
    trade_type   = Column(String(10), nullable=False)   # BUY | SELL
    quantity     = Column(Float,      nullable=False)
    price        = Column(Float,      nullable=False)
    total        = Column(Float,      nullable=False)
    fee          = Column(Float,      default=0.0)
    note         = Column(Text,       default="")
    created_at   = Column(DateTime,   default=datetime.utcnow)

    user = relationship("User", back_populates="trades", lazy="select")


class NewsItem(Base):
    __tablename__ = "news"

    id        = Column(Integer,     primary_key=True, index=True)
    title     = Column(String(500), nullable=False)
    summary   = Column(Text,        nullable=False)
    source    = Column(String(100), default="MarketWatch")
    url       = Column(String(500), default="#")
    sentiment = Column(String(20),  default="neutral")   # bullish | bearish | neutral
    tags      = Column(JSON,        default=list)
    image_url = Column(String(500), default="")
    published = Column(DateTime,    default=datetime.utcnow)


class EconomicEvent(Base):
    __tablename__ = "economic_events"

    id         = Column(Integer,     primary_key=True, index=True)
    title      = Column(String(300), nullable=False)
    country    = Column(String(50),  default="US")
    impact     = Column(String(10),  default="medium")   # high | medium | low
    forecast   = Column(String(100), nullable=True)
    previous   = Column(String(100), nullable=True)
    actual     = Column(String(100), nullable=True)
    event_time = Column(DateTime,    nullable=False)
    category   = Column(String(100), default="Economic")