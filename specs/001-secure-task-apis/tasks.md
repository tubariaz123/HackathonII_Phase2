---
description: "Task list for Secure Task APIs implementation"
---

# Tasks: Secure Task APIs

**Input**: Design documents from `/specs/001-secure-task-apis/`
**Prerequisites**: plan.md (architecture), spec.md (requirements), data-model.md (entities), research.md (decisions), quickstart.md (usage)

**Tests**: Tests are NOT explicitly requested in the feature specification, so test tasks are EXCLUDED from this breakdown. Focus is on implementation only.

**Organization**: Tasks are grouped by API capability (CRUD operations) which map to user workflows. Each phase builds incrementally deliverable functionality.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story/capability this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

This is a **backend-only** project using the structure:
- `backend/app/` for application code
- `backend/tests/` for tests (future)
- Paths shown below follow the structure defined in plan.md

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [X] T001 Create backend project directory structure per plan.md (backend/app/, backend/app/models/, backend/app/schemas/, backend/app/api/, backend/app/api/routes/, backend/app/utils/, backend/tests/)
- [X] T002 Create requirements.txt with dependencies: fastapi, uvicorn[standard], sqlmodel, python-jose[cryptography], passlib[bcrypt], psycopg2-binary, pydantic-settings, pytest, pytest-asyncio, httpx
- [X] T003 [P] Create .env.example file with template environment variables (DATABASE_URL, JWT_SECRET_KEY, JWT_ALGORITHM, JWT_EXPIRATION_MINUTES, API_BASE_URL, CORS_ORIGINS)
- [X] T004 [P] Create .gitignore to exclude .env, __pycache__, *.pyc, .pytest_cache, .venv
- [X] T005 [P] Create README.md with setup instructions from quickstart.md

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T006 Create config.py in backend/app/ using Pydantic Settings for environment configuration (DATABASE_URL, JWT_SECRET_KEY, JWT_ALGORITHM, CORS_ORIGINS)
- [X] T007 Create database.py in backend/app/ with SQLModel engine setup, session management using create_engine with Neon PostgreSQL connection string, and get_db dependency function
- [X] T008 [P] Create User model in backend/app/models/user.py as SQLModel with fields: id (Integer primary key), email (String unique), hashed_password (String), created_at (DateTime)
- [X] T009 [P] Create Task model in backend/app/models/task.py as SQLModel with fields: id (Integer primary key), user_id (Integer foreign key to users.id), title (String max 200), description (Text optional), completed (Boolean default False), created_at (DateTime), updated_at (DateTime)
- [X] T010 [P] Create TokenData schema in backend/app/schemas/auth.py as Pydantic model for JWT payload validation with user_id field
- [X] T011 [P] Create task schemas in backend/app/schemas/task.py: TaskCreate (title, description, completed optional), TaskUpdate (all optional), TaskResponse (all fields including id, timestamps)
- [X] T012 Create JWT verification utilities in backend/app/utils/security.py: decode_jwt_token function that verifies signature and expiration using python-jose, returns TokenData with user_id
- [X] T013 Create get_current_user dependency in backend/app/api/dependencies.py that extracts Bearer token from Authorization header, calls decode_jwt_token, returns user_id from verified token
- [X] T014 Create verify_user_access dependency in backend/app/api/dependencies.py that validates user_id from URL path matches user_id from JWT token, raises 403 if mismatch
- [X] T015 Create main.py in backend/app/ as FastAPI application entry point with CORS middleware, startup event to create database tables using SQLModel.metadata.create_all(), and health check endpoint GET /health
- [X] T016 Create __init__.py files in backend/app/models/, backend/app/schemas/, backend/app/api/, backend/app/api/routes/, backend/app/utils/ to make them Python packages

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Create and List Tasks (Priority: P1) 🎯 MVP

**Goal**: Enable authenticated users to create new tasks and retrieve all their tasks

**Independent Test**: User can POST to /api/{user_id}/tasks with valid JWT to create a task, then GET /api/{user_id}/tasks to see the created task in the list. Returns 401 without JWT, 403 if user_id mismatch.

### Implementation for User Story 1

- [X] T017 [US1] Implement POST /api/{user_id}/tasks endpoint in backend/app/api/routes/tasks.py: accept TaskCreate schema, verify JWT with get_current_user, validate user_id with verify_user_access, create Task with user_id from JWT, return TaskResponse with 201 status
- [X] T018 [US1] Implement GET /api/{user_id}/tasks endpoint in backend/app/api/routes/tasks.py: verify JWT with get_current_user, validate user_id with verify_user_access, query tasks filtered by user_id from JWT, return list of TaskResponse with 200 status
- [X] T019 [US1] Register task routes in backend/app/main.py by including tasks router from backend/app/api/routes/tasks.py with prefix /api/{user_id}/tasks
- [X] T020 [US1] Add error handling in POST and GET endpoints for 400 Bad Request (invalid JSON), 401 Unauthorized (missing/invalid JWT), 403 Forbidden (user_id mismatch), 422 Unprocessable Entity (validation errors), 500 Internal Server Error (database errors)

**Checkpoint**: At this point, users can create and list their tasks with full authentication and authorization

---

## Phase 4: User Story 2 - Read Single Task (Priority: P2)

**Goal**: Enable authenticated users to retrieve a specific task by ID

**Independent Test**: User can GET /api/{user_id}/tasks/{task_id} with valid JWT to retrieve a specific task. Returns 404 if task doesn't exist or belongs to different user. Returns 401 without JWT, 403 if user_id mismatch.

### Implementation for User Story 2

- [X] T021 [US2] Implement GET /api/{user_id}/tasks/{task_id} endpoint in backend/app/api/routes/tasks.py: verify JWT with get_current_user, validate user_id with verify_user_access, query task by id AND user_id from JWT, return TaskResponse with 200 status or 404 if not found
- [X] T022 [US2] Add error handling in GET single task endpoint for 401 Unauthorized, 403 Forbidden, 404 Not Found (task doesn't exist OR belongs to different user), 500 Internal Server Error

**Checkpoint**: Users can now retrieve specific tasks with proper isolation

---

## Phase 5: User Story 3 - Update Task (Priority: P3)

**Goal**: Enable authenticated users to update their existing tasks

**Independent Test**: User can PUT /api/{user_id}/tasks/{task_id} with valid JWT and TaskUpdate payload to modify task fields (title, description, completed). Returns updated task with 200. Returns 404 if task doesn't exist or belongs to different user.

### Implementation for User Story 3

- [X] T023 [US3] Implement PUT /api/{user_id}/tasks/{task_id} endpoint in backend/app/api/routes/tasks.py: accept TaskUpdate schema, verify JWT with get_current_user, validate user_id with verify_user_access, query task by id AND user_id from JWT, update fields if provided, set updated_at timestamp, return TaskResponse with 200 status or 404 if not found
- [X] T024 [US3] Add error handling in PUT endpoint for 400 Bad Request (invalid JSON), 401 Unauthorized, 403 Forbidden, 404 Not Found, 422 Unprocessable Entity (validation errors like title too long), 500 Internal Server Error

**Checkpoint**: Users can now update their tasks with full validation

---

## Phase 6: User Story 4 - Delete Task (Priority: P4)

**Goal**: Enable authenticated users to delete their tasks

**Independent Test**: User can DELETE /api/{user_id}/tasks/{task_id} with valid JWT to remove a task. Returns 204 No Content on success. Returns 404 if task doesn't exist or belongs to different user.

### Implementation for User Story 4

- [X] T025 [US4] Implement DELETE /api/{user_id}/tasks/{task_id} endpoint in backend/app/api/routes/tasks.py: verify JWT with get_current_user, validate user_id with verify_user_access, query task by id AND user_id from JWT, delete task if found, return 204 No Content or 404 if not found
- [X] T026 [US4] Add error handling in DELETE endpoint for 401 Unauthorized, 403 Forbidden, 404 Not Found, 500 Internal Server Error

**Checkpoint**: Users can now delete their tasks with proper authorization

---

## Phase 7: User Story 5 - Toggle Task Completion (Priority: P5)

**Goal**: Enable authenticated users to quickly toggle task completion status

**Independent Test**: User can PATCH /api/{user_id}/tasks/{task_id}/complete with valid JWT to flip completed field between true/false. Returns updated task with 200. Returns 404 if task doesn't exist or belongs to different user.

### Implementation for User Story 5

- [X] T027 [US5] Implement PATCH /api/{user_id}/tasks/{task_id}/complete endpoint in backend/app/api/routes/tasks.py: verify JWT with get_current_user, validate user_id with verify_user_access, query task by id AND user_id from JWT, toggle completed field (True → False, False → True), set updated_at timestamp, return TaskResponse with 200 status or 404 if not found
- [X] T028 [US5] Add error handling in PATCH endpoint for 401 Unauthorized, 403 Forbidden, 404 Not Found, 500 Internal Server Error

**Checkpoint**: All 6 API endpoints are now fully functional

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [X] T029 [P] Add structured JSON logging to all endpoints in backend/app/api/routes/tasks.py: log INFO for successful operations (user_id, endpoint, status_code), log ERROR for exceptions (user_id, endpoint, error_message, stack_trace)
- [X] T030 [P] Add request validation logging for authentication failures (401/403) in backend/app/api/dependencies.py for audit trails
- [X] T031 Verify OpenAPI documentation is auto-generated correctly at /docs endpoint with all 6 endpoints, request/response schemas, and status codes documented
- [X] T032 Create database indexes in backend/app/database.py startup: idx_tasks_user_id on tasks(user_id), idx_tasks_created_at on tasks(created_at) for query performance
- [ ] T033 Test quickstart.md examples manually: verify all curl commands work, environment setup is correct, and troubleshooting section is accurate (REQUIRES MANUAL TESTING)
- [X] T034 [P] Add password hashing utility functions in backend/app/utils/security.py using passlib bcrypt (hash_password, verify_password) for future authentication endpoints
- [X] T035 Review all endpoints for hardcoded secrets (should be zero), PII in logs (should be zero), and SQL injection vulnerabilities (protected by SQLModel ORM)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phases 3-7)**: All depend on Foundational phase completion
  - User stories CAN proceed in parallel if team capacity allows (different endpoints, same infrastructure)
  - OR sequentially in priority order: Create/List → Read Single → Update → Delete → Toggle
- **Polish (Phase 8)**: Depends on all user stories being complete

### User Story Dependencies

- **User Story 1 (P1) - Create/List**: Can start after Foundational (Phase 2) - No dependencies on other stories - **MVP BASELINE**
- **User Story 2 (P2) - Read Single**: Can start after Foundational (Phase 2) - Independent of US1 but logically builds on list functionality
- **User Story 3 (P3) - Update**: Can start after Foundational (Phase 2) - Independent but assumes tasks exist (from US1)
- **User Story 4 (P4) - Delete**: Can start after Foundational (Phase 2) - Independent but assumes tasks exist (from US1)
- **User Story 5 (P5) - Toggle**: Can start after Foundational (Phase 2) - Independent but logically similar to Update (US3)

### Within Each User Story

- Endpoint implementation before error handling
- All error handling for that endpoint before moving to next story
- Route registration in main.py after endpoint implementation

### Parallel Opportunities

**Phase 1 (Setup)**: T003, T004, T005 can run in parallel (different files)

**Phase 2 (Foundational)**:
- T008 and T009 can run in parallel (different model files)
- T010 and T011 can run in parallel (different schema files)
- All schema creation tasks (T008, T009, T010, T011) can run in parallel once config/database setup is done
- T012, T013, T014 must be sequential (dependencies on each other)

**Phase 3-7 (User Stories)**: Once Foundational phase completes, all 5 user story phases can theoretically run in parallel if different developers work on different endpoints

**Phase 8 (Polish)**: T029, T030, T034, T035 can run in parallel (different concerns)

---

## Parallel Example: Foundational Phase

```bash
# After T006 and T007 complete, launch model/schema creation in parallel:
Task T008: "Create User model in backend/app/models/user.py"
Task T009: "Create Task model in backend/app/models/task.py"
Task T010: "Create TokenData schema in backend/app/schemas/auth.py"
Task T011: "Create task schemas in backend/app/schemas/task.py"

# After models/schemas complete, implement authentication flow sequentially:
Task T012: "Create JWT verification utilities"
Task T013: "Create get_current_user dependency"
Task T014: "Create verify_user_access dependency"
```

## Parallel Example: User Stories (Multi-Developer)

```bash
# Once Foundational phase completes, different developers can work on different stories:
Developer A: Phase 3 (US1) - Create and List Tasks
Developer B: Phase 4 (US2) - Read Single Task
Developer C: Phase 5 (US3) - Update Task
Developer D: Phase 6 (US4) - Delete Task
Developer E: Phase 7 (US5) - Toggle Completion

# Each developer implements their endpoint independently
# Integration happens naturally since all use same models/dependencies
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (5 tasks)
2. Complete Phase 2: Foundational (11 tasks - CRITICAL)
3. Complete Phase 3: User Story 1 (4 tasks)
4. **STOP and VALIDATE**: Test POST and GET endpoints with curl from quickstart.md
5. Verify JWT authentication (401 without token, 403 with wrong user_id)
6. Deploy/demo if ready - **Users can now create and list tasks securely**

### Incremental Delivery

1. **Setup + Foundational** → Foundation ready (16 tasks)
2. **+ User Story 1** → Test independently → Deploy/Demo → **MVP: Create and list tasks** (20 tasks total)
3. **+ User Story 2** → Test independently → Deploy/Demo → **Can now view individual tasks** (22 tasks total)
4. **+ User Story 3** → Test independently → Deploy/Demo → **Can now edit tasks** (24 tasks total)
5. **+ User Story 4** → Test independently → Deploy/Demo → **Can now delete tasks** (26 tasks total)
6. **+ User Story 5** → Test independently → Deploy/Demo → **Can now toggle completion** (28 tasks total)
7. **+ Polish** → Final production-ready system (35 tasks total)

Each increment adds measurable value and is independently deployable.

### Parallel Team Strategy

With 5 developers after Foundational phase completes:

1. Team completes Setup + Foundational together (16 tasks, ~2-3 days)
2. Once Foundational is done, split into parallel streams:
   - **Developer A**: User Story 1 (Create/List) - 4 tasks
   - **Developer B**: User Story 2 (Read Single) - 2 tasks
   - **Developer C**: User Story 3 (Update) - 2 tasks
   - **Developer D**: User Story 4 (Delete) - 2 tasks
   - **Developer E**: User Story 5 (Toggle) - 2 tasks
3. All 5 stories complete in parallel (~1-2 days)
4. Team collaborates on Polish phase (7 tasks, ~1 day)

**Total time with parallel execution: ~4-6 days vs ~10-12 days sequential**

---

## Notes

- [P] tasks = different files, no dependencies, can run truly in parallel
- [Story] label maps task to specific user story for traceability
- Each user story delivers an independently testable API endpoint
- User Story 1 is the MVP baseline - all others build on it conceptually but not technically
- All endpoints share the same authentication/authorization infrastructure (Foundational phase)
- Commit after each task or logical group of tasks
- Stop at any checkpoint to validate story independently with curl commands
- No test tasks included since not requested in specification - focus is on implementation only
- Constitution compliance enforced: JWT verification on all endpoints, user_id from JWT claims only, SQLModel for database operations, environment-based configuration

## Validation Checklist (from plan.md Definition of Done)

After completing all tasks, verify:

- [ ] All 6 endpoints implemented and return correct status codes
- [ ] JWT verification enforced on all endpoints
- [ ] User data isolation tests pass (403 when user_id mismatch)
- [ ] OpenAPI documentation generated and accurate at /docs
- [ ] Environment variables documented in .env.example
- [ ] README with setup instructions complete
- [ ] No hardcoded secrets in codebase
- [ ] Logging outputs structured JSON
- [ ] Quickstart.md examples all work correctly
- [ ] Database indexes created for performance
