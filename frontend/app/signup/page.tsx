/**
 * Signup Page
 *
 * User registration page with:
 * - SignupForm component
 * - Page layout and title
 * - Link to signin for existing users
 */

import React from "react";
import { SignupForm } from "@/components/auth/SignupForm";

export default function SignupPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900">Create Account</h1>
          <p className="mt-2 text-sm text-gray-600">
            Get started with your task management
          </p>
        </div>

        {/* Signup Form */}
        <div className="bg-white py-8 px-6 shadow rounded-lg">
          <SignupForm />
        </div>
      </div>
    </div>
  );
}
