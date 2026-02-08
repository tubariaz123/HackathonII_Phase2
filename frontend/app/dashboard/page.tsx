/**
 * Dashboard Page (Protected Route)
 *
 * Main application page with:
 * - Task list display (TaskList component)
 * - Create task form (CreateTaskForm component)
 * - Logout button
 * - User greeting
 *
 * Protected by middleware - requires authentication
 */

"use client";

import React from "react";
import { useAuth } from "@/hooks/useAuth";
import { TaskList } from "@/components/tasks/TaskList";
import { CreateTaskForm } from "@/components/tasks/CreateTaskForm";
import { LogoutButton } from "@/components/auth/LogoutButton";

export default function DashboardPage() {
  const { user, isLoading } = useAuth();

  // ============================================================================
  // Loading State
  // ============================================================================

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // ============================================================================
  // Dashboard
  // ============================================================================

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">My Tasks</h1>
              {user && (
                <p className="mt-1 text-sm text-gray-600">
                  Welcome back, {user.email}
                </p>
              )}
            </div>
            <LogoutButton />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Create Task Form */}
          <div className="lg:col-span-1">
            <CreateTaskForm />
          </div>

          {/* Task List */}
          <div className="lg:col-span-2">
            <TaskList />
          </div>
        </div>
      </main>
    </div>
  );
}
