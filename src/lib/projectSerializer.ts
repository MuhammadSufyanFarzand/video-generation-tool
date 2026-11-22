import {
  AspectRatioPreset,
  BackgroundClipItem,
  CameraClipItem,
  CanvasBackgroundConfig,
  CanvasSceneItem,
  SketchStyleMode,
} from '../types/studio';
import { StudioFlowActor } from '../components/MultiActionFlowStudio';

export interface ProjectSnapshotV1 {
  schemaVersion: 1;
  savedAt: string;
  projectName: string;
  stage: {
    items: CanvasSceneItem[];
    backgroundClips: BackgroundClipItem[];
    cameraClips: CameraClipItem[];
    trackCount: number;
    aspectRatio: AspectRatioPreset;
    defaultSketchStyle: SketchStyleMode;
    backgroundConfig: CanvasBackgroundConfig;
    totalDuration: number;
    currentTime: number;
    selectedInstanceId: string | null;
    selectedBgClipId: string | null;
    selectedCameraClipId: string | null;
    appendSequentially: boolean;
    showAllWhenPaused: boolean;
  };
  workspace: {
    canvasWorkspaceView: 'stage' | 'flow-studio';
    rightPanelTab: 'inspector' | 'face-control';
  };
  flowStudio: {
    actors: StudioFlowActor[];
    selectedActorId: string;
    selectedStepId: string;
  };
}

const LOCAL_DRAFT_STORAGE_KEY = 'sketchmotion_active_project_draft_v1';

/**
 * Converts temporary browser blob: URLs on background clips into compact compressed Data URLs
 * so uploaded background images persist across reloads, database saves, and exported .json files.
 */
async function blobUrlToPersistentDataUrl(url: string): Promise<string> {
  if (!url || !url.startsWith('blob:')) return url;
  try {
    const res = await fetch(url);
    const blob = await res.blob();
    const bitmapUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Failed to read image blob'));
      reader.readAsDataURL(blob);
    });

    // Compress large images onto an offscreen canvas (max 1280px wide) to keep JSON crisp & lightweight
    const compressed = await new Promise<string>((resolve) => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 1280;
        let w = img.naturalWidth || 1280;
        let h = img.naturalHeight || 720;
        if (w > maxDim || h > maxDim) {
          const ratio = Math.min(maxDim / w, maxDim / h);
          w = Math.max(1, Math.round(w * ratio));
          h = Math.max(1, Math.round(h * ratio));
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(bitmapUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        try {
          resolve(canvas.toDataURL('image/jpeg', 0.82));
        } catch {
          resolve(bitmapUrl);
        }
      };
      img.onerror = () => resolve(bitmapUrl);
      img.src = bitmapUrl;
    });

    return compressed;
  } catch {
    return url;
  }
}

export async function prepareBackgroundClipsForSave(
  clips: BackgroundClipItem[]
): Promise<BackgroundClipItem[]> {
  return Promise.all(
    clips.map(async (clip) => ({
      ...clip,
      imageUrl: await blobUrlToPersistentDataUrl(clip.imageUrl),
    }))
  );
}

function isSafeImageSrc(url: unknown): url is string {
  if (typeof url !== 'string' || !url.trim()) return false;
  const trimmed = url.trim();
  return (
    trimmed.startsWith('data:image/') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('blob:')
  );
}

/**
 * Validates and sanitizes an untrusted JSON object (from file upload or database)
 * into a safe ProjectSnapshotV1 before applying it to the editor timeline.
 */
export function validateProjectSnapshot(raw: unknown): ProjectSnapshotV1 | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;
  if (!obj.stage || typeof obj.stage !== 'object') return null;

  const stage = obj.stage as Record<string, unknown>;
  if (!Array.isArray(stage.items)) return null;

  const aspectRatio: AspectRatioPreset =
    stage.aspectRatio === '9:16' || stage.aspectRatio === '1:1'
      ? stage.aspectRatio
      : '16:9';

  const defaultSketchStyle: SketchStyleMode =
    stage.defaultSketchStyle === 'outline-only' ||
    stage.defaultSketchStyle === 'duotone-ink'
      ? stage.defaultSketchStyle
      : 'color-filled';

  const safeBackgroundClips: BackgroundClipItem[] = Array.isArray(
    stage.backgroundClips
  )
    ? (stage.backgroundClips as BackgroundClipItem[]).filter(
        (bg) => bg && typeof bg.id === 'string' && isSafeImageSrc(bg.imageUrl)
      )
    : [];

  const safeCameraClips: CameraClipItem[] = Array.isArray(stage.cameraClips)
    ? (stage.cameraClips as CameraClipItem[]).filter(
        (c) => c && typeof c.id === 'string'
      )
    : [];

  const bgConfRaw =
    stage.backgroundConfig && typeof stage.backgroundConfig === 'object'
      ? (stage.backgroundConfig as Partial<CanvasBackgroundConfig>)
      : {};

  const backgroundConfig: CanvasBackgroundConfig = {
    mode:
      bgConfRaw.mode === 'blueprint-dark' ||
      bgConfRaw.mode === 'paper-white' ||
      bgConfRaw.mode === 'grid-board' ||
      bgConfRaw.mode === 'warm-sketch'
        ? bgConfRaw.mode
        : 'transparent',
    customColor:
      typeof bgConfRaw.customColor === 'string'
        ? bgConfRaw.customColor
        : '#0F172A',
    showSketchGrid: bgConfRaw.showSketchGrid !== false,
  };

  const wsRaw =
    obj.workspace && typeof obj.workspace === 'object'
      ? (obj.workspace as Record<string, unknown>)
      : {};

  const flowRaw =
    obj.flowStudio && typeof obj.flowStudio === 'object'
      ? (obj.flowStudio as Record<string, unknown>)
      : {};

  return {
    schemaVersion: 1,
    savedAt:
      typeof obj.savedAt === 'string' ? obj.savedAt : new Date().toISOString(),
    projectName:
      typeof obj.projectName === 'string' && obj.projectName.trim()
        ? obj.projectName.trim().slice(0, 120)
        : 'Untitled Project',
    stage: {
      items: stage.items as CanvasSceneItem[],
      backgroundClips: safeBackgroundClips,
      cameraClips: safeCameraClips,
      trackCount:
        typeof stage.trackCount === 'number' && stage.trackCount >= 1
          ? Math.min(12, Math.round(stage.trackCount))
          : 3,
      aspectRatio,
      defaultSketchStyle,
      backgroundConfig,
      totalDuration:
        typeof stage.totalDuration === 'number' && stage.totalDuration > 0
          ? Math.max(2, Math.min(600, stage.totalDuration))
          : 12,
      currentTime:
        typeof stage.currentTime === 'number' && stage.currentTime >= 0
          ? stage.currentTime
          : 0,
      selectedInstanceId:
        typeof stage.selectedInstanceId === 'string'
          ? stage.selectedInstanceId
          : null,
      selectedBgClipId:
        typeof stage.selectedBgClipId === 'string'
          ? stage.selectedBgClipId
          : null,
      selectedCameraClipId:
        typeof stage.selectedCameraClipId === 'string'
          ? stage.selectedCameraClipId
          : null,
      appendSequentially: stage.appendSequentially !== false,
      showAllWhenPaused: stage.showAllWhenPaused !== false,
    },
    workspace: {
      canvasWorkspaceView:
        wsRaw.canvasWorkspaceView === 'flow-studio' ? 'flow-studio' : 'stage',
      rightPanelTab:
        wsRaw.rightPanelTab === 'face-control' ? 'face-control' : 'inspector',
    },
    flowStudio: {
      actors: Array.isArray(flowRaw.actors)
        ? (flowRaw.actors as StudioFlowActor[])
        : [],
      selectedActorId:
        typeof flowRaw.selectedActorId === 'string'
          ? flowRaw.selectedActorId
          : '',
      selectedStepId:
        typeof flowRaw.selectedStepId === 'string'
          ? flowRaw.selectedStepId
          : '',
    },
  };
}

export function downloadProjectJsonFile(snapshot: ProjectSnapshotV1) {
  const safeName =
    snapshot.projectName
      .replace(/[^a-zA-Z0-9_\-\u0600-\u06FF ]+/g, '')
      .trim()
      .replace(/\s+/g, '_') || 'SketchMotion_Project';
  const jsonText = JSON.stringify(snapshot, null, 2);
  const blob = new Blob([jsonText], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${safeName}.sketchmotion.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function readProjectJsonFile(
  file: File
): Promise<ProjectSnapshotV1 | null> {
  const text = await file.text();
  try {
    const parsed = JSON.parse(text);
    return validateProjectSnapshot(parsed);
  } catch {
    return null;
  }
}

export function saveLocalProjectDraft(
  snapshot: ProjectSnapshotV1,
  activeCloudProjectId: string | null
) {
  try {
    const payload = JSON.stringify({
      activeCloudProjectId,
      snapshot,
    });
    // Stay safely within browser localStorage quota (~4.5MB guard)
    if (payload.length < 4_200_000) {
      localStorage.setItem(LOCAL_DRAFT_STORAGE_KEY, payload);
    }
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadLocalProjectDraft(): {
  activeCloudProjectId: string | null;
  snapshot: ProjectSnapshotV1;
} | null {
  try {
    const raw = localStorage.getItem(LOCAL_DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as {
      activeCloudProjectId?: unknown;
      snapshot?: unknown;
    };
    const valid = validateProjectSnapshot(parsed.snapshot);
    if (!valid) return null;
    return {
      activeCloudProjectId:
        typeof parsed.activeCloudProjectId === 'string' &&
        parsed.activeCloudProjectId.trim().length > 0
          ? parsed.activeCloudProjectId
          : null,
      snapshot: valid,
    };
  } catch {
    return null;
  }
}
