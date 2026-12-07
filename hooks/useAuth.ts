"use client";

import { useAuthContext } from "@/components/providers/AuthProvider";

export function useAuth() {
  const { user, loading, signOut } = useAuthContext();

  return {
    user,
    loading,
    signOut,
  };
}

// Extended auth hook that includes profile information
export function useAuthWithProfile() {
  const { user, profile, loading, error, signOut } = useAuthContext();

  return {
    userWithProfile: user && profile ? { user, profile } : null,
    user,
    profile,
    loading,
    error,
    signOut,
  };
}