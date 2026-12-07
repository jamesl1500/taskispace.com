/**
 * auth.ts
 * 
 * Supabase authentication utilities.
 * 
 * This module provides helper functions for managing
 * user authentication with Supabase.
 * 
 * @module lib/supabase/auth
 */
import { createClient } from '@supabase/supabase-js'

/**
 * supabaseAdminClient
 * Creates a Supabase client with admin privileges
 * 
 * @returns A Supabase client instance with admin access
 */
export function supabaseAdminClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  // Server-only. Never use a NEXT_PUBLIC_ variable here: those are inlined into browser bundles.
  const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl || !supabaseServiceRoleKey) {
    throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY')
  }

  return createClient(supabaseUrl, supabaseServiceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  })
}