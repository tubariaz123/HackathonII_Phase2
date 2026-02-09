/**
 * useAuth Hook
 *
 * Provides authentication functionality using Backend API:
 * - Sign up new user
 * - Sign in existing user
 * - Sign out current user
 * - Get current user from token
 */

"use client";

import { useState, useEffect } from "react";
import axios from "axios";
import { User, UseAuthReturn } from "@/lib/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export function useAuth(): UseAuthReturn {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Load user from localStorage on mount and sync cookie
  useEffect(() => {
    const token = localStorage.getItem("access_token");
    const savedUser = localStorage.getItem("user");

    if (token && savedUser) {
      try {
        setUser(JSON.parse(savedUser));
        // Ensure session cookie is set for middleware
        document.cookie = `better-auth.session_token=${token}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`;
      } catch {
        localStorage.removeItem("access_token");
        localStorage.removeItem("user");
        document.cookie = "better-auth.session_token=; path=/; max-age=0";
      }
    }
    setIsLoading(false);
  }, []);

  // Sign Up
  const signUp = async (email: string, password: string): Promise<void> => {
    try {
      setError(null);
      setIsLoading(true);

      const response = await axios.post(`${API_URL}/auth/register`, {
        email,
        password
      });

      const { access_token, user: userData } = response.data;

      // Save token and user
      localStorage.setItem("access_token", access_token);
      localStorage.setItem("user", JSON.stringify(userData));

      // Set session cookie for middleware authentication
      document.cookie = `better-auth.session_token=${access_token}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`;

      setUser(userData);

      // Redirect to dashboard
      window.location.href = "/dashboard";
    } catch (err: unknown) {
      const errorMsg = axios.isAxiosError(err)
        ? err.response?.data?.detail || "Signup failed"
        : "Signup failed";
      setError(errorMsg);
      throw new Error(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  // Sign In
  const signIn = async (email: string, password: string): Promise<void> => {
    try {
      setError(null);
      setIsLoading(true);

      const response = await axios.post(`${API_URL}/auth/login`, {
        email,
        password
      });

      const { access_token, user: userData } = response.data;

      // Save token and user
      localStorage.setItem("access_token", access_token);
      localStorage.setItem("user", JSON.stringify(userData));

      // Set session cookie for middleware authentication
      document.cookie = `better-auth.session_token=${access_token}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`;

      setUser(userData);

      // Redirect to dashboard
      window.location.href = "/dashboard";
    } catch (err: unknown) {
      const errorMsg = axios.isAxiosError(err)
        ? err.response?.data?.detail || "Login failed"
        : "Login failed";
      setError(errorMsg);
      throw new Error(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  // Sign Out
  const signOut = async (): Promise<void> => {
    try {
      setError(null);
      setIsLoading(true);

      // Clear local storage
      localStorage.removeItem("access_token");
      localStorage.removeItem("user");

      // Clear session cookie
      document.cookie = "better-auth.session_token=; path=/; max-age=0";

      setUser(null);

      // Redirect to signin
      window.location.href = "/signin";
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : "Logout failed";
      setError(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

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
