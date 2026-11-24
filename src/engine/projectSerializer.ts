import { StudioFlowActor } from '../components/MultiActionFlowStudio';
import {
  AspectRatioPreset,
  AudioTrackData,
  BackgroundClipItem,
  CameraClipItem,
  CanvasBackgroundConfig,
  CanvasSceneItem,
  SketchStyleMode,
} from '../types/studio';

export interface SketchMotionProjectFile {
  format: 'sketchmotion-2d-project';
  version: 1;
  savedAt: string;
  projectName: string;
  studio: {
    aspectRatio: AspectRatioPreset;
    defaultSketchStyle: SketchStyleMode;
    backgroundConfig: CanvasBackgroundConfig;
    trackCount: number;
    totalDuration: number;
    currentTime: number;
    appendSequentially: boolean;
    showAllWhenPaused: boolean;
    canvasWorkspaceView: 'stage' | 'flow-studio';
  };
  selection: {
    selectedInstanceId: string | null;
    selectedBgClipId: string | null;
    selectedCameraClipId: string | null;
    selectedFlowActorId: string;
    selectedFlowStepId: string;
  };
  timeline: {
    items: CanvasSceneItem[];
    backgroundClips: BackgroundClipItem[];
    cameraClips: CameraClipItem[];
    audioTrack: AudioTrackData | null;
  };
  flowStudio: {
    actors: StudioFlowActor[];
  };
}

export interface ProjectStateSnapshot {
  projectName?: string;
  items: CanvasSceneItem[];
  backgroundClips: BackgroundClipItem[];
  cameraClips: CameraClipItem[];
  audioTrack: AudioTrackData | null;
  flowActors: StudioFlowActor[];
  aspectRatio: AspectRatioPreset;
  defaultSketchStyle: SketchStyleMode;
  backgroundConfig: CanvasBackgroundConfig;
  trackCount: number;
  totalDuration: number;
  currentTime: number;
  appendSequentially: boolean;
  showAllWhenPaused: boolean;
  canvasWorkspaceView: 'stage' | 'flow-studio';
  selectedInstanceId: string | null;
  selectedBgClipId: string | null;
  selectedCameraClipId: string | null;
  selectedFlowActorId: string;
  selectedFlowStepId: string;
}

/**
 * Converts a browser blob: URL (or remote URL) into a permanent self-contained Base64 Data URL
 * so uploaded background images and voiceover audio survive closing/reopening the app or moving PCs.
 */
async function urlToEmbeddedDataUrl(url: string): Promise<string> {
  if (!url || url.startsWith('data:')) return url;
  try {
    const response = await fetch(url);
    const blob = await response.blob();
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          resolve(reader.result);
        } else {
          reject(new Error('Failed to encode media blob'));
        }
      };
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });
  } catch {
    return url;
  }
}

/**
 * Converts an embedded Base64 Data URL back into a lightweight runtime blob: URL for
 * fast canvas rendering and smooth audio scrubbing. Falls back to the data URL safely.
 */
function dataUrlToRuntimeUrl(url: string): string {
  if (!url || !url.startsWith('data:')) return url;
  try {
    const commaIdx = url.indexOf(',');
    if (commaIdx < 0) return url;
    const header = url.slice(0, commaIdx);
    const base64Data = url.slice(commaIdx + 1);
    const mimeMatch = header.match(/data:([^;]+);base64/i);
    if (!mimeMatch) return url;
    const mimeType = mimeMatch[1];
    const binaryStr = atob(base64Data);
    const len = binaryStr.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryStr.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: mimeType });
    return URL.createObjectURL(blob);
  } catch {
    return url;
  }
}

function formatFileTimestamp(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}_${pad(date.getHours())}-${pad(date.getMinutes())}`;
}

/**
 * Sanitizes a user-chosen project name into a clean, cross-platform `.json` filename
 * (supports English, Urdu, Hindi, numbers, spaces, hyphens, and underscores).
 */
export function sanitizeProjectFileName(rawName: string): string {
  const trimmed = rawName
    .trim()
    .replace(/\.json$/i, '')
    .replace(/[<>:"/\\|?*\u0000-\u001F]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  const base = trimmed || `SketchMotion_Project_${formatFileTimestamp(new Date())}`;
  return `${base}.json`;
}

/**
 * Serializes the ENTIRE SketchMotion project (visuals, timelines, backgrounds, voiceover audio,
 * camera clips, Multi-Action Flow Studio, and workspace settings) to a clean portable `.json` file
 * and downloads it to the user's computer.
 */
export async function exportProjectToJsonFile(
  snapshot: ProjectStateSnapshot,
  customProjectName?: string
): Promise<{ fileName: string; sizeKb: number; projectName: string }> {
  const embeddedBackgrounds: BackgroundClipItem[] = await Promise.all(
    snapshot.backgroundClips.map(async (bg) => ({
      ...bg,
      imageUrl: await urlToEmbeddedDataUrl(bg.imageUrl),
    }))
  );

  const embeddedAudio: AudioTrackData | null = snapshot.audioTrack
    ? {
        ...snapshot.audioTrack,
        url: await urlToEmbeddedDataUrl(snapshot.audioTrack.url),
      }
    : null;

  const now = new Date();
  const stamp = formatFileTimestamp(now);
  const cleanDisplayName =
    (customProjectName ?? snapshot.projectName ?? '').trim() ||
    `SketchMotion Project ${stamp}`;
  const fileName = sanitizeProjectFileName(cleanDisplayName);

  const embedFaceControls = async (
    fc: CanvasSceneItem['faceControls']
  ): Promise<CanvasSceneItem['faceControls']> => {
    if (!fc?.customFace?.imageUrl) return fc;
    return {
      ...fc,
      customFace: {
        ...fc.customFace,
        imageUrl: await urlToEmbeddedDataUrl(fc.customFace.imageUrl),
        originalImageUrl: fc.customFace.originalImageUrl
          ? await urlToEmbeddedDataUrl(fc.customFace.originalImageUrl)
          : undefined,
      },
    };
  };

  const embeddedItems: CanvasSceneItem[] = await Promise.all(
    snapshot.items.map(async (item) => ({
      ...item,
      customImageUrl: item.customImageUrl
        ? await urlToEmbeddedDataUrl(item.customImageUrl)
        : undefined,
      faceControls: await embedFaceControls(item.faceControls),
    }))
  );

  const embeddedFlowActors: StudioFlowActor[] = await Promise.all(
    snapshot.flowActors.map(async (actor) => ({
      ...actor,
      faceControls: await embedFaceControls(actor.faceControls),
    }))
  );

  const payload: SketchMotionProjectFile = {
    format: 'sketchmotion-2d-project',
    version: 1,
    savedAt: now.toISOString(),
    projectName: cleanDisplayName,
    studio: {
      aspectRatio: snapshot.aspectRatio,
      defaultSketchStyle: snapshot.defaultSketchStyle,
      backgroundConfig: { ...snapshot.backgroundConfig },
      trackCount: snapshot.trackCount,
      totalDuration: snapshot.totalDuration,
      currentTime: snapshot.currentTime,
      appendSequentially: snapshot.appendSequentially,
      showAllWhenPaused: snapshot.showAllWhenPaused,
      canvasWorkspaceView: snapshot.canvasWorkspaceView,
    },
    selection: {
      selectedInstanceId: snapshot.selectedInstanceId,
      selectedBgClipId: snapshot.selectedBgClipId,
      selectedCameraClipId: snapshot.selectedCameraClipId,
      selectedFlowActorId: snapshot.selectedFlowActorId,
      selectedFlowStepId: snapshot.selectedFlowStepId,
    },
    timeline: {
      items: embeddedItems,
      backgroundClips: embeddedBackgrounds,
      cameraClips: snapshot.cameraClips,
      audioTrack: embeddedAudio,
    },
    flowStudio: {
      actors: embeddedFlowActors,
    },
  };

  const jsonText = JSON.stringify(payload, null, 2);
  const blob = new Blob([jsonText], { type: 'application/json;charset=utf-8' });
  const downloadUrl = URL.createObjectURL(blob);

  const anchor = document.createElement('a');
  anchor.href = downloadUrl;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);

  window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 4000);

  return {
    fileName,
    sizeKb: Math.max(1, Math.round(blob.size / 1024)),
    projectName: cleanDisplayName,
  };
}

/**
 * Parses and validates an imported SketchMotion `.json` project file, reconstructing
 * runtime blob URLs for embedded background images and audio tracks, and ensuring unique keys.
 */
export async function importProjectFromJsonFile(
  file: File
): Promise<ProjectStateSnapshot> {
  const rawText = await file.text();
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error('INVALID_JSON');
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('INVALID_PROJECT');
  }

  const data = parsed as Partial<SketchMotionProjectFile>;
  if (
    data.format !== 'sketchmotion-2d-project' ||
    !data.timeline ||
    !Array.isArray(data.timeline.items)
  ) {
    throw new Error('INVALID_PROJECT');
  }

  const restoreFaceControls = (
    fc: CanvasSceneItem['faceControls']
  ): CanvasSceneItem['faceControls'] => {
    if (!fc?.customFace?.imageUrl) return fc;
    return {
      ...fc,
      customFace: {
        ...fc.customFace,
        imageUrl: dataUrlToRuntimeUrl(fc.customFace.imageUrl),
        originalImageUrl: fc.customFace.originalImageUrl
          ? dataUrlToRuntimeUrl(fc.customFace.originalImageUrl)
          : undefined,
      },
    };
  };

  // Deduplicate instanceIds defensively so React keys are always unique
  const seenItemIds = new Set<string>();
  const idRemap = new Map<string, string>();
  const rawItems = data.timeline.items as CanvasSceneItem[];
  const sanitizedItems: CanvasSceneItem[] = rawItems.map((item, idx) => {
    let instanceId =
      typeof item.instanceId === 'string' && item.instanceId.trim()
        ? item.instanceId
        : `imp-item-${Date.now()}-${idx}`;
    if (seenItemIds.has(instanceId)) {
      const nextId = `${instanceId}-${idx}-${Math.random().toString(36).slice(2, 5)}`;
      idRemap.set(instanceId, nextId);
      instanceId = nextId;
    }
    seenItemIds.add(instanceId);
    return {
      ...item,
      instanceId,
      customImageUrl: item.customImageUrl
        ? dataUrlToRuntimeUrl(item.customImageUrl)
        : undefined,
      faceControls: restoreFaceControls(item.faceControls),
    };
  });

  // Restore embedded background image data URLs into crisp runtime URLs
  const restoredBackgrounds: BackgroundClipItem[] = Array.isArray(
    data.timeline.backgroundClips
  )
    ? data.timeline.backgroundClips.map((bg, idx) => ({
        ...bg,
        id: bg.id || `imp-bg-${Date.now()}-${idx}`,
        imageUrl: dataUrlToRuntimeUrl(bg.imageUrl),
      }))
    : [];

  // Restore camera clips
  const restoredCameraClips: CameraClipItem[] = Array.isArray(
    data.timeline.cameraClips
  )
    ? data.timeline.cameraClips.map((cam, idx) => ({
        ...cam,
        id: cam.id || `imp-cam-${Date.now()}-${idx}`,
      }))
    : [];

  // Restore embedded voiceover audio track
  const rawAudio = data.timeline.audioTrack;
  const restoredAudio: AudioTrackData | null =
    rawAudio && typeof rawAudio.url === 'string' && rawAudio.url
      ? {
          ...rawAudio,
          url: dataUrlToRuntimeUrl(rawAudio.url),
          waveformPeaks: Array.isArray(rawAudio.waveformPeaks)
            ? rawAudio.waveformPeaks
            : [],
          volume: typeof rawAudio.volume === 'number' ? rawAudio.volume : 1,
        }
      : null;

  // Restore Multi-Action Flow Studio actors
  const restoredFlowActors: StudioFlowActor[] = Array.isArray(
    data.flowStudio?.actors
  )
    ? data.flowStudio.actors.map((actor) => ({
        ...actor,
        faceControls: restoreFaceControls(actor.faceControls),
      }))
    : [];

  const studio = data.studio;
  const selection = data.selection;

  const maxTrackIdx = sanitizedItems.reduce(
    (max, it) => Math.max(max, Number(it.trackIndex) || 0),
    0
  );
  const trackCount = Math.max(
    3,
    Number(studio?.trackCount) || 3,
    maxTrackIdx + 1
  );

  const maxClipEnd = Math.max(
    12,
    ...sanitizedItems.map((i) => Number(i.endTime) || 0),
    ...restoredBackgrounds.map((b) => Number(b.endTime) || 0),
    ...restoredCameraClips.map((c) => Number(c.endTime) || 0),
    restoredAudio ? Math.ceil(restoredAudio.duration) : 0
  );
  const totalDuration = Math.max(
    4,
    Number(studio?.totalDuration) || Math.ceil(maxClipEnd)
  );
  const currentTime = Math.max(
    0,
    Math.min(totalDuration, Number(studio?.currentTime) || 0)
  );

  const aspectRatio: AspectRatioPreset =
    studio?.aspectRatio === '9:16' || studio?.aspectRatio === '1:1'
      ? studio.aspectRatio
      : '16:9';

  const defaultSketchStyle: SketchStyleMode =
    studio?.defaultSketchStyle === 'outline-only' ||
    studio?.defaultSketchStyle === 'duotone-ink'
      ? studio.defaultSketchStyle
      : 'color-filled';

  const backgroundConfig: CanvasBackgroundConfig = {
    mode: studio?.backgroundConfig?.mode || 'transparent',
    customColor: studio?.backgroundConfig?.customColor || '#0F172A',
    showSketchGrid: studio?.backgroundConfig?.showSketchGrid ?? true,
  };

  const selectedInstanceId =
    selection?.selectedInstanceId &&
    sanitizedItems.some((i) => i.instanceId === selection.selectedInstanceId)
      ? selection.selectedInstanceId
      : sanitizedItems[0]?.instanceId || null;

  const selectedBgClipId =
    selection?.selectedBgClipId &&
    restoredBackgrounds.some((b) => b.id === selection.selectedBgClipId)
      ? selection.selectedBgClipId
      : null;

  const selectedCameraClipId =
    selection?.selectedCameraClipId &&
    restoredCameraClips.some((c) => c.id === selection.selectedCameraClipId)
      ? selection.selectedCameraClipId
      : null;

  const selectedFlowActorId =
    selection?.selectedFlowActorId &&
    restoredFlowActors.some((a) => a.id === selection.selectedFlowActorId)
      ? selection.selectedFlowActorId
      : restoredFlowActors[0]?.id || '';

  const activeFlowActor = restoredFlowActors.find(
    (a) => a.id === selectedFlowActorId
  );
  const selectedFlowStepId =
    selection?.selectedFlowStepId &&
    activeFlowActor?.steps.some((s) => s.id === selection.selectedFlowStepId)
      ? selection.selectedFlowStepId
      : activeFlowActor?.steps[0]?.id || '';

  const restoredName =
    typeof data.projectName === 'string' && data.projectName.trim()
      ? data.projectName.trim()
      : file.name.replace(/\.json$/i, '').trim() || 'My Animation Project';

  return {
    projectName: restoredName,
    items: sanitizedItems,
    backgroundClips: restoredBackgrounds,
    cameraClips: restoredCameraClips,
    audioTrack: restoredAudio,
    flowActors: restoredFlowActors,
    aspectRatio,
    defaultSketchStyle,
    backgroundConfig,
    trackCount,
    totalDuration,
    currentTime,
    appendSequentially: studio?.appendSequentially ?? true,
    showAllWhenPaused: studio?.showAllWhenPaused ?? true,
    canvasWorkspaceView:
      studio?.canvasWorkspaceView === 'flow-studio' ? 'flow-studio' : 'stage',
    selectedInstanceId,
    selectedBgClipId,
    selectedCameraClipId,
    selectedFlowActorId,
    selectedFlowStepId,
  };
}
