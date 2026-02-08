# Quickstart: JWT Authentication Integration

**Feature**: 002-jwt-auth-integration
**Setup Time**: ~10 minutes

## Prerequisites

- Node.js 20+ and npm installed
- Python 3.11+ installed
- Backend from feature 001 running at http://localhost:8000
- Neon PostgreSQL database configured

**Verify Backend**:
```bash
curl http://localhost:8000/health
# Expected: {"status":"healthy","service":"secure-task-apis","version":"1.0.0"}
```

## Setup Steps

### Step 1: Generate Shared Secret

Generate a secure 256-bit secret for JWT signing:

```bash
# Option 1: OpenSSL
openssl rand -hex 32

# Option 2: Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Option 3: Python
python -c "import secrets; print(secrets.token_hex(32))"
```

**Copy the output** - you'll use this as `BETTER_AUTH_SECRET` in both environments.

### Step 2: Update Backend Configuration

Edit `backend/.env` and add:

```bash
# Must be same value as JWT_SECRET_KEY
BETTER_AUTH_SECRET=<paste-generated-secret-here>
```

**Complete backend/.env should contain**:
```bash
DATABASE_URL=postgresql://neondb_owner:npg_r2FnJgMTREf6@ep-rapid-star-ai4gfa4m-pooler.c-4.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require
JWT_SECRET_KEY=<your-secret>
BETTER_AUTH_SECRET=<same-secret-as-jwt>
JWT_ALGORITHM=HS256
JWT_EXPIRATION_MINUTES=30
CORS_ORIGINS=http://localhost:3000
```

**Restart backend**:
```bash
cd backend
uvicorn app.main:app --reload --port 8000
```

### Step 3: Create Frontend Application

```bash
# From repository root
npx create-next-app@latest frontend \
  --typescript \
  --tailwind \
  --app \
  --no-src-dir

cd frontend
npm install better-auth axios
```

### Step 4: Configure Frontend Environment

Create `frontend/.env.local`:

```bash
NEXT_PUBLIC_API_URL=http://localhost:8000
BETTER_AUTH_SECRET=<same-secret-as-backend>
DATABASE_URL=postgresql://neondb_owner:npg_r2FnJgMTREf6@ep-rapid-star-ai4gfa4m-pooler.c-4.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require
```

**Critical**: `BETTER_AUTH_SECRET` must be **identical** in both frontend and backend.

### Step 5: Run Frontend

```bash
cd frontend
npm run dev
```

Expected: `http://localhost:3000` accessible

## Testing Authentication Flow

### Test 1: Verify CORS

```bash
curl -X OPTIONS http://localhost:8000/health \
  -H "Origin: http://localhost:3000" \
  -v
```

Expected: `Access-Control-Allow-Origin: http://localhost:3000` in headers

### Test 2: Signup (After Implementation)

Browser:
1. Navigate to http://localhost:3000/signup
2. Enter email: test@example.com
3. Enter password: SecurePass123!
4. Click Sign Up
5. Check DevTools > Application > Cookies for `auth_token`

### Test 3: Authenticated API Call

Extract JWT from cookie and test:

```bash
curl http://localhost:8000/api/1/tasks \
  -H "Authorization: Bearer YOUR_JWT_TOKEN_HERE"
```

Expected: 200 OK with task list (or empty array)

### Test 4: Unauthorized Access

```bash
curl http://localhost:8000/api/1/tasks
```

Expected: 401 Unauthorized

## Common Issues

**Issue**: JWT verification fails (401)
**Solution**: Verify `BETTER_AUTH_SECRET` is identical in both .env files

**Issue**: CORS error
**Solution**: Add `http://localhost:3000` to `CORS_ORIGINS` in backend/.env

**Issue**: Database connection error
**Solution**: Verify `DATABASE_URL` ends with `?sslmode=require`

**Issue**: Email already exists (409)
**Solution**: Use signin instead, or different email for testing

## Environment Variables

### Backend `.env`
- `DATABASE_URL` - Neon PostgreSQL connection
- `JWT_SECRET_KEY` - JWT signing secret
- `BETTER_AUTH_SECRET` - Same as JWT_SECRET_KEY
- `CORS_ORIGINS` - http://localhost:3000

### Frontend `.env.local`
- `NEXT_PUBLIC_API_URL` - http://localhost:8000
- `BETTER_AUTH_SECRET` - Same as backend
- `DATABASE_URL` - Same as backend

## Next Steps

After setup complete:
1. Implement Better Auth configuration (lib/auth.ts)
2. Create signup/signin pages
3. Create API client with JWT interceptors (lib/api-client.ts)
4. Add protected route middleware
5. Build task dashboard with authenticated API calls
