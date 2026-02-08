# Research: JWT Authentication Integration

**Feature**: 002-jwt-auth-integration
**Date**: 2026-02-08

## Decision Log

### Decision 1: Better Auth JWT Configuration

**Rationale**: Configure Better Auth to issue JWT tokens compatible with FastAPI backend verification.

**Alternatives Considered**:
- Custom JWT implementation (too complex)
- NextAuth.js (different token format)
- Auth0/Clerk (third-party dependencies)

**Chosen Approach**: Better Auth with HS256 JWT in httpOnly cookies

**Configuration**:
```typescript
export const auth = betterAuth({
  secret: process.env.BETTER_AUTH_SECRET,
  session: {
    expiresIn: 60 * 30, // 30 minutes
    cookieCache: {
      enabled: true,
      maxAge: 60 * 30
    }
  },
  jwt: {
    algorithm: "HS256", // Match backend
    secret: process.env.BETTER_AUTH_SECRET
  },
  database: {
    type: 'postgres',
    connectionString: process.env.DATABASE_URL
  }
});
```

### Decision 2: Token Storage Strategy

**Rationale**: Secure token storage preventing XSS attacks.

**Alternatives Considered**:
- localStorage (vulnerable to XSS)
- sessionStorage (vulnerable to XSS)
- Memory only (lost on page reload)

**Chosen Approach**: httpOnly cookies with security flags

**Security Flags**:
- `httpOnly: true` - JavaScript cannot access (XSS protection)
- `secure: true` - HTTPS only in production
- `sameSite: 'lax'` - CSRF mitigation

### Decision 3: API Client JWT Attachment

**Rationale**: Automatically attach JWT to all backend API requests.

**Alternatives Considered**:
- Manual header addition (error-prone)
- Fetch wrapper (reinventing wheel)

**Chosen Approach**: Axios interceptors

**Implementation**:
```typescript
apiClient.interceptors.request.use(async (config) => {
  const session = await auth.getSession();
  if (session?.token) {
    config.headers.Authorization = `Bearer ${session.token}`;
  }
  return config;
});
```

### Decision 4: Shared BETTER_AUTH_SECRET

**Rationale**: HS256 requires symmetric secret for signing/verification.

**Critical**: `BETTER_AUTH_SECRET` in frontend .env.local MUST equal `JWT_SECRET_KEY` in backend .env

**Configuration**:
- Backend: `JWT_SECRET_KEY=<secret>` and `BETTER_AUTH_SECRET=<secret>`
- Frontend: `BETTER_AUTH_SECRET=<secret>` (same value)
- Generation: `openssl rand -hex 32` (256 bits)

### Decision 5: User Database Access

**Rationale**: Better Auth needs database access for user credentials.

**Chosen Approach**: Shared Neon PostgreSQL database (users table exists from feature 001)

**Database URL**: Same value in both backend/.env and frontend/.env.local

## Technical Details

### JWT Token Payload Structure
```json
{
  "user_id": 123,
  "sub": "123",
  "iat": 1675862400,
  "exp": 1675864200,
  "email": "user@example.com"
}
```

### Authentication Flow
1. User submits signup/signin form
2. Better Auth validates credentials
3. Better Auth generates JWT with user_id claim
4. JWT stored in httpOnly cookie
5. Frontend API calls include JWT via Axios interceptor
6. Backend verifies JWT using shared secret
7. Backend extracts user_id from verified token

### Security Measures
- Password hashing: bcrypt (cost factor 12)
- JWT lifetime: 30 minutes
- Cookie flags: httpOnly, secure, sameSite=lax
- CORS: Configured for frontend origin only
