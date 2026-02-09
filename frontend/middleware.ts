/**
 * Next.js Middleware
 *
 * Protects routes requiring authentication:
 * - /dashboard - requires valid session
 *
 * Redirects to /signin if unauthenticated.
 *
 * NOTE: Uses cookie-based check (Edge Runtime compatible).
 * Full session validation happens on the API/page level.
 */

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// ============================================================================
// Protected Routes Configuration
// ============================================================================

const PROTECTED_ROUTES = ["/dashboard"];
const AUTH_ROUTES = ["/signin", "/signup"];

// Better Auth cookie name (matches lib/auth.ts cookiePrefix)
const SESSION_COOKIE_NAME = "better-auth.session_token";

// ============================================================================
// Middleware Function
// ============================================================================

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Check for session cookie (lightweight Edge Runtime compatible check)
  const sessionCookie = request.cookies.get(SESSION_COOKIE_NAME);
  const hasSession = !!sessionCookie?.value;

  // Check if route requires authentication
  const isProtectedRoute = PROTECTED_ROUTES.some((route) =>
    pathname.startsWith(route)
  );

  const isAuthRoute = AUTH_ROUTES.some((route) => pathname.startsWith(route));

  // ============================================================================
  // Protected Route - Require Authentication
  // ============================================================================

  if (isProtectedRoute && !hasSession) {
    const signinUrl = new URL("/signin", request.url);
    signinUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(signinUrl);
  }

  // ============================================================================
  // Auth Route - Redirect if Already Authenticated
  // ============================================================================

  if (isAuthRoute && hasSession) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  // ============================================================================
  // Allow Access
  // ============================================================================

  return NextResponse.next();
}

// ============================================================================
// Middleware Configuration
// ============================================================================

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization)
     * - favicon.ico (favicon)
     * - public files (images, fonts, etc.)
     * - api routes (handled separately)
     */
    "/((?!_next/static|_next/image|favicon.ico|api|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"
  ]
};
