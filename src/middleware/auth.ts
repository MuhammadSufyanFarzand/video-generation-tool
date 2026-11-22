import { Request, Response, NextFunction } from 'express';
import {
  getSupabaseServerClient,
  SupabaseConfigError,
} from '../lib/supabaseServer.ts';

export interface AuthenticatedUser {
  uid: string;
  email: string;
  name?: string | null;
  picture?: string | null;
}

export interface AuthRequest extends Request {
  user?: AuthenticatedUser;
}

export const AUTH_COOKIE_NAME = 'sb_access_token';

export function parseCookieHeader(
  cookieHeader?: string
): Record<string, string> {
  const out: Record<string, string> = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(';')) {
    const eqIdx = part.indexOf('=');
    if (eqIdx <= 0) continue;
    const key = part.slice(0, eqIdx).trim();
    const val = part.slice(eqIdx + 1).trim();
    if (key) {
      try {
        out[key] = decodeURIComponent(val);
      } catch {
        out[key] = val;
      }
    }
  }
  return out;
}

export function extractAuthToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const bearer = authHeader.slice(7).trim();
    if (bearer) return bearer;
  }
  const cookies = parseCookieHeader(req.headers.cookie);
  const cookieToken = cookies[AUTH_COOKIE_NAME]?.trim();
  return cookieToken || null;
}

export async function verifySupabaseToken(
  token: string
): Promise<AuthenticatedUser | null> {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data?.user) {
    return null;
  }
  const u = data.user;
  const meta = (u.user_metadata || {}) as Record<string, unknown>;
  return {
    uid: u.id,
    email: u.email || `${u.id}@users.local`,
    name:
      typeof meta.display_name === 'string'
        ? meta.display_name
        : typeof meta.full_name === 'string'
          ? meta.full_name
          : null,
    picture: typeof meta.avatar_url === 'string' ? meta.avatar_url : null,
  };
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const token = extractAuthToken(req);
  if (!token) {
    return res.status(401).json({ error: 'Please sign in with Supabase first.' });
  }

  try {
    const verifiedUser = await verifySupabaseToken(token);
    if (!verifiedUser) {
      return res
        .status(401)
        .json({ error: 'Session expired. Please sign in again.' });
    }
    req.user = verifiedUser;
    next();
  } catch (error) {
    if (error instanceof SupabaseConfigError) {
      return res.status(503).json({ error: error.message });
    }
    console.error('[Auth] Error verifying Supabase JWT:', error);
    return res.status(401).json({ error: 'Unauthorized: Invalid session' });
  }
};
