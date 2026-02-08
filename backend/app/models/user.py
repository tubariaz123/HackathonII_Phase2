"""
User model representing authenticated users in the system.
"""
from datetime import datetime
from typing import Optional
from sqlmodel import Field, SQLModel


class User(SQLModel, table=True):
    """
    User entity for authentication and task ownership.

    Attributes:
        id: Primary key, unique identifier
        email: Unique email address for user identification
        hashed_password: Bcrypt-hashed password (never store plaintext)
        created_at: Timestamp when user account was created
    """
    __tablename__ = "users"

    id: Optional[int] = Field(default=None, primary_key=True)
    email: str = Field(max_length=255, unique=True, index=True, nullable=False)
    hashed_password: str = Field(max_length=255, nullable=False)
    created_at: datetime = Field(default_factory=datetime.utcnow, nullable=False)

    class Config:
        """Pydantic model configuration."""
        json_schema_extra = {
            "example": {
                "id": 1,
                "email": "user@example.com",
                "created_at": "2026-02-08T12:00:00Z"
            }
        }
