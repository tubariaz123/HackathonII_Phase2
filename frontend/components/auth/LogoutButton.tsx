/**
 * LogoutButton Component
 *
 * Logout button that:
 * - Calls useAuth().signOut when clicked
 * - Shows loading state during logout
 * - Redirects to signin page after successful logout
 */

"use client";

import React from "react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/Button";

export function LogoutButton() {
  const { signOut, isLoading } = useAuth();

  const handleLogout = async () => {
    try {
      await signOut();
      // useAuth hook handles redirect to signin
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <Button
      variant="secondary"
      onClick={handleLogout}
      isLoading={isLoading}
      disabled={isLoading}
    >
      {isLoading ? "Logging out..." : "Logout"}
    </Button>
  );
}
