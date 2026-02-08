/**
 * useAuth Hook
 *
 * Provides authentication functionality:
 * - Get current user session
 * - Sign up new user
 * - Sign in existing user
 * - Sign out current user
 *
 * Wraps Better Auth methods with React state management.
 */

"use client";

import { useState, useEffect } from "react";
import { auth } from "@/lib/auth";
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
        const session = await auth.api.getSession();

        if (session?.user) {
          setUser({
            id: session.user.id,
            email: session.user.email,
            created_at: session.user.createdAt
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

      // Call Better Auth signup
      const result = await auth.api.signUp.email({
        email,
        password,
        callbackURL: "/dashboard" // Redirect after signup
      });

      if (result.error) {
        throw new Error(result.error.message);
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

      // Call Better Auth signin
      const result = await auth.api.signIn.email({
        email,
        password,
        callbackURL: "/dashboard" // Redirect after signin
      });

      if (result.error) {
        throw new Error(result.error.message);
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

      // Call Better Auth signout
      await auth.api.signOut();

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
