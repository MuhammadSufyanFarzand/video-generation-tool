import { createClient, SupabaseClient } from '@supabase/supabase-js';

export class SupabaseConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'SupabaseConfigError';
  }
}

let cachedClient: SupabaseClient | null = null;
let cachedKeySignature = '';

/**
 * Returns a lazy-initialized server-side Supabase client using environment variables.
 * Never exposes keys to the frontend and never crashes app startup if secrets are not yet set.
 */
export function getSupabaseServerClient(): SupabaseClient {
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
