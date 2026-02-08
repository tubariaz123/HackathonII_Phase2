"""
Task schemas for request validation and response formatting.
"""
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field


class TaskCreate(BaseModel):
    """
    Schema for creating a new task.

    Attributes:
        title: Task title (required, 1-200 characters)
        description: Optional detailed description (max 2000 characters)
        completed: Completion status (optional, default False)
    """
    title: str = Field(min_length=1, max_length=200)
    description: Optional[str] = Field(default=None, max_length=2000)
    completed: bool = False

    class Config:
        """Pydantic model configuration."""
        json_schema_extra = {
            "example": {
                "title": "Complete project documentation",
                "description": "Write comprehensive API documentation",
                "completed": False
            }
        }


class TaskUpdate(BaseModel):
    """
    Schema for updating an existing task.
    All fields are optional - only provided fields will be updated.

    Attributes:
        title: Optional new title (1-200 characters)
        description: Optional new description (max 2000 characters)
        completed: Optional new completion status
    """
    title: Optional[str] = Field(default=None, min_length=1, max_length=200)
    description: Optional[str] = Field(default=None, max_length=2000)
    completed: Optional[bool] = None

    class Config:
        """Pydantic model configuration."""
        json_schema_extra = {
            "example": {
                "title": "Updated task title",
                "description": "Updated description",
                "completed": True
            }
        }


class TaskResponse(BaseModel):
    """
    Schema for task responses.
    Includes all task fields including system-generated ones.

    Attributes:
        id: Task unique identifier
        user_id: Owner's user ID
        title: Task title
        description: Task description (can be null)
        completed: Completion status
        created_at: Creation timestamp
        updated_at: Last update timestamp
    """
    id: int
    user_id: int
    title: str
    description: Optional[str]
    completed: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        """Pydantic model configuration."""
        from_attributes = True  # Enable ORM mode for SQLModel compatibility
        json_schema_extra = {
            "example": {
                "id": 1,
                "user_id": 123,
                "title": "Complete project documentation",
                "description": "Write comprehensive API documentation",
                "completed": False,
                "created_at": "2026-02-08T12:00:00Z",
                "updated_at": "2026-02-08T12:00:00Z"
            }
        }
