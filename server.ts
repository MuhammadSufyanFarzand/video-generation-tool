import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import {
  AUTH_COOKIE_NAME,
  AuthRequest,
  extractAuthToken,
  requireAuth,
  verifySupabaseToken,
} from './src/middleware/auth.ts';
import {
  createEphemeralSupabaseAuthClient,
  getSupabaseServerClient,
  SupabaseConfigError,
} from './src/lib/supabaseServer.ts';
import {
  createUserProject,
  deleteUserProject,
  getLatestUserProject,
  getUserProjectById,
  listUserProjects,
  setUserLastProjectId,
  updateUserProject,
  upsertStudioUser,
} from './src/db/supabaseProjects.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const ALLOWED_ASPECT_RATIOS = new Set(['16:9', '9:16', '1:1']);
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Lightweight in-memory rate limiter for auth endpoints
const authRateMap = new Map<string, { count: number; resetAt: number }>();
function checkAuthRateLimit(ip: string): boolean {
  const now = Date.now();
  const windowMs = 5 * 60 * 1000;
  const maxAttempts = 20;
  const entry = authRateMap.get(ip);
  if (!entry || now > entry.resetAt) {
    authRateMap.set(ip, { count: 1, resetAt: now + windowMs });
    return true;
  }
  entry.count += 1;
  return entry.count <= maxAttempts;
}

function setSessionCookie(
  req: express.Request,
  res: express.Response,
  token: string
) {
  const isHttps =
    req.secure || req.headers['x-forwarded-proto'] === 'https';
  const attrs = [
    `${AUTH_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'Max-Age=604800',
    isHttps ? 'SameSite=None' : 'SameSite=Lax',
  ];
  if (isHttps) {
    attrs.push('Secure');
  }
  res.setHeader('Set-Cookie', attrs.join('; '));
}

function clearSessionCookie(req: express.Request, res: express.Response) {
  const isHttps =
    req.secure || req.headers['x-forwarded-proto'] === 'https';
  const attrs = [
    `${AUTH_COOKIE_NAME}=`,
    'Path=/',
    'HttpOnly',
    'Max-Age=0',
    isHttps ? 'SameSite=None' : 'SameSite=Lax',
  ];
  if (isHttps) {
    attrs.push('Secure');
  }
  res.setHeader('Set-Cookie', attrs.join('; '));
}

function parseProjectUuid(raw: string): string | null {
  const trimmed = (raw || '').trim();
  return UUID_REGEX.test(trimmed) ? trimmed : null;
}

function sanitizeProjectPayload(body: unknown) {
  if (!body || typeof body !== 'object') {
    return { error: 'Invalid request body' as const };
  }
  const raw = body as Record<string, unknown>;
  const titleRaw = typeof raw.title === 'string' ? raw.title.trim() : '';
  const title = titleRaw.slice(0, 120) || 'Untitled Project';

  const aspectRaw =
    typeof raw.aspectRatio === 'string' &&
    ALLOWED_ASPECT_RATIOS.has(raw.aspectRatio)
      ? raw.aspectRatio
      : '16:9';

  const itemCountNum =
    typeof raw.itemCount === 'number' && Number.isFinite(raw.itemCount)
      ? Math.max(0, Math.min(500, Math.round(raw.itemCount)))
      : 0;

  const durationNum =
    typeof raw.durationSec === 'number' && Number.isFinite(raw.durationSec)
      ? Math.max(0.5, Math.min(3600, Number(raw.durationSec.toFixed(2))))
      : 12;

  const projectJson = raw.projectJson;
  if (
    !projectJson ||
    typeof projectJson !== 'object' ||
    Array.isArray(projectJson)
  ) {
    return { error: 'Valid JSON project snapshot is required' as const };
  }

  return {
    title,
    aspectRatio: aspectRaw,
    itemCount: itemCountNum,
    durationSec: durationNum,
    projectJson,
  };
}

function sendErrorResponse(
  res: express.Response,
  error: unknown,
  fallbackMessage: string
) {
  if (error instanceof SupabaseConfigError) {
    return res.status(503).json({ error: error.message });
  }
  const msg = error instanceof Error ? error.message : fallbackMessage;
  return res.status(500).json({ error: msg });
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '18mb' }));

  // ==========================================================
  // Native Supabase Authentication Routes (Zero Firebase!)
  // ==========================================================

  // Restore active session from HttpOnly cookie or Bearer token
  app.get('/api/auth/me', async (req, res) => {
    try {
      const token = extractAuthToken(req);
      if (!token) {
        return res.json({ user: null });
      }
      const verified = await verifySupabaseToken(token);
      if (!verified) {
        clearSessionCookie(req, res);
        return res.json({ user: null });
      }
      return res.json({
        user: {
          uid: verified.uid,
          email: verified.email,
          displayName: verified.name || verified.email.split('@')[0],
        },
      });
    } catch (error: unknown) {
      if (error instanceof SupabaseConfigError) {
        return res.json({ user: null });
      }
      return res.json({ user: null });
    }
  });

  // Create a new Supabase Auth user (auto-confirmed via service role) & sign in immediately
  app.post('/api/auth/signup', async (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkAuthRateLimit(ip)) {
      return res
        .status(429)
        .json({ error: 'Too many attempts. Please wait a few minutes.' });
    }

    try {
      const body = (req.body || {}) as Record<string, unknown>;
      const email =
        typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
      const password = typeof body.password === 'string' ? body.password : '';
      const displayName =
        typeof body.displayName === 'string'
          ? body.displayName.trim().slice(0, 80)
          : '';

      if (!EMAIL_REGEX.test(email)) {
        return res.status(400).json({ error: 'Please enter a valid email address.' });
      }
      if (password.length < 8 || password.length > 128) {
        return res
          .status(400)
          .json({ error: 'Password must be at least 8 characters long.' });
      }

      const adminSupabase = getSupabaseServerClient();
      const { data: created, error: createErr } =
        await adminSupabase.auth.admin.createUser({
          email,
          password,
          email_confirm: true,
          user_metadata: {
            display_name: displayName || email.split('@')[0],
          },
        });

      if (createErr) {
        const msg = createErr.message || 'Unable to create account.';
        const status = msg.toLowerCase().includes('already') ? 409 : 400;
        return res.status(status).json({ error: msg });
      }

      const authClient = createEphemeralSupabaseAuthClient();
      const { data: signInData, error: signInErr } =
        await authClient.auth.signInWithPassword({ email, password });

      if (signInErr || !signInData?.session?.access_token || !signInData.user) {
        return res.status(500).json({
          error:
            signInErr?.message ||
            'Account created, please sign in with your email and password.',
        });
      }

      const token = signInData.session.access_token;
      const userId = created.user?.id || signInData.user.id;
      const resolvedName = displayName || email.split('@')[0];

      // Best-effort profile sync (does not block sign-up if schema.sql not yet executed)
      try {
        await upsertStudioUser(userId, email, resolvedName, null);
      } catch (e) {
        console.warn('[Auth:signup] Profile upsert skipped:', e);
      }

      setSessionCookie(req, res, token);
      return res.status(201).json({
        user: {
          uid: userId,
          email,
          displayName: resolvedName,
        },
        accessToken: token,
      });
    } catch (error: unknown) {
      return sendErrorResponse(res, error, 'Unable to create Supabase account.');
    }
  });

  // Sign in an existing Supabase Auth user with email & password
  app.post('/api/auth/login', async (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkAuthRateLimit(ip)) {
      return res
        .status(429)
        .json({ error: 'Too many attempts. Please wait a few minutes.' });
    }

    try {
      const body = (req.body || {}) as Record<string, unknown>;
      const email =
        typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
      const password = typeof body.password === 'string' ? body.password : '';

      if (!EMAIL_REGEX.test(email) || !password) {
        return res
          .status(400)
          .json({ error: 'Please enter both email and password.' });
      }

      const authClient = createEphemeralSupabaseAuthClient();
      const { data, error } = await authClient.auth.signInWithPassword({
        email,
        password,
      });

      if (error || !data?.session?.access_token || !data.user) {
        return res
          .status(401)
          .json({ error: 'Invalid email or password.' });
      }

      const token = data.session.access_token;
      const meta = (data.user.user_metadata || {}) as Record<string, unknown>;
      const resolvedName =
        typeof meta.display_name === 'string' && meta.display_name.trim()
          ? meta.display_name.trim()
          : email.split('@')[0];

      try {
        await upsertStudioUser(data.user.id, email, resolvedName, null);
      } catch (e) {
        console.warn('[Auth:login] Profile upsert skipped:', e);
      }

      setSessionCookie(req, res, token);
      return res.json({
        user: {
          uid: data.user.id,
          email,
          displayName: resolvedName,
        },
        accessToken: token,
      });
    } catch (error: unknown) {
      return sendErrorResponse(res, error, 'Unable to sign in with Supabase.');
    }
  });

  app.post('/api/auth/logout', (req, res) => {
    clearSessionCookie(req, res);
    res.json({ ok: true });
  });

  // ==========================================================
  // Supabase Project Persistence Routes (Protected)
  // ==========================================================

  // List authenticated user's saved Supabase projects (metadata)
  app.get('/api/projects', requireAuth, async (req: AuthRequest, res) => {
    try {
      const sbUser = req.user!;
      const profile = await upsertStudioUser(
        sbUser.uid,
        sbUser.email,
        sbUser.name,
        sbUser.picture
      );
      const list = await listUserProjects(profile.ownerUid);
      res.json({
        projects: list,
        lastProjectId: profile.lastProjectId ?? null,
      });
    } catch (error: unknown) {
      return sendErrorResponse(res, error, 'Failed to load projects');
    }
  });

  // Fetch the user's most recently opened / saved Supabase project for exact-state resume
  app.get('/api/projects/latest', requireAuth, async (req: AuthRequest, res) => {
    try {
      const sbUser = req.user!;
      const profile = await upsertStudioUser(
        sbUser.uid,
        sbUser.email,
        sbUser.name,
        sbUser.picture
      );
      const latest = await getLatestUserProject(
        profile.ownerUid,
        profile.lastProjectId
      );
      res.json({ project: latest });
    } catch (error: unknown) {
      return sendErrorResponse(res, error, 'Failed to restore project');
    }
  });

  // Fetch a specific owned Supabase project with its full JSON snapshot
  app.get('/api/projects/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const projectId = parseProjectUuid(req.params.id);
      if (!projectId) {
        return res.status(400).json({ error: 'Invalid project ID' });
      }
      const sbUser = req.user!;
      const profile = await upsertStudioUser(
        sbUser.uid,
        sbUser.email,
        sbUser.name,
        sbUser.picture
      );
      const project = await getUserProjectById(profile.ownerUid, projectId);
      if (!project) {
        return res.status(404).json({ error: 'Project not found' });
      }
      await setUserLastProjectId(profile.ownerUid, project.id);
      res.json({ project });
    } catch (error: unknown) {
      return sendErrorResponse(res, error, 'Failed to open project');
    }
  });

  // Create a new Supabase project record storing complete JSON snapshot
  app.post('/api/projects', requireAuth, async (req: AuthRequest, res) => {
    try {
      const validated = sanitizeProjectPayload(req.body);
      if ('error' in validated) {
        return res.status(400).json({ error: validated.error });
      }
      const sbUser = req.user!;
      const profile = await upsertStudioUser(
        sbUser.uid,
        sbUser.email,
        sbUser.name,
        sbUser.picture
      );
      const created = await createUserProject({
        ownerUid: profile.ownerUid,
        ...validated,
      });
      await setUserLastProjectId(profile.ownerUid, created.id);
      res.status(201).json({ project: created });
    } catch (error: unknown) {
      return sendErrorResponse(res, error, 'Failed to save project');
    }
  });

  // Update an existing owned Supabase project record (manual save or auto-save)
  app.put('/api/projects/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const projectId = parseProjectUuid(req.params.id);
      if (!projectId) {
        return res.status(400).json({ error: 'Invalid project ID' });
      }
      const validated = sanitizeProjectPayload(req.body);
      if ('error' in validated) {
        return res.status(400).json({ error: validated.error });
      }
      const sbUser = req.user!;
      const profile = await upsertStudioUser(
        sbUser.uid,
        sbUser.email,
        sbUser.name,
        sbUser.picture
      );
      const updated = await updateUserProject(
        profile.ownerUid,
        projectId,
        validated
      );
      if (!updated) {
        return res.status(404).json({ error: 'Project not found' });
      }
      await setUserLastProjectId(profile.ownerUid, updated.id);
      res.json({ project: updated });
    } catch (error: unknown) {
      return sendErrorResponse(res, error, 'Failed to update project');
    }
  });

  // Delete an owned Supabase project record
  app.delete(
    '/api/projects/:id',
    requireAuth,
    async (req: AuthRequest, res) => {
      try {
        const projectId = parseProjectUuid(req.params.id);
        if (!projectId) {
          return res.status(400).json({ error: 'Invalid project ID' });
        }
        const sbUser = req.user!;
        const profile = await upsertStudioUser(
          sbUser.uid,
          sbUser.email,
          sbUser.name,
          sbUser.picture
        );
        const deleted = await deleteUserProject(profile.ownerUid, projectId);
        if (!deleted) {
          return res.status(404).json({ error: 'Project not found' });
        }
        if (profile.lastProjectId === projectId) {
          await setUserLastProjectId(profile.ownerUid, null);
        }
        res.json({ deletedId: deleted.id });
      } catch (error: unknown) {
        return sendErrorResponse(res, error, 'Failed to delete project');
      }
    }
  );

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(
      `SketchMotion Studio server (Supabase Auth + DB) listening on http://0.0.0.0:${PORT}`
    );
  });
}

startServer();
