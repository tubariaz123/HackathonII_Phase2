---
id: 0002
title: Create JWT Auth Integration plan
stage: plan
date: 2026-02-08
surface: agent
model: claude-sonnet-4-5
feature: 002-jwt-auth-integration
branch: 002-jwt-auth-integration
user: tuba
command: /sp.plan
labels: ["architecture", "planning", "jwt", "better-auth", "nextjs", "frontend"]
links:
  spec: specs/002-jwt-auth-integration/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - specs/002-jwt-auth-integration/plan.md
  - specs/002-jwt-auth-integration/research.md
  - specs/002-jwt-auth-integration/data-model.md
  - specs/002-jwt-auth-integration/quickstart.md
  - specs/002-jwt-auth-integration/contracts/signup.md
  - specs/002-jwt-auth-integration/contracts/signin.md
  - specs/002-jwt-auth-integration/contracts/logout.md
tests:
  - None (planning phase)
---

## Prompt

/sp.plan Spec 2 (Auth & Security)

1. Configure Better Auth to enable JWT token issuance.
2. Set shared JWT secret in frontend and backend environments.
3. Attach JWT to all frontend API requests via Authorization header.
4. Verify JWT in FastAPI and enforce authentication on all endpoints.

## Response snapshot

Created comprehensive implementation plan for JWT Authentication Integration with Phase 0 research and Phase 1 design artifacts.

**Planning Artifacts Created (7 files)**:
1. plan.md - Complete architectural design
2. research.md - Better Auth configuration decisions
3. data-model.md - User entity and JWT token structure
4. quickstart.md - Setup and testing instructions
5. contracts/signup.md - Signup API contract
6. contracts/signin.md - Signin API contract
7. contracts/logout.md - Logout API contract

**Key Architectural Decisions**:
1. Better Auth issues JWT tokens in frontend (not backend)
2. Shared BETTER_AUTH_SECRET for HS256 symmetric encryption
3. httpOnly cookies for XSS protection
4. Axios interceptors for automatic JWT attachment
5. Shared Neon PostgreSQL database

**Technical Stack**:
- Frontend: Next.js 16+ App Router, Better Auth, TypeScript, Axios
- Backend: FastAPI (existing, minimal updates)
- Database: Neon PostgreSQL (shared)
- Authentication: JWT HS256 with 30-minute expiration

**Performance Targets**:
- Signup: <3 seconds p95
- Signin: <2 seconds p95
- JWT verification: <50ms
- Authenticated API calls: <200ms

**Security Measures**:
- httpOnly cookies (XSS protection)
- bcrypt password hashing (cost 12)
- SameSite=Lax (CSRF mitigation)
- BETTER_AUTH_SECRET 256-bit minimum
- User data isolation via JWT claims

**Project Structure**:
- New: frontend/ directory (Next.js App Router)
- Update: backend/.env (add BETTER_AUTH_SECRET)
- Shared: Neon PostgreSQL database

**Constitution Compliance**: All 6 principles satisfied (Security-First, User Data Isolation, Contract-Driven, Spec-Driven, Production-Ready, Stack Adherence)

## Outcome

- ✅ Impact: Complete architectural plan ready for implementation (specs/002-jwt-auth-integration/plan.md + 6 supporting artifacts)
- 🧪 Tests: Planning phase - test strategy documented (Jest frontend, pytest backend, manual E2E)
- 📁 Files: Created 7 planning documents (plan, research, data-model, quickstart, 3 contracts)
- 🔁 Next prompts: Run /sp.tasks for task breakdown, invoke Authagent for Better Auth setup, invoke Frontend-Agent for Next.js implementation, update backend .env
- 🧠 Reflection: Hybrid architecture - frontend Better Auth handles JWT issuance, backend FastAPI verifies (existing code from feature 001). Critical: shared BETTER_AUTH_SECRET must be identical in both environments. User Story 1 (signup + auth API call) delivers MVP value.

## Evaluation notes (flywheel)

- Failure modes observed: None - planning completed successfully with Plan agent
- Graders run and results (PASS/FAIL): Constitution Check PASS (all 6 principles), Architecture decisions documented (5 key decisions), Contracts complete (3 endpoints), Data model defined (User entity + JWT structure)
- Prompt variant (if applicable): Used Plan agent (specialized) for comprehensive architecture design
- Next experiment (smallest change to try): Run /sp.tasks to generate implementation tasks, then start with T001 (create Next.js app)
