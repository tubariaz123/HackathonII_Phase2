"""
Database connection and session management using SQLModel.
Configured for Neon Serverless PostgreSQL.
"""
from sqlmodel import create_engine, Session, SQLModel
from app.config import settings


# Create database engine with Neon PostgreSQL connection string
# Pool configuration optimized for serverless environment
engine = create_engine(
    settings.DATABASE_URL,
    echo=True,  # Log SQL queries (set to False in production)
    pool_pre_ping=True,  # Verify connections before using them
    pool_size=5,  # Minimum connections in pool
    max_overflow=10,  # Maximum overflow connections
)


def create_db_and_tables():
    """
    Create all database tables defined by SQLModel models.
    Creates indexes for performance optimization.
    Idempotent - safe to call multiple times.
    """
    # Import models to register them with SQLModel metadata
    from app.models.user import User
    from app.models.task import Task

    # Define indexes for query performance
    # Note: Primary keys and unique constraints automatically create indexes
    # Index on user_id for filtering tasks by user (already defined in Task model via index=True)
    # Index on created_at for chronological sorting (already defined in Task model via index=True)

    SQLModel.metadata.create_all(engine)


def get_db():
    """
    Dependency function that provides a database session.
    Automatically closes session after request completes.

    Usage in FastAPI endpoints:
        def my_endpoint(db: Session = Depends(get_db)):
            ...
    """
    with Session(engine) as session:
        yield session
