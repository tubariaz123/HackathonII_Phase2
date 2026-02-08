/**
 * useTasks Hook
 *
 * Provides task management functionality:
 * - Fetch all tasks for current user
 * - Create new task
 * - Update existing task
 * - Delete task
 * - Toggle task completion
 *
 * All API calls automatically include JWT authentication via apiClient.
 */

"use client";

import { useState, useEffect } from "react";
import apiClient, { getErrorMessage } from "@/lib/api-client";
import { Task, CreateTaskRequest, UpdateTaskRequest, UseTasksReturn } from "@/lib/types";
import { useAuth } from "./useAuth";

export function useTasks(): UseTasksReturn {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  // ============================================================================
  // Fetch Tasks
  // ============================================================================

  const fetchTasks = async (): Promise<void> => {
    if (!user) {
      setTasks([]);
      return;
    }

    try {
      setError(null);
      setIsLoading(true);

      // GET /api/{user_id}/tasks
      const response = await apiClient.get<Task[]>(`/api/${user.id}/tasks`);
      setTasks(response.data);
    } catch (err) {
      const errorMsg = getErrorMessage(err);
      setError(errorMsg);
      console.error("Failed to fetch tasks:", errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  // Auto-fetch tasks when user changes
  useEffect(() => {
    if (user) {
      fetchTasks();
    }
  }, [user]);

  // ============================================================================
  // Create Task
  // ============================================================================

  const createTask = async (data: CreateTaskRequest): Promise<Task> => {
    if (!user) {
      throw new Error("User not authenticated");
    }

    try {
      setError(null);
      setIsLoading(true);

      // POST /api/{user_id}/tasks
      const response = await apiClient.post<Task>(`/api/${user.id}/tasks`, data);
      const newTask = response.data;

      // Update local state
      setTasks((prev) => [...prev, newTask]);

      return newTask;
    } catch (err) {
      const errorMsg = getErrorMessage(err);
      setError(errorMsg);
      throw new Error(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  // ============================================================================
  // Update Task
  // ============================================================================

  const updateTask = async (id: number, data: UpdateTaskRequest): Promise<Task> => {
    if (!user) {
      throw new Error("User not authenticated");
    }

    try {
      setError(null);
      setIsLoading(true);

      // PUT /api/{user_id}/tasks/{task_id}
      const response = await apiClient.put<Task>(`/api/${user.id}/tasks/${id}`, data);
      const updatedTask = response.data;

      // Update local state
      setTasks((prev) => prev.map((task) => (task.id === id ? updatedTask : task)));

      return updatedTask;
    } catch (err) {
      const errorMsg = getErrorMessage(err);
      setError(errorMsg);
      throw new Error(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  // ============================================================================
  // Delete Task
  // ============================================================================

  const deleteTask = async (id: number): Promise<void> => {
    if (!user) {
      throw new Error("User not authenticated");
    }

    try {
      setError(null);
      setIsLoading(true);

      // DELETE /api/{user_id}/tasks/{task_id}
      await apiClient.delete(`/api/${user.id}/tasks/${id}`);

      // Update local state
      setTasks((prev) => prev.filter((task) => task.id !== id));
    } catch (err) {
      const errorMsg = getErrorMessage(err);
      setError(errorMsg);
      throw new Error(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  // ============================================================================
  // Toggle Task Completion
  // ============================================================================

  const toggleCompletion = async (id: number, completed: boolean): Promise<Task> => {
    if (!user) {
      throw new Error("User not authenticated");
    }

    try {
      setError(null);
      setIsLoading(true);

      // PATCH /api/{user_id}/tasks/{task_id}/complete or /incomplete
      const endpoint = completed
        ? `/api/${user.id}/tasks/${id}/complete`
        : `/api/${user.id}/tasks/${id}/incomplete`;

      const response = await apiClient.patch<Task>(endpoint);
      const updatedTask = response.data;

      // Update local state
      setTasks((prev) => prev.map((task) => (task.id === id ? updatedTask : task)));

      return updatedTask;
    } catch (err) {
      const errorMsg = getErrorMessage(err);
      setError(errorMsg);
      throw new Error(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  // ============================================================================
  // Return Hook Interface
  // ============================================================================

  return {
    tasks,
    isLoading,
    error,
    fetchTasks,
    createTask,
    updateTask,
    deleteTask,
    toggleCompletion
  };
}
