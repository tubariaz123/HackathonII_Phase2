# Data Model: Secure Task APIs

## Entity Definitions

### Task Entity
- **id** (UUID/Integer): Primary key, unique identifier for the task
- **title** (String): Required, maximum 255 characters, task title
- **description** (Text): Optional, detailed task description
- **completed** (Boolean): Required, default false, indicates completion status
- **user_id** (UUID/Integer): Required, foreign key linking to User entity
- **created_at** (DateTime): Required, auto-generated timestamp of creation
- **updated_at** (DateTime): Required, auto-generated timestamp of last update

**Validation Rules**:
- Title must be 1-255 characters
- User_id must reference an existing User record
- Cannot be deleted if user is deleted (CASCADE behavior may be configurable)

### User Entity
- **id** (UUID/Integer): Primary key, unique identifier for the user
- **email** (String): Required, unique, maximum 255 characters, user email
- **created_at** (DateTime): Required, auto-generated timestamp of creation

**Validation Rules**:
- Email must be valid format and unique
- Cannot delete user without handling associated tasks

## Relationships

### Task → User
- **Type**: Many-to-One (Many tasks belong to one user)
- **Constraint**: Task.user_id references User.id
- **Action on delete**: CASCADE - when user is deleted, their tasks are also deleted
- **Action on update**: RESTRICT - user ID cannot be changed once set

## State Transitions

### Task Completion State
- **From**: completed = False
- **To**: completed = True
- **Trigger**: PATCH /api/{user_id}/tasks/{id}/complete
- **Validator**: User must be authenticated and own the task

## Database Indexes

### Required Indexes
- **idx_task_user_id**: On Task.user_id for efficient user-scoped queries
- **idx_task_created_at**: On Task.created_at for chronological sorting
- **idx_user_email**: On User.email for efficient lookup by email

### Performance Considerations
- Queries filtering by user_id will be optimized with user_id index
- Pagination supported through created_at ordering
- Composite indexes may be added later based on query patterns