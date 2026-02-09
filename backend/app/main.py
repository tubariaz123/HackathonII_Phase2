"""
FastAPI application entry point for Secure Task APIs.
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from app.config import settings
from app.database import create_db_and_tables


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Application lifespan events.
    Create database tables on startup.
    """
    # Startup: Create database tables
    create_db_and_tables()
    yield
    # Shutdown: cleanup (if needed)


# Create FastAPI application
app = FastAPI(
    title="Secure Task APIs",
    description="Backend API for secure, user-scoped task management with JWT authentication",
    version="1.0.0",
    lifespan=lifespan
)

# Configure CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health", tags=["Health"])
async def health_check():
    """
    Health check endpoint.
    Returns 200 OK if application is running.
    """
    return {
        "status": "healthy",
        "service": "secure-task-apis",
        "version": "1.0.0"
    }


# Include auth routes
from app.api.routes import auth
app.include_router(auth.router, tags=["Authentication"])

# Include task routes
from app.api.routes import tasks
app.include_router(tasks.router, prefix="/api", tags=["Tasks"])
