/**
 * Next.js Middleware
 *
 * Protects routes requiring authentication:
 * - /dashboard - requires valid session
 *
 * Redirects to /signin if unauthenticated.
 */

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { auth } from "@/lib/auth";

// ============================================================================
// Protected Routes Configuration
// ============================================================================

const PROTECTED_ROUTES = ["/dashboard"];
const AUTH_ROUTES = ["/signin", "/signup"];

// ============================================================================
// Middleware Function
// ============================================================================

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Check if route requires authentication
  const isProtectedRoute = PROTECTED_ROUTES.some((route) =>
    pathname.startsWith(route)
  );

  const isAuthRoute = AUTH_ROUTES.some((route) => pathname.startsWith(route));

  // ============================================================================
  // Protected Route - Require Authentication
  // ============================================================================

  if (isProtectedRoute) {
    try {
      // Get session from Better Auth
      const session = await auth.api.getSession({
        headers: request.headers
      });

      // No session - redirect to signin
      if (!session?.user) {
        const signinUrl = new URL("/signin", request.url);
        signinUrl.searchParams.set("redirect", pathname);
        return NextResponse.redirect(signinUrl);
      }

      // Valid session - allow access
      return NextResponse.next();
    } catch (error) {
      // Session check failed - redirect to signin
      console.error("Middleware auth check failed:", error);
      const signinUrl = new URL("/signin", request.url);
      signinUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(signinUrl);
    }
  }

  // ============================================================================
  // Auth Route - Redirect if Already Authenticated
  // ============================================================================

  if (isAuthRoute) {
    try {
      const session = await auth.api.getSession({
        headers: request.headers
      });

      // Already authenticated - redirect to dashboard
      if (session?.user) {
        return NextResponse.redirect(new URL("/dashboard", request.url));
      }
    } catch (error) {
      // Session check failed - allow access to auth pages
      console.error("Middleware auth check failed:", error);
    }
  }

  // ============================================================================
  // Unprotected Route - Allow Access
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
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"
  ]
};
