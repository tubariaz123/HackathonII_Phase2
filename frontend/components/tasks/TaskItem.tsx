/**
 * TaskItem Component
 *
 * Displays individual task with:
 * - Task title and description
 * - Checkbox to toggle completion status
 * - Delete button
 */

"use client";

import React, { useState } from "react";
import { Task } from "@/lib/types";
import { useTasks } from "@/hooks/useTasks";
import { Button } from "@/components/ui/Button";

export interface TaskItemProps {
  task: Task;
}

export function TaskItem({ task }: TaskItemProps) {
  const { toggleCompletion, deleteTask } = useTasks();
  const [isDeleting, setIsDeleting] = useState(false);
  const [isToggling, setIsToggling] = useState(false);

  // ============================================================================
  // Handlers
  // ============================================================================

  const handleToggle = async () => {
    setIsToggling(true);
    try {
      await toggleCompletion(task.id, !task.completed);
    } catch (error) {
      console.error("Failed to toggle task:", error);
    } finally {
      setIsToggling(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this task?")) {
      return;
    }

    setIsDeleting(true);
    try {
      await deleteTask(task.id);
    } catch (error) {
      console.error("Failed to delete task:", error);
      setIsDeleting(false);
    }
  };

  // ============================================================================
  // Render
  // ============================================================================

  return (
    <div className="flex items-start gap-3 p-4 bg-white border border-gray-200 rounded-lg hover:shadow-md transition-shadow">
      {/* Checkbox */}
      <input
        type="checkbox"
        checked={task.completed}
        onChange={handleToggle}
        disabled={isToggling || isDeleting}
        className="mt-1 h-5 w-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
      />

      {/* Task Content */}
      <div className="flex-1 min-w-0">
        <h3
          className={`text-lg font-medium ${
            task.completed ? "line-through text-gray-500" : "text-gray-900"
          }`}
        >
          {task.title}
        </h3>
        {task.description && (
          <p
            className={`mt-1 text-sm ${
              task.completed ? "text-gray-400" : "text-gray-600"
            }`}
          >
            {task.description}
          </p>
        )}
        <p className="mt-2 text-xs text-gray-400">
          Created: {new Date(task.created_at).toLocaleDateString()}
        </p>
      </div>

      {/* Delete Button */}
      <Button
        variant="danger"
        onClick={handleDelete}
        disabled={isDeleting || isToggling}
        isLoading={isDeleting}
        className="text-sm px-3 py-1"
      >
        Delete
      </Button>
    </div>
  );
}
