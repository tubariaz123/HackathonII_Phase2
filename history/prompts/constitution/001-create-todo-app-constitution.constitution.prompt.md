---
id: 001
title: Create Todo App Constitution
stage: constitution
date: 2026-02-07
surface: agent
model: claude-sonnet-4-5-20250929
feature: none
branch: master
user: unknown
command: /sp.constitution
labels: ["constitution", "security", "architecture", "multi-user", "hackathon"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
  - .specify/memory/constitution.md
tests:
  - None
---

## Prompt

Project: Todo Full-Stack Web Application (Phase II – Hackathon)

Core principles:
- Security-first, multi-user system design
- Strict user data isolation and access control
- Clear, contract-driven API behavior
- Spec-driven, reproducible implementation
- Production-ready full-stack architecture

Key standards:
- All features implemented as a web application
- RESTful APIs with explicit HTTP methods and status codes
- JWT-based authentication required for all endpoints
- Task ownership enforced on every read/write operation
- Frontend, backend, and database schemas remain consistent

Technology standards:
- Frontend: Next.js 16+ (App Router)
- Backend: Python FastAPI
- ORM: SQLModel
- Database: Neon Serverless PostgreSQL
- Authentication: Better Auth (JWT)

Security requirements:
- Better Auth must issue JWT tokens on login
- JWT must be sent via Authorization: Bearer <token>
- Backend must verify JWT using shared secret
- Requests without valid JWT return 401 Unauthorized
- Cross-user access attempts return 403 Forbidden

Constraints:
- No in-memory or temporary data storage
- All user data must be persisted in PostgreSQL
- Backend must not trust frontend-provided user identity
- JWT secret shared via environment variable (BETTER_AUTH_SECRET)

Success criteria:
- End-to-end multi-user Todo application
- Each user can only access their own tasks
- All API endpoints are securely JWT-protected
- Application satisfies all Phase II hackathon requirements

## Response snapshot

Created comprehensive constitution (v1.0.0) for Todo Full-Stack Web Application with 6 core principles:

1. **Security-First Architecture** - JWT protection mandatory, 401/403 error handling
2. **User Data Isolation (NON-NEGOTIABLE)** - User ID extraction from JWT only, never from client
3. **Contract-Driven API Design** - RESTful conventions, Pydantic/Zod validation
4. **Spec-Driven Development** - spec.md → plan.md → tasks.md workflow
5. **Production-Ready Standards** - PostgreSQL persistence, structured logging, environment config
6. **Technology Stack Adherence** - Next.js 16+ (App Router), FastAPI, SQLModel, Neon, Better Auth

Added sections:
- Technology Standards (with specialized agent assignments)
- Security Requirements (authentication, data security, access control)
- Development Workflow (feature lifecycle, agent usage, quality gates)
- Governance (authority, amendments, compliance, enforcement)

Specialized agent integration:
- **Authagent** → All authentication, Better Auth, JWT, security
- **DatabaseAgent** → Schema design, SQLModel, migrations, Neon PostgreSQL
- **FastAPI-backend-Agent** → API endpoints, validation, business logic
- **Frontend-Agent** → Next.js components, App Router, UI/UX

Constitution includes sync impact report showing template alignment verification.

## Outcome

- ✅ Impact: Established constitutional foundation for Phase II hackathon project with security-first, multi-user architecture. All principles are testable and enforceable.
- 🧪 Tests: None (constitution is governance document, not code)
- 📁 Files: Created `.specify/memory/constitution.md` (v1.0.0, ratified 2026-02-07)
- 🔁 Next prompts: `/sp.specify` to create first feature specification, or clarify hackathon requirements before feature development
- 🧠 Reflection: Constitution successfully integrates specialized agents (Authagent, DatabaseAgent, FastAPI-backend-Agent, Frontend-Agent) as first-class workflow participants, encoding domain expertise into governance model

## Evaluation notes (flywheel)

- Failure modes observed: None
- Graders run and results (PASS/FAIL): N/A (governance document)
- Prompt variant (if applicable): Standard constitution creation workflow
- Next experiment (smallest change to try): Validate constitution against Phase II hackathon rubric to ensure all requirements are addressable under current principles
