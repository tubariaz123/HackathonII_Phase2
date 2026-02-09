/**
 * Better Auth API Route Handler
 *
 * Handles all authentication endpoints via catch-all route.
 */

import { auth } from "@/lib/auth";
import { NextRequest } from "next/server";

// Use Node.js runtime for pg/crypto support
export const runtime = "nodejs";

// Handle GET requests
export async function GET(request: NextRequest) {
  return auth.handler(request);
}

// Handle POST requests
export async function POST(request: NextRequest) {
  return auth.handler(request);
}
