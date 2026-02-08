/**
 * Signin Page
 *
 * User login page with:
 * - SigninForm component
 * - Page layout and title
 * - Link to signup for new users
 */

import React from "react";
import { SigninForm } from "@/components/auth/SigninForm";

export default function SigninPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900">Sign In</h1>
          <p className="mt-2 text-sm text-gray-600">
            Welcome back! Please enter your credentials.
          </p>
        </div>

        {/* Signin Form */}
        <div className="bg-white py-8 px-6 shadow rounded-lg">
          <SigninForm />
        </div>
      </div>
    </div>
  );
}
