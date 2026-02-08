# Data Model: JWT Authentication Integration

**Feature**: 002-jwt-auth-integration
**Date**: 2026-02-08

## Entity Definitions

### User Entity (Existing from feature 001)

**Database Table**: `users`

**Fields**:
- **id**: Integer, primary key, auto-increment
- **email**: String(255), unique, indexed, NOT NULL
- **hashed_password**: String(255), NOT NULL
- **created_at**: DateTime, NOT NULL, default utcnow()

**Validation Rules**:

**Email**:
- Format: Must match `^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$`
- Length: 5-255 characters
- Uniqueness: Enforced by database UNIQUE constraint
- Case: Normalized to lowercase

**Password** (before hashing):
- Length: 8-128 characters
- Complexity:
  - At least 1 uppercase letter
  - At least 1 lowercase letter
  - At least 1 digit
  - At least 1 special character
- Hashing: bcrypt with cost factor 12

**Database Constraints**:
```sql
ALTER TABLE users ADD CONSTRAINT users_email_unique UNIQUE (email);
CREATE INDEX idx_users_email ON users (email);
```

### JWT Token Structure (Ephemeral - Not Stored)

**Format**: Header.Payload.Signature (Base64url encoded)

**Header**:
```json
{
  "alg": "HS256",
  "typ": "JWT"
}
```

**Payload**:
```json
{
  "user_id": 123,
  "sub": "123",
  "iat": 1675862400,
  "exp": 1675864200,
  "email": "user@example.com"
}
```

**Signature**: HMAC-SHA256(Header + Payload, BETTER_AUTH_SECRET)

**Claims**:
- **user_id** (Integer, required): User ID from users.id
- **sub** (String, required): Subject claim (standard JWT)
- **iat** (Integer, required): Issued at (Unix timestamp)
- **exp** (Integer, required): Expiration (iat + 1800 seconds)
- **email** (String, optional): User email for frontend display

**Properties**:
- Algorithm: HS256 (HMAC with SHA-256)
- Lifetime: 30 minutes
- Size: ~250-300 bytes
- Storage: httpOnly cookie in browser
- Database: NOT stored (stateless authentication)

## Relationships

### User → Tasks (One-to-Many)
- Type: 1:N (one user has many tasks)
- Foreign Key: `tasks.user_id` references `users.id`
- Cascade: ON DELETE CASCADE
- Isolation: Backend queries filter by JWT user_id claim

### User → JWT Token (One-to-Many, Ephemeral)
- Type: 1:N (one user can have multiple valid tokens from different devices)
- Storage: Browser cookies (not in database)
- Lifetime: 30 minutes per token
- Revocation: No explicit revocation (expire naturally or rotate BETTER_AUTH_SECRET)

## State Transitions

### User Authentication State
```
[Not Registered] --signup--> [Registered]
                                  |
                                signin
                                  |
                                  v
                           [Authenticated]
                              /    |    \
                          tasks  logout  expire
                            |      |      |
                            |      v      v
                            | [Unauthenticated]
                            v
                      [Task Operations]
```

## Database Indexes

**Required Indexes** (performance optimization):
1. `idx_users_email` - B-tree index on users.email (signin lookup <100ms)
2. `idx_tasks_user_id` - B-tree index on tasks.user_id (existing from feature 001)
3. `pk_users_id` - Primary key index (automatic)

## Migration Strategy

**No database migrations required**. User table already exists from feature 001.

**Verification Step**:
```sql
-- Check users table exists
SELECT table_name FROM information_schema.tables WHERE table_name = 'users';

-- Check email unique constraint
SELECT constraint_name FROM information_schema.table_constraints
WHERE table_name = 'users' AND constraint_type = 'UNIQUE';
```
