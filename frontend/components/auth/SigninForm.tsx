/**
 * SigninForm Component
 *
 * User login form with:
 * - Email and password input fields
 * - Form submission calling useAuth().signIn
 * - Error display for invalid credentials (401)
 * - Loading state during authentication
 */

"use client";

import React, { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ErrorMessage } from "@/components/ui/ErrorMessage";

export function SigninForm() {
  const { signIn, isLoading } = useAuth();

  // Form state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  // ============================================================================
  // Form Submission
  // ============================================================================

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Clear previous error
    setError(null);

    // Basic validation
    if (!email || !password) {
      setError("Email and password are required");
      return;
    }

    // Submit form
    try {
      await signIn(email, password);
      // Success - useAuth hook will handle redirect to dashboard
    } catch (err) {
      // Display error message
      setError(err instanceof Error ? err.message : "Invalid email or password");
    }
  };

  // ============================================================================
  // Render
  // ============================================================================

  return (
    <form onSubmit={handleSubmit} className="space-y-6 w-full max-w-md">
      {/* Error Message */}
      {error && (
        <ErrorMessage
          message={error}
          severity="error"
          onDismiss={() => setError(null)}
        />
      )}

      {/* Email Input */}
      <Input
        type="email"
        label="Email"
        placeholder="you@example.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        disabled={isLoading}
        required
        autoComplete="email"
      />

      {/* Password Input */}
      <Input
        type="password"
        label="Password"
        placeholder="••••••••"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        disabled={isLoading}
        required
        autoComplete="current-password"
      />

      {/* Submit Button */}
      <Button
        type="submit"
        variant="primary"
        isLoading={isLoading}
        disabled={isLoading}
        className="w-full"
      >
        {isLoading ? "Signing in..." : "Sign In"}
      </Button>

      {/* Link to Signup */}
      <p className="text-center text-sm text-gray-600">
        Don&apos;t have an account?{" "}
        <a href="/signup" className="text-blue-600 hover:text-blue-700 font-medium">
          Sign up
        </a>
      </p>
    </form>
  );
}
