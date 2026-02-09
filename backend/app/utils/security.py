"""
Security utilities for JWT verification and password hashing.
"""
import logging
from jose import JWTError, jwt
from passlib.context import CryptContext
from fastapi import HTTPException, status
from app.config import settings
from app.schemas.auth import TokenData


# Configure structured logging
logging.basicConfig(
    level=logging.INFO,
    format='{"timestamp":"%(asctime)s","level":"%(levelname)s","message":"%(message)s","module":"%(module)s","function":"%(funcName)s"}'
)
logger = logging.getLogger(__name__)

# =========================
# PASSWORD HASHING (ARGON2)
# =========================
pwd_context = CryptContext(
    schemes=["argon2"],
    deprecated="auto"
)


# =========================
# JWT UTILITIES
# =========================
def decode_jwt_token(token: str) -> TokenData:
    try:
        payload = jwt.decode(
            token,
            settings.JWT_SECRET_KEY,
            algorithms=[settings.JWT_ALGORITHM]
        )

        user_id: int | None = payload.get("user_id")
        if user_id is None:
            logger.warning("JWT verification failed - missing user_id claim")
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid token",
                headers={"WWW-Authenticate": "Bearer"},
            )

        return TokenData(user_id=user_id)

    except JWTError as e:
        logger.warning(f"JWT verification failed - {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token",
            headers={"WWW-Authenticate": "Bearer"},
        )


def create_access_token(data: dict) -> str:
    from datetime import datetime, timedelta

    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(
        minutes=settings.JWT_EXPIRATION_MINUTES
    )

    to_encode.update({
        "exp": expire,
        "user_id": int(data.get("sub"))
    })

    return jwt.encode(
        to_encode,
        settings.JWT_SECRET_KEY,
        algorithm=settings.JWT_ALGORITHM
    )


# =========================
# PASSWORD HELPERS
# =========================
def hash_password(password: str) -> str:
    """
    Hash password using Argon2 (no length limits).
    """
    return pwd_context.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """
    Verify password using Argon2.
    """
    return pwd_context.verify(plain_password, hashed_password)
