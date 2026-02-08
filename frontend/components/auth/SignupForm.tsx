/**
 * SignupForm Component
 *
 * User registration form with:
 * - Email and password input fields
 * - Client-side validation (email format, password complexity)
 * - Form submission calling useAuth().signUp
 * - Error display and loading states
 */

"use client";

import React, { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ErrorMessage } from "@/components/ui/ErrorMessage";

export function SignupForm() {
  const { signUp, isLoading } = useAuth();

  // Form state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string; general?: string }>({});

  // ============================================================================
  // Validation
  // ============================================================================

  const validateEmail = (email: string): string | undefined => {
    if (!email) {
      return "Email is required";
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return "Invalid email format";
    }
    return undefined;
  };

  const validatePassword = (password: string): string | undefined => {
    if (!password) {
      return "Password is required";
    }
    if (password.length < 8) {
      return "Password must be at least 8 characters";
    }
    // Check complexity (at least one uppercase, one lowercase, one number)
    const hasUppercase = /[A-Z]/.test(password);
    const hasLowercase = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);

    if (!hasUppercase || !hasLowercase || !hasNumber) {
      return "Password must contain uppercase, lowercase, and number";
    }
    return undefined;
  };

  // ============================================================================
  // Form Submission
  // ============================================================================

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Clear previous errors
    setErrors({});

    // Validate inputs
    const emailError = validateEmail(email);
    const passwordError = validatePassword(password);

    if (emailError || passwordError) {
      setErrors({
        email: emailError,
        password: passwordError
      });
      return;
    }

    // Submit form
    try {
      await signUp(email, password);
      // Success - useAuth hook will handle redirect to dashboard
    } catch (error) {
      // Display error message
      setErrors({
        general: error instanceof Error ? error.message : "Signup failed. Please try again."
      });
    }
  };

  // ============================================================================
  // Render
  // ============================================================================

  return (
    <form onSubmit={handleSubmit} className="space-y-6 w-full max-w-md">
      {/* General Error Message */}
      {errors.general && (
        <ErrorMessage
          message={errors.general}
          severity="error"
          onDismiss={() => setErrors((prev) => ({ ...prev, general: undefined }))}
        />
      )}

      {/* Email Input */}
      <Input
        type="email"
        label="Email"
        placeholder="you@example.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={errors.email}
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
        error={errors.password}
        disabled={isLoading}
        required
        autoComplete="new-password"
      />

      {/* Password Requirements */}
      <div className="text-sm text-gray-600">
        <p className="font-medium mb-1">Password requirements:</p>
        <ul className="list-disc list-inside space-y-1">
          <li className={password.length >= 8 ? "text-green-600" : ""}>
            At least 8 characters
          </li>
          <li className={/[A-Z]/.test(password) ? "text-green-600" : ""}>
            One uppercase letter
          </li>
          <li className={/[a-z]/.test(password) ? "text-green-600" : ""}>
            One lowercase letter
          </li>
          <li className={/[0-9]/.test(password) ? "text-green-600" : ""}>
            One number
          </li>
        </ul>
      </div>

      {/* Submit Button */}
      <Button
        type="submit"
        variant="primary"
        isLoading={isLoading}
        disabled={isLoading}
        className="w-full"
      >
        {isLoading ? "Signing up..." : "Sign Up"}
      </Button>

      {/* Link to Signin */}
      <p className="text-center text-sm text-gray-600">
        Already have an account?{" "}
        <a href="/signin" className="text-blue-600 hover:text-blue-700 font-medium">
          Sign in
        </a>
      </p>
    </form>
  );
}
