/**
 * CreateTaskForm Component
 *
 * Form to create new tasks with:
 * - Title and description input fields
 * - Form submission calling useTasks().createTask
 * - Success feedback when task created
 * - Error handling
 */

"use client";

import React, { useState } from "react";
import { useTasks } from "@/hooks/useTasks";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ErrorMessage } from "@/components/ui/ErrorMessage";

export function CreateTaskForm() {
  const { createTask } = useTasks();

  // Form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // ============================================================================
  // Form Submission
  // ============================================================================

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Clear previous messages
    setError(null);
    setSuccess(null);

    // Validate title
    if (!title.trim()) {
      setError("Title is required");
      return;
    }

    setIsLoading(true);

    try {
      await createTask({
        title: title.trim(),
        description: description.trim() || undefined
      });

      // Success - clear form
      setTitle("");
      setDescription("");
      setSuccess("Task created successfully!");

      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create task");
    } finally {
      setIsLoading(false);
    }
  };

  // ============================================================================
  // Render
  // ============================================================================

  return (
    <form onSubmit={handleSubmit} className="space-y-4 p-6 bg-white border border-gray-200 rounded-lg shadow">
      <h2 className="text-xl font-semibold text-gray-900">Create New Task</h2>

      {/* Success Message */}
      {success && (
        <ErrorMessage
          message={success}
          severity="info"
          onDismiss={() => setSuccess(null)}
        />
      )}

      {/* Error Message */}
      {error && (
        <ErrorMessage
          message={error}
          severity="error"
          onDismiss={() => setError(null)}
        />
      )}

      {/* Title Input */}
      <Input
        type="text"
        label="Title"
        placeholder="Enter task title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        disabled={isLoading}
        required
      />

      {/* Description Input */}
      <div className="w-full">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Description (optional)
        </label>
        <textarea
          placeholder="Enter task description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          disabled={isLoading}
          rows={3}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200"
        />
      </div>

      {/* Submit Button */}
      <Button
        type="submit"
        variant="primary"
        isLoading={isLoading}
        disabled={isLoading}
        className="w-full"
      >
        {isLoading ? "Creating..." : "Create Task"}
      </Button>
    </form>
  );
}
