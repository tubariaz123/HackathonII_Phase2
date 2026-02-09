/**
 * useAuth Hook
 *
 * Provides authentication functionality:
 * - Get current user session
 * - Sign up new user
 * - Sign in existing user
 * - Sign out current user
 *
 * Uses Better Auth client for browser-compatible auth operations.
 */

"use client";

import { useState, useEffect } from "react";
import { authClient } from "@/lib/auth-client";
import { User, UseAuthReturn } from "@/lib/types";
import { getErrorMessage } from "@/lib/api-client";

export function useAuth(): UseAuthReturn {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // ============================================================================
  // Get Current Session
  // ============================================================================

  useEffect(() => {
    async function loadSession() {
      try {
        setIsLoading(true);
        const session = await authClient.getSession();

        if (session?.data?.user) {
          setUser({
            id: session.data.user.id,
            email: session.data.user.email,
            created_at: session.data.user.createdAt
          });
        } else {
          setUser(null);
        }
      } catch (err) {
        console.error("Failed to load session:", err);
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    }

    loadSession();
  }, []);

  // ============================================================================
  // Sign Up
  // ============================================================================

  const signUp = async (email: string, password: string): Promise<void> => {
    try {
      setError(null);
      setIsLoading(true);

      // Call Better Auth signup via client
      const result = await authClient.signUp.email({
        email,
        password,
        name: email.split("@")[0] // Use email prefix as name
      });

      if (result.error) {
        throw new Error(result.error.message || "Signup failed");
      }

      // Update user state
      if (result.data?.user) {
        setUser({
          id: result.data.user.id,
          email: result.data.user.email,
          created_at: result.data.user.createdAt
        });
      }

      // Redirect to dashboard
      if (typeof window !== "undefined") {
        window.location.href = "/dashboard";
      }
    } catch (err) {
      const errorMsg = getErrorMessage(err);
      setError(errorMsg);
      throw new Error(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  // ============================================================================
  // Sign In
  // ============================================================================

  const signIn = async (email: string, password: string): Promise<void> => {
    try {
      setError(null);
      setIsLoading(true);

      // Call Better Auth signin via client
      const result = await authClient.signIn.email({
        email,
        password
      });

      if (result.error) {
        throw new Error(result.error.message || "Signin failed");
      }

      // Update user state
      if (result.data?.user) {
        setUser({
          id: result.data.user.id,
          email: result.data.user.email,
          created_at: result.data.user.createdAt
        });
      }

      // Redirect to dashboard
      if (typeof window !== "undefined") {
        window.location.href = "/dashboard";
      }
    } catch (err) {
      const errorMsg = getErrorMessage(err);
      setError(errorMsg);
      throw new Error(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  // ============================================================================
  // Sign Out
  // ============================================================================

  const signOut = async (): Promise<void> => {
    try {
      setError(null);
      setIsLoading(true);

      // Call Better Auth signout via client
      await authClient.signOut();

      // Clear user state
      setUser(null);

      // Redirect to signin page
      if (typeof window !== "undefined") {
        window.location.href = "/signin";
      }
    } catch (err) {
      const errorMsg = getErrorMessage(err);
      setError(errorMsg);
      console.error("Sign out failed:", errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  // ============================================================================
  // Return Hook Interface
  // ============================================================================

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
    signUp,
    signIn,
    signOut,
    error
  };
}
