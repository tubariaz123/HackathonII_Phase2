# Implementation Plan: Secure Task APIs

**Branch**: `001-secure-task-apis` | **Date**: 2026-02-08 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-secure-task-apis/spec.md`

## Summary

This feature implements secure, user-scoped RESTful API endpoints for task management with JWT authentication and persistent PostgreSQL storage. The backend API provides complete CRUD operations for tasks, ensures strict user data isolation, and enforces authentication on every request. All endpoints follow RESTful conventions with proper HTTP status codes and error handling.

## Technical Context

**Language/Version**: Python 3.11+
**Primary Dependencies**: FastAPI (latest stable), SQLModel (Pydantic + SQLAlchemy), python-jose[cryptography] (JWT), passlib[bcrypt] (password hashing), psycopg2-binary (PostgreSQL driver)
**Storage**: Neon Serverless PostgreSQL (cloud-hosted, connection pooling enabled)
**Testing**: pytest (unit + integration tests), pytest-asyncio (async endpoint testing), httpx (FastAPI test client)
**Target Platform**: Linux/Unix server environment (containerizable, cloud-ready)
**Project Type**: Web backend API (RESTful microservice architecture)
**Performance Goals**: <200ms p95 response time for single-task operations, <500ms for task list queries (<100 items), support 100 concurrent requests
**Constraints**: JWT verification latency <10ms, database connection pooling (5-20 connections), stateless API design (no session storage), environment-based configuration only
**Scale/Scope**: 1,000 active users, ~50,000 tasks total, 6 REST endpoints, <500 LOC core logic

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Compliance Status | Notes |
|-----------|------------------|-------|
| **I. Security-First Architecture** | ✅ PASS | All endpoints JWT-protected, 401/403 status codes enforced, JWT secrets environment-based |
| **II. User Data Isolation** | ✅ PASS | User ID extracted from JWT claims only, database queries filtered by user ownership, no cross-user access |
| **III. Contract-Driven API Design** | ✅ PASS | RESTful endpoints with standard HTTP methods/status codes, Pydantic request validation, OpenAPI documentation |
| **IV. Spec-Driven Development** | ✅ PASS | Feature has spec.md (requirements), plan.md (this file), tasks.md will follow |
| **V. Production-Ready Standards** | ✅ PASS | Neon PostgreSQL persistence, structured logging, environment configuration, error handling, health checks |
| **VI. Technology Stack Adherence** | ✅ PASS | FastAPI backend, SQLModel ORM, Neon PostgreSQL, Better Auth JWT verification |

**Overall Assessment**: All constitution principles satisfied. Approved to proceed with implementation.

## Project Structure

### Documentation (this feature)

```text
specs/[###-feature]/
├── plan.md              # This file (/sp.plan command output)
├── research.md          # Phase 0 output (/sp.plan command)
├── data-model.md        # Phase 1 output (/sp.plan command)
├── quickstart.md        # Phase 1 output (/sp.plan command)
├── contracts/           # Phase 1 output (/sp.plan command)
└── tasks.md             # Phase 2 output (/sp.tasks command - NOT created by /sp.plan)
```

### Source Code (repository root)
<!--
  ACTION REQUIRED: Replace the placeholder tree below with the concrete layout
  for this feature. Delete unused options and expand the chosen structure with
  real paths (e.g., apps/admin, packages/something). The delivered plan must
  not include Option labels.
-->

```text
backend/
├── app/
│   ├── main.py                 # FastAPI application entry point, CORS, middleware
│   ├── config.py               # Environment configuration (DATABASE_URL, JWT_SECRET)
│   ├── database.py             # Database connection, session management, engine setup
│   ├── models/
│   │   ├── __init__.py
│   │   ├── user.py             # User SQLModel (id, email, hashed_password, created_at)
│   │   └── task.py             # Task SQLModel (id, user_id FK, title, description, completed, created_at, updated_at)
│   ├── schemas/
│   │   ├── __init__.py
│   │   ├── auth.py             # JWT token schemas (TokenData for payload validation)
│   │   └── task.py             # Pydantic schemas (TaskCreate, TaskUpdate, TaskResponse)
│   ├── api/
│   │   ├── __init__.py
│   │   ├── dependencies.py     # JWT verification dependency, get_current_user(), get_db()
│   │   └── routes/
│   │       ├── __init__.py
│   │       └── tasks.py        # Task CRUD endpoints (/api/{user_id}/tasks/*)
│   └── utils/
│       ├── __init__.py
│       └── security.py         # JWT decode/verify, password hashing utilities
├── tests/
│   ├── __init__.py
│   ├── conftest.py             # Pytest fixtures (test DB, client, auth headers)
│   ├── test_auth.py            # JWT verification, authorization tests
│   ├── test_tasks_crud.py      # CRUD endpoint tests
│   └── test_task_isolation.py  # User data isolation tests
├── requirements.txt            # Python dependencies
├── .env.example                # Example environment variables
└── README.md                   # Setup and running instructions
```

**Structure Decision**: Using **backend-only structure** since this feature implements only the API layer. Frontend integration is out of scope for this phase. The structure follows FastAPI best practices with clear separation of models (SQLModel), schemas (Pydantic), routes (API endpoints), and utilities (auth/security). Database configuration and JWT verification are centralized for consistency.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

*No violations. All constitution principles satisfied.*

---

## Phase 0: Research & Discovery

### Existing Codebase Analysis

**Current State**: New feature on greenfield codebase. No existing backend implementation found.

**Key Findings**:
- Repository structure uses Spec-Driven Development workflow (.specify/, specs/, history/)
- Constitution mandates FastAPI + SQLModel + Neon PostgreSQL + Better Auth
- No conflicting implementations to migrate or refactor
- Fresh start allows adherence to all architecture principles from beginning

**Dependencies Identified**:
- FastAPI framework and ASGI server (uvicorn)
- SQLModel for ORM with Pydantic integration
- python-jose for JWT decode/verify operations
- passlib with bcrypt for password hashing
- psycopg2-binary for PostgreSQL connectivity
- Neon PostgreSQL connection string (DATABASE_URL)

**Risks**:
- Neon PostgreSQL connection configuration (serverless pooling behavior)
- JWT secret generation and secure storage
- CORS configuration for future frontend integration

---

## Phase 1: Architecture Design

### 1. Scope and Dependencies

#### In Scope
- RESTful API endpoints for task CRUD operations (6 endpoints)
- JWT authentication verification (token validation, not issuance)
- User data isolation enforcement at API and database layers
- Task persistence in Neon Serverless PostgreSQL
- Request validation using Pydantic schemas
- HTTP status code compliance (200, 201, 204, 400, 401, 403, 404, 500)
- OpenAPI documentation generation
- Environment-based configuration

#### Out of Scope
- User authentication/registration endpoints (JWT issuance)
- Frontend or UI implementation
- Task sharing or collaboration features
- Advanced task features (tags, priorities, due dates, subtasks)
- Admin or cross-user access functionality
- Real-time updates (WebSockets)
- Task search or filtering endpoints
- Rate limiting or throttling (future enhancement)

#### External Dependencies

| Dependency | Version | Owner/Source | Purpose |
|------------|---------|--------------|---------|
| FastAPI | ^0.115.0 | FastAPI project | Web framework for REST API |
| SQLModel | ^0.0.22 | SQLModel project | ORM with Pydantic integration |
| python-jose[cryptography] | ^3.3.0 | JWT library | JWT token verification |
| passlib[bcrypt] | ^1.7.4 | Passlib project | Password hashing (future auth) |
| psycopg2-binary | ^2.9.9 | PostgreSQL adapter | Database driver |
| Neon PostgreSQL | Serverless | Neon (cloud provider) | Database hosting |
| Better Auth | TBD | Authentication service | JWT token issuance (out of scope) |

---

### 2. Key Decisions and Rationale

#### Decision 1: JWT-Only Authentication (No Session Store)

**Options Considered**:
1. **JWT stateless authentication** (selected)
2. Session-based authentication with database session store
3. OAuth2 with external provider

**Trade-offs**:
- JWT: Stateless (scales horizontally), no database lookups, tokens contain user identity
- Sessions: Revocable immediately, requires session store and lookups, harder to scale
- OAuth2: Delegates to external provider, requires network calls, more complex flow

**Rationale**: Constitution mandates JWT-based Better Auth. Stateless design aligns with microservice architecture and simplifies backend implementation. Token revocation is out of scope (handled by short expiration times).

**Principles**: Security-First Architecture (I), Technology Stack Adherence (VI)

---

#### Decision 2: User ID from JWT Claims (Not URL Parameter)

**Options Considered**:
1. **Extract user_id from verified JWT payload** (selected)
2. Trust user_id from URL path parameter
3. Require user_id in both JWT and URL (validate match)

**Trade-offs**:
- JWT claims: Secure (cryptographically verified), prevents impersonation, single source of truth
- URL parameter: Vulnerable to tampering, requires additional validation, untrustworthy
- Dual validation: Redundant, adds complexity, URL parameter still unnecessary

**Rationale**: URL-based user ID is for human readability and REST conventions only. Backend MUST extract user_id from verified JWT claims to prevent authorization bypass. URL parameter serves as secondary check but is not trusted as source of truth.

**Principles**: User Data Isolation (II), Security-First Architecture (I)

---

#### Decision 3: SQLModel Over Raw SQLAlchemy or Alembic

**Options Considered**:
1. **SQLModel with inline migrations** (selected)
2. SQLAlchemy Core + Alembic migrations
3. Raw SQL with psycopg2

**Trade-offs**:
- SQLModel: Type-safe Pydantic integration, simpler syntax, auto-generates schemas, less boilerplate
- SQLAlchemy + Alembic: More migration control, mature tooling, steeper learning curve
- Raw SQL: Maximum control, no ORM overhead, high error risk, no type safety

**Rationale**: Constitution mandates SQLModel. Pydantic integration enables reuse of models for request/response validation. For this feature's scope (2 tables, simple schema), inline migrations sufficient. Alembic can be added later if complex migrations needed.

**Principles**: Technology Stack Adherence (VI), Production-Ready Standards (V)

---

#### Decision 4: Dependency Injection for Database Sessions

**Options Considered**:
1. **FastAPI dependency injection for DB sessions** (selected)
2. Global database connection per request
3. Manual session management in each endpoint

**Trade-offs**:
- Dependency injection: Automatic cleanup, testable, follows FastAPI patterns, enforces best practices
- Global connection: Simpler but risky (connection leaks), harder to test, no automatic cleanup
- Manual sessions: Error-prone, repetitive code, easy to forget cleanup

**Rationale**: FastAPI's dependency system automatically closes database sessions after requests, preventing connection leaks. Enables easy test mocking by overriding dependencies. Enforces consistent session handling across all endpoints.

**Principles**: Production-Ready Standards (V), Contract-Driven API Design (III)

---

### 3. Interfaces and API Contracts

#### Endpoint Specifications

##### 1. Create Task
```http
POST /api/{user_id}/tasks
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json

Request Body:
{
  "title": "string (required, 1-200 chars)",
  "description": "string (optional, max 2000 chars)",
  "completed": "boolean (optional, default false)"
}

Response 201 Created:
{
  "id": "integer",
  "user_id": "integer",
  "title": "string",
  "description": "string | null",
  "completed": "boolean",
  "created_at": "datetime (ISO 8601)",
  "updated_at": "datetime (ISO 8601)"
}

Errors:
400 Bad Request - Invalid request body (missing title, invalid types)
401 Unauthorized - Missing or invalid JWT token
403 Forbidden - user_id in URL does not match JWT claims
422 Unprocessable Entity - Validation error (title too long, etc.)
```

##### 2. List User Tasks
```http
GET /api/{user_id}/tasks
Authorization: Bearer <JWT_TOKEN>

Response 200 OK:
[
  {
    "id": "integer",
    "user_id": "integer",
    "title": "string",
    "description": "string | null",
    "completed": "boolean",
    "created_at": "datetime",
    "updated_at": "datetime"
  }
]

Errors:
401 Unauthorized - Missing or invalid JWT token
403 Forbidden - user_id in URL does not match JWT claims
```

##### 3. Get Single Task
```http
GET /api/{user_id}/tasks/{task_id}
Authorization: Bearer <JWT_TOKEN>

Response 200 OK:
{
  "id": "integer",
  "user_id": "integer",
  "title": "string",
  "description": "string | null",
  "completed": "boolean",
  "created_at": "datetime",
  "updated_at": "datetime"
}

Errors:
401 Unauthorized - Missing or invalid JWT token
403 Forbidden - user_id in URL does not match JWT claims
404 Not Found - Task does not exist OR task belongs to different user
```

##### 4. Update Task
```http
PUT /api/{user_id}/tasks/{task_id}
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json

Request Body:
{
  "title": "string (optional, 1-200 chars)",
  "description": "string (optional, max 2000 chars)",
  "completed": "boolean (optional)"
}

Response 200 OK:
{
  "id": "integer",
  "user_id": "integer",
  "title": "string",
  "description": "string | null",
  "completed": "boolean",
  "created_at": "datetime",
  "updated_at": "datetime"
}

Errors:
400 Bad Request - Invalid request body
401 Unauthorized - Missing or invalid JWT token
403 Forbidden - user_id in URL does not match JWT claims
404 Not Found - Task does not exist OR belongs to different user
422 Unprocessable Entity - Validation error
```

##### 5. Delete Task
```http
DELETE /api/{user_id}/tasks/{task_id}
Authorization: Bearer <JWT_TOKEN>

Response 204 No Content

Errors:
401 Unauthorized - Missing or invalid JWT token
403 Forbidden - user_id in URL does not match JWT claims
404 Not Found - Task does not exist OR belongs to different user
```

##### 6. Toggle Task Completion
```http
PATCH /api/{user_id}/tasks/{task_id}/complete
Authorization: Bearer <JWT_TOKEN>

Response 200 OK:
{
  "id": "integer",
  "user_id": "integer",
  "title": "string",
  "description": "string | null",
  "completed": "boolean (toggled value)",
  "created_at": "datetime",
  "updated_at": "datetime"
}

Errors:
401 Unauthorized - Missing or invalid JWT token
403 Forbidden - user_id in URL does not match JWT claims
404 Not Found - Task does not exist OR belongs to different user
```

#### Versioning Strategy
- No explicit versioning (v1, v2) in initial implementation
- Breaking changes require new endpoints or migration plan
- OpenAPI spec versioned with codebase

#### Error Taxonomy

| Status Code | Meaning | When to Use |
|-------------|---------|-------------|
| 200 OK | Successful read/update | GET (single/list), PUT, PATCH returns |
| 201 Created | Resource created | POST success |
| 204 No Content | Successful deletion | DELETE success |
| 400 Bad Request | Malformed request | Invalid JSON, wrong types |
| 401 Unauthorized | Authentication failed | Missing/invalid/expired JWT |
| 403 Forbidden | Authorization failed | Valid JWT but user_id mismatch |
| 404 Not Found | Resource not found | Task doesn't exist for user |
| 422 Unprocessable Entity | Validation error | Pydantic validation failure |
| 500 Internal Server Error | Server error | Database errors, unexpected exceptions |

---

### 4. Non-Functional Requirements (NFRs) and Budgets

#### Performance
- **Latency**: p95 < 200ms for single-task operations (GET, PUT, PATCH, DELETE)
- **Throughput**: 100 concurrent requests without degradation
- **List queries**: p95 < 500ms for <100 tasks per user
- **JWT verification**: < 10ms overhead per request
- **Database connection**: < 50ms connection acquisition from pool

#### Reliability
- **SLO**: 99.9% availability for API endpoints
- **Error Budget**: 43 minutes downtime/month acceptable
- **Degradation**: Return 503 Service Unavailable if database unreachable
- **Retries**: No automatic retries (client responsibility)
- **Idempotency**: PUT, DELETE idempotent; POST creates duplicate tasks (no uniqueness constraint)

#### Security
- **AuthN/AuthZ**: JWT verification on every endpoint, user_id from JWT claims only
- **Data Handling**: No PII in logs, passwords never logged or returned in responses
- **Secrets**: JWT_SECRET and DATABASE_URL in environment variables only
- **Auditing**: Log authentication failures (401/403) with user_id and timestamp

#### Cost
- **Database**: Neon free tier (0.5 GB storage, serverless compute)
- **Compute**: Minimal (stateless API, <100 MB memory per instance)
- **Unit Economics**: ~$0.01 per 1000 requests (database queries dominate cost)

---

### 5. Data Management and Migration

#### Source of Truth
- **Neon PostgreSQL database** is the single source of truth for all task data
- No caching layer in initial implementation
- API serves data directly from database queries

#### Schema Evolution

**Initial Schema (v1)**:

```sql
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    hashed_password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE tasks (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    completed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_tasks_user_id ON tasks(user_id);
CREATE INDEX idx_tasks_created_at ON tasks(created_at);
```

#### Migration Strategy
- **Initial Setup**: SQLModel `create_all()` to initialize schema on first run
- **Future Changes**: Add Alembic if schema changes required post-deployment
- **Rollback**: Drop tables and recreate (acceptable for development phase)

#### Data Retention
- **User Data**: Retained until user account deletion (cascading delete on tasks)
- **Soft Deletes**: Not implemented (hard delete via CASCADE)
- **Backups**: Managed by Neon (automated daily backups, 7-day retention)

---

### 6. Operational Readiness

#### Observability

**Logging**:
- **Format**: Structured JSON logs (timestamp, level, message, user_id, endpoint, status_code)
- **Levels**: INFO (successful operations), ERROR (exceptions, auth failures), DEBUG (disabled in production)
- **Sensitive Data**: Never log JWT tokens, passwords, or full request bodies

**Metrics** (future):
- Request count by endpoint and status code
- Response time percentiles (p50, p95, p99)
- Database connection pool utilization
- Authentication failure rate

**Traces** (future):
- Request ID propagation through logs
- Database query timing

#### Alerting (future)
- 401/403 rate > 10% of requests (possible attack)
- p95 latency > 500ms sustained for 5 minutes
- Database connection pool exhausted
- 500 error rate > 1% of requests

#### Runbooks
- **Database Connection Failure**: Check DATABASE_URL, verify Neon project status, check connection pool settings
- **JWT Verification Failure**: Verify JWT_SECRET matches issuer, check token expiration
- **High Latency**: Check Neon database performance, review slow query logs, verify connection pooling

#### Deployment Strategy
- **Environment**: Containerized FastAPI app (Docker) or direct deployment (Uvicorn)
- **Database Migrations**: Run SQLModel create_all() on startup (idempotent)
- **Environment Variables**: Injected via .env file or container secrets
- **Health Check**: GET /health endpoint (200 OK if database reachable)

#### Rollback Strategy
- **Code Rollback**: Redeploy previous container/commit
- **Schema Rollback**: Alembic downgrade (if migrations added later)
- **Data Rollback**: Restore from Neon backup (destructive, last resort)

#### Feature Flags
- Not implemented (single feature, all-or-nothing deployment)

---

### 7. Risk Analysis and Mitigation

#### Risk 1: JWT Secret Leakage
- **Impact**: Full authentication bypass, all users compromised
- **Probability**: Low (environment variable, not in code)
- **Blast Radius**: Entire application
- **Mitigation**: Store in .env (gitignored), rotate secret if compromised, use strong random secret (256+ bits)
- **Kill Switch**: Revoke all tokens by rotating secret (breaks all active sessions)

#### Risk 2: SQL Injection via ORM Bypass
- **Impact**: Data breach, unauthorized data access
- **Probability**: Very Low (SQLModel parameterizes queries)
- **Blast Radius**: All user data
- **Mitigation**: Never use raw SQL strings, always use ORM query builders, input validation via Pydantic
- **Kill Switch**: Emergency database read-only mode

#### Risk 3: User ID Spoofing (Implementation Bug)
- **Impact**: Cross-user data access
- **Probability**: Medium (easy to accidentally use URL param instead of JWT claim)
- **Blast Radius**: Affected users' tasks exposed
- **Mitigation**: Unit tests verifying JWT user_id extraction, integration tests for authorization, code review checklist
- **Kill Switch**: Disable affected endpoints via feature flag or rollback

---

### 8. Evaluation and Validation

#### Definition of Done
- [ ] All 6 endpoints implemented and return correct status codes
- [ ] JWT verification enforced on all endpoints
- [ ] User data isolation tests pass (403 when user_id mismatch)
- [ ] Unit tests for CRUD operations (>80% coverage)
- [ ] Integration tests with test database (all endpoints)
- [ ] OpenAPI documentation generated and accurate
- [ ] Environment variables documented in .env.example
- [ ] README with setup instructions complete
- [ ] No hardcoded secrets in codebase
- [ ] Logging outputs structured JSON

#### Output Validation
- **Format**: JSON responses match Pydantic schemas
- **Requirements**: All functional requirements (FR-001 to FR-014) implemented
- **Safety**: No SQL injection vulnerabilities, no XSS vectors, no CSRF issues (stateless API)

---

### 9. Architectural Decision Records (ADR)

**Significant Decisions Requiring ADR**:

1. **ADR-001: JWT Stateless Authentication Over Session-Based Auth**
   - Decision: Use JWT tokens for stateless authentication
   - Context: Microservice architecture, horizontal scaling requirements
   - Consequences: Cannot revoke tokens before expiration, relies on short TTL

2. **ADR-002: User ID from JWT Claims as Single Source of Truth**
   - Decision: Extract user_id from verified JWT payload, ignore URL parameters for authorization
   - Context: Preventing authorization bypass vulnerabilities
   - Consequences: URL parameter becomes redundant but kept for REST convention

3. **ADR-003: SQLModel with Inline Migrations for Initial Implementation**
   - Decision: Use SQLModel create_all() instead of Alembic for schema initialization
   - Context: Simple schema (2 tables), greenfield project, rapid development
   - Consequences: Migration to Alembic required for future schema changes

---

## Phase 2: Implementation Roadmap

Implementation tasks will be broken down in `tasks.md` (generated via `/sp.tasks` command). High-level phases:

1. **Environment Setup**: Database connection, configuration management
2. **Models & Schemas**: SQLModel entities, Pydantic request/response schemas
3. **Authentication Middleware**: JWT verification dependency
4. **CRUD Endpoints**: Implement all 6 task API routes
5. **Testing**: Unit tests, integration tests, authorization tests
6. **Documentation**: OpenAPI spec, README, .env.example

---

## Follow-Up TODOs

1. Run `/sp.tasks` to generate detailed task breakdown
2. Suggest ADRs for the 3 architectural decisions identified above
3. Implement database connection pooling configuration
4. Add health check endpoint for operational monitoring
