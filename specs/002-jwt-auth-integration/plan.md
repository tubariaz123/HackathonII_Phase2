# Implementation Plan: JWT Authentication Integration

**Branch**: `002-jwt-auth-integration` | **Date**: 2026-02-08 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/002-jwt-auth-integration/spec.md`

## Summary

Implement end-to-end JWT-based authentication by building a Next.js frontend with Better Auth integration and connecting it to the existing FastAPI backend. Better Auth handles JWT token issuance on signup/signin with tokens stored in httpOnly cookies and automatically attached to all API requests via Authorization header. The backend (already JWT-ready from feature 001) verifies tokens using shared BETTER_AUTH_SECRET and enforces user data isolation. This enables secure multi-user access with stateless authentication.

## Technical Context

**Language/Version**: TypeScript 5.x (frontend), Python 3.11+ (backend)
**Primary Dependencies**: Next.js 16+ (App Router), Better Auth 1.x, React 18+, Axios 1.x, FastAPI 0.115+ (existing)
**Storage**: Neon Serverless PostgreSQL (shared database), Browser httpOnly cookies (JWT tokens)
**Testing**: Jest + React Testing Library (frontend unit), Playwright (E2E future), pytest (backend existing)
**Target Platform**: Web browsers (Chrome 90+, Firefox 88+, Safari 14+), Node.js 20+ runtime
**Project Type**: Full-stack web application (frontend + backend integration)
**Performance Goals**: <3s signup, <2s signin, <50ms JWT verification, <200ms authenticated API calls, support 100 concurrent users
**Constraints**: Shared BETTER_AUTH_SECRET (256-bit), httpOnly cookies (XSS protection), stateless JWT (no server sessions), 30-minute token expiration
**Scale/Scope**: 1,000 active users, ~12 frontend pages/components, 3 auth endpoints (signup/signin/logout), integration with 6 existing task API endpoints

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Evidence |
|-----------|--------|----------|
| **I. Security-First Architecture** | ✅ PASS | JWT tokens in httpOnly cookies, BETTER_AUTH_SECRET env-based (256-bit), password hashing via Better Auth bcrypt, HTTPS in production, CORS configured |
| **II. User Data Isolation** | ✅ PASS | Backend extracts user_id from JWT claims only (existing from feature 001), frontend includes JWT in Authorization header, no client-side user_id manipulation |
| **III. Contract-Driven API Design** | ✅ PASS | RESTful auth endpoints (signup/signin/logout), 401/403 responses, Bearer token scheme, error handling for expired/invalid tokens |
| **IV. Spec-Driven Development** | ✅ PASS | Feature has spec.md, plan.md (this file), research.md, data-model.md, contracts/, tasks.md follows |
| **V. Production-Ready Standards** | ✅ PASS | Environment config (.env/.env.local), structured logging, error boundaries, loading states, graceful 401 handling |
| **VI. Technology Stack Adherence** | ✅ PASS | Next.js 16+ App Router, Better Auth, FastAPI backend (existing), Neon PostgreSQL, TypeScript, SQLModel ORM |

**Overall Assessment**: All 6 constitution principles satisfied. **APPROVED TO PROCEED**.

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
frontend/                        # NEW - Next.js 16+ App Router
├── app/
│   ├── layout.tsx               # Root layout with Better Auth provider
│   ├── page.tsx                 # Landing page
│   ├── signup/page.tsx          # Signup form page
│   ├── signin/page.tsx          # Signin form page
│   ├── dashboard/page.tsx       # Protected dashboard (task list)
│   └── api/auth/[...all]/route.ts  # Better Auth API handler
├── components/
│   ├── auth/
│   │   ├── SignupForm.tsx       # Signup form with validation
│   │   ├── SigninForm.tsx       # Signin form with validation
│   │   └── LogoutButton.tsx     # Logout button
│   ├── tasks/
│   │   ├── TaskList.tsx         # Task list display
│   │   ├── TaskItem.tsx         # Individual task
│   │   └── CreateTaskForm.tsx   # Task creation form
│   └── ui/
│       ├── Button.tsx           # Reusable button
│       ├── Input.tsx            # Reusable input
│       └── ErrorMessage.tsx     # Error display
├── lib/
│   ├── auth.ts                  # Better Auth configuration
│   ├── api-client.ts            # Axios with JWT interceptors
│   └── types.ts                 # TypeScript types
├── hooks/
│   ├── useAuth.ts               # Authentication hook
│   └── useTasks.ts              # Task operations hook
├── middleware.ts                # Protected route middleware
├── .env.example                 # Environment template
└── package.json                 # Dependencies

backend/                         # EXISTING - Minimal updates
├── app/
│   ├── main.py                  # Add BETTER_AUTH_SECRET to CORS
│   ├── models/user.py           # Verify email unique constraint
│   └── utils/security.py        # JWT verification (no changes)
└── .env                         # Add BETTER_AUTH_SECRET
```

**Structure Decision**: Web application (frontend + backend). New Next.js App Router frontend in `frontend/` directory handles authentication UI and JWT issuance via Better Auth. Existing FastAPI backend requires only environment config update (BETTER_AUTH_SECRET). Shared Neon PostgreSQL database accessed by both applications.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

*No violations. All constitution principles satisfied.*

---

## Phase 0: Research & Discovery

See [research.md](./research.md) for detailed research findings.

**Key Decisions**:
1. **Better Auth JWT Configuration**: Use HS256 algorithm with httpOnly cookie caching (matches backend verification)
2. **Token Storage**: httpOnly cookies with security flags (XSS protection, CSRF mitigation)
3. **API Client Pattern**: Axios interceptors for automatic JWT attachment and 401 error handling
4. **Shared Secret**: BETTER_AUTH_SECRET must be identical in frontend and backend (HS256 symmetric encryption)
5. **Database Access**: Shared Neon PostgreSQL (Better Auth adapter uses same DATABASE_URL)

**Critical Finding**: Backend JWT verification already implemented (feature 001). Only need to configure Better Auth to issue compatible tokens with matching secret.

---

## Phase 1: Architecture Design

### 1. Key Architectural Decisions

**Decision 1: Better Auth Handles JWT Issuance (Frontend)**

**Rationale**: Spec states "No backend JWT issuance". Better Auth library in Next.js frontend generates JWT tokens on signup/signin.

**Implementation**:
- Better Auth configured with BETTER_AUTH_SECRET
- JWT payload includes: user_id, sub, iat, exp, email (optional)
- Tokens stored in httpOnly cookies (XSS protection)
- 30-minute token lifetime (configurable)

**Trade-off**: Cannot revoke tokens before expiration (stateless design limitation). Mitigation: Short token lifetime (30 min).

---

**Decision 2: Shared BETTER_AUTH_SECRET Between Frontend and Backend**

**Rationale**: HS256 algorithm requires symmetric secret for JWT signing (frontend) and verification (backend).

**Critical Configuration**:
```bash
# backend/.env
BETTER_AUTH_SECRET=<256-bit-secret>
JWT_SECRET_KEY=<same-256-bit-secret>

# frontend/.env.local
BETTER_AUTH_SECRET=<same-256-bit-secret>
```

**Security**: Secret must be 256 bits minimum (32 characters hex). Generate with `openssl rand -hex 32`.

---

**Decision 3: Axios Interceptors for Automatic JWT Attachment**

**Rationale**: Eliminate manual Authorization header management in every API call.

**Implementation**:
```typescript
// Request interceptor - attach JWT
apiClient.interceptors.request.use(async (config) => {
  const session = await auth.getSession();
  if (session?.token) {
    config.headers.Authorization = `Bearer ${session.token}`;
  }
  return config;
});

// Response interceptor - handle 401 errors
apiClient.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      auth.signOut();
      window.location.href = '/signin';
    }
    return Promise.reject(error);
  }
);
```

**Benefit**: All API calls automatically authenticated, consistent error handling.

---

### 2. API Contracts

See [contracts/](./contracts/) directory for complete specifications:

- **[signup.md](./contracts/signup.md)**: POST /api/auth/signup - Create user account, issue JWT
- **[signin.md](./contracts/signin.md)**: POST /api/auth/signin - Authenticate user, issue JWT
- **[logout.md](./contracts/logout.md)**: POST /api/auth/logout - Clear JWT cookie

**Token Format**:
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

### 3. Data Model

See [data-model.md](./data-model.md) for detailed entity definitions.

**User Entity** (existing):
- id (Integer, primary key)
- email (String, unique, indexed)
- hashed_password (String, bcrypt)
- created_at (DateTime)

**JWT Token Payload**:
```json
{
  "user_id": 123,
  "sub": "123",
  "iat": 1675862400,
  "exp": 1675864200,
  "email": "user@example.com"
}
```

---

### 4. Implementation Strategy

**Phase-by-Phase Approach**:

1. **Frontend Setup** (T001-T005): Next.js app creation, dependencies, environment config
2. **Better Auth Config** (T006-T008): lib/auth.ts, database adapter, JWT configuration
3. **Signup Flow** (T009-T011): Signup page, form component, Better Auth integration
4. **Signin Flow** (T012-T014): Signin page, form component, Better Auth integration
5. **API Client** (T015-T017): Axios wrapper, JWT interceptors, 401 handling
6. **Protected Routes** (T018-T020): Middleware, dashboard page, task list
7. **Logout** (T021-T022): Logout button, cookie clearing
8. **Testing** (T023-T025): Manual testing, environment verification, end-to-end validation

**MVP Scope** (User Story 1): Signup + signin + authenticated API call (T001-T017, ~20 tasks)

---

### 5. Risk Analysis

| Risk | Mitigation |
|------|------------|
| BETTER_AUTH_SECRET mismatch | Validation script, documentation, .env.example |
| JWT not attached to API requests | Axios interceptor tests, error logging |
| Better Auth misconfiguration | Configuration validation, integration tests |
| XSS attack steals tokens | httpOnly cookies (JS inaccessible) |
| CSRF attack with cookies | SameSite=Lax flag |

---

## Follow-Up TODOs

1. Run `/sp.tasks` to generate implementation task breakdown
2. Create ADRs for architectural decisions:
   - Better Auth JWT cookie caching
   - Shared BETTER_AUTH_SECRET symmetric encryption
3. Invoke **Authagent** for Better Auth setup
4. Invoke **Frontend-Agent** for Next.js pages and components
5. Update backend .env with BETTER_AUTH_SECRET
