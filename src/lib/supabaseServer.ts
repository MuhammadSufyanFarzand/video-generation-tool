import { createClient, SupabaseClient } from '@supabase/supabase-js';

export class SupabaseConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'SupabaseConfigError';
  }
}

let cachedClient: SupabaseClient | null = null;
let cachedKeySignature = '';

function readSupabaseConfig(): { url: string; serviceKey: string } {
  const url = (process.env.SUPABASE_URL || '').trim();
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();

  if (!url || !serviceKey) {
    throw new SupabaseConfigError(
      'Supabase is not configured yet. Please add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Secrets, and run supabase/schema.sql in your Supabase SQL Editor.'
    );
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(url);
  } catch {
    throw new SupabaseConfigError(
      'Invalid SUPABASE_URL format. It should look like https://<project-ref>.supabase.co'
    );
  }

  if (parsedUrl.protocol !== 'https:' && parsedUrl.protocol !== 'http:') {
    throw new SupabaseConfigError('SUPABASE_URL must use https://');
  }

  return { url, serviceKey };
}

/**
 * Returns a lazy-initialized server-side Supabase admin client using environment variables.
 * Used for database operations, auth.admin, and stateless auth.getUser(jwt) verification.
 */
export function getSupabaseServerClient(): SupabaseClient {
  const { url, serviceKey } = readSupabaseConfig();
  const signature = `${url}::${serviceKey.slice(0, 12)}`;

  if (!cachedClient || cachedKeySignature !== signature) {
    cachedClient = createClient(url, serviceKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    });
    cachedKeySignature = signature;
  }

  return cachedClient;
}

/**
 * Creates a fresh ephemeral Supabase client for signInWithPassword so the shared
 * admin client never holds per-request user session state.
 */
export function createEphemeralSupabaseAuthClient(): SupabaseClient {
  const { url, serviceKey } = readSupabaseConfig();
  return createClient(url, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
