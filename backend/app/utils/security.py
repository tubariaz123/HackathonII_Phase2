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

# Password hashing context using bcrypt
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def decode_jwt_token(token: str) -> TokenData:
    """
    Decode and verify JWT token.

    Args:
        token: JWT token string to decode

    Returns:
        TokenData containing user_id from token payload

    Raises:
        HTTPException 401: If token is invalid, expired, or missing user_id
    """
    try:
        # Decode JWT token using secret key and algorithm
        payload = jwt.decode(
            token,
            settings.JWT_SECRET_KEY,
            algorithms=[settings.JWT_ALGORITHM]
        )

        # Extract user_id from payload
        user_id: int = payload.get("user_id")
        if user_id is None:
            logger.warning("JWT verification failed - missing user_id claim, status_code=401")
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid token: missing user_id claim",
                headers={"WWW-Authenticate": "Bearer"},
            )

        return TokenData(user_id=user_id)

    except JWTError as e:
        logger.warning(f"JWT verification failed - error={str(e)}, status_code=401")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"Invalid token: {str(e)}",
            headers={"WWW-Authenticate": "Bearer"},
        )


def hash_password(password: str) -> str:
    """
    Hash a password using bcrypt.

    Args:
        password: Plain text password to hash

    Returns:
        Hashed password string
    """
    return pwd_context.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """
    Verify a password against its hash.

    Args:
        plain_password: Plain text password to verify
        hashed_password: Hashed password to compare against

    Returns:
        True if password matches, False otherwise
    """
    return pwd_context.verify(plain_password, hashed_password)
