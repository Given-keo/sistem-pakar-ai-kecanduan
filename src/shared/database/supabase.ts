/**
 * Supabase client scaffold for the read-only knowledge base.
 *
 * Expo SDK 58 exposes EXPO_PUBLIC_* variables to the app bundle. The publishable
 * key is safe to ship; RLS must restrict every table to SELECT only. Never put
 * a service_role key or database password in this file or in an env var.
 *
 * Authentication/session persistence (expo-sqlite/localStorage/install) is not
 * configured because the MVP has no user accounts. Add it if Supabase Auth is
 * introduced later. See sistem-pakar-ai/HYBRID_INFERENCE.md §6.
 */

import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

let cachedClient: SupabaseClient | null = null;

/** True only when both public environment variables are present. */
export function isSupabaseConfigured(): boolean {
  return Boolean(supabaseUrl && supabaseKey);
}

/**
 * Returns a lazily created client, or null when configuration is missing.
 * Callers must keep the local SQLite cache usable when this returns null.
 */
export function getSupabaseClient(): SupabaseClient | null {
  if (!supabaseUrl || !supabaseKey) {
    return null;
  }

  if (cachedClient === null) {
    cachedClient = createClient(supabaseUrl, supabaseKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    });
  }

  return cachedClient;
}
