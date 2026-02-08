---
name: auth-skill
description: Implement secure user authentication including signup, signin, password hashing, JWT tokens, and Better Auth integration.
---

# Authentication Skill

## Instructions

1. **User flows**
   - User signup with validated credentials
   - User signin with secure verification
   - Logout and session invalidation

2. **Password handling**
   - Hash passwords using bcrypt or argon2
   - Never store or log plain-text passwords
   - Enforce minimum password strength rules

3. **Token-based authentication**
   - Generate JWT access tokens
   - Configure token expiration and refresh logic
   - Securely verify and decode tokens on requests

4. **Better Auth integration**
   - Configure Better Auth providers
   - Support email/password and OAuth flows
   - Centralize auth logic using Better Auth APIs

## Best Practices
- Follow OWASP authentication standards
- Use HTTPS for all authentication endpoints
- Store secrets in environment variables
- Apply rate limiting to prevent brute-force attacks
- Keep authentication logic modular and reusable




