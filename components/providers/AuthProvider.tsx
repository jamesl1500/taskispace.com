"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import type { Profile } from "@/types/user";

interface AuthContextValue {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  error: string | null;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

async function fetchProfileForUser(userId: string) {
  const response = await fetch(`/api/profiles?userId=${userId}`, { cache: "no-store" });

  if (response.ok) {
    return (await response.json()) as Profile;
  }

  if (response.status === 404) {
    const createResponse = await fetch("/api/profiles/create-profile", {
      method: "POST",
      cache: "no-store",
    });

    if (!createResponse.ok) {
      throw new Error("Failed to create profile");
    }

    const { profile } = (await createResponse.json()) as { profile?: Profile };
    if (!profile) {
      throw new Error("Profile creation returned no profile");
    }

    return profile;
  }

  const errorBody = await response.json().catch(() => ({ error: "Unknown error" }));
  throw new Error(errorBody?.error || "Failed to load profile");
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const supabase = useMemo(() => createClient(), []);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const userIdRef = useRef<string | null>(null);
  const initialLoadRef = useRef(true);

  const loadProfile = useCallback(async (userId: string) => {
    const fetchedProfile = await fetchProfileForUser(userId);
    setProfile(fetchedProfile);
  }, []);

  const bootstrap = useCallback(async () => {
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (session?.user) {
        userIdRef.current = session.user.id;
        setUser(session.user);
        await loadProfile(session.user.id);
      } else {
        setUser(null);
        setProfile(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load session");
    } finally {
      setLoading(false);
      initialLoadRef.current = false;
    }
  }, [loadProfile, supabase.auth]);

  useEffect(() => {
    let isActive = true;

    bootstrap();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!isActive) return;

      if (!session?.user || event === "SIGNED_OUT") {
        userIdRef.current = null;
        setUser(null);
        setProfile(null);
        setError(null);
        setLoading(false);
        return;
      }

      const nextUserId = session.user.id;
      const isSameUser = userIdRef.current === nextUserId;

      if (!isSameUser || event === "USER_UPDATED") {
        setUser(session.user);
      }

      if (!isSameUser) {
        userIdRef.current = nextUserId;
        if (!initialLoadRef.current) {
          setLoading(true);
        }
        try {
          await loadProfile(nextUserId);
          setError(null);
        } catch (err) {
          setError(err instanceof Error ? err.message : "Failed to load profile");
        } finally {
          setLoading(false);
        }
      }
    });

    return () => {
      isActive = false;
      subscription.unsubscribe();
    };
  }, [bootstrap, loadProfile, supabase.auth]);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
  }, [supabase.auth]);

  const refreshProfile = useCallback(async () => {
    if (!userIdRef.current) return;
    setLoading(true);
    try {
      await loadProfile(userIdRef.current);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to refresh profile");
    } finally {
      setLoading(false);
    }
  }, [loadProfile]);

  const value = useMemo(
    () => ({ user, profile, loading, error, signOut, refreshProfile }),
    [user, profile, loading, error, signOut, refreshProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthContext() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuthContext must be used within AuthProvider");
  }
  return context;
}
