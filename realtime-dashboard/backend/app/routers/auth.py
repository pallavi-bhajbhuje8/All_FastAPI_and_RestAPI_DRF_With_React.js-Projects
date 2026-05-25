from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.auth import verify_password, create_access_token, get_current_user
import logging

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register")
async def register(user_data: dict, db: AsyncSession = Depends(get_db)):
    # Avoid Pydantic schema imports at top level — use dict + manual validation
    from app.crud import get_user_by_email, create_user

    name = user_data.get("name", "").strip()
    email = user_data.get("email", "").strip().lower()
    password = user_data.get("password", "")

    # Validate
    if not name:
        raise HTTPException(status_code=422, detail="Name is required")
    if not email or "@" not in email:
        raise HTTPException(status_code=422, detail="Valid email is required")
    if len(password) < 6:
        raise HTTPException(status_code=422, detail="Password must be at least 6 characters")

    logger.info(f"📝 Register attempt: {email}")

    try:
        existing = await get_user_by_email(db, email)
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already registered. Please login instead.",
            )

        user = await create_user(db, name, email, password)
        token = create_access_token({"sub": str(user.id)})
        logger.info(f"✅ User created: {user.email} (id={user.id})")

        return {
            "access_token": token,
            "token_type": "bearer",
            "user": {
                "id": user.id,
                "name": user.name,
                "email": user.email,
                "avatar": user.avatar,
                "is_online": user.is_online,
                "is_admin": user.is_admin,
                "created_at": user.created_at.isoformat(),
            },
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"❌ Register error: {type(e).__name__}: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Registration failed: {str(e)}",
        )


@router.post("/login")
async def login(credentials: dict, db: AsyncSession = Depends(get_db)):
    from app.crud import get_user_by_email

    email = credentials.get("email", "").strip().lower()
    password = credentials.get("password", "")

    logger.info(f"🔐 Login attempt: {email}")

    try:
        user = await get_user_by_email(db, email)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="No account found with this email. Please register first.",
            )
        if not verify_password(password, user.hashed_password):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Incorrect password. Please try again.",
            )

        token = create_access_token({"sub": str(user.id)})
        logger.info(f"✅ Login success: {user.email}")

        return {
            "access_token": token,
            "token_type": "bearer",
            "user": {
                "id": user.id,
                "name": user.name,
                "email": user.email,
                "avatar": user.avatar,
                "is_online": user.is_online,
                "is_admin": user.is_admin,
                "created_at": user.created_at.isoformat(),
            },
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"❌ Login error: {type(e).__name__}: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Login failed: {str(e)}",
        )


@router.get("/me")
async def me(current_user=Depends(get_current_user)):
    return {
        "id": current_user.id,
        "name": current_user.name,
        "email": current_user.email,
        "avatar": current_user.avatar,
        "is_online": current_user.is_online,
        "is_admin": current_user.is_admin,
        "created_at": current_user.created_at.isoformat(),
    }