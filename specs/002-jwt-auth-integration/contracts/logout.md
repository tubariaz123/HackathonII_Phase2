# API Contract: Logout

**Endpoint**: `POST /api/auth/logout`
**Authentication**: Optional

## Request

**Headers**:
- Authorization: Bearer <token> (optional)

**Body**: Empty or {}

## Response

### Success (200 OK)

```json
{
  "message": "Logged out successfully"
}
```

**Headers**: Set-Cookie clearing auth_token (Max-Age=0)

### Errors

None - logout always succeeds (idempotent operation)

## Behavior

- Clears `auth_token` cookie from browser
- Always returns 200 OK (even if already logged out)
- JWT token not revoked server-side (stateless design)
- Token remains technically valid until expiration if attacker has copy

## Frontend Flow

1. User clicks Logout button
2. Call Better Auth signOut() or POST /api/auth/logout
3. Cookie cleared (Max-Age=0)
4. Redirect to /signin
5. Subsequent API calls fail with 401 (no token)

## Security

- Idempotent and safe (no side effects)
- Client-side token clearing prevents reuse
- No sensitive data in response
