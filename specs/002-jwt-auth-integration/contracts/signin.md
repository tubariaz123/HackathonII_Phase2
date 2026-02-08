# API Contract: Signin

**Endpoint**: `POST /api/auth/signin`
**Authentication**: None (public endpoint)

## Request

**Headers**:
- Content-Type: application/json

**Body**:
```json
{
  "email": "user@example.com",
  "password": "SecurePass123!"
}
```

## Response

### Success (200 OK)

```json
{
  "user": {
    "id": 1,
    "email": "user@example.com"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Headers**: Set-Cookie with httpOnly JWT token

### Errors

- **400 Bad Request**: Missing email or password
- **401 Unauthorized**: Invalid credentials (same message for email not found or wrong password - prevents user enumeration)
- **500 Internal Server Error**: Database error

## Security

- Password verified with bcrypt.compare (constant-time)
- Same error message for "user not found" and "wrong password"
- JWT signed with BETTER_AUTH_SECRET (HS256)
- httpOnly cookie prevents XSS attacks
- 30-minute token lifetime
