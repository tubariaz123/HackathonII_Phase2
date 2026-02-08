<!--
Sync Impact Report:
- Version change: Initial → 1.0.0
- Added principles:
  * Security-First Architecture (I)
  * User Data Isolation (II)
  * Contract-Driven API Design (III)
  * Spec-Driven Development (IV)
  * Production-Ready Standards (V)
  * Technology Stack Adherence (VI)
- Added sections:
  * Technology Standards
  * Security Requirements
  * Development Workflow
- Templates requiring updates:
  ✅ plan-template.md - Constitution Check section aligns with principles
  ✅ spec-template.md - Requirements section enforces functional requirements
  ✅ tasks-template.md - Task categorization matches principles
- Follow-up TODOs: None
-->

# Todo Full-Stack Web Application Constitution

**Project**: Todo Full-Stack Web Application (Phase II – Hackathon)

## Core Principles

### I. Security-First Architecture

**Rule**: Every architectural decision MUST prioritize security and user data protection. All features requiring user authentication MUST be JWT-protected from inception. No feature may be deployed without passing security review gates.

**Rationale**: A multi-user system where data isolation fails represents a critical security breach. Security cannot be retrofitted; it must be architectural.

**Application**:
- All API endpoints MUST verify JWT tokens before processing requests
- Requests without valid JWT MUST return `401 Unauthorized`
- Cross-user access attempts MUST return `403 Forbidden`
- Password storage MUST use industry-standard hashing (bcrypt/argon2)
- JWT secrets MUST be environment variables, never hardcoded
- Authentication failures MUST be logged for audit trails

### II. User Data Isolation (NON-NEGOTIABLE)

**Rule**: User data MUST be strictly isolated at the database and API layers. Backend services MUST NOT trust frontend-provided user identity. User ID MUST be extracted exclusively from verified JWT tokens.

**Rationale**: Frontend applications are untrusted environments. Any system trusting client-provided user IDs enables trivial data access exploits.

**Application**:
- Database queries MUST include user ID filters from JWT claims
- ORM models MUST enforce user ownership constraints
- Every read/write operation MUST verify user ownership before execution
- Task ownership MUST be enforced on every CRUD operation
- API responses MUST only include data belonging to the authenticated user
- No shared data access between users unless explicitly designed (e.g., shared tasks)

### III. Contract-Driven API Design

**Rule**: All API endpoints MUST follow RESTful conventions with explicit HTTP methods, status codes, and error responses. API contracts MUST be documented before implementation and validated through contract tests.

**Rationale**: Clear API contracts prevent integration bugs, enable parallel frontend/backend development, and serve as living documentation.

**Application**:
- Use standard HTTP methods: GET (read), POST (create), PUT/PATCH (update), DELETE (remove)
- Return appropriate status codes: 200 (success), 201 (created), 400 (bad request), 401 (unauthorized), 403 (forbidden), 404 (not found), 500 (server error)
- Consistent response format across all endpoints (e.g., `{data, error, message}`)
- Request validation using Pydantic models (FastAPI) or Zod (Next.js)
- Comprehensive error messages without leaking sensitive information
- OpenAPI/Swagger documentation auto-generated and kept current

### IV. Spec-Driven Development

**Rule**: All features MUST be specified, planned, and decomposed into testable tasks before implementation. Implementation MUST NOT begin without approved specifications and architectural plans.

**Rationale**: Coding without clear requirements leads to scope creep, rework, and misaligned implementation. Specs enable asynchronous collaboration and reproducible outcomes.

**Application**:
- Every feature requires `spec.md` defining user scenarios, requirements, and success criteria
- Every feature requires `plan.md` documenting architecture, decisions, and structure
- Every feature requires `tasks.md` breaking work into testable, independent units
- Changes to requirements MUST update specs before code changes
- ADRs (Architectural Decision Records) MUST document significant design choices
- PHRs (Prompt History Records) MUST capture all development conversations

### V. Production-Ready Standards

**Rule**: All code MUST meet production quality standards: persistent storage, error handling, observability, and maintainability. No in-memory or temporary data stores are permitted. All state MUST be persisted in PostgreSQL.

**Rationale**: Phase II transitions from prototype to production system. Production systems require durability, debuggability, and operational readiness.

**Application**:
- Database persistence for ALL user data (Neon Serverless PostgreSQL)
- Structured logging at INFO level for operations, ERROR for failures
- Environment-based configuration (`.env` files, never hardcoded secrets)
- Graceful error handling with user-friendly messages
- Database transactions for multi-step operations
- Connection pooling and resource cleanup
- Input validation at all system boundaries
- Health check endpoints for monitoring

### VI. Technology Stack Adherence

**Rule**: Implementation MUST use the approved technology stack without substitutions. Framework versions MUST be pinned. Architectural changes require ADR approval.

**Rationale**: Technology consistency enables knowledge reuse, predictable behavior, and long-term maintainability. Stack divergence fractures development practices.

**Approved Stack**:
- **Frontend**: Next.js 16+ (App Router only, NOT Pages Router)
- **Backend**: Python FastAPI (latest stable version)
- **ORM**: SQLModel (Pydantic + SQLAlchemy)
- **Database**: Neon Serverless PostgreSQL
- **Authentication**: Better Auth (JWT token-based)
- **Spec-Driven**: Claude Code + Spec-Kit Plus

**Restrictions**:
- No Pages Router usage in Next.js (App Router only)
- No alternative Python web frameworks (Django, Flask, etc.)
- No alternative ORMs (raw SQLAlchemy, Django ORM, etc.)
- No alternative auth libraries without ADR justification

## Technology Standards

### Frontend (Next.js 16+)

**Requirements**:
- Use App Router directory structure (`app/` directory)
- Implement responsive design (mobile-first approach)
- TypeScript for type safety
- Environment variables for API endpoints (`NEXT_PUBLIC_API_URL`)
- Client-side JWT token storage (httpOnly cookies preferred, localStorage acceptable with XSS mitigations)
- Form validation before API submission
- Loading states, error boundaries, and accessibility (ARIA labels, semantic HTML)

**Specialized Agent**: Use `Frontend-Agent` for all Next.js, React components, routing, and UI tasks.

### Backend (FastAPI)

**Requirements**:
- RESTful API endpoint design
- Pydantic models for request/response validation
- JWT verification middleware on protected routes
- Extract user ID from JWT claims (NEVER trust client-provided user ID)
- Dependency injection for database sessions
- CORS configuration for frontend origin
- OpenAPI documentation auto-generation
- Structured error responses with status codes

**Specialized Agent**: Use `FastAPI-backend-Agent` for all API endpoints, request handling, validation, and backend logic.

### Database (Neon PostgreSQL + SQLModel)

**Requirements**:
- SQLModel models with explicit types and relationships
- User ID as foreign key on all user-owned entities
- Timestamps (`created_at`, `updated_at`) on all tables
- Indexes on frequently queried fields (user_id, created_at)
- Database migrations for schema changes
- Connection pooling via SQLModel/SQLAlchemy engine
- Environment variable for connection string (`DATABASE_URL`)

**Specialized Agent**: Use `DatabaseAgent` for all schema design, SQLModel models, migrations, and database operations.

### Authentication (Better Auth)

**Requirements**:
- JWT tokens issued on successful login
- JWT payload MUST include user ID and expiration
- Token verification using shared secret (`BETTER_AUTH_SECRET` environment variable)
- Password hashing before storage (bcrypt minimum, argon2 preferred)
- Token expiration (30 minutes recommended, configurable)
- Refresh token support (optional but recommended)
- Signup validation (email format, password strength)
- Secure cookie flags if using cookies (httpOnly, secure, sameSite)

**Specialized Agent**: Use `Authagent` for all authentication flows, Better Auth integration, JWT handling, and security implementations.

## Security Requirements

### Authentication Security

- JWT secret MUST be randomly generated, minimum 256 bits
- Secrets MUST be stored in `.env` and excluded from version control (`.gitignore`)
- Passwords MUST be hashed with salt using bcrypt (cost factor ≥12) or argon2
- JWT tokens MUST include expiration claims (`exp`)
- Backend MUST validate token signature and expiration on every request
- Failed authentication attempts MUST be rate-limited (e.g., 5 attempts per 15 minutes)

### Data Security

- SQL injection prevention via parameterized queries (SQLModel ORM handles this)
- XSS prevention via input sanitization and Content-Security-Policy headers
- CSRF protection via SameSite cookies or CSRF tokens
- User input validation at API boundaries (Pydantic models)
- Sensitive data (passwords, tokens) MUST NOT appear in logs
- HTTPS required in production (HTTP acceptable in local development)

### Access Control

- User ID MUST be extracted from verified JWT, never from request body/query params
- Every database query filtering by user MUST use JWT-extracted user ID
- Authorization checks MUST occur before business logic execution
- Unauthorized access attempts (401, 403) MUST be logged with user context
- No anonymous access to user-specific data or operations

## Development Workflow

### Feature Development Lifecycle

1. **Specification Phase** (`/sp.specify`)
   - User provides feature requirements
   - Create `spec.md` with user scenarios, acceptance criteria, requirements
   - Prioritize user stories (P1, P2, P3) for incremental delivery
   - Output: `specs/<feature>/spec.md`

2. **Planning Phase** (`/sp.plan`)
   - Research technical approach
   - Design data models, API contracts, architecture
   - Document decisions and tradeoffs
   - Create implementation plan with phases
   - Output: `specs/<feature>/plan.md`, `research.md`, `data-model.md`, `contracts/`

3. **Task Decomposition** (`/sp.tasks`)
   - Break plan into testable, independent tasks
   - Organize tasks by user story for incremental delivery
   - Identify parallel execution opportunities
   - Output: `specs/<feature>/tasks.md`

4. **Implementation Phase** (`/sp.implement`)
   - Execute tasks in dependency order
   - Use specialized agents (Authagent, DatabaseAgent, FastAPI-backend-Agent, Frontend-Agent)
   - Commit after each logical unit of work
   - Output: Working code, tests, documentation

5. **Documentation Phase**
   - Create ADRs for significant architectural decisions (`/sp.adr`)
   - Create PHRs for all development conversations (automatic)
   - Update quickstart guides and API documentation

### Specialized Agent Usage

**Priority Order** (when task spans multiple domains):
1. **Authagent** → Authentication, authorization, security concerns
2. **DatabaseAgent** → Data models, schema design, migrations
3. **FastAPI-backend-Agent** → API implementation, business logic
4. **Frontend-Agent** → UI components, user interactions

**Invocation Rules**:
- MUST use appropriate agent for domain-specific work
- MUST NOT implement authentication without Authagent
- MUST NOT design database schema without DatabaseAgent
- MUST NOT implement API endpoints without FastAPI-backend-Agent
- MUST NOT create UI components without Frontend-Agent

### Quality Gates

**Pre-Implementation**:
- [ ] Feature has approved `spec.md` with clear acceptance criteria
- [ ] Feature has approved `plan.md` with architecture decisions
- [ ] Tasks are decomposed and dependency-ordered in `tasks.md`
- [ ] Security implications reviewed (especially for auth/data access features)

**During Implementation**:
- [ ] All API endpoints have JWT authentication middleware
- [ ] All database queries filter by JWT-extracted user ID
- [ ] All environment secrets use variables, not hardcoded values
- [ ] Error handling covers expected failure modes
- [ ] Logging provides operational visibility

**Pre-Deployment**:
- [ ] All user stories have acceptance criteria validated
- [ ] API contract tests pass (if tests included)
- [ ] Integration tests pass (if tests included)
- [ ] Security review confirms no data isolation breaches
- [ ] Environment variables documented in README or `.env.example`

### Version Control

- Commit messages follow conventional commits format: `type(scope): description`
- Types: `feat`, `fix`, `docs`, `refactor`, `test`, `chore`
- Each commit represents a logical, testable unit of work
- Branches named `###-feature-name` (e.g., `001-user-authentication`)
- PRs include ADRs for architectural decisions (link in PR description)

## Governance

**Authority**: This constitution supersedes all other development practices, coding conventions, and architectural preferences. Any deviation from these principles requires explicit justification and amendment.

**Amendments**:
- Amendments require documented justification in ADR format
- Version increments follow semantic versioning:
  - **MAJOR**: Backward-incompatible principle removals or redefinitions
  - **MINOR**: New principles added or material expansions
  - **PATCH**: Clarifications, wording improvements, non-semantic refinements
- Amendments must update dependent templates (plan, spec, tasks)
- Amendment approval tracked in constitution history

**Compliance**:
- All PRs/reviews MUST verify compliance with constitution principles
- Security violations (auth bypass, data isolation breach) MUST block deployment
- Technology stack violations require ADR justification before approval
- Complexity additions (new frameworks, patterns) MUST be justified against simpler alternatives
- Non-compliance findings MUST be documented and remediated before feature completion

**Enforcement**:
- Claude Code agents enforce principles during implementation
- Specialized agents (Authagent, DatabaseAgent, etc.) encode domain-specific rules
- Plan mode validates constitution compliance before implementation begins
- PHRs provide audit trail of all development decisions

**Runtime Guidance**: See `CLAUDE.md` for operational guidance on using Claude Code, specialized agents, and development workflows.

---

**Version**: 1.0.0 | **Ratified**: 2026-02-07 | **Last Amended**: 2026-02-07
