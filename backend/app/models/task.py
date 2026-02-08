"""
Task model representing user tasks with completion tracking.
"""
from datetime import datetime
from typing import Optional
from sqlmodel import Field, SQLModel


class Task(SQLModel, table=True):
    """
    Task entity representing a user's task item.

    Attributes:
        id: Primary key, unique identifier
        user_id: Foreign key referencing users.id (owner of the task)
        title: Task title (required, max 200 characters)
        description: Optional detailed description
        completed: Completion status (default False)
        created_at: Timestamp when task was created
        updated_at: Timestamp of last update
    """
    __tablename__ = "tasks"

    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: int = Field(foreign_key="users.id", nullable=False, index=True)
    title: str = Field(max_length=200, nullable=False)
    description: Optional[str] = Field(default=None, max_length=2000)
    completed: bool = Field(default=False, nullable=False)
    created_at: datetime = Field(default_factory=datetime.utcnow, nullable=False, index=True)
    updated_at: datetime = Field(default_factory=datetime.utcnow, nullable=False)

    class Config:
        """Pydantic model configuration."""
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
