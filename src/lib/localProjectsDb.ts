import { ProjectSnapshotV1, validateProjectSnapshot } from './projectSerializer';

export interface SavedProjectRecord {
  id: string;
  title: string;
  aspectRatio: string;
  itemCount: number;
  durationSec: number;
  thumbnailDataUrl: string | null;
  projectJson: ProjectSnapshotV1;
  createdAt: string;
  updatedAt: string;
}

export interface SavedProjectSummary {
  id: string;
  title: string;
  aspectRatio: string;
  itemCount: number;
  durationSec: number;
  thumbnailDataUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

const DB_NAME = 'sketchmotion_studio_projects_db';
const DB_VERSION = 1;
const STORE_PROJECTS = 'projects';
const STORE_META = 'meta';
const META_LAST_PROJECT_KEY = 'last_active_project_id';

function generateProjectId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `proj-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function openProjectsDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_PROJECTS)) {
        const store = db.createObjectStore(STORE_PROJECTS, { keyPath: 'id' });
        store.createIndex('updatedAt', 'updatedAt', { unique: false });
      }
      if (!db.objectStoreNames.contains(STORE_META)) {
        db.createObjectStore(STORE_META, { keyPath: 'key' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Failed to open local DB'));
  });
}

function toSummary(rec: SavedProjectRecord): SavedProjectSummary {
  return {
    id: rec.id,
    title: rec.title,
    aspectRatio: rec.aspectRatio,
    itemCount: rec.itemCount,
    durationSec: rec.durationSec,
    thumbnailDataUrl: rec.thumbnailDataUrl || null,
    createdAt: rec.createdAt,
    updatedAt: rec.updatedAt,
  };
}

export async function listLocalProjects(): Promise<SavedProjectSummary[]> {
  const db = await openProjectsDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_PROJECTS, 'readonly');
    const store = tx.objectStore(STORE_PROJECTS);
    const req = store.getAll();
    req.onsuccess = () => {
      const rows = (req.result || []) as SavedProjectRecord[];
      rows.sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
      resolve(rows.map(toSummary));
    };
    req.onerror = () => reject(req.error);
  });
}

export async function getLocalProjectById(
  id: string
): Promise<SavedProjectRecord | null> {
  const db = await openProjectsDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_PROJECTS, 'readonly');
    const req = tx.objectStore(STORE_PROJECTS).get(id);
    req.onsuccess = () => {
      const rec = req.result as SavedProjectRecord | undefined;
      if (!rec) {
        resolve(null);
        return;
      }
      const valid = validateProjectSnapshot(rec.projectJson);
      if (!valid) {
        resolve(null);
        return;
      }
      resolve({ ...rec, projectJson: valid });
    };
    req.onerror = () => reject(req.error);
  });
}

export async function saveLocalProject(input: {
  id?: string | null;
  snapshot: ProjectSnapshotV1;
  thumbnailDataUrl?: string | null;
}): Promise<SavedProjectRecord> {
  const db = await openProjectsDb();
  const now = new Date().toISOString();
  const existing = input.id ? await getLocalProjectById(input.id) : null;

  const record: SavedProjectRecord = {
    id: existing?.id || input.id || generateProjectId(),
    title: input.snapshot.projectName.trim() || 'Untitled Project',
    aspectRatio: input.snapshot.stage.aspectRatio,
    itemCount: input.snapshot.stage.items.length,
    durationSec: input.snapshot.stage.totalDuration,
    thumbnailDataUrl:
      input.thumbnailDataUrl !== undefined
        ? input.thumbnailDataUrl
        : existing?.thumbnailDataUrl || null,
    projectJson: { ...input.snapshot, savedAt: now },
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  };

  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction([STORE_PROJECTS, STORE_META], 'readwrite');
    tx.objectStore(STORE_PROJECTS).put(record);
    tx.objectStore(STORE_META).put({
      key: META_LAST_PROJECT_KEY,
      value: record.id,
    });
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });

  return record;
}

export async function setLastOpenedLocalProjectId(
  id: string | null
): Promise<void> {
  const db = await openProjectsDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_META, 'readwrite');
    if (id) {
      tx.objectStore(STORE_META).put({ key: META_LAST_PROJECT_KEY, value: id });
    } else {
      tx.objectStore(STORE_META).delete(META_LAST_PROJECT_KEY);
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getLastOpenedLocalProject(): Promise<SavedProjectRecord | null> {
  const db = await openProjectsDb();
  const lastId = await new Promise<string | null>((resolve) => {
    const tx = db.transaction(STORE_META, 'readonly');
    const req = tx.objectStore(STORE_META).get(META_LAST_PROJECT_KEY);
    req.onsuccess = () => {
      const val = req.result?.value;
      resolve(typeof val === 'string' ? val : null);
    };
    req.onerror = () => resolve(null);
  });

  if (lastId) {
    const found = await getLocalProjectById(lastId);
    if (found) return found;
  }

  const all = await listLocalProjects();
  if (all.length === 0) return null;
  return getLocalProjectById(all[0].id);
}

export async function deleteLocalProject(id: string): Promise<void> {
  const db = await openProjectsDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_PROJECTS, 'readwrite');
    tx.objectStore(STORE_PROJECTS).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

/**
 * Captures a lightweight JPEG thumbnail from the active stage canvas for Canva-style project cards.
 */
export function captureStageThumbnail(
  canvas: HTMLCanvasElement | null
): string | null {
  if (!canvas || canvas.width === 0 || canvas.height === 0) return null;
  try {
    const thumbWidth = 360;
    const ratio = canvas.height / canvas.width;
    const thumbHeight = Math.max(120, Math.round(thumbWidth * ratio));
    const offscreen = document.createElement('canvas');
    offscreen.width = thumbWidth;
    offscreen.height = thumbHeight;
    const ctx = offscreen.getContext('2d');
    if (!ctx) return null;
    ctx.fillStyle = '#0B1120';
    ctx.fillRect(0, 0, thumbWidth, thumbHeight);
    ctx.drawImage(canvas, 0, 0, thumbWidth, thumbHeight);
    return offscreen.toDataURL('image/jpeg', 0.72);
  } catch {
    return null;
  }
}
