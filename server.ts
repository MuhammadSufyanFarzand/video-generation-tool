import 'dotenv/config';
import crypto from 'crypto';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import {
  createUserProject,
  deleteUserProject,
  getUserProjectById,
  listUserProjects,
  setUserLastProjectId,
  updateUserProject,
  upsertStudioUser,
} from './src/db/supabaseProjects.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const WORKSPACE_COOKIE = 'sm_workspace_id';
const ALLOWED_ASPECT_RATIOS = new Set(['16:9', '9:16', '1:1']);
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isSupabaseConfigured(): boolean {
  return Boolean(
    (process.env.SUPABASE_URL || '').trim() &&
      (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim()
  );
}

function parseCookies(cookieHeader?: string): Record<string, string> {
  const out: Record<string, string> = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    if (k) {
      try {
        out[k] = decodeURIComponent(v);
      } catch {
        out[k] = v;
      }
    }
  }
  return out;
}

function getOrIssueWorkspaceId(
  req: express.Request,
  res: express.Response
): string {
  const cookies = parseCookies(req.headers.cookie);
  const existing = cookies[WORKSPACE_COOKIE]?.trim();
  if (existing && UUID_REGEX.test(existing)) {
    return existing;
  }
  const freshId = crypto.randomUUID();
  const isHttps =
    req.secure || req.headers['x-forwarded-proto'] === 'https';
  const attrs = [
    `${WORKSPACE_COOKIE}=${encodeURIComponent(freshId)}`,
    'Path=/',
    'HttpOnly',
    'Max-Age=31536000',
    isHttps ? 'SameSite=None' : 'SameSite=Lax',
  ];
  if (isHttps) attrs.push('Secure');
  res.setHeader('Set-Cookie', attrs.join('; '));
  return freshId;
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

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '18mb' }));

  // =========================================================================
  // Optional Zero-Login Supabase Mirror API (active when Secrets are set)
  // =========================================================================

  app.get('/api/projects', async (req, res) => {
    if (!isSupabaseConfigured()) {
      return res.json({ enabled: false, projects: [] });
    }
    try {
      const wsId = getOrIssueWorkspaceId(req, res);
      await upsertStudioUser(wsId, `${wsId}@workspace.local`, 'Studio Workspace', null);
      const list = await listUserProjects(wsId);
      return res.json({ enabled: true, projects: list });
    } catch {
      return res.json({ enabled: false, projects: [] });
    }
  });

  app.get('/api/projects/:id', async (req, res) => {
    if (!isSupabaseConfigured()) {
      return res.status(404).json({ error: 'Not configured' });
    }
    const projectId = parseProjectUuid(req.params.id);
    if (!projectId) {
      return res.status(400).json({ error: 'Invalid project ID' });
    }
    try {
      const wsId = getOrIssueWorkspaceId(req, res);
      const project = await getUserProjectById(wsId, projectId);
      if (!project) return res.status(404).json({ error: 'Not found' });
      await setUserLastProjectId(wsId, project.id);
      return res.json({ project });
    } catch {
      return res.status(500).json({ error: 'Failed to load project' });
    }
  });

  app.post('/api/projects', async (req, res) => {
    if (!isSupabaseConfigured()) {
      return res.json({ enabled: false, project: null });
    }
    const validated = sanitizeProjectPayload(req.body);
    if ('error' in validated) {
      return res.status(400).json({ error: validated.error });
    }
    try {
      const wsId = getOrIssueWorkspaceId(req, res);
      await upsertStudioUser(wsId, `${wsId}@workspace.local`, 'Studio Workspace', null);
      const created = await createUserProject({
        ownerUid: wsId,
        ...validated,
      });
      await setUserLastProjectId(wsId, created.id);
      return res.status(201).json({ enabled: true, project: created });
    } catch {
      return res.json({ enabled: false, project: null });
    }
  });

  app.put('/api/projects/:id', async (req, res) => {
    if (!isSupabaseConfigured()) {
      return res.json({ enabled: false, project: null });
    }
    const projectId = parseProjectUuid(req.params.id);
    if (!projectId) {
      return res.status(400).json({ error: 'Invalid project ID' });
    }
    const validated = sanitizeProjectPayload(req.body);
    if ('error' in validated) {
      return res.status(400).json({ error: validated.error });
    }
    try {
      const wsId = getOrIssueWorkspaceId(req, res);
      const updated = await updateUserProject(wsId, projectId, validated);
      if (updated) {
        await setUserLastProjectId(wsId, updated.id);
      }
      return res.json({ enabled: true, project: updated });
    } catch {
      return res.json({ enabled: false, project: null });
    }
  });

  app.delete('/api/projects/:id', async (req, res) => {
    if (!isSupabaseConfigured()) {
      return res.json({ enabled: false });
    }
    const projectId = parseProjectUuid(req.params.id);
    if (!projectId) {
      return res.status(400).json({ error: 'Invalid project ID' });
    }
    try {
      const wsId = getOrIssueWorkspaceId(req, res);
      await deleteUserProject(wsId, projectId);
      return res.json({ enabled: true });
    } catch {
      return res.json({ enabled: false });
    }
  });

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
      `SketchMotion Studio server listening on http://0.0.0.0:${PORT}`
    );
  });
}

startServer();
