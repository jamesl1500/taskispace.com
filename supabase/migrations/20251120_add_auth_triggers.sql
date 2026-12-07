-- Migration: Auth triggers
-- Created: 2025-11-20
--
-- This migration originally seeded subscription plans (with text ids) and created
-- triggers calling handle_new_user() / assign_free_plan_to_new_user(), neither of
-- which exist in any migration, so it could not run on a fresh database.
--
-- Now:
--   * Plans are seeded by 20250117000002_subscriptions_schema.sql.
--   * A free subscription is created on signup by 20250118000000_auto_create_free_subscription.sql.
--   * Profiles are created by the app (POST /api/profiles/create-profile, called from AuthProvider).
--
-- Only cleanup of the legacy triggers remains, so databases that had them lose them.

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP TRIGGER IF EXISTS on_auth_user_created_assign_plan ON public.profiles;
