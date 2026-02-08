"""
Task CRUD API endpoints with JWT authentication and user isolation.
"""
import logging
from datetime import datetime
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select
from app.database import get_db
from app.models.task import Task
from app.schemas.task import TaskCreate, TaskUpdate, TaskResponse
from app.api.dependencies import get_current_user, verify_user_access


# Configure structured logging
logging.basicConfig(
    level=logging.INFO,
    format='{"timestamp":"%(asctime)s","level":"%(levelname)s","message":"%(message)s","module":"%(module)s","function":"%(funcName)s"}'
)
logger = logging.getLogger(__name__)

router = APIRouter()


@router.post(
    "/{user_id}/tasks",
    response_model=TaskResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create a new task",
    description="Create a new task for the authenticated user. Requires valid JWT token."
)
async def create_task(
    user_id: int,
    task_data: TaskCreate,
    current_user_id: int = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Create a new task for the authenticated user.

    - **user_id**: User ID from URL (must match JWT token)
    - **task_data**: Task creation data (title, description, completed)

    Returns:
        TaskResponse: Created task with ID and timestamps

    Raises:
        401 Unauthorized: Missing or invalid JWT token
        403 Forbidden: user_id in URL doesn't match JWT token
        422 Unprocessable Entity: Validation error (title too long, etc.)
        500 Internal Server Error: Database error
    """
    # Verify user can only create tasks for themselves
    verify_user_access(user_id, current_user_id)

    try:
        # Create new task with user_id from JWT token (NOT from URL)
        new_task = Task(
            user_id=current_user_id,  # Use authenticated user's ID
            title=task_data.title,
            description=task_data.description,
            completed=task_data.completed,
            created_at=datetime.utcnow(),
            updated_at=datetime.utcnow()
        )

        # Add to database
        db.add(new_task)
        db.commit()
        db.refresh(new_task)

        logger.info(f"Task created successfully - user_id={current_user_id}, task_id={new_task.id}, status_code=201")
        return new_task

    except Exception as e:
        db.rollback()
        logger.error(f"Failed to create task - user_id={current_user_id}, error={str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to create task: {str(e)}"
        )


@router.get(
    "/{user_id}/tasks",
    response_model=List[TaskResponse],
    summary="List all user tasks",
    description="Retrieve all tasks for the authenticated user. Requires valid JWT token."
)
async def list_tasks(
    user_id: int,
    current_user_id: int = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Retrieve all tasks for the authenticated user.

    - **user_id**: User ID from URL (must match JWT token)

    Returns:
        List[TaskResponse]: List of all user's tasks (empty list if none)

    Raises:
        401 Unauthorized: Missing or invalid JWT token
        403 Forbidden: user_id in URL doesn't match JWT token
        500 Internal Server Error: Database error
    """
    # Verify user can only access their own tasks
    verify_user_access(user_id, current_user_id)

    try:
        # Query tasks filtered by authenticated user's ID (NOT URL parameter)
        statement = select(Task).where(Task.user_id == current_user_id).order_by(Task.created_at.desc())
        tasks = db.exec(statement).all()

        logger.info(f"Tasks retrieved successfully - user_id={current_user_id}, count={len(tasks)}, status_code=200")
        return tasks

    except Exception as e:
        logger.error(f"Failed to retrieve tasks - user_id={current_user_id}, error={str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve tasks: {str(e)}"
        )


@router.get(
    "/{user_id}/tasks/{task_id}",
    response_model=TaskResponse,
    summary="Get a single task",
    description="Retrieve a specific task by ID. Task must belong to authenticated user."
)
async def get_task(
    user_id: int,
    task_id: int,
    current_user_id: int = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Retrieve a specific task by ID.

    - **user_id**: User ID from URL (must match JWT token)
    - **task_id**: Task ID to retrieve

    Returns:
        TaskResponse: Task details

    Raises:
        401 Unauthorized: Missing or invalid JWT token
        403 Forbidden: user_id in URL doesn't match JWT token
        404 Not Found: Task doesn't exist OR belongs to different user
        500 Internal Server Error: Database error
    """
    # Verify user can only access their own tasks
    verify_user_access(user_id, current_user_id)

    try:
        # Query task by ID AND user_id to ensure ownership
        statement = select(Task).where(
            Task.id == task_id,
            Task.user_id == current_user_id
        )
        task = db.exec(statement).first()

        if not task:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Task {task_id} not found or access denied"
            )

        return task

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve task: {str(e)}"
        )


@router.put(
    "/{user_id}/tasks/{task_id}",
    response_model=TaskResponse,
    summary="Update a task",
    description="Update an existing task. Task must belong to authenticated user."
)
async def update_task(
    user_id: int,
    task_id: int,
    task_data: TaskUpdate,
    current_user_id: int = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Update an existing task.

    - **user_id**: User ID from URL (must match JWT token)
    - **task_id**: Task ID to update
    - **task_data**: Task update data (all fields optional)

    Returns:
        TaskResponse: Updated task

    Raises:
        401 Unauthorized: Missing or invalid JWT token
        403 Forbidden: user_id in URL doesn't match JWT token
        404 Not Found: Task doesn't exist OR belongs to different user
        422 Unprocessable Entity: Validation error
        500 Internal Server Error: Database error
    """
    # Verify user can only update their own tasks
    verify_user_access(user_id, current_user_id)

    try:
        # Query task by ID AND user_id to ensure ownership
        statement = select(Task).where(
            Task.id == task_id,
            Task.user_id == current_user_id
        )
        task = db.exec(statement).first()

        if not task:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Task {task_id} not found or access denied"
            )

        # Update only provided fields
        if task_data.title is not None:
            task.title = task_data.title
        if task_data.description is not None:
            task.description = task_data.description
        if task_data.completed is not None:
            task.completed = task_data.completed

        # Update timestamp
        task.updated_at = datetime.utcnow()

        db.add(task)
        db.commit()
        db.refresh(task)

        return task

    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to update task: {str(e)}"
        )


@router.delete(
    "/{user_id}/tasks/{task_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete a task",
    description="Delete an existing task. Task must belong to authenticated user."
)
async def delete_task(
    user_id: int,
    task_id: int,
    current_user_id: int = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Delete an existing task.

    - **user_id**: User ID from URL (must match JWT token)
    - **task_id**: Task ID to delete

    Returns:
        204 No Content on success

    Raises:
        401 Unauthorized: Missing or invalid JWT token
        403 Forbidden: user_id in URL doesn't match JWT token
        404 Not Found: Task doesn't exist OR belongs to different user
        500 Internal Server Error: Database error
    """
    # Verify user can only delete their own tasks
    verify_user_access(user_id, current_user_id)

    try:
        # Query task by ID AND user_id to ensure ownership
        statement = select(Task).where(
            Task.id == task_id,
            Task.user_id == current_user_id
        )
        task = db.exec(statement).first()

        if not task:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Task {task_id} not found or access denied"
            )

        # Delete task
        db.delete(task)
        db.commit()

        return None

    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to delete task: {str(e)}"
        )


@router.patch(
    "/{user_id}/tasks/{task_id}/complete",
    response_model=TaskResponse,
    summary="Toggle task completion",
    description="Toggle completion status of a task. Task must belong to authenticated user."
)
async def toggle_task_completion(
    user_id: int,
    task_id: int,
    current_user_id: int = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Toggle task completion status (True → False, False → True).

    - **user_id**: User ID from URL (must match JWT token)
    - **task_id**: Task ID to toggle

    Returns:
        TaskResponse: Updated task with toggled completion status

    Raises:
        401 Unauthorized: Missing or invalid JWT token
        403 Forbidden: user_id in URL doesn't match JWT token
        404 Not Found: Task doesn't exist OR belongs to different user
        500 Internal Server Error: Database error
    """
    # Verify user can only toggle their own tasks
    verify_user_access(user_id, current_user_id)

    try:
        # Query task by ID AND user_id to ensure ownership
        statement = select(Task).where(
            Task.id == task_id,
            Task.user_id == current_user_id
        )
        task = db.exec(statement).first()

        if not task:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Task {task_id} not found or access denied"
            )

        # Toggle completed field
        task.completed = not task.completed
        task.updated_at = datetime.utcnow()

        db.add(task)
        db.commit()
        db.refresh(task)

        return task

    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to toggle task completion: {str(e)}"
        )
