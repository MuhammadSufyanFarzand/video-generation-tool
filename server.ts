import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { AuthRequest, requireAuth } from './src/middleware/auth.ts';
import { SupabaseConfigError } from './src/lib/supabaseServer.ts';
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

  app.use(express.json({ limit: '18mb' }));

  // List authenticated user's saved Supabase projects (metadata)
  app.get('/api/projects', requireAuth, async (req: AuthRequest, res) => {
    try {
      const fbUser = req.user!;
      const profile = await upsertStudioUser(
        fbUser.uid,
        fbUser.email || `${fbUser.uid}@users.local`,
        fbUser.name,
        fbUser.picture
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
      const fbUser = req.user!;
      const profile = await upsertStudioUser(
        fbUser.uid,
        fbUser.email || `${fbUser.uid}@users.local`,
        fbUser.name,
        fbUser.picture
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
      const fbUser = req.user!;
      const profile = await upsertStudioUser(
        fbUser.uid,
        fbUser.email || `${fbUser.uid}@users.local`,
        fbUser.name,
        fbUser.picture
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
      const fbUser = req.user!;
      const profile = await upsertStudioUser(
        fbUser.uid,
        fbUser.email || `${fbUser.uid}@users.local`,
        fbUser.name,
        fbUser.picture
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
      const fbUser = req.user!;
      const profile = await upsertStudioUser(
        fbUser.uid,
        fbUser.email || `${fbUser.uid}@users.local`,
        fbUser.name,
        fbUser.picture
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
        const fbUser = req.user!;
        const profile = await upsertStudioUser(
          fbUser.uid,
          fbUser.email || `${fbUser.uid}@users.local`,
          fbUser.name,
          fbUser.picture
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
      `SketchMotion Studio server (Supabase) listening on http://0.0.0.0:${PORT}`
    );
  });
}

startServer();
