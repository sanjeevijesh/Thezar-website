import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { config } from '../config/index.js';

// Elevate client with secretKey for backend administrative/trusted operations
export const supabaseAdmin: SupabaseClient = createClient(
  config.supabase.url,
  config.supabase.secretKey,
  {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  }
);

// Factory for user-scoped client using their verified JWT
export function createScopedClient(token: string): SupabaseClient {
  return createClient(config.supabase.url, config.supabase.publishableKey, {
    global: {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
    auth: {
      persistSession: false,
    },
  });
}

