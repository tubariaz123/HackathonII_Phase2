"""
FastAPI dependencies for authentication and authorization.
"""
import logging
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from app.utils.security import decode_jwt_token
from app.schemas.auth import TokenData


# Configure structured logging
logging.basicConfig(
    level=logging.INFO,
    format='{"timestamp":"%(asctime)s","level":"%(levelname)s","message":"%(message)s","module":"%(module)s","function":"%(funcName)s"}'
)
logger = logging.getLogger(__name__)

# HTTP Bearer token extraction scheme
security = HTTPBearer()


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security)
) -> int:
    """
    Extract and verify JWT token from Authorization header.
    Returns the authenticated user's ID.

    Args:
        credentials: HTTP Bearer token from Authorization header

    Returns:
        user_id: Authenticated user's ID from verified JWT token

    Raises:
        HTTPException 401: If token is missing, invalid, or expired
    """
    # Extract token from Bearer scheme
    token = credentials.credentials

    # Decode and verify token, extract user_id
    token_data: TokenData = decode_jwt_token(token)

    return token_data.user_id


def verify_user_access(
    user_id_from_path: int,
    current_user_id: int = Depends(get_current_user)
) -> None:
    """
    Verify that the user_id in the URL path matches the authenticated user's ID.
    Prevents users from accessing other users' resources.

    Args:
        user_id_from_path: User ID from URL path parameter
        current_user_id: Authenticated user's ID from JWT token

    Raises:
        HTTPException 403: If user_id mismatch (authorization failure)
    """
    if user_id_from_path != current_user_id:
        logger.warning(f"Authorization failed - user_id_from_path={user_id_from_path}, current_user_id={current_user_id}, status_code=403")
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"Access denied: Cannot access resources for user {user_id_from_path}. "
                   f"You are authenticated as user {current_user_id}."
        )
