"""
Authentication schemas for JWT token handling.
"""
from pydantic import BaseModel


class TokenData(BaseModel):
    """
    JWT token payload data model.

    Attributes:
        user_id: User ID extracted from verified JWT token
    """
    user_id: int

    class Config:
        """Pydantic model configuration."""
        json_schema_extra = {
            "example": {
                "user_id": 123
            }
        }
