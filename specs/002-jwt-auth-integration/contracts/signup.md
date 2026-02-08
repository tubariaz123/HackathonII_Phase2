# API Contract: Signup

**Endpoint**: `POST /api/auth/signup`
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

**Validation**:
- Email: Valid format, 5-255 chars, must be unique
- Password: 8-128 chars, must contain uppercase, lowercase, digit, special char

## Response

### Success (201 Created)

```json
{
  "user": {
    "id": 1,
    "email": "user@example.com",
    "created_at": "2026-02-08T12:00:00Z"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Headers**: Set-Cookie with httpOnly JWT token

### Errors

- **400 Bad Request**: Invalid email format or weak password
- **409 Conflict**: Email already registered
- **500 Internal Server Error**: Database error

## Security

- Password hashed with bcrypt (cost 12) before storage
- JWT signed with BETTER_AUTH_SECRET (HS256)
- httpOnly cookie prevents XSS attacks
- Email uniqueness enforced by database constraint
