# Feature Specification: JWT Authentication Integration

**Feature Branch**: `002-jwt-auth-integration`
**Created**: 2026-02-08
**Status**: Draft
**Input**: User description: "Spec 2 (Auth & Security)

Target audience: Full-stack engineers integrating frontend auth with backend APIs
Focus: Secure JWT-based authentication between Next.js and FastAPI

Success criteria:
- Better Auth issues JWT on user login
- JWT attached to every API request
- FastAPI verifies JWT using shared secret
- Unauthorized requests return 401

Constraints:
- Auth library: Better Auth (Next.js)
- Auth method: JWT (Bearer token)
- Shared secret via BETTER_AUTH_SECRET
- No server-side sessions

Not building:
- Custom auth UI beyond signup/signin
- OAuth or social login providers
- Backend JWT issuance"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - User Registration and First Login (Priority: P1)

A new user creates an account and receives a JWT token that allows them to access protected API endpoints.

**Why this priority**: This is the foundation of the authentication system. Without user registration and initial token issuance, no other authentication flows can function.

**Independent Test**: Can be fully tested by registering a new user through the signup form, receiving a JWT token from Better Auth, and successfully making an authenticated API call to FastAPI using that token. Delivers immediate value by enabling secure user access.

**Acceptance Scenarios**:

1. **Given** a user visits the signup page, **When** they submit valid credentials (email and password), **Then** Better Auth creates their account, issues a JWT token, and stores it in the browser
2. **Given** a user has a valid JWT token, **When** they make an API request to FastAPI with the token in the Authorization header, **Then** FastAPI verifies the token using the shared secret and allows the request
3. **Given** a user attempts signup with an already-registered email, **When** they submit the form, **Then** the system returns an error indicating the email is already in use

---

### User Story 2 - Existing User Login (Priority: P2)

A registered user logs in with their credentials and receives a fresh JWT token to access their account.

**Why this priority**: Enables returning users to access the system. This is the primary authentication flow users will experience most frequently.

**Independent Test**: Can be independently tested by attempting login with existing credentials, verifying JWT token issuance, and confirming API access with the new token.

**Acceptance Scenarios**:

1. **Given** a user with existing credentials visits the signin page, **When** they submit correct email and password, **Then** Better Auth authenticates them, issues a JWT token, and redirects to the application
2. **Given** a user submits incorrect credentials, **When** they attempt signin, **Then** the system returns an authentication error without issuing a token
3. **Given** a logged-in user's JWT token expires, **When** they attempt an API call, **Then** FastAPI returns 401 Unauthorized and the frontend prompts for re-login

---

### User Story 3 - Authenticated API Access (Priority: P3)

A logged-in user makes API requests to FastAPI endpoints, with JWT token automatically attached to each request for verification.

**Why this priority**: This validates the end-to-end authentication flow. Users can only perform meaningful actions if their API requests are properly authenticated.

**Independent Test**: Can be tested by logging in, making various API calls (GET, POST, PUT, DELETE), and verifying all requests include the JWT token and receive successful responses.

**Acceptance Scenarios**:

1. **Given** a user is logged in with a valid JWT token, **When** they create a new task via the API, **Then** FastAPI verifies the token, associates the task with the authenticated user, and returns the created task
2. **Given** a user's JWT token is missing from the request, **When** they attempt to access a protected endpoint, **Then** FastAPI returns 401 Unauthorized
3. **Given** a user's JWT token is tampered with or invalid, **When** they attempt API access, **Then** FastAPI rejects the token and returns 401 Unauthorized

---

### User Story 4 - User Logout (Priority: P4)

A logged-in user logs out, clearing their JWT token and preventing further API access until they log in again.

**Why this priority**: While important for security and user control, logout functionality can be implemented after the core authentication flows are working.

**Independent Test**: Can be tested by logging in, logging out, and verifying that subsequent API calls without re-login fail with 401 Unauthorized.

**Acceptance Scenarios**:

1. **Given** a user is logged in, **When** they click the logout button, **Then** their JWT token is cleared from the browser and they are redirected to the signin page
2. **Given** a user has logged out, **When** they attempt to access a protected page, **Then** they are redirected to the signin page
3. **Given** a user has logged out, **When** an API call is attempted with their previous token, **Then** FastAPI treats it as missing/invalid and returns 401 Unauthorized

---

### Edge Cases

- What happens when a user's JWT token expires mid-session while making multiple API calls?
- How does the system handle concurrent login attempts from different devices with the same credentials?
- What happens if the BETTER_AUTH_SECRET is changed or rotated - do existing tokens become invalid?
- How does the frontend handle network errors during token verification API calls?
- What happens if a user manually modifies the JWT token in browser storage?
- How does the system handle very long sessions (hours/days) - is there token refresh?

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST use Better Auth library in Next.js frontend to issue JWT tokens upon successful user signup
- **FR-002**: System MUST use Better Auth library in Next.js frontend to issue JWT tokens upon successful user signin
- **FR-003**: System MUST store JWT tokens in browser (localStorage or httpOnly cookies) after successful authentication
- **FR-004**: Frontend MUST automatically attach JWT token to every API request in the Authorization header using Bearer scheme
- **FR-005**: FastAPI backend MUST verify JWT token signature using shared BETTER_AUTH_SECRET for all protected endpoints
- **FR-006**: FastAPI backend MUST extract user identity (user_id) from verified JWT token payload
- **FR-007**: System MUST return HTTP 401 Unauthorized when JWT token is missing from protected endpoint requests
- **FR-008**: System MUST return HTTP 401 Unauthorized when JWT token signature verification fails
- **FR-009**: System MUST return HTTP 401 Unauthorized when JWT token has expired
- **FR-010**: Frontend MUST redirect users to signin page when receiving 401 Unauthorized responses
- **FR-011**: System MUST allow users to logout, which clears the JWT token from browser storage
- **FR-012**: System MUST use the same BETTER_AUTH_SECRET value in both Next.js (for issuance) and FastAPI (for verification) to ensure token compatibility
- **FR-013**: JWT tokens MUST include standard claims: user_id (subject identifier), issued_at (iat), expiration (exp)
- **FR-014**: System MUST NOT store JWT tokens in backend database (stateless authentication)
- **FR-015**: JWT tokens MUST use HS256 (HMAC with SHA-256) algorithm for signature generation and verification

### Key Entities

- **User**: Represents an authenticated user account with credentials (email, hashed password) stored in database
- **JWT Token**: Cryptographically signed bearer token containing user identity claims, issued by Better Auth on login, verified by FastAPI on every request
- **Shared Secret**: BETTER_AUTH_SECRET environment variable, used by both frontend and backend to sign and verify JWT tokens

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can complete signup and receive a valid JWT token within 3 seconds under normal network conditions
- **SC-002**: Users can signin and receive a valid JWT token within 2 seconds under normal network conditions
- **SC-003**: 100% of API requests with valid JWT tokens are successfully authenticated and processed by FastAPI
- **SC-004**: 100% of API requests without JWT tokens or with invalid tokens receive 401 Unauthorized response within 100ms
- **SC-005**: JWT token verification adds less than 50ms latency overhead to API request processing
- **SC-006**: System prevents unauthorized access to protected resources with 100% effectiveness (no false positives allowing unauthenticated requests)
- **SC-007**: Users can logout and subsequent API requests fail authentication, confirming token invalidation on client-side

## Assumptions *(optional)*

- Better Auth library will be configured in Next.js with database adapter for user credential storage
- JWT token expiration time will be set to 30 minutes (configurable via environment variable)
- Frontend will handle token refresh if Better Auth provides refresh token functionality
- BETTER_AUTH_SECRET will be a strong, randomly-generated secret (minimum 256 bits)
- Both Next.js and FastAPI applications will have access to the same BETTER_AUTH_SECRET via environment variables
- Frontend API client (fetch/axios) will be configured to automatically include JWT token in all requests to FastAPI
- FastAPI will use existing JWT verification utilities (backend/app/utils/security.py) for token validation
- User passwords will be hashed by Better Auth library before storage (not handled manually)

## Dependencies *(optional)*

- **Better Auth library**: Must be installed and configured in Next.js frontend
- **FastAPI backend**: Already implemented JWT verification in backend/app/utils/security.py (from feature 001-secure-task-apis)
- **Neon PostgreSQL database**: Shared database for user credentials (managed by Better Auth) and user data (accessed by FastAPI)
- **Environment configuration**: Both applications must have BETTER_AUTH_SECRET configured with identical values

## Out of Scope *(optional)*

- Custom authentication UI beyond basic signup/signin forms (using Better Auth default or minimal custom styling)
- OAuth or social login providers (Google, GitHub, etc.)
- Backend JWT token issuance (Better Auth handles this in frontend)
- Multi-factor authentication (MFA)
- Password reset functionality via email
- Remember me / persistent sessions beyond JWT expiration
- Account email verification workflow
- Role-based access control (RBAC) or permissions system
- Session management in backend database
- Token revocation or blacklisting mechanism
- Rate limiting on authentication endpoints
