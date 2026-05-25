import os
import logging
import hashlib
from datetime import datetime, timedelta
from typing import Optional

from jose import JWTError, jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.database import get_db

logger = logging.getLogger(__name__)

# ── Config ────────────────────────────────────────────────────────────────
SECRET_KEY = os.getenv(
    "SECRET_KEY",
    "nexus-super-secret-key-change-in-production-2024-xyz"
)
ALGORITHM = os.getenv("ALGORITHM", "HS256")
ACCESS_TOKEN_EXPIRE_MINUTES = int(
    os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "1440")
)

security = HTTPBearer(auto_error=False)


# ── Password Hashing (bcrypt-safe, no 72-byte limit) ──────────────────────
def _normalize_password(password: str) -> str:
    """
    Bcrypt silently truncates at 72 bytes (or raises in newer versions).
    We SHA-256 hash the password first so ANY length works safely.
    This is a well-known production pattern (used by Django, etc.)
    """
    return hashlib.sha256(password.encode("utf-8")).hexdigest()


def get_password_hash(password: str) -> str:
    """Hash password safely — bypasses bcrypt 72-byte limit."""
    try:
        # Try passlib first (preferred)
        from passlib.context import CryptContext
        pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
        normalized = _normalize_password(password)
        return pwd_context.hash(normalized)
    except Exception as e:
        logger.error(f"passlib hashing failed: {e}, falling back to bcrypt directly")
        # Direct bcrypt fallback
        import bcrypt
        normalized = _normalize_password(password)
        salt = bcrypt.gensalt(rounds=12)
        hashed = bcrypt.hashpw(normalized.encode("utf-8"), salt)
        return hashed.decode("utf-8")


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify password — handles both passlib and direct bcrypt hashes."""
    normalized = _normalize_password(plain_password)
    try:
        # Try passlib first
        from passlib.context import CryptContext
        pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
        return pwd_context.verify(normalized, hashed_password)
    except Exception as e:
        logger.warning(f"passlib verify failed: {e}, trying direct bcrypt")
        try:
            import bcrypt
            return bcrypt.checkpw(
                normalized.encode("utf-8"),
                hashed_password.encode("utf-8")
            )
        except Exception as e2:
            logger.error(f"bcrypt verify also failed: {e2}")
            return False


# ── JWT ───────────────────────────────────────────────────────────────────
def create_access_token(
    data: dict,
    expires_delta: Optional[timedelta] = None
) -> str:
    to_encode = data.copy()
    expire = datetime.utcnow() + (
        expires_delta or timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    )
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)


# ── Auth Dependencies ──────────────────────────────────────────────────────
async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: AsyncSession = Depends(get_db),
):
    from app.models import User

    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )

    if not credentials:
        raise credentials_exception

    try:
        token = credentials.credentials
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise credentials_exception
    except JWTError as e:
        logger.error(f"JWT decode error: {e}")
        raise credentials_exception

    result = await db.execute(
        select(User).where(User.id == int(user_id))
    )
    user = result.scalar_one_or_none()
    if user is None:
        raise credentials_exception
    return user


async def get_user_from_token(
    token: str,
    db: AsyncSession
) -> Optional[object]:
    """Used by WebSocket endpoints."""
    from app.models import User

    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            return None
        result = await db.execute(
            select(User).where(User.id == int(user_id))
        )
        return result.scalar_one_or_none()
    except JWTError:
        return None