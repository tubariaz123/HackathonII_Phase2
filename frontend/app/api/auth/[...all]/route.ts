/**
 * Better Auth API Route Handler
 *
 * Handles all authentication endpoints:
 * - POST /api/auth/signup - User registration
 * - POST /api/auth/signin - User login
 * - POST /api/auth/signout - User logout
 * - GET /api/auth/session - Get current session
 *
 * Uses Better Auth library for JWT token management.
 */

import { auth } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";

// Export Better Auth handlers for Next.js App Router
export const { GET, POST } = toNextJsHandler(auth);
