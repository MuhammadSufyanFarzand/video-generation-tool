/**
 * Local Computer Element Folder Linker & IndexedDB Vault
 *
 * Links a folder from the user's computer (via native File System Access API when permitted,
 * or seamlessly via OS folder selection + persistent IndexedDB vault inside sandboxed iframes).
 * Supports subfolders, instant re-sync, drag-and-drop additions, and 1-click smart background removal.
 */

export interface LinkedFolderConfig {
  id: 'linked_folder';
  folderName: string;
  folderPath: string;
  mode: 'live-handle' | 'synced-vault';
  directoryHandle?: FileSystemDirectoryHandle;
  lastSyncedAt: string;
}

export interface StoredElementRecord {
  id: string;
  name: string;
  fileName: string;
  relativePath: string;
  subfolder: string;
  mimeType: string;
  size: number;
  lastModified: number;
  blob: Blob;
  cutoutBlob?: Blob;
  useCutout?: boolean;
  width: number;
  height: number;
}

export interface ElementVaultState {
  config: LinkedFolderConfig | null;
  elements: StoredElementRecord[];
}

const DB_NAME = 'SketchMotionElementVaultDB';
const DB_VERSION = 1;
const STORE_CONFIG = 'config';
const STORE_ELEMENTS = 'elements';

const IMAGE_EXTENSIONS = new Set([
  'png',
  'jpg',
  'jpeg',
  'webp',
  'svg',
  'gif',
  'bmp',
  'avif',
]);

export function isSupportedImageFile(fileName: string, mimeType?: string): boolean {
  if (mimeType && mimeType.toLowerCase().startsWith('image/')) return true;
  const ext = fileName.split('.').pop()?.toLowerCase() || '';
  return IMAGE_EXTENSIONS.has(ext);
}

export function inferImageMimeType(fileName: string, fallbackType?: string): string {
  if (fallbackType && fallbackType.toLowerCase().startsWith('image/')) {
    return fallbackType;
  }
  const ext = fileName.split('.').pop()?.toLowerCase() || '';
  switch (ext) {
    case 'jpg':
    case 'jpeg':
      return 'image/jpeg';
    case 'webp':
      return 'image/webp';
    case 'svg':
      return 'image/svg+xml';
    case 'gif':
      return 'image/gif';
    case 'bmp':
      return 'image/bmp';
    case 'avif':
      return 'image/avif';
    default:
      return 'image/png';
  }
}

export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('DATA_URL_CONVERSION_FAILED'));
      }
    };
    reader.onerror = () => reject(reader.error || new Error('READER_ERROR'));
    reader.readAsDataURL(blob);
  });
}

export function canUseNativeDirectoryPicker(): boolean {
  try {
    if (window.self !== window.top) return false;
  } catch {
    return false;
  }
  const picker = (
    window as unknown as {
      showDirectoryPicker?: unknown;
    }
  ).showDirectoryPicker;
  return typeof picker === 'function';
}

export function cleanElementDisplayName(fileName: string): string {
  return (
    fileName
      .replace(/\.[^.]+$/, '')
      .replace(/[_-]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim() || fileName
  );
}

function openVaultDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_CONFIG)) {
        db.createObjectStore(STORE_CONFIG, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_ELEMENTS)) {
        db.createObjectStore(STORE_ELEMENTS, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function loadElementVault(): Promise<ElementVaultState> {
  try {
    const db = await openVaultDB();
    return await new Promise<ElementVaultState>((resolve, reject) => {
      const tx = db.transaction([STORE_CONFIG, STORE_ELEMENTS], 'readonly');
      const cfgReq = tx.objectStore(STORE_CONFIG).get('linked_folder');
      const elReq = tx.objectStore(STORE_ELEMENTS).getAll();

      tx.oncomplete = () => {
        const config = (cfgReq.result as LinkedFolderConfig | undefined) || null;
        const elements = ((elReq.result as StoredElementRecord[]) || []).sort((a, b) =>
          a.relativePath.localeCompare(b.relativePath)
        );
        resolve({ config, elements });
      };
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    return { config: null, elements: [] };
  }
}

export async function saveLinkedFolderConfig(
  config: LinkedFolderConfig
): Promise<void> {
  const db = await openVaultDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_CONFIG, 'readwrite');
    tx.objectStore(STORE_CONFIG).put(config);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function replaceAllVaultElements(
  elements: StoredElementRecord[]
): Promise<void> {
  const db = await openVaultDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_ELEMENTS, 'readwrite');
    const store = tx.objectStore(STORE_ELEMENTS);
    store.clear();
    for (const el of elements) {
      store.put(el);
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function putVaultElements(
  elements: StoredElementRecord[]
): Promise<void> {
  const db = await openVaultDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_ELEMENTS, 'readwrite');
    const store = tx.objectStore(STORE_ELEMENTS);
    for (const el of elements) {
      store.put(el);
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function deleteVaultElement(id: string): Promise<void> {
  const db = await openVaultDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_ELEMENTS, 'readwrite');
    tx.objectStore(STORE_ELEMENTS).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function clearLinkedFolderVault(): Promise<void> {
  const db = await openVaultDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction([STORE_CONFIG, STORE_ELEMENTS], 'readwrite');
    tx.objectStore(STORE_CONFIG).clear();
    tx.objectStore(STORE_ELEMENTS).clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function measureImageBlob(
  blob: Blob
): Promise<{ width: number; height: number }> {
  const url = URL.createObjectURL(blob);
  try {
    return await new Promise<{ width: number; height: number }>((resolve) => {
      const img = new Image();
      img.onload = () => {
        resolve({
          width: img.naturalWidth || 256,
          height: img.naturalHeight || 256,
        });
      };
      img.onerror = () => resolve({ width: 256, height: 256 });
      img.src = url;
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function collectFilesFromDirectoryHandle(
  dirHandle: FileSystemDirectoryHandle,
  prefix = '',
  depth = 0
): Promise<Array<{ file: File; relativePath: string; subfolder: string }>> {
  if (depth > 4) return [];
  const results: Array<{ file: File; relativePath: string; subfolder: string }> = [];

  const iterable = dirHandle as unknown as {
    entries: () => AsyncIterableIterator<[string, FileSystemHandle]>;
  };

  for await (const [entryName, handle] of iterable.entries()) {
    if (entryName.startsWith('.')) continue;
    if (handle.kind === 'file') {
      try {
        const fileHandle = handle as FileSystemFileHandle;
        const file = await fileHandle.getFile();
        if (isSupportedImageFile(file.name, file.type)) {
          const relativePath = prefix ? `${prefix}/${file.name}` : file.name;
          results.push({
            file,
            relativePath,
            subfolder: prefix,
          });
        }
      } catch {
        // Skip unreadable files gracefully
      }
    } else if (handle.kind === 'directory') {
      const nextPrefix = prefix ? `${prefix}/${entryName}` : entryName;
      const nested = await collectFilesFromDirectoryHandle(
        handle as FileSystemDirectoryHandle,
        nextPrefix,
        depth + 1
      );
      results.push(...nested);
    }
  }
  return results;
}

async function buildStoredRecords(
  entries: Array<{ file: File; relativePath: string; subfolder: string }>,
  existingById: Map<string, StoredElementRecord>
): Promise<StoredElementRecord[]> {
  const records: StoredElementRecord[] = [];
  for (const entry of entries) {
    const { file, relativePath, subfolder } = entry;
    const id = relativePath.toLowerCase();
    const prev = existingById.get(id);
    const unchanged =
      prev && prev.size === file.size && prev.lastModified === file.lastModified;

    const mimeType = inferImageMimeType(file.name, file.type);
    // Copy raw bytes into a self-contained Blob so IndexedDB never holds a fragile OS file handle
    let safeBlob: Blob = file;
    try {
      const buf = await file.arrayBuffer();
      safeBlob = new Blob([buf], { type: mimeType });
    } catch {
      safeBlob = file;
    }

    const dims = unchanged
      ? { width: prev.width, height: prev.height }
      : await measureImageBlob(safeBlob);

    records.push({
      id,
      name: cleanElementDisplayName(file.name),
      fileName: file.name,
      relativePath,
      subfolder,
      mimeType,
      size: safeBlob.size || file.size,
      lastModified: file.lastModified,
      blob: safeBlob,
      cutoutBlob: unchanged ? prev.cutoutBlob : undefined,
      useCutout: unchanged ? prev.useCutout : false,
      width: dims.width,
      height: dims.height,
    });
  }
  return records.sort((a, b) => a.relativePath.localeCompare(b.relativePath));
}

export type NativeFolderLinkResult =
  | { status: 'linked'; state: ElementVaultState }
  | { status: 'cancelled' }
  | { status: 'fallback-needed' };

/**
 * Attempts to link a live computer folder using the native File System Access API.
 * If blocked by iframe security or unsupported by the browser, signals `fallback-needed`
 * so the caller transparently opens the native OS folder input (`webkitdirectory`).
 */
export async function tryLinkNativeDirectory(
  typedPathLabel?: string
): Promise<NativeFolderLinkResult> {
  if (!canUseNativeDirectoryPicker()) {
    return { status: 'fallback-needed' };
  }

  const picker = (
    window as unknown as {
      showDirectoryPicker?: (opts?: {
        id?: string;
        mode?: 'read' | 'readwrite';
      }) => Promise<FileSystemDirectoryHandle>;
    }
  ).showDirectoryPicker;

  if (typeof picker !== 'function') {
    return { status: 'fallback-needed' };
  }

  try {
    const dirHandle = await picker({
      id: 'sketchmotion-stock-elements',
      mode: 'read',
    });

    const current = await loadElementVault();
    const existingById = new Map(current.elements.map((e) => [e.id, e]));
    const rawEntries = await collectFilesFromDirectoryHandle(dirHandle);
    const records = await buildStoredRecords(rawEntries, existingById);

    const cleanedTyped = (typedPathLabel || '').trim();
    const folderPath =
      cleanedTyped && cleanedTyped.toLowerCase().includes(dirHandle.name.toLowerCase())
        ? cleanedTyped
        : cleanedTyped
          ? `${cleanedTyped.replace(/[\\/]+$/, '')}/${dirHandle.name}`
          : dirHandle.name;

    const config: LinkedFolderConfig = {
      id: 'linked_folder',
      folderName: dirHandle.name,
      folderPath,
      mode: 'live-handle',
      directoryHandle: dirHandle,
      lastSyncedAt: new Date().toISOString(),
    };

    await saveLinkedFolderConfig(config);
    await replaceAllVaultElements(records);

    return {
      status: 'linked',
      state: { config, elements: records },
    };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return { status: 'cancelled' };
    }
    // Cross-origin iframe SecurityError or browser restriction -> use universal folder fallback
    return { status: 'fallback-needed' };
  }
}

/**
 * Re-scans an already linked native FileSystemDirectoryHandle to pick up newly added stock images.
 * When `silentOnly` is true, skips requesting new permission prompts and only syncs if already granted.
 */
export async function syncLiveDirectoryHandle(
  config: LinkedFolderConfig,
  silentOnly = false
): Promise<{ ok: boolean; state?: ElementVaultState; needsFolderReselect?: boolean }> {
  const handle = config.directoryHandle as
    | (FileSystemDirectoryHandle & {
        queryPermission?: (desc?: { mode?: 'read' | 'readwrite' }) => Promise<PermissionState>;
        requestPermission?: (desc?: { mode?: 'read' | 'readwrite' }) => Promise<PermissionState>;
      })
    | undefined;

  if (!handle) {
    return { ok: false, needsFolderReselect: true };
  }

  try {
    if (typeof handle.queryPermission === 'function') {
      let perm = await handle.queryPermission({ mode: 'read' });
      if (perm !== 'granted') {
        if (silentOnly || typeof handle.requestPermission !== 'function') {
          return { ok: false, needsFolderReselect: false };
        }
        perm = await handle.requestPermission({ mode: 'read' });
      }
      if (perm !== 'granted') {
        return { ok: false, needsFolderReselect: true };
      }
    }

    const current = await loadElementVault();
    const existingById = new Map(current.elements.map((e) => [e.id, e]));
    const rawEntries = await collectFilesFromDirectoryHandle(handle);
    const records = await buildStoredRecords(rawEntries, existingById);

    const updatedConfig: LinkedFolderConfig = {
      ...config,
      lastSyncedAt: new Date().toISOString(),
    };
    await saveLinkedFolderConfig(updatedConfig);
    await replaceAllVaultElements(records);

    return {
      ok: true,
      state: { config: updatedConfig, elements: records },
    };
  } catch {
    return { ok: false, needsFolderReselect: true };
  }
}

/**
 * Links a computer folder selected via `<input type="file" webkitdirectory />` and persists
 * all its images & subfolder structure into IndexedDB so it remains linked across restarts.
 */
export async function linkFolderFromFileList(
  fileList: FileList | File[],
  typedPathLabel?: string
): Promise<ElementVaultState> {
  const files = Array.from(fileList).filter((f) =>
    isSupportedImageFile(f.name, f.type)
  );

  // Extract root folder name from webkitRelativePath (e.g. "MyElements/Vehicles/car.png")
  let rootFolderName = 'Stock Elements';
  const allFiles = Array.from(fileList);
  for (const f of allFiles) {
    const rel = (f as File & { webkitRelativePath?: string }).webkitRelativePath || '';
    if (rel.includes('/')) {
      rootFolderName = rel.split('/')[0] || rootFolderName;
      break;
    }
  }

  const current = await loadElementVault();
  const existingById = new Map(current.elements.map((e) => [e.id, e]));

  const entries = files.map((file) => {
    const rawRel =
      (file as File & { webkitRelativePath?: string }).webkitRelativePath ||
      file.name;
    const parts = rawRel.split('/').filter(Boolean);
    // Drop the root folder name from relativePath so subfolders stay clean
    const insideParts =
      parts.length > 1 && parts[0] === rootFolderName ? parts.slice(1) : parts;
    const relativePath = insideParts.join('/') || file.name;
    const subfolder =
      insideParts.length > 1 ? insideParts.slice(0, -1).join('/') : '';
    return { file, relativePath, subfolder };
  });

  const records = await buildStoredRecords(entries, existingById);

  const cleanedTyped = (typedPathLabel || '').trim();
  const folderPath =
    cleanedTyped && cleanedTyped.toLowerCase().includes(rootFolderName.toLowerCase())
      ? cleanedTyped
      : cleanedTyped
        ? `${cleanedTyped.replace(/[\\/]+$/, '')}/${rootFolderName}`
        : rootFolderName;

  const config: LinkedFolderConfig = {
    id: 'linked_folder',
    folderName: rootFolderName,
    folderPath,
    mode: 'synced-vault',
    lastSyncedAt: new Date().toISOString(),
  };

  await saveLinkedFolderConfig(config);
  await replaceAllVaultElements(records);

  return { config, elements: records };
}

/**
 * Appends extra single or multiple image files into the linked folder vault without wiping existing items.
 */
export async function addExtraFilesToVault(
  fileList: FileList | File[],
  targetSubfolder = '',
  fallbackPathLabel?: string
): Promise<ElementVaultState> {
  const imageFiles = Array.from(fileList).filter((f) =>
    isSupportedImageFile(f.name, f.type)
  );
  const current = await loadElementVault();
  const existingById = new Map(current.elements.map((e) => [e.id, e]));

  const entries = imageFiles.map((file) => {
    const relativePath = targetSubfolder
      ? `${targetSubfolder}/${file.name}`
      : file.name;
    return { file, relativePath, subfolder: targetSubfolder };
  });

  const newRecords = await buildStoredRecords(entries, existingById);
  await putVaultElements(newRecords);

  const config: LinkedFolderConfig = current.config
    ? {
        ...current.config,
        lastSyncedAt: new Date().toISOString(),
      }
    : {
        id: 'linked_folder',
        folderName: (fallbackPathLabel || '').trim().split(/[\\/]/).pop() || 'My Elements',
        folderPath: (fallbackPathLabel || '').trim() || 'My Elements',
        mode: 'synced-vault',
        lastSyncedAt: new Date().toISOString(),
      };

  await saveLinkedFolderConfig(config);
  return loadElementVault();
}

/**
 * Smart edge flood-fill background remover using Canvas2D.
 * Automatically samples the outer edges/corners (white, black, green, or any solid studio backdrop)
 * and removes connected background pixels with soft feathering while preserving inner highlights.
 */
export async function removeBackgroundFromImageBlob(
  blob: Blob,
  tolerance = 40
): Promise<Blob> {
  const url = URL.createObjectURL(blob);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('IMAGE_LOAD_FAILED'));
      el.src = url;
    });

    // Cap working size at 1400px for crisp speed & low memory
    const maxDim = 1400;
    const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
    const w = Math.max(1, Math.round((img.naturalWidth || 256) * scale));
    const h = Math.max(1, Math.round((img.naturalHeight || 256) * scale));

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return blob;

    ctx.drawImage(img, 0, 0, w, h);
    const imgData = ctx.getImageData(0, 0, w, h);
    const data = imgData.data;

    // Sample corner & edge pixels to compute dominant outer background color
    const sampleCoords: Array<[number, number]> = [
      [0, 0],
      [w - 1, 0],
      [0, h - 1],
      [w - 1, h - 1],
      [Math.floor(w * 0.5), 0],
      [Math.floor(w * 0.5), h - 1],
      [0, Math.floor(h * 0.5)],
      [w - 1, Math.floor(h * 0.5)],
    ];

    let sumR = 0;
    let sumG = 0;
    let sumB = 0;
    let opaqueCount = 0;
    for (const [sx, sy] of sampleCoords) {
      const idx = (sy * w + sx) * 4;
      if (data[idx + 3] > 20) {
        sumR += data[idx];
        sumG += data[idx + 1];
        sumB += data[idx + 2];
        opaqueCount++;
      }
    }

    // Already mostly transparent around all edges -> return original PNG cleanly
    if (opaqueCount === 0) {
      return blob;
    }

    const bgR = sumR / opaqueCount;
    const bgG = sumG / opaqueCount;
    const bgB = sumB / opaqueCount;

    const tol = Math.max(10, Math.min(115, tolerance));
    const softBand = 22;
    const hardDistSq = tol * tol * 3;
    const softDistSq = (tol + softBand) * (tol + softBand) * 3;

    const visited = new Uint8Array(w * h);
    const queue = new Int32Array(w * h);
    let head = 0;
    let tail = 0;

    const enqueueIfMatch = (x: number, y: number) => {
      const pos = y * w + x;
      if (visited[pos]) return;
      const idx = pos * 4;
      const a = data[idx + 3];
      if (a <= 12) {
        visited[pos] = 1;
        queue[tail++] = pos;
        return;
      }
      const dr = data[idx] - bgR;
      const dg = data[idx + 1] - bgG;
      const db = data[idx + 2] - bgB;
      const distSq = dr * dr + dg * dg + db * db;
      if (distSq <= softDistSq) {
        visited[pos] = 1;
        queue[tail++] = pos;
      }
    };

    // Seed BFS from all 4 borders
    for (let x = 0; x < w; x++) {
      enqueueIfMatch(x, 0);
      enqueueIfMatch(x, h - 1);
    }
    for (let y = 1; y < h - 1; y++) {
      enqueueIfMatch(0, y);
      enqueueIfMatch(w - 1, y);
    }

    while (head < tail) {
      const pos = queue[head++];
      const idx = pos * 4;
      const dr = data[idx] - bgR;
      const dg = data[idx + 1] - bgG;
      const db = data[idx + 2] - bgB;
      const distSq = dr * dr + dg * dg + db * db;

      if (distSq <= hardDistSq) {
        data[idx + 3] = 0;
      } else {
        const dist = Math.sqrt(distSq / 3);
        const factor = Math.max(0, Math.min(1, (dist - tol) / softBand));
        data[idx + 3] = Math.round(data[idx + 3] * factor);
      }

      // Only propagate further from strongly matched pixels so foreground interiors stay intact
      if (distSq <= hardDistSq * 1.2) {
        const x = pos % w;
        const y = (pos - x) / w;
        if (x > 0) enqueueIfMatch(x - 1, y);
        if (x < w - 1) enqueueIfMatch(x + 1, y);
        if (y > 0) enqueueIfMatch(x, y - 1);
        if (y < h - 1) enqueueIfMatch(x, y + 1);
      }
    }

    ctx.putImageData(imgData, 0, 0);

    return await new Promise<Blob>((resolve) => {
      canvas.toBlob((out) => resolve(out || blob), 'image/png');
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}
