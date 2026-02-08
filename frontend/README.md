# Frontend - JWT Authentication Integration

Next.js 16+ App Router application with Better Auth JWT authentication.

## Prerequisites

- Node.js 20+ and npm installed
- Backend running at http://localhost:8000
- Neon PostgreSQL database configured

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Copy `.env.example` to `.env.local` and configure:

```bash
cp .env.example .env.local
```

**Critical**: `BETTER_AUTH_SECRET` must match backend `.env` exactly.

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Features

- User Registration (`/signup`)
- User Login (`/signin`)
- Protected Dashboard (`/dashboard`) with task management
- Automatic JWT authentication via httpOnly cookies
- Secure API calls with token auto-attachment

## Testing

### Test Signup
1. Navigate to http://localhost:3000/signup
2. Enter email and password
3. Verify JWT cookie in DevTools > Application > Cookies
4. Confirm redirect to dashboard

### Test Authenticated API
With JWT cookie set, all API calls automatically include authentication.

## Common Issues

**JWT Verification Fails (401)**
- Verify `BETTER_AUTH_SECRET` matches in frontend/.env.local and backend/.env

**CORS Error**
- Verify backend `CORS_ORIGINS` includes http://localhost:3000

**Database Connection Error**
- Verify `DATABASE_URL` ends with `?sslmode=require&channel_binding=require`

## Documentation

- Feature Spec: `/specs/002-jwt-auth-integration/spec.md`
- Architecture Plan: `/specs/002-jwt-auth-integration/plan.md`
- Quickstart Guide: `/specs/002-jwt-auth-integration/quickstart.md`

## Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [Better Auth Documentation](https://better-auth.com)
