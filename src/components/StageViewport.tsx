import React, { useEffect, useRef, useState } from 'react';
import {
  ZoomIn,
  ZoomOut,
  Palette,
  RotateCcw,
  RotateCw,
  Copy,
  CopyPlus,
  Trash2,
  MoveRight,
  Video,
  Car,
  Unlink2,
} from 'lucide-react';
import { draw2DMotionObject } from '../engine/draw2DMotionObject';
import {
  isStickmanObjectId,
  STICKMAN_BODY_ACTIONS,
} from '../engine/renderers/renderStickmen';
import {
  computeMountedDriverTransform,
  getVehicleSeatProfile,
  isDriverCharacterObjectId,
  isVehicleObjectId,
} from '../engine/vehicleDriverSync';
import {
  ChainedStepDescriptor,
  evaluateChainedStepTransform,
  smoothCruiseCurve,
} from '../engine/chainedStepMotion';
import { evaluateClipVolumeAtTime } from '../engine/audioAutomation';
import {
  AspectRatioPreset,
  BackgroundClipItem,
  CameraClipItem,
  CanvasBackgroundConfig,
  CanvasSceneItem,
  MotionPreset,
  StickmanAction,
  VideoClipItem,
} from '../types/studio';
import { useLanguage } from '../context/LanguageContext';

interface StageViewportProps {
  items: CanvasSceneItem[];
  backgroundClips: BackgroundClipItem[];
  videoClips: VideoClipItem[];
  cameraClips: CameraClipItem[];
  selectedInstanceId: string | null;
  onSelectInstance: (id: string | null) => void;
  onUpdateItem: (id: string, patch: Partial<CanvasSceneItem>) => void;
  onDuplicateItem: (
    id: string,
    copyCount?: number,
    timingMode?: 'parallel' | 'sequential'
  ) => void;
  onDeleteItem: (id: string) => void;
  onDropNewObject: (objectId: string, normX: number, normY: number) => void;
  onDropImageElementFile?: (file: File, normX: number, normY: number) => void;
  onDropVideoFile?: (files: File[]) => void;
  onMountDriverToVehicle?: (driverInstanceId: string, vehicleInstanceId: string) => void;
  onDismountDriver?: (driverInstanceId: string) => void;
  onQuickPairWithNew?: (sourceInstanceId: string) => void;
  aspectRatio: AspectRatioPreset;
  currentTime: number;
  currentTimeRef?: React.MutableRefObject<number>;
  isPlaying: boolean;
  isMuted?: boolean;
  isExportingVideo: boolean;
  backgroundConfig: CanvasBackgroundConfig;
  showAllWhenPaused: boolean;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
}

/**
 * Crisp Full-HD 1080p 60fps Internal Canvas Dimensions (4x faster pixel fill than 4K while remaining razor-sharp!)
 */
export function getStageDimensions(aspectRatio: AspectRatioPreset): {
  width: number;
  height: number;
  hdScale: number;
  label: string;
} {
  if (aspectRatio === '9:16') {
    return {
      width: 1080,
      height: 1920,
      hdScale: 1.5,
      label: '1080×1920 · Full HD 60fps Shorts (9:16)',
    };
  }
  if (aspectRatio === '1:1') {
    return {
      width: 1440,
      height: 1440,
      hdScale: 1.5,
      label: '1440×1440 · Full HD 60fps Square (1:1)',
    };
  }
  return {
    width: 1920,
    height: 1080,
    hdScale: 1.5,
    label: '1920×1080 · Full HD 60fps Video (16:9)',
  };
}

/**
 * Computes the animated stage position, scale, natural motion tilt, and opacity of a CanvasSceneItem at a given timestamp.
 * Multi-step items (`bodyActionCues.length > 1`) use cumulative forward chaining so Step N+1 continues
 * seamlessly from the exact (x, y) where Step N ended (zero snap-back!).
 */
export function computeItemStageTransform(
  item: CanvasSceneItem,
  currentTime: number,
  isPlaying: boolean,
  liveIntrinsicClock: number,
  stageWidth: number,
  stageHeight: number,
  hdScale: number,
  allItemsById?: Map<string, CanvasSceneItem>
) {
  const duration = Math.max(0.2, item.endTime - item.startTime);
  const isWithinTimestamp =
    currentTime >= item.startTime && currentTime <= item.endTime;

  // Smooth continuous progress [0..1] across clip lifetime (consistent when playing OR scrubbing so pressing Play NEVER teleports!)
  const clipProgress = isWithinTimestamp
    ? Math.max(0, Math.min(1, (currentTime - item.startTime) / duration))
    : currentTime < item.startTime
      ? 0
      : 1;

  // Continuous intrinsic animation clock (wheels, helicopter blades, stickman legs)
  const intrinsicTime =
    (isPlaying
      ? Math.max(0, currentTime - item.startTime)
      : liveIntrinsicClock) * item.animSpeed;

  let drawX = item.x * stageWidth;
  let drawY = item.y * stageHeight;
  let extraScaleX = 1;
  let extraScaleY = 1;
  let extraRotationDeg = 0;
  let alpha = 1;
  let autoDirectionFlip: boolean | null = null;
  let activeMountVehicleId: string | undefined = undefined;

  const sortedCues =
    item.bodyActionCues && item.bodyActionCues.length > 0
      ? [...item.bodyActionCues].sort((a, b) => a.time - b.time)
      : [];
  const hasChainedMultiStep =
    sortedCues.length > 1 &&
    sortedCues.some(
      (c) => c.motionPreset !== undefined || c.mountVehicleInstanceId !== undefined
    );

  if (hasChainedMultiStep) {
    const stepDescriptors: ChainedStepDescriptor[] = sortedCues.map((cue, idx) => {
      const start = cue.time;
      const end =
        idx < sortedCues.length - 1
          ? sortedCues[idx + 1].time
          : Math.max(start + (cue.duration || 1), item.endTime);
      return {
        start,
        end,
        action: cue.action,
        motionPreset: cue.motionPreset ?? item.motionPreset ?? 'stationary',
        stepDistance: cue.stepDistance,
        mountVehicleId: cue.mountVehicleInstanceId,
      };
    });

    const chained = evaluateChainedStepTransform({
      originX: item.x * stageWidth,
      originY: item.y * stageHeight,
      baseFlipX: item.flipX,
      steps: stepDescriptors,
      currentTime,
      intrinsicTime,
      stageWidth,
      stageHeight,
      hdScale,
      isVehicle: isVehicleObjectId(item.objectId),
      resolveVehiclePosAtTime: allItemsById
        ? (vehId, tAt) => {
            const veh = allItemsById.get(vehId);
            if (!veh || veh.instanceId === item.instanceId) return null;
            const vehTf = computeItemStageTransform(
              veh,
              tAt,
              isPlaying,
              liveIntrinsicClock,
              stageWidth,
              stageHeight,
              hdScale
            );
            return { x: vehTf.drawX, y: vehTf.drawY, flipX: vehTf.flipX };
          }
        : undefined,
    });

    drawX = chained.drawX;
    drawY = chained.drawY;
    extraScaleX = chained.extraScaleX;
    extraScaleY = chained.extraScaleY;
    extraRotationDeg = chained.extraRotationDeg;
    autoDirectionFlip = chained.flipX;
    activeMountVehicleId = chained.activeMountVehicleId;
  } else {
    // Single-step or legacy single-clip motion path (centered travel span around item.x)
    const activeMotionPreset: MotionPreset =
      sortedCues[0]?.motionPreset ?? item.motionPreset;
    activeMountVehicleId = sortedCues[0]?.mountVehicleInstanceId;
    const activeProgress = clipProgress;

    if (activeMotionPreset === 'move-right') {
      const { pos, vel } = smoothCruiseCurve(activeProgress);
      const travelSpan = stageWidth * 0.48;
      drawX = item.x * stageWidth + (pos - 0.5) * travelSpan;
      drawY =
        item.y * stageHeight + Math.sin(intrinsicTime * 4.8) * 1.2 * hdScale * vel;
      extraRotationDeg = 1.2 * vel;
    } else if (activeMotionPreset === 'move-left') {
      const { pos, vel } = smoothCruiseCurve(activeProgress);
      const travelSpan = stageWidth * 0.48;
      drawX = item.x * stageWidth + (0.5 - pos) * travelSpan;
      drawY =
        item.y * stageHeight + Math.sin(intrinsicTime * 4.8) * 1.2 * hdScale * vel;
      extraRotationDeg = -1.2 * vel;
    } else if (activeMotionPreset === 'float-up') {
      const { pos, vel } = smoothCruiseCurve(activeProgress);
      const travelSpan = stageHeight * 0.4;
      drawY = item.y * stageHeight + (0.5 - pos) * travelSpan;
      drawX =
        item.x * stageWidth + Math.sin(intrinsicTime * 2.2) * 10 * hdScale * vel;
      extraRotationDeg = Math.cos(intrinsicTime * 2.2) * 2.4 * vel;
    } else if (activeMotionPreset === 'bounce-in' && (isPlaying || isWithinTimestamp)) {
      const phase =
        (isPlaying ? intrinsicTime : activeProgress * duration * item.animSpeed) * 3.2;
      const rawSin = Math.abs(Math.sin(phase));
      const arc = Math.pow(rawSin, 0.78);
      const bounceOffset = arc * 26 * hdScale;
      drawY = item.y * stageHeight - bounceOffset;
      const impactSquash = Math.max(0, 1 - rawSin * 4.5);
      extraScaleX = 1 + impactSquash * 0.08;
      extraScaleY = 1 - impactSquash * 0.08;
    } else if (activeMotionPreset === 'orbit-pulse' && (isPlaying || isWithinTimestamp)) {
      const orbitClock = isPlaying
        ? intrinsicTime * 2.0
        : activeProgress * duration * item.animSpeed * 2.0;
      drawX = item.x * stageWidth + Math.cos(orbitClock) * 26 * hdScale;
      drawY = item.y * stageHeight + Math.sin(orbitClock) * 16 * hdScale;
      const breathe = 1 + Math.sin(orbitClock * 1.4) * 0.05;
      extraScaleX = breathe;
      extraScaleY = breathe;
      extraRotationDeg = -Math.sin(orbitClock) * 3.0;
    }
  }

  // Smooth entry/exit transitions when playing (respecting direction of travel so horizontal movers NEVER jerk vertically!)
  const timeSinceStart = currentTime - item.startTime;
  const timeUntilEnd = item.endTime - currentTime;
  if (isPlaying && timeSinceStart >= 0 && timeSinceStart < 0.28) {
    const p = timeSinceStart / 0.28;
    const easeOut = 1 - Math.pow(1 - p, 3);
    if (item.entryEffect === 'pop') {
      const popS = 0.55 + 0.45 * easeOut;
      extraScaleX *= popS;
      extraScaleY *= popS;
      alpha = easeOut;
    } else if (item.entryEffect === 'fade') {
      alpha = easeOut;
    } else if (item.entryEffect === 'slide') {
      if (item.motionPreset === 'move-right') {
        drawX -= (1 - easeOut) * 32 * hdScale;
      } else if (item.motionPreset === 'move-left') {
        drawX += (1 - easeOut) * 32 * hdScale;
      } else {
        drawY += (1 - easeOut) * 42 * hdScale;
      }
      alpha = easeOut;
    }
  }
  if (isPlaying && timeUntilEnd >= 0 && timeUntilEnd < 0.22) {
    const outEase = Math.max(0, timeUntilEnd / 0.22);
    alpha *= outEase * outEase;
  }

  return {
    drawX,
    drawY,
    scale: item.scale * hdScale,
    scaleX: item.scale * extraScaleX * hdScale,
    scaleY: item.scale * extraScaleY * hdScale,
    extraRotationDeg,
    flipX: autoDirectionFlip !== null ? autoDirectionFlip : item.flipX,
    alpha,
    intrinsicTime,
    isWithinTimestamp,
    activeMountVehicleId,
  };
}

/**
 * Computes the real-time virtual Camera Zoom, Pan, Focus, and Tilt at currentTime
 */
function computeCameraStageTransform(
  cam: CameraClipItem,
  currentTime: number,
  liveIntrinsicClock: number,
  items: CanvasSceneItem[],
  isPlaying: boolean,
  stageWidth: number,
  stageHeight: number,
  hdScale: number
) {
  const dur = Math.max(0.2, cam.endTime - cam.startTime);
  const rawProgress = Math.max(
    0,
    Math.min(1, (currentTime - cam.startTime) / dur)
  );
  // Smooth ease-in-out cubic curve for cinematic camera movement
  const ease =
    rawProgress < 0.5
      ? 4 * rawProgress * rawProgress * rawProgress
      : 1 - Math.pow(-2 * rawProgress + 2, 3) / 2;

  const intensity = Math.max(0.4, Math.min(2.5, cam.intensity || 1.2));
  const centerX = stageWidth / 2;
  const centerY = stageHeight / 2;

  let zoom = 1;
  let focusX = centerX;
  let focusY = centerY;
  let panX = 0;
  let panY = 0;
  let angleRad = 0;

  const targetPxX = (cam.targetX ?? 0.5) * stageWidth;
  const targetPxY = (cam.targetY ?? 0.5) * stageHeight;

  switch (cam.preset) {
    case 'zoom-in': {
      zoom = 1 + ease * (0.65 * intensity);
      focusX = centerX + (targetPxX - centerX) * ease;
      focusY = centerY + (targetPxY - centerY) * ease;
      break;
    }
    case 'zoom-out': {
      const rev = 1 - ease;
      zoom = 1 + rev * (0.65 * intensity);
      focusX = centerX + (targetPxX - centerX) * rev;
      focusY = centerY + (targetPxY - centerY) * rev;
      break;
    }
    case 'pan-right': {
      zoom = 1 + 0.28 * intensity;
      const span = stageWidth * 0.22 * Math.min(1.4, intensity);
      focusX = centerX + (ease - 0.5) * 2 * span;
      break;
    }
    case 'pan-left': {
      zoom = 1 + 0.28 * intensity;
      const span = stageWidth * 0.22 * Math.min(1.4, intensity);
      focusX = centerX + (0.5 - ease) * 2 * span;
      break;
    }
    case 'pan-up': {
      zoom = 1 + 0.28 * intensity;
      const span = stageHeight * 0.22 * Math.min(1.4, intensity);
      focusY = centerY + (0.5 - ease) * 2 * span;
      break;
    }
    case 'pan-down': {
      zoom = 1 + 0.28 * intensity;
      const span = stageHeight * 0.22 * Math.min(1.4, intensity);
      focusY = centerY + (ease - 0.5) * 2 * span;
      break;
    }
    case 'focus-left': {
      // Smoothly ramp in during first 25%, hold focus on left scene
      const ramp = Math.min(1, rawProgress * 3);
      zoom = 1 + ramp * (0.55 * intensity);
      focusX = centerX + (stageWidth * 0.28 - centerX) * ramp;
      focusY = centerY + (targetPxY - centerY) * ramp;
      break;
    }
    case 'focus-right': {
      const ramp = Math.min(1, rawProgress * 3);
      zoom = 1 + ramp * (0.55 * intensity);
      focusX = centerX + (stageWidth * 0.72 - centerX) * ramp;
      focusY = centerY + (targetPxY - centerY) * ramp;
      break;
    }
    case 'focus-object': {
      const ramp = Math.min(1, rawProgress * 3);
      zoom = 1 + ramp * (0.6 * intensity);
      const trackedItem =
        items.find((i) => i.instanceId === cam.targetInstanceId) ||
        items.find(
          (i) => currentTime >= i.startTime && currentTime <= i.endTime
        ) ||
        items[0];
      if (trackedItem) {
        const tf = computeItemStageTransform(
          trackedItem,
          currentTime,
          isPlaying,
          liveIntrinsicClock,
          stageWidth,
          stageHeight,
          hdScale
        );
        focusX = centerX + (tf.drawX - centerX) * ramp;
        focusY = centerY + (tf.drawY - centerY) * ramp;
      } else {
        focusX = centerX + (targetPxX - centerX) * ramp;
        focusY = centerY + (targetPxY - centerY) * ramp;
      }
      break;
    }
    case 'dutch-tilt': {
      const wave = Math.sin(rawProgress * Math.PI);
      zoom = 1 + wave * (0.32 * intensity);
      angleRad = ((wave * 9 * intensity) * Math.PI) / 180;
      break;
    }
    case 'handheld-shake': {
      if (isPlaying || currentTime > cam.startTime + 0.01) {
        const tClock = currentTime * 10;
        zoom = 1 + 0.18 * intensity;
        panX = Math.sin(tClock * 1.7) * 16 * intensity * hdScale;
        panY = Math.cos(tClock * 2.3) * 12 * intensity * hdScale;
        angleRad = Math.sin(tClock * 1.3) * 0.022 * intensity;
      }
      break;
    }
  }

  return { zoom, focusX, focusY, panX, panY, angleRad };
}

export const StageViewport: React.FC<StageViewportProps> = ({
  items,
  backgroundClips,
  videoClips,
  cameraClips,
  selectedInstanceId,
  onSelectInstance,
  onUpdateItem,
  onDuplicateItem,
  onDeleteItem,
  onDropNewObject,
  onDropImageElementFile,
  onDropVideoFile,
  onMountDriverToVehicle,
  onDismountDriver,
  onQuickPairWithNew,
  aspectRatio,
  currentTime,
  currentTimeRef,
  isPlaying,
  isMuted = false,
  isExportingVideo,
  backgroundConfig,
  showAllWhenPaused,
  canvasRef,
}) => {
  const { isUrdu, t } = useLanguage();
  const {
    width: stageWidth,
    height: stageHeight,
    hdScale,
  } = getStageDimensions(aspectRatio);

  // Cache HTMLImageElement & HTMLVideoElement objects for fast 60fps canvas drawing
  const bgImageCacheRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const customImageCacheRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const videoElementCacheRef = useRef<Map<string, HTMLVideoElement>>(new Map());
  const videoHostRef = useRef<HTMLDivElement | null>(null);
  const lastVideoFrameCacheRef = useRef<Map<string, HTMLCanvasElement>>(
    new Map()
  );
  const videoSeekMetaRef = useRef<
    Map<
      string,
      {
        lastSeekNow: number;
        lastVolNow: number;
        lastSnapNow: number;
        playPending: boolean;
        mutedFallback: boolean;
      }
    >
  >(new Map());
  const latestVideoClipsRef = useRef(videoClips);
  latestVideoClipsRef.current = videoClips;
  const latestIsMutedRef = useRef(isMuted);
  latestIsMutedRef.current = isMuted;
  const videoClipsStructKey = videoClips
    .map((v) => `${v.id}|${v.videoUrl}|${v.thumbnailUrl || ''}`)
    .join(';;');

  const createSafeImage = (url: string): HTMLImageElement => {
    const img = new Image();
    if (url.startsWith('http://') || url.startsWith('https://')) {
      img.crossOrigin = 'anonymous';
    }
    img.src = url;
    return img;
  };

  const getCustomElementHalfExtents = (
    item: CanvasSceneItem,
    hdScaleVal: number
  ): { halfW: number; halfH: number } => {
    if (!item.customImageUrl) {
      const r = 72 * item.scale * hdScaleVal;
      return { halfW: r, halfH: r };
    }
    const cached = customImageCacheRef.current.get(item.customImageUrl);
    const aspect =
      cached && cached.complete && cached.naturalWidth > 0 && cached.naturalHeight > 0
        ? cached.naturalWidth / cached.naturalHeight
        : item.customImageAspect && item.customImageAspect > 0
          ? item.customImageAspect
          : 1;
    const maxBox = 200;
    const dw = aspect >= 1 ? maxBox : maxBox * aspect;
    const dh = aspect >= 1 ? maxBox / aspect : maxBox;
    return {
      halfW: (dw / 2) * item.scale * hdScaleVal,
      halfH: (dh / 2) * item.scale * hdScaleVal,
    };
  };

  useEffect(() => {
    for (const bg of backgroundClips) {
      if (!bgImageCacheRef.current.has(bg.imageUrl)) {
        bgImageCacheRef.current.set(bg.imageUrl, createSafeImage(bg.imageUrl));
      }
    }
  }, [backgroundClips]);

  useEffect(() => {
    for (const it of items) {
      if (it.customImageUrl && !customImageCacheRef.current.has(it.customImageUrl)) {
        customImageCacheRef.current.set(
          it.customImageUrl,
          createSafeImage(it.customImageUrl)
        );
      }
    }
  }, [items]);

  // Keep DOM-mounted offscreen HTMLVideoElement cache aligned with active timeline video clips
  // (Mounting inside the live DOM viewport at 2x2px opacity 0.001 prevents Chrome from suspending hardware decoding!)
  useEffect(() => {
    const currentClips = latestVideoClipsRef.current;
    const currentGlobalMuted = latestIsMutedRef.current;
    const activeIds = new Set(currentClips.map((v) => v.id));
    for (const [id, vidEl] of videoElementCacheRef.current.entries()) {
      if (!activeIds.has(id)) {
        vidEl.pause();
        vidEl.removeAttribute('src');
        vidEl.load();
        if (vidEl.parentNode) {
          vidEl.parentNode.removeChild(vidEl);
        }
        videoElementCacheRef.current.delete(id);
        lastVideoFrameCacheRef.current.delete(id);
        videoSeekMetaRef.current.delete(id);
      }
    }
    for (const clip of currentClips) {
      if (clip.thumbnailUrl && !bgImageCacheRef.current.has(clip.thumbnailUrl)) {
        bgImageCacheRef.current.set(
          clip.thumbnailUrl,
          createSafeImage(clip.thumbnailUrl)
        );
      }
      const existing = videoElementCacheRef.current.get(clip.id);
      if (!existing || existing.dataset.srcUrl !== clip.videoUrl) {
        if (existing) {
          existing.pause();
          existing.removeAttribute('src');
          existing.load();
          if (existing.parentNode) {
            existing.parentNode.removeChild(existing);
          }
        }
        const vid = document.createElement('video');
        vid.preload = 'auto';
        vid.playsInline = true;
        vid.setAttribute('playsinline', 'true');
        vid.muted = Boolean(currentGlobalMuted || clip.muted);
        const initVol = Number.isFinite(clip.volume)
          ? Math.max(0, Math.min(1, clip.volume))
          : 1;
        vid.volume = initVol;
        vid.dataset.srcUrl = clip.videoUrl;
        vid.style.width = '2px';
        vid.style.height = '2px';
        vid.style.position = 'absolute';
        vid.style.pointerEvents = 'none';
        if (
          clip.videoUrl.startsWith('http://') ||
          clip.videoUrl.startsWith('https://')
        ) {
          vid.crossOrigin = 'anonymous';
        }
        vid.src = clip.videoUrl;
        vid.load();
        if (videoHostRef.current) {
          videoHostRef.current.appendChild(vid);
        }
        videoElementCacheRef.current.set(clip.id, vid);
        videoSeekMetaRef.current.set(clip.id, {
          lastSeekNow: 0,
          lastVolNow: 0,
          lastSnapNow: 0,
          playPending: false,
          mutedFallback: false,
        });
      } else if (videoHostRef.current && !existing.parentNode) {
        videoHostRef.current.appendChild(existing);
      }
    }
  }, [videoClipsStructKey]);

  // Pause & dispose cached video elements on unmount
  useEffect(() => {
    const cache = videoElementCacheRef.current;
    const frames = lastVideoFrameCacheRef.current;
    const seekMeta = videoSeekMetaRef.current;
    return () => {
      for (const vid of cache.values()) {
        vid.pause();
        vid.removeAttribute('src');
        if (vid.parentNode) {
          vid.parentNode.removeChild(vid);
        }
      }
      cache.clear();
      frames.clear();
      seekMeta.clear();
    };
  }, []);

  const interactionRef = useRef<
    | {
        mode: 'move';
        instanceId: string;
        startStageX: number;
        startStageY: number;
        initialItemX: number;
        initialItemY: number;
      }
    | {
        mode: 'resize';
        instanceId: string;
        centerX: number;
        centerY: number;
        initialDist: number;
        initialScale: number;
      }
    | {
        mode: 'rotate';
        instanceId: string;
        centerX: number;
        centerY: number;
      }
    | null
  >(null);

  const [isDragOverStage, setIsDragOverStage] = useState(false);
  const [hoveredInstanceId, setHoveredInstanceId] = useState<string | null>(null);

  const selectedItem =
    items.find((i) => i.instanceId === selectedInstanceId) || null;

  // Find active camera movement at currentTime
  const activeCameraClip =
    cameraClips.find(
      (c) => currentTime >= c.startTime && currentTime <= c.endTime
    ) || null;

  // Keep latest reactive studio state in a ref so the 60fps canvas RAF loop NEVER restarts or stutters!
  const renderStateRef = useRef({
    items,
    backgroundClips,
    videoClips,
    cameraClips,
    selectedInstanceId,
    hoveredInstanceId,
    currentTime,
    currentTimeRef,
    isPlaying,
    isMuted,
    isExportingVideo,
    backgroundConfig,
    showAllWhenPaused,
    stageWidth,
    stageHeight,
    hdScale,
  });
  renderStateRef.current = {
    items,
    backgroundClips,
    videoClips,
    cameraClips,
    selectedInstanceId,
    hoveredInstanceId,
    currentTime,
    currentTimeRef,
    isPlaying,
    isMuted,
    isExportingVideo,
    backgroundConfig,
    showAllWhenPaused,
    stageWidth,
    stageHeight,
    hdScale,
  };

  // Single Persistent 60fps Full-HD HTML5 Canvas Render Loop (Zero Effect Teardowns During Playback!)
  useEffect(() => {
    let rafId = 0;
    let lastNow = performance.now();
    let liveIntrinsicClock = 0;

    const renderFrame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastNow) / 1000));
      lastNow = now;
      liveIntrinsicClock += dt;

      const s = renderStateRef.current;
      const liveTime =
        s.isPlaying && s.currentTimeRef
          ? s.currentTimeRef.current
          : s.currentTime;

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';

          ctx.clearRect(0, 0, s.stageWidth, s.stageHeight);

          // 1. Base Stage Background Fill (ALWAYS opaque during export so WebM/VP8/VP9 never encodes transparent black alpha!)
          if (s.backgroundConfig.mode === 'paper-white') {
            ctx.fillStyle = '#F8FAFC';
            ctx.fillRect(0, 0, s.stageWidth, s.stageHeight);
          } else if (s.backgroundConfig.mode === 'blueprint-dark') {
            ctx.fillStyle = '#0F172A';
            ctx.fillRect(0, 0, s.stageWidth, s.stageHeight);
          } else if (s.backgroundConfig.mode === 'warm-sketch') {
            ctx.fillStyle = '#18181B';
            ctx.fillRect(0, 0, s.stageWidth, s.stageHeight);
          } else if (s.backgroundConfig.mode === 'grid-board') {
            ctx.fillStyle = '#0B1120';
            ctx.fillRect(0, 0, s.stageWidth, s.stageHeight);
          } else if (s.isExportingVideo) {
            ctx.fillStyle = s.backgroundConfig.customColor || '#0F172A';
            ctx.fillRect(0, 0, s.stageWidth, s.stageHeight);
          }

          // Apply Active Scene Camera Movement Transform (Zoom, Pan, Focus, Tilt)
          let activeCam: CameraClipItem | null = null;
          for (const cam of s.cameraClips) {
            if (liveTime >= cam.startTime && liveTime <= cam.endTime) {
              activeCam = cam;
            }
          }

          ctx.save();
          if (activeCam) {
            const camTf = computeCameraStageTransform(
              activeCam,
              liveTime,
              liveIntrinsicClock,
              s.items,
              s.isPlaying,
              s.stageWidth,
              s.stageHeight,
              s.hdScale
            );
            ctx.translate(
              s.stageWidth / 2 + camTf.panX,
              s.stageHeight / 2 + camTf.panY
            );
            ctx.rotate(camTf.angleRad);
            ctx.scale(camTf.zoom, camTf.zoom);
            ctx.translate(-camTf.focusX, -camTf.focusY);
          }

          // 1B. Render Active Timeline Background Image Clip (if any matches liveTime)
          let activeBg: BackgroundClipItem | null = null;
          for (const clip of s.backgroundClips) {
            if (liveTime >= clip.startTime && liveTime <= clip.endTime) {
              activeBg = clip;
            }
          }

          if (activeBg) {
            const img = bgImageCacheRef.current.get(activeBg.imageUrl);
            if (img && img.complete && img.naturalWidth > 0) {
              ctx.save();
              ctx.globalAlpha = Math.max(0.05, Math.min(1, activeBg.opacity));

              const iw = img.naturalWidth;
              const ih = img.naturalHeight;

              if (activeBg.fitMode === 'stretch') {
                ctx.drawImage(img, 0, 0, s.stageWidth, s.stageHeight);
              } else if (activeBg.fitMode === 'contain') {
                const scale = Math.min(s.stageWidth / iw, s.stageHeight / ih);
                const dw = iw * scale;
                const dh = ih * scale;
                const dx = (s.stageWidth - dw) / 2;
                const dy = (s.stageHeight - dh) / 2;
                ctx.drawImage(img, dx, dy, dw, dh);
              } else {
                const scale = Math.max(s.stageWidth / iw, s.stageHeight / ih);
                const dw = iw * scale;
                const dh = ih * scale;
                const dx = (s.stageWidth - dw) / 2;
                const dy = (s.stageHeight - dh) / 2;
                ctx.drawImage(img, dx, dy, dw, dh);
              }

              ctx.restore();
            }
          }

          // 1C. Render Active Imported Timeline Video Clip (synchronized to playback & scrubbing!)
          let activeVideo: VideoClipItem | null = null;
          for (const vClip of s.videoClips) {
            if (liveTime >= vClip.startTime && liveTime <= vClip.endTime) {
              activeVideo = vClip;
            }
          }

          // Pause any non-active video elements immediately (e.g. inside deleted cut gaps)
          for (const [vidId, vidEl] of videoElementCacheRef.current.entries()) {
            if (!activeVideo || vidId !== activeVideo.id) {
              if (!vidEl.paused) {
                vidEl.pause();
              }
            }
          }

          if (activeVideo) {
            const vidEl = videoElementCacheRef.current.get(activeVideo.id);
            const meta = videoSeekMetaRef.current.get(activeVideo.id) || {
              lastSeekNow: 0,
              lastVolNow: 0,
              lastSnapNow: 0,
              playPending: false,
              mutedFallback: false,
            };
            videoSeekMetaRef.current.set(activeVideo.id, meta);

            if (vidEl && !vidEl.error) {
              const targetSrcTime = Math.max(
                0,
                Math.min(
                  Math.max(0.05, activeVideo.sourceDuration - 0.04),
                  activeVideo.mediaOffset + (liveTime - activeVideo.startTime)
                )
              );
              const liveVol = evaluateClipVolumeAtTime(
                activeVideo.startTime,
                activeVideo.volume,
                activeVideo.muted,
                activeVideo.volumeKeyframes,
                liveTime
              );
              const safeVol = Number.isFinite(liveVol)
                ? Math.max(0, Math.min(1, liveVol))
                : 1;
              // During export, mute the live <video> element because Web Audio mixes its exact automated audio cleanly.
              // CRITICAL: NEVER flip vidEl.muted on liveVol <= 0.005 — volume = 0 already silences cleanly without
              // tearing down Chrome's audio sink or triggering A/V desync stutters & autoplay errors!
              const desiredMuted = Boolean(
                s.isExportingVideo ||
                  s.isMuted ||
                  activeVideo.muted ||
                  meta.mutedFallback
              );
              if (vidEl.muted !== desiredMuted) {
                vidEl.muted = desiredMuted;
              }
              const volDelta = Math.abs(vidEl.volume - safeVol);
              const isBoundaryVol =
                (safeVol === 0 && vidEl.volume > 0) ||
                (safeVol === 1 && vidEl.volume < 1);
              if (
                volDelta >= 0.015 &&
                (now - meta.lastVolNow >= 40 || isBoundaryVol)
              ) {
                meta.lastVolNow = now;
                try {
                  vidEl.volume = safeVol;
                } catch {
                  // ignore transient media volume error
                }
              }

              if (s.isPlaying) {
                // CRITICAL: NEVER seek while vidEl.seeking is true (avoids 60fps seek-abort blackouts & stutter loops!)
                const driftSec = Math.abs(vidEl.currentTime - targetSrcTime);
                const needsLargeJump = driftSec > 1.5 && now - meta.lastSeekNow > 300;
                const needsDriftFix = driftSec > 0.9 && now - meta.lastSeekNow > 1400;
                if (
                  vidEl.readyState >= 1 &&
                  !vidEl.seeking &&
                  (needsLargeJump || needsDriftFix || vidEl.ended)
                ) {
                  meta.lastSeekNow = now;
                  try {
                    vidEl.currentTime = targetSrcTime;
                  } catch {
                    // ignore seek while buffering
                  }
                }
                if (
                  vidEl.paused &&
                  !meta.playPending &&
                  !vidEl.seeking &&
                  vidEl.readyState >= 2
                ) {
                  meta.playPending = true;
                  vidEl
                    .play()
                    .catch(() => {
                      // If Chrome autoplay policy blocks unmuted play after scrubbing, retry muted so video NEVER goes black!
                      if (!vidEl.muted) {
                        meta.mutedFallback = true;
                        vidEl.muted = true;
                        vidEl.play().catch(() => {});
                      }
                    })
                    .finally(() => {
                      meta.playPending = false;
                    });
                }
              } else {
                meta.mutedFallback = false;
                if (!vidEl.paused) {
                  vidEl.pause();
                }
                if (
                  vidEl.readyState >= 1 &&
                  !vidEl.seeking &&
                  Math.abs(vidEl.currentTime - targetSrcTime) > 0.04 &&
                  now - meta.lastSeekNow > 70
                ) {
                  meta.lastSeekNow = now;
                  try {
                    vidEl.currentTime = targetSrcTime;
                  } catch {
                    // ignore
                  }
                }
              }

              const drawVideoSurface = (
                source: CanvasImageSource,
                vw: number,
                vh: number
              ) => {
                ctx.save();
                ctx.globalAlpha = Math.max(
                  0.05,
                  Math.min(1, activeVideo.opacity)
                );
                if (activeVideo.fitMode === 'stretch') {
                  ctx.drawImage(source, 0, 0, s.stageWidth, s.stageHeight);
                } else if (activeVideo.fitMode === 'contain') {
                  const scale = Math.min(s.stageWidth / vw, s.stageHeight / vh);
                  const dw = vw * scale;
                  const dh = vh * scale;
                  const dx = (s.stageWidth - dw) / 2;
                  const dy = (s.stageHeight - dh) / 2;
                  ctx.drawImage(source, dx, dy, dw, dh);
                } else {
                  const scale = Math.max(s.stageWidth / vw, s.stageHeight / vh);
                  const dw = vw * scale;
                  const dh = vh * scale;
                  const dx = (s.stageWidth - dw) / 2;
                  const dy = (s.stageHeight - dh) / 2;
                  ctx.drawImage(source, dx, dy, dw, dh);
                }
                ctx.restore();
              };

              const hasDecodedVideoFrame =
                vidEl.readyState >= 2 &&
                vidEl.videoWidth > 0 &&
                vidEl.videoHeight > 0;

              if (hasDecodedVideoFrame) {
                try {
                  drawVideoSurface(vidEl, vidEl.videoWidth, vidEl.videoHeight);
                } catch {
                  // ignore transient video frame draw error
                }

                // Throttled lightweight snapshot (max 480px every 200ms) so scrubbing/buffering never flashes black
                // without burning GPU readback bandwidth at 60fps!
                if (!vidEl.seeking && now - meta.lastSnapNow >= 200) {
                  meta.lastSnapNow = now;
                  let frameCanvas = lastVideoFrameCacheRef.current.get(
                    activeVideo.id
                  );
                  const targetW = Math.min(480, vidEl.videoWidth);
                  const targetH = Math.max(
                    1,
                    Math.round((targetW / vidEl.videoWidth) * vidEl.videoHeight)
                  );
                  if (
                    !frameCanvas ||
                    frameCanvas.width !== targetW ||
                    frameCanvas.height !== targetH
                  ) {
                    frameCanvas = document.createElement('canvas');
                    frameCanvas.width = targetW;
                    frameCanvas.height = targetH;
                    lastVideoFrameCacheRef.current.set(
                      activeVideo.id,
                      frameCanvas
                    );
                  }
                  const fCtx = frameCanvas.getContext('2d');
                  if (fCtx) {
                    try {
                      fCtx.drawImage(vidEl, 0, 0, targetW, targetH);
                    } catch {
                      // ignore snapshot error
                    }
                  }
                }
              } else {
                // Fallback while browser decodes a seek: draw last cached frame or thumbnail so screen NEVER goes black!
                const cachedFrame = lastVideoFrameCacheRef.current.get(
                  activeVideo.id
                );
                if (cachedFrame && cachedFrame.width > 0) {
                  drawVideoSurface(
                    cachedFrame,
                    cachedFrame.width,
                    cachedFrame.height
                  );
                } else if (activeVideo.thumbnailUrl) {
                  const thumbImg = bgImageCacheRef.current.get(
                    activeVideo.thumbnailUrl
                  );
                  if (
                    thumbImg &&
                    thumbImg.complete &&
                    thumbImg.naturalWidth > 0
                  ) {
                    drawVideoSurface(
                      thumbImg,
                      thumbImg.naturalWidth,
                      thumbImg.naturalHeight
                    );
                  }
                }
              }
            }
          }

          // Optional Sketch Grid ONLY when editing
          if (
            s.backgroundConfig.showSketchGrid &&
            !s.isExportingVideo &&
            !s.isPlaying &&
            !activeBg &&
            !activeVideo
          ) {
            ctx.save();
            ctx.strokeStyle =
              s.backgroundConfig.mode === 'paper-white'
                ? 'rgba(148, 163, 184, 0.22)'
                : 'rgba(148, 163, 184, 0.08)';
            ctx.lineWidth = 1.5;
            const step = 60;
            for (let x = step; x < s.stageWidth; x += step) {
              ctx.beginPath();
              ctx.moveTo(x, 0);
              ctx.lineTo(x, s.stageHeight);
              ctx.stroke();
            }
            for (let y = step; y < s.stageHeight; y += step) {
              ctx.beginPath();
              ctx.moveTo(0, y);
              ctx.lineTo(s.stageWidth, y);
              ctx.stroke();
            }
            ctx.restore();
          }

          // 2. Render each High-Resolution 2D Motion Object (supporting both whole-clip & per-step Vehicle Boarding!)
          const itemById = new Map(s.items.map((it) => [it.instanceId, it]));
          const baseTfCache = new Map<
            string,
            ReturnType<typeof computeItemStageTransform>
          >();

          for (const it of s.items) {
            baseTfCache.set(
              it.instanceId,
              computeItemStageTransform(
                it,
                liveTime,
                s.isPlaying,
                liveIntrinsicClock,
                s.stageWidth,
                s.stageHeight,
                s.hdScale,
                itemById
              )
            );
          }

          // Determine active mount vehicle ID per item at `liveTime` (step-level boarding OR whole-clip mount)
          const activeMountVehByItemId = new Map<string, string>();
          for (const it of s.items) {
            const tf = baseTfCache.get(it.instanceId);
            const targetVehId =
              tf?.activeMountVehicleId || it.vehicleMount?.vehicleInstanceId;
            if (targetVehId && itemById.has(targetVehId) && targetVehId !== it.instanceId) {
              activeMountVehByItemId.set(it.instanceId, targetVehId);
            }
          }

          // Render unmounted objects first, and render currently mounted drivers right after their vehicle
          const mountedByVehicle = new Map<string, CanvasSceneItem[]>();
          const orderedRenderList: CanvasSceneItem[] = [];
          for (const it of s.items) {
            const vehId = activeMountVehByItemId.get(it.instanceId);
            if (vehId) {
              const list = mountedByVehicle.get(vehId) || [];
              list.push(it);
              mountedByVehicle.set(vehId, list);
            }
          }
          for (const it of s.items) {
            if (activeMountVehByItemId.has(it.instanceId)) {
              continue;
            }
            orderedRenderList.push(it);
            const riders = mountedByVehicle.get(it.instanceId);
            if (riders) {
              for (const r of riders) orderedRenderList.push(r);
            }
          }

          for (const item of orderedRenderList) {
            const activeVehId = activeMountVehByItemId.get(item.instanceId);
            const mountedVeh = activeVehId ? itemById.get(activeVehId) : undefined;
            const rawTf = baseTfCache.get(item.instanceId)!;

            let drawX = rawTf.drawX;
            let drawY = rawTf.drawY;
            let scaleX = rawTf.scaleX;
            let scaleY = rawTf.scaleY;
            let totalRotDeg = item.rotation + rawTf.extraRotationDeg;
            let drawFlipX = rawTf.flipX;
            let drawAlpha = rawTf.alpha;
            let intrinsicTime = rawTf.intrinsicTime;
            let isWithinTimestamp = rawTf.isWithinTimestamp;
            let clipLowerBody = false;
            let clipBottomY = 14;

            if (mountedVeh) {
              const vehTf = baseTfCache.get(mountedVeh.instanceId)!;
              const seatProfile = getVehicleSeatProfile(mountedVeh.objectId);
              const effectiveMount =
                item.vehicleMount &&
                item.vehicleMount.vehicleInstanceId === mountedVeh.instanceId
                  ? item.vehicleMount
                  : {
                      vehicleInstanceId: mountedVeh.instanceId,
                      offsetX: seatProfile.offsetX,
                      offsetY: seatProfile.offsetY,
                      driverScale: seatProfile.driverScale,
                      clipLowerBody: seatProfile.clipLowerBody,
                    };
              const synced = computeMountedDriverTransform(
                mountedVeh,
                {
                  drawX: vehTf.drawX,
                  drawY: vehTf.drawY,
                  scaleX: vehTf.scaleX,
                  scaleY: vehTf.scaleY,
                  totalRotationDeg: mountedVeh.rotation + vehTf.extraRotationDeg,
                  flipX: vehTf.flipX,
                  alpha: vehTf.alpha,
                  intrinsicTime: vehTf.intrinsicTime,
                  isWithinTimestamp: vehTf.isWithinTimestamp,
                },
                effectiveMount
              );
              drawX = synced.drawX;
              drawY = synced.drawY;
              scaleX = synced.scaleX;
              scaleY = synced.scaleY;
              totalRotDeg = synced.totalRotationDeg;
              drawFlipX = synced.flipX;
              drawAlpha = synced.alpha;
              intrinsicTime = synced.intrinsicTime;
              isWithinTimestamp = synced.isWithinTimestamp;
              clipLowerBody = synced.clipLowerBody;
              clipBottomY = synced.clipBottomY;
            }

            if ((s.isPlaying || s.isExportingVideo) && !isWithinTimestamp) {
              continue;
            }
            if (
              !s.isPlaying &&
              !s.isExportingVideo &&
              !isWithinTimestamp &&
              !s.showAllWhenPaused
            ) {
              continue;
            }

            const finalAlpha =
              !s.isPlaying && !s.isExportingVideo && !isWithinTimestamp
                ? 0.35
                : drawAlpha;

            ctx.save();
            ctx.globalAlpha = finalAlpha;
            ctx.translate(drawX, drawY);
            ctx.rotate((totalRotDeg * Math.PI) / 180);
            ctx.scale(drawFlipX ? -scaleX : scaleX, scaleY);

            if (clipLowerBody) {
              ctx.beginPath();
              ctx.rect(-140, -160, 280, 160 + clipBottomY);
              ctx.clip();
            }

            const effectiveStroke =
              s.backgroundConfig.mode === 'paper-white' &&
              !activeBg &&
              item.strokeColor.toUpperCase() === '#F8FAFC'
                ? '#0F172A'
                : item.strokeColor;

            // Resolve timeline body action cue (supporting 2-in-1 secondary action & step expression)
            let resolvedBodyAction =
              item.bodyAction || (mountedVeh ? 'driving' : undefined);
            let resolvedSecondaryAction = item.secondaryBodyAction;
            let latestBodyCueExprTime = -1;
            let bodyCueExpr = undefined;
            const bodyCues = item.bodyActionCues;
            if (bodyCues && bodyCues.length > 0) {
              const sortedBodyCues = [...bodyCues].sort(
                (a, b) => a.time - b.time
              );
              for (const cue of sortedBodyCues) {
                if (liveTime >= cue.time - 0.001) {
                  resolvedBodyAction = cue.action;
                  resolvedSecondaryAction = cue.secondaryAction;
                  if (cue.expression) {
                    latestBodyCueExprTime = cue.time;
                    bodyCueExpr = cue.expression;
                  }
                }
              }
            }

            // Resolve timeline expression cue if defined for this timestamp
            let resolvedFaceExpression = item.faceExpression;
            let latestFaceCueTime = -1;
            const cues = item.faceControls?.cues;
            if (cues && cues.length > 0) {
              const sortedCues = [...cues].sort((a, b) => a.time - b.time);
              for (const cue of sortedCues) {
                if (liveTime >= cue.time - 0.001) {
                  resolvedFaceExpression = cue.expression;
                  latestFaceCueTime = cue.time;
                }
              }
            }
            if (bodyCueExpr && latestBodyCueExprTime >= latestFaceCueTime) {
              resolvedFaceExpression = bodyCueExpr;
            }

            if (item.customImageUrl) {
              let customImg = customImageCacheRef.current.get(item.customImageUrl);
              if (!customImg) {
                customImg = new Image();
                if (
                  item.customImageUrl.startsWith('http://') ||
                  item.customImageUrl.startsWith('https://')
                ) {
                  customImg.crossOrigin = 'anonymous';
                }
                customImg.src = item.customImageUrl;
                customImageCacheRef.current.set(item.customImageUrl, customImg);
              }
              if (customImg.complete && customImg.naturalWidth > 0) {
                const iw = customImg.naturalWidth;
                const ih = customImg.naturalHeight;
                const maxBox = 200;
                const fit = maxBox / Math.max(iw, ih);
                const dw = iw * fit;
                const dh = ih * fit;
                ctx.drawImage(customImg, -dw / 2, -dh / 2, dw, dh);
              }
            } else {
              draw2DMotionObject({
                ctx,
                objectId: item.objectId,
                t: intrinsicTime,
                strokeColor: effectiveStroke,
                accentColor: item.accentColor,
                strokeWidth: item.strokeWidth,
                sketchStyle: item.sketchStyle,
                faceExpression: resolvedFaceExpression,
                faceControls: item.faceControls,
                stickmanBuild: item.stickmanBuild,
                bodyAction: resolvedBodyAction,
                secondaryBodyAction: resolvedSecondaryAction,
                characterRenderStyle: item.characterRenderStyle,
                stickmanWardrobe: item.stickmanWardrobe,
              });
            }

            ctx.restore();

            // 3. Draw Clean Resize & Rotate Bounding Box ONLY when paused & not exporting
            if (
              !s.isPlaying &&
              !s.isExportingVideo &&
              (item.instanceId === s.selectedInstanceId ||
                item.instanceId === s.hoveredInstanceId)
            ) {
              const isHoverOnly =
                item.instanceId === s.hoveredInstanceId &&
                item.instanceId !== s.selectedInstanceId;
              ctx.save();
              ctx.translate(drawX, drawY);
              ctx.rotate((totalRotDeg * Math.PI) / 180);

              let boxHalfW: number;
              let boxHalfH: number;
              if (mountedVeh) {
                const r = Math.max(24 * s.hdScale, 44 * scaleX);
                boxHalfW = r;
                boxHalfH = r;
              } else if (item.customImageUrl) {
                const cached = customImageCacheRef.current.get(item.customImageUrl);
                const aspect =
                  cached && cached.complete && cached.naturalWidth > 0 && cached.naturalHeight > 0
                    ? cached.naturalWidth / cached.naturalHeight
                    : item.customImageAspect && item.customImageAspect > 0
                      ? item.customImageAspect
                      : 1;
                const maxBox = 200;
                const dw = aspect >= 1 ? maxBox : maxBox * aspect;
                const dh = aspect >= 1 ? maxBox / aspect : maxBox;
                boxHalfW = (dw / 2) * item.scale * s.hdScale;
                boxHalfH = (dh / 2) * item.scale * s.hdScale;
              } else {
                const r = 72 * item.scale * s.hdScale;
                boxHalfW = r;
                boxHalfH = r;
              }

              const rotStemLen = 34 * s.hdScale;

              ctx.strokeStyle = isHoverOnly ? '#38BDF8' : '#F59E0B';
              ctx.lineWidth = 2 * s.hdScale;
              ctx.setLineDash([8 * s.hdScale * 0.6, 6 * s.hdScale * 0.6]);
              ctx.strokeRect(
                -boxHalfW,
                -boxHalfH,
                boxHalfW * 2,
                boxHalfH * 2
              );
              ctx.setLineDash([]);

              if (!isHoverOnly) {
                // Top Rotation Stem & Circular Drag-to-Rotate Handle
                ctx.strokeStyle = '#38BDF8';
                ctx.lineWidth = 2 * s.hdScale;
                ctx.beginPath();
                ctx.moveTo(0, -boxHalfH);
                ctx.lineTo(0, -boxHalfH - rotStemLen);
                ctx.stroke();

                const rotRadius = 9 * s.hdScale;
                ctx.fillStyle = '#0F172A';
                ctx.strokeStyle = '#38BDF8';
                ctx.lineWidth = 2.2 * s.hdScale;
                ctx.beginPath();
                ctx.arc(0, -boxHalfH - rotStemLen, rotRadius, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();

                // Inner curved rotation icon inside the top handle
                ctx.strokeStyle = '#38BDF8';
                ctx.lineWidth = 1.6 * s.hdScale;
                ctx.beginPath();
                ctx.arc(
                  0,
                  -boxHalfH - rotStemLen,
                  4.5 * s.hdScale,
                  -Math.PI * 0.75,
                  Math.PI * 0.5
                );
                ctx.stroke();

                // 4 Interactive Corner Resize Handles
                const cornerRadius = 7 * s.hdScale;
                const corners = [
                  [-boxHalfW, -boxHalfH],
                  [boxHalfW, -boxHalfH],
                  [-boxHalfW, boxHalfH],
                  [boxHalfW, boxHalfH],
                ];
                for (const [cx, cy] of corners) {
                  ctx.fillStyle = '#0F172A';
                  ctx.strokeStyle = '#F59E0B';
                  ctx.lineWidth = 2.2 * s.hdScale;
                  ctx.beginPath();
                  ctx.arc(cx, cy, cornerRadius, 0, Math.PI * 2);
                  ctx.fill();
                  ctx.stroke();
                }
              }

              ctx.restore();
            }
          }

          ctx.restore();
        }
      }
      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, [canvasRef]);

  // Convert client mouse position to normalized and stage pixel coordinates (unclamped for free resize/move)
  const getRawStageCoords = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return {
        normX: 0.5,
        normY: 0.5,
        stageX: stageWidth / 2,
        stageY: stageHeight / 2,
      };
    }
    const rect = canvas.getBoundingClientRect();
    const normX = (clientX - rect.left) / rect.width;
    const normY = (clientY - rect.top) / rect.height;
    return {
      normX,
      normY,
      stageX: normX * stageWidth,
      stageY: normY * stageHeight,
    };
  };

  // Clamped drop coordinates so newly dragged objects always land inside the visible stage
  const getDropStageCoords = (clientX: number, clientY: number) => {
    const raw = getRawStageCoords(clientX, clientY);
    const normX = Math.max(0.04, Math.min(0.96, raw.normX));
    const normY = Math.max(0.04, Math.min(0.96, raw.normY));
    return {
      normX,
      normY,
      stageX: normX * stageWidth,
      stageY: normY * stageHeight,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const { stageX, stageY } = getRawStageCoords(e.clientX, e.clientY);

    // 1. Check if user grabbed the Top ROTATE Handle or one of the 4 Corner RESIZE handles
    if (selectedItem) {
      const selTf = computeItemStageTransform(
        selectedItem,
        currentTime,
        false,
        0,
        stageWidth,
        stageHeight,
        hdScale
      );
      const ix = selTf.drawX;
      const iy = selTf.drawY;
      const { halfW: boxHalfW, halfH: boxHalfH } = getCustomElementHalfExtents(
        selectedItem,
        hdScale
      );
      const rotStemLen = 34 * hdScale;
      const rad = (selectedItem.rotation * Math.PI) / 180;
      const cosR = Math.cos(rad);
      const sinR = Math.sin(rad);

      // Top Rotation Handle in stage coordinates (local: (0, -boxHalfH - rotStemLen))
      const rotDistFromCenter = boxHalfH + rotStemLen;
      const rotHandleX = ix + sinR * rotDistFromCenter;
      const rotHandleY = iy - cosR * rotDistFromCenter;

      if (Math.hypot(stageX - rotHandleX, stageY - rotHandleY) <= 24 * hdScale) {
        interactionRef.current = {
          mode: 'rotate',
          instanceId: selectedItem.instanceId,
          centerX: ix,
          centerY: iy,
        };
        e.currentTarget.setPointerCapture(e.pointerId);
        return;
      }

      // 4 Rotated Corner Resize Handles
      const localCorners = [
        [-boxHalfW, -boxHalfH],
        [boxHalfW, -boxHalfH],
        [-boxHalfW, boxHalfH],
        [boxHalfW, boxHalfH],
      ];
      for (const [lx, ly] of localCorners) {
        const cx = ix + lx * cosR - ly * sinR;
        const cy = iy + lx * sinR + ly * cosR;
        const distToCorner = Math.hypot(stageX - cx, stageY - cy);
        if (distToCorner <= 22 * hdScale) {
          const initialDist = Math.max(20 * hdScale, Math.hypot(stageX - ix, stageY - iy));
          interactionRef.current = {
            mode: 'resize',
            instanceId: selectedItem.instanceId,
            centerX: ix,
            centerY: iy,
            initialDist,
            initialScale: selectedItem.scale,
          };
          e.currentTarget.setPointerCapture(e.pointerId);
          return;
        }
      }
    }

    // 2. Otherwise check hit test on rendered object body (including mounted drivers) to select & move smoothly
    const itemById = new Map(items.map((it) => [it.instanceId, it]));
    for (let i = items.length - 1; i >= 0; i--) {
      const item = items[i];
      const mountedVeh = item.vehicleMount
        ? itemById.get(item.vehicleMount.vehicleInstanceId)
        : undefined;
      const effItem = mountedVeh || item;
      const isVisible =
        showAllWhenPaused ||
        (currentTime >= effItem.startTime && currentTime <= effItem.endTime);
      if (!isVisible) continue;

      let ix: number;
      let iy: number;
      let hitHalfW: number;
      let hitHalfH: number;

      if (mountedVeh && item.vehicleMount) {
        const vTf = computeItemStageTransform(
          mountedVeh,
          currentTime,
          false,
          0,
          stageWidth,
          stageHeight,
          hdScale
        );
        const synced = computeMountedDriverTransform(
          mountedVeh,
          {
            drawX: vTf.drawX,
            drawY: vTf.drawY,
            scaleX: vTf.scaleX,
            scaleY: vTf.scaleY,
            totalRotationDeg: mountedVeh.rotation + vTf.extraRotationDeg,
            flipX: vTf.flipX,
            alpha: vTf.alpha,
            intrinsicTime: 0,
            isWithinTimestamp: vTf.isWithinTimestamp,
          },
          item.vehicleMount
        );
        ix = synced.drawX;
        iy = synced.drawY;
        const r = Math.max(24 * hdScale, 42 * synced.scaleX);
        hitHalfW = r;
        hitHalfH = r;
      } else {
        const itemTf = computeItemStageTransform(
          item,
          currentTime,
          false,
          0,
          stageWidth,
          stageHeight,
          hdScale
        );
        ix = itemTf.drawX;
        iy = itemTf.drawY;
        const extents = getCustomElementHalfExtents(item, hdScale);
        hitHalfW = Math.max(28 * hdScale, extents.halfW);
        hitHalfH = Math.max(28 * hdScale, extents.halfH);
      }

      if (
        Math.abs(stageX - ix) <= hitHalfW &&
        Math.abs(stageY - iy) <= hitHalfH
      ) {
        if (e.altKey || e.ctrlKey) {
          onDuplicateItem(item.instanceId, 1, 'parallel');
          return;
        }
        onSelectInstance(item.instanceId);
        // Dragging a mounted driver smoothly moves its parent vehicle + driver together!
        const dragTarget = mountedVeh || item;
        interactionRef.current = {
          mode: 'move',
          instanceId: dragTarget.instanceId,
          startStageX: stageX,
          startStageY: stageY,
          initialItemX: dragTarget.x,
          initialItemY: dragTarget.y,
        };
        e.currentTarget.setPointerCapture(e.pointerId);
        return;
      }
    }

    onSelectInstance(null);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const { stageX, stageY } = getRawStageCoords(e.clientX, e.clientY);

    if (!interactionRef.current) {
      if (!isPlaying) {
        let foundHover: string | null = null;
        for (let i = items.length - 1; i >= 0; i--) {
          const item = items[i];
          const isVisible =
            showAllWhenPaused ||
            (currentTime >= item.startTime && currentTime <= item.endTime);
          if (!isVisible) continue;
          const itemTf = computeItemStageTransform(
            item,
            currentTime,
            false,
            0,
            stageWidth,
            stageHeight,
            hdScale
          );
          const ix = itemTf.drawX;
          const iy = itemTf.drawY;
          const extents = getCustomElementHalfExtents(item, hdScale);
          const hitHalfW = Math.max(28 * hdScale, extents.halfW);
          const hitHalfH = Math.max(28 * hdScale, extents.halfH);
          if (
            Math.abs(stageX - ix) <= hitHalfW &&
            Math.abs(stageY - iy) <= hitHalfH
          ) {
            foundHover = item.instanceId;
            break;
          }
        }
        if (foundHover !== hoveredInstanceId) {
          setHoveredInstanceId(foundHover);
        }
      }
      return;
    }

    if (interactionRef.current.mode === 'rotate') {
      const { instanceId, centerX, centerY } = interactionRef.current;
      const rawDeg =
        (Math.atan2(stageY - centerY, stageX - centerX) * 180) / Math.PI + 90;
      const normalizedDeg = ((Math.round(rawDeg) % 360) + 360) % 360;
      onUpdateItem(instanceId, {
        rotation: normalizedDeg,
      });
    } else if (interactionRef.current.mode === 'resize') {
      const { instanceId, centerX, centerY, initialDist, initialScale } =
        interactionRef.current;
      const currentDist = Math.max(
        10,
        Math.hypot(stageX - centerX, stageY - centerY)
      );
      const nextScale = Math.max(
        0.05,
        Math.min(25.0, initialScale * (currentDist / initialDist))
      );
      onUpdateItem(instanceId, {
        scale: Number(nextScale.toFixed(2)),
      });
    } else {
      const deltaNormX = (stageX - interactionRef.current.startStageX) / stageWidth;
      const deltaNormY = (stageY - interactionRef.current.startStageY) / stageHeight;
      const newNormX = Math.max(
        -0.4,
        Math.min(1.4, interactionRef.current.initialItemX + deltaNormX)
      );
      const newNormY = Math.max(
        -0.4,
        Math.min(1.4, interactionRef.current.initialItemY + deltaNormY)
      );
      onUpdateItem(interactionRef.current.instanceId, {
        x: Number(newNormX.toFixed(3)),
        y: Number(newNormY.toFixed(3)),
      });
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (interactionRef.current) {
      interactionRef.current = null;
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  // Mouse wheel over canvas scales the currently selected object proportionally (5% to 2500%)
  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    if (!selectedItem || isPlaying) return;
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.1 : 0.9;
    const nextScale = Math.max(
      0.05,
      Math.min(25.0, Number((selectedItem.scale * factor).toFixed(2)))
    );
    onUpdateItem(selectedItem.instanceId, { scale: nextScale });
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
    if (!isDragOverStage) setIsDragOverStage(true);
  };

  const handleDragLeave = () => {
    setIsDragOverStage(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOverStage(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const allFiles = Array.from(e.dataTransfer.files);
      const videoFiles = allFiles.filter(
        (file) =>
          file.type.startsWith('video/') ||
          /\.(mp4|webm|mov|m4v|ogv|mkv)$/i.test(file.name)
      );
      if (videoFiles.length > 0 && onDropVideoFile) {
        onDropVideoFile(videoFiles);
        return;
      }

      if (onDropImageElementFile) {
        const imageFiles = allFiles.filter(
          (file) =>
            file.type.startsWith('image/') ||
            /\.(png|jpe?g|webp|svg|gif|bmp|avif)$/i.test(file.name)
        );
        if (imageFiles.length > 0) {
          const { normX, normY } = getDropStageCoords(e.clientX, e.clientY);
          imageFiles.forEach((file, idx) => {
            const dropX = Math.max(0.08, Math.min(0.92, normX + idx * 0.03));
            const dropY = Math.max(0.08, Math.min(0.92, normY + idx * 0.03));
            onDropImageElementFile(file, Number(dropX.toFixed(3)), Number(dropY.toFixed(3)));
          });
          return;
        }
      }
    }

    const objectId = e.dataTransfer.getData('application/x-sketchmotion-object');
    if (!objectId) return;
    const { normX, normY } = getDropStageCoords(e.clientX, e.clientY);
    onDropNewObject(objectId, Number(normX.toFixed(3)), Number(normY.toFixed(3)));
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className="relative flex-1 flex flex-col items-center justify-center p-4 bg-[#080C14] overflow-hidden select-none"
    >
      {/* Floating Quick Size, Rotate & Color/Outline Bar for Selected Object */}
      {selectedItem && !isPlaying && !isExportingVideo && (
        <div className="mb-2.5 px-3 py-1.5 rounded-lg bg-slate-900/95 border border-slate-700/80 flex items-center flex-wrap gap-2.5 shadow-lg z-10">
          {/* Size Controls (5% – 2500%) */}
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-medium text-amber-300">
              {t('Size:', 'سائز:')}
            </span>
            <button
              onClick={() =>
                onUpdateItem(selectedItem.instanceId, {
                  scale: Math.max(
                    0.05,
                    Number((selectedItem.scale / 1.15).toFixed(2))
                  ),
                })
              }
              title={t('Smaller', 'چھوٹا کریں')}
              className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>

            <input
              type="range"
              min={0.05}
              max={12.0}
              step={0.05}
              value={Math.min(12.0, selectedItem.scale)}
              onChange={(e) =>
                onUpdateItem(selectedItem.instanceId, {
                  scale: Number(e.target.value),
                })
              }
              className="w-20 accent-amber-400 cursor-pointer"
            />

            <button
              onClick={() =>
                onUpdateItem(selectedItem.instanceId, {
                  scale: Math.min(
                    25.0,
                    Number((selectedItem.scale * 1.15).toFixed(2))
                  ),
                })
              }
              title={t('Larger', 'بڑا کریں')}
              className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>

            <input
              type="number"
              min={5}
              max={2500}
              step={10}
              value={Math.round(selectedItem.scale * 100)}
              onChange={(e) => {
                const pct = Math.max(
                  5,
                  Math.min(2500, Number(e.target.value) || 100)
                );
                onUpdateItem(selectedItem.instanceId, {
                  scale: Number((pct / 100).toFixed(2)),
                });
              }}
              className="w-14 px-1 py-0.5 rounded bg-slate-800 border border-amber-500/40 font-mono text-xs text-white tabular-nums text-right focus:outline-none focus:border-amber-400"
            />
            <span className="text-[11px] font-mono text-slate-400">%</span>
          </div>

          <div className="h-4 w-[1px] bg-slate-700" />

          {/* Rotation Controls */}
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-medium text-sky-300">
              {t('Rotate:', 'روٹیٹ:')}
            </span>
            <button
              onClick={() =>
                onUpdateItem(selectedItem.instanceId, {
                  rotation: (((selectedItem.rotation - 15) % 360) + 360) % 360,
                })
              }
              title={t('Rotate Left -15°', 'بائیں گھمائیں -15°')}
              className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-sky-300 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            <input
              type="range"
              min={0}
              max={360}
              step={1}
              value={((selectedItem.rotation % 360) + 360) % 360}
              onChange={(e) =>
                onUpdateItem(selectedItem.instanceId, {
                  rotation: Number(e.target.value),
                })
              }
              className="w-20 accent-sky-400 cursor-pointer"
            />

            <button
              onClick={() =>
                onUpdateItem(selectedItem.instanceId, {
                  rotation: (((selectedItem.rotation + 15) % 360) + 360) % 360,
                })
              }
              title={t('Rotate Right +15°', 'دائیں گھمائیں +15°')}
              className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-sky-300 cursor-pointer"
            >
              <RotateCw className="w-3.5 h-3.5" />
            </button>

            <span className="font-mono text-xs text-sky-200 tabular-nums w-9 text-right">
              {Math.round(((selectedItem.rotation % 360) + 360) % 360)}°
            </span>

            {selectedItem.rotation !== 0 && (
              <button
                onClick={() =>
                  onUpdateItem(selectedItem.instanceId, { rotation: 0 })
                }
                title={t('Reset Rotation to 0°', 'روٹیشن 0° کریں')}
                className="px-1.5 py-0.5 rounded bg-slate-800 hover:bg-sky-500 hover:text-slate-950 text-[10px] font-mono text-sky-300 cursor-pointer"
              >
                0°
              </button>
            )}
          </div>

          <div className="h-4 w-[1px] bg-slate-700" />

          {/* Quick Body Action + Realistic/Stickman Switch for Stickmen */}
          {isStickmanObjectId(selectedItem.objectId) && (
            <>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-medium text-sky-300">
                  {t('Pose/Motion:', 'موشن:')}
                </span>
                <select
                  value={selectedItem.bodyAction || ''}
                  onChange={(e) =>
                    onUpdateItem(selectedItem.instanceId, {
                      bodyAction: (e.target.value || undefined) as
                        | StickmanAction
                        | undefined,
                    })
                  }
                  className="px-2 py-1 rounded bg-slate-800 border border-sky-500/40 text-xs text-sky-100 font-medium cursor-pointer focus:outline-none focus:border-sky-400"
                >
                  <option value="">{t('Default Pose', 'ڈیفالٹ پوز')}</option>
                  {STICKMAN_BODY_ACTIONS.map((actMeta) => (
                    <option key={actMeta.id} value={actMeta.id}>
                      {actMeta.emoji}{' '}
                      {isUrdu ? actMeta.urdu : actMeta.label}
                    </option>
                  ))}
                </select>

                <button
                  onClick={() =>
                    onUpdateItem(selectedItem.instanceId, {
                      characterRenderStyle:
                        selectedItem.characterRenderStyle === 'realistic'
                          ? 'stickman'
                          : 'realistic',
                    })
                  }
                  title={t(
                    'Switch between Stickman and Realistic look',
                    'اسٹک مین اور ریئلسٹک انداز تبدیل کریں'
                  )}
                  className={`px-2 py-1 rounded text-xs font-semibold border cursor-pointer transition-colors ${
                    selectedItem.characterRenderStyle === 'realistic'
                      ? 'bg-amber-500 text-slate-950 border-amber-300'
                      : 'bg-slate-800 text-slate-200 border-slate-700 hover:border-amber-400'
                  }`}
                >
                  {selectedItem.characterRenderStyle === 'realistic'
                    ? t('🧑 Realistic', '🧑 ریئلسٹک')
                    : t('🤍 Stickman', '🤍 اسٹک مین')}
                </button>
              </div>
              <div className="h-4 w-[1px] bg-slate-700" />
            </>
          )}

          {/* Quick Vehicle + Driver "Drive Together" Pairing Controls right on Canvas */}
          {onMountDriverToVehicle &&
            onDismountDriver &&
            onQuickPairWithNew &&
            (isVehicleObjectId(selectedItem.objectId) ||
              isDriverCharacterObjectId(selectedItem.objectId)) && (() => {
              const isSelVehicle = isVehicleObjectId(selectedItem.objectId);
              const stageVehicles = items.filter((it) =>
                isVehicleObjectId(it.objectId)
              );
              const stageDrivers = items.filter((it) =>
                isDriverCharacterObjectId(it.objectId)
              );
              const mountedDriverOfVeh = isSelVehicle
                ? items.find(
                    (it) =>
                      it.vehicleMount?.vehicleInstanceId ===
                      selectedItem.instanceId
                  )
                : null;
              const mountedVehOfDriver =
                !isSelVehicle && selectedItem.vehicleMount
                  ? items.find(
                      (it) =>
                        it.instanceId ===
                        selectedItem.vehicleMount?.vehicleInstanceId
                    )
                  : null;

              return (
                <>
                  <div className="flex items-center gap-1.5">
                    <Car className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    {isSelVehicle ? (
                      mountedDriverOfVeh ? (
                        <>
                          <span className="text-xs font-medium text-emerald-300 whitespace-nowrap">
                            {t('Driver:', 'ڈرائیور:')}{' '}
                            {isUrdu
                              ? mountedDriverOfVeh.urduLabel
                              : mountedDriverOfVeh.label}
                          </span>
                          <button
                            onClick={() =>
                              onDismountDriver(mountedDriverOfVeh.instanceId)
                            }
                            className="flex items-center gap-1 px-2 py-1 rounded bg-slate-800 hover:bg-rose-700 text-slate-200 hover:text-white text-[11px] font-medium cursor-pointer"
                            title={t('Dismount Driver', 'ڈرائیور اتاریں')}
                          >
                            <Unlink2 className="w-3 h-3" />
                            <span>{t('Dismount', 'الگ کریں')}</span>
                          </button>
                        </>
                      ) : stageDrivers.length > 0 ? (
                        <select
                          value=""
                          onChange={(e) => {
                            if (e.target.value === '__new__') {
                              onQuickPairWithNew(selectedItem.instanceId);
                            } else if (e.target.value) {
                              onMountDriverToVehicle(
                                e.target.value,
                                selectedItem.instanceId
                              );
                            }
                          }}
                          className="px-2 py-1 rounded bg-amber-500/20 border border-amber-400/50 text-xs text-amber-200 font-semibold cursor-pointer"
                        >
                          <option value="" className="bg-slate-900 text-white">
                            {t(
                              'Drive Together: Pick Driver...',
                              'ساتھ چلائیں: ڈرائیور منتخب کریں...'
                            )}
                          </option>
                          {stageDrivers.map((d) => (
                            <option
                              key={d.instanceId}
                              value={d.instanceId}
                              className="bg-slate-900 text-white"
                            >
                              {isUrdu ? d.urduLabel : d.label}
                            </option>
                          ))}
                          <option
                            value="__new__"
                            className="bg-slate-900 text-emerald-300"
                          >
                            {t(
                              '+ Add New Stickman Driver',
                              '+ نیا اسٹک مین ڈرائیور ایڈ کریں'
                            )}
                          </option>
                        </select>
                      ) : (
                        <button
                          onClick={() =>
                            onQuickPairWithNew(selectedItem.instanceId)
                          }
                          className="px-2.5 py-1 rounded bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/50 text-amber-200 text-xs font-semibold cursor-pointer whitespace-nowrap"
                        >
                          {t(
                            '+ Add Driver & Drive Together',
                            '+ ڈرائیور بٹھائیں اور ساتھ چلائیں'
                          )}
                        </button>
                      )
                    ) : mountedVehOfDriver ? (
                      <>
                        <span className="text-xs font-medium text-emerald-300 whitespace-nowrap">
                          {t('Driving:', 'چلا رہا ہے:')}{' '}
                          {isUrdu
                            ? mountedVehOfDriver.urduLabel
                            : mountedVehOfDriver.label}
                        </span>
                        <button
                          onClick={() =>
                            onDismountDriver(selectedItem.instanceId)
                          }
                          className="flex items-center gap-1 px-2 py-1 rounded bg-slate-800 hover:bg-rose-700 text-slate-200 hover:text-white text-[11px] font-medium cursor-pointer"
                        >
                          <Unlink2 className="w-3 h-3" />
                          <span>{t('Dismount', 'اتاریں')}</span>
                        </button>
                      </>
                    ) : stageVehicles.length > 0 ? (
                      <select
                        value=""
                        onChange={(e) => {
                          if (e.target.value === '__new__') {
                            onQuickPairWithNew(selectedItem.instanceId);
                          } else if (e.target.value) {
                            onMountDriverToVehicle(
                              selectedItem.instanceId,
                              e.target.value
                            );
                          }
                        }}
                        className="px-2 py-1 rounded bg-amber-500/20 border border-amber-400/50 text-xs text-amber-200 font-semibold cursor-pointer"
                      >
                        <option value="" className="bg-slate-900 text-white">
                          {t(
                            'Drive Vehicle Together...',
                            'گاڑی ساتھ چلائیں...'
                          )}
                        </option>
                        {stageVehicles.map((v) => (
                          <option
                            key={v.instanceId}
                            value={v.instanceId}
                            className="bg-slate-900 text-white"
                          >
                            {isUrdu ? v.urduLabel : v.label}
                          </option>
                        ))}
                        <option
                          value="__new__"
                          className="bg-slate-900 text-emerald-300"
                        >
                          {t(
                            '+ Add New Car & Drive',
                            '+ نئی کار ایڈ کر کے چلائیں'
                          )}
                        </option>
                      </select>
                    ) : (
                      <button
                        onClick={() =>
                          onQuickPairWithNew(selectedItem.instanceId)
                        }
                        className="px-2.5 py-1 rounded bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/50 text-amber-200 text-xs font-semibold cursor-pointer whitespace-nowrap"
                      >
                        {t('+ Drive Car Together', '+ کار کے ساتھ چلائیں')}
                      </button>
                    )}
                  </div>
                  <div className="h-4 w-[1px] bg-slate-700" />
                </>
              );
            })()}

          {/* Quick Per-Copy Movement Selector */}
          <div className="flex items-center gap-1.5">
            <MoveRight className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span className="text-xs font-medium text-emerald-300">
              {t('Movement:', 'حرکت:')}
            </span>
            <select
              value={selectedItem.motionPreset}
              onChange={(e) =>
                onUpdateItem(selectedItem.instanceId, {
                  motionPreset: e.target.value as MotionPreset,
                })
              }
              className="px-2 py-1 rounded bg-slate-800 border border-slate-700 text-xs text-white font-medium cursor-pointer focus:outline-none focus:border-emerald-400"
            >
              <option value="stationary">
                {t('In-Place', 'اپنی جگہ حرکت')}
              </option>
              <option value="move-right">
                {t('Move Right →', 'بائیں سے دائیں →')}
              </option>
              <option value="move-left">
                {t('← Move Left', '← دائیں سے بائیں')}
              </option>
              <option value="float-up">
                {t('Float Up ↑', 'نیچے سے اوپر ↑')}
              </option>
              <option value="bounce-in">
                {t('Bounce & Hop', 'اچھلنا')}
              </option>
              <option value="orbit-pulse">
                {t('Orbit Circle', 'دائرے میں حرکت')}
              </option>
            </select>
          </div>

          <div className="h-4 w-[1px] bg-slate-700" />

          {/* Multi-Copy Creation Buttons (+1 Copy & +3 Copies) */}
          <div className="flex items-center gap-1.5">
            <button
              onClick={() =>
                onDuplicateItem(selectedItem.instanceId, 1, 'parallel')
              }
              title={t(
                'Duplicate 1 Copy on Canvas',
                'اس آبجیکٹ کی ایک اور کاپی بنائیں'
              )}
              className="flex items-center gap-1 px-2.5 py-1 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold cursor-pointer transition-colors"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{t('+1 Copy', '+1 کاپی')}</span>
            </button>

            <button
              onClick={() =>
                onDuplicateItem(selectedItem.instanceId, 3, 'parallel')
              }
              title={t(
                'Create 3 Copies on Canvas at Once',
                'ایک ساتھ 3 کاپیاں بنائیں'
              )}
              className="flex items-center gap-1 px-2.5 py-1 rounded bg-indigo-500/25 hover:bg-indigo-500/40 border border-indigo-400/50 text-indigo-200 text-xs font-semibold cursor-pointer transition-colors"
            >
              <CopyPlus className="w-3.5 h-3.5 text-indigo-300" />
              <span>{t('+3 Copies', '+3 کاپیاں')}</span>
            </button>
          </div>

          <div className="h-4 w-[1px] bg-slate-700" />

          {/* Quick Toggle: Colored vs No-Color Outline */}
          <button
            onClick={() =>
              onUpdateItem(selectedItem.instanceId, {
                sketchStyle:
                  selectedItem.sketchStyle === 'outline-only'
                    ? 'color-filled'
                    : 'outline-only',
              })
            }
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium cursor-pointer transition-colors ${
              selectedItem.sketchStyle === 'color-filled'
                ? 'bg-emerald-500/20 border border-emerald-500/50 text-emerald-300'
                : 'bg-slate-800 border border-slate-700 text-slate-300'
            }`}
          >
            <Palette className="w-3.5 h-3.5" />
            <span>
              {selectedItem.sketchStyle === 'outline-only'
                ? t('No Color', 'بغیر کلر')
                : t('Colored', 'رنگین')}
            </span>
          </button>

          <button
            onClick={() => onDeleteItem(selectedItem.instanceId)}
            title={t('Delete Selected Copy', 'منتخب شدہ کاپی حذف کریں')}
            className="p-1 rounded bg-rose-950/60 hover:bg-rose-600 text-rose-300 hover:text-white cursor-pointer transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Aspect Ratio Stage Container */}
      <div
        className={`relative flex items-center justify-center transition-all duration-200 rounded-lg overflow-hidden shadow-2xl border ${
          isDragOverStage
            ? 'border-amber-400 ring-2 ring-amber-400/40'
            : 'border-slate-800'
        } ${
          backgroundConfig.mode === 'transparent'
            ? 'canvas-checkerboard-dark'
            : ''
        } ${
          aspectRatio === '9:16'
            ? 'h-full max-h-[390px] aspect-[9/16]'
            : aspectRatio === '1:1'
              ? 'h-full max-h-[390px] aspect-square'
              : 'w-full max-w-[700px] aspect-video'
        }`}
      >
        <canvas
          ref={canvasRef}
          width={stageWidth}
          height={stageHeight}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={() => setHoveredInstanceId(null)}
          onWheel={handleWheel}
          className="w-full h-full cursor-grab active:cursor-grabbing touch-none"
        />

        {/* Active Camera Movement Status Badge (Editor-Only, Never Exported) */}
        {activeCameraClip && !isExportingVideo && (
          <div className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-md bg-slate-950/85 border border-rose-500/50 text-rose-200 text-[11px] font-medium flex items-center gap-1.5 pointer-events-none shadow-lg">
            <Video className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
            <span>
              {t('Camera:', 'کیمرہ:')}{' '}
              {isUrdu ? activeCameraClip.urduName : activeCameraClip.name}
            </span>
          </div>
        )}

        {/* Drop Overlay Feedback */}
        {isDragOverStage && (
          <div className="absolute inset-0 bg-amber-500/10 backdrop-blur-[1px] flex items-center justify-center pointer-events-none">
            <div className="px-4 py-2 rounded-md bg-slate-950/90 border border-amber-400/60 text-amber-200 text-xs font-medium">
              {t(
                'Drop 2D Object or Background Image Here',
                '2D آبجیکٹ یا بیک گراؤنڈ امیج یہاں چھوڑیں'
              )}
            </div>
          </div>
        )}

        {/* Hidden DOM host for active video elements so Chrome's video decoder stays active during playback & export */}
        <div
          ref={videoHostRef}
          aria-hidden="true"
          className="absolute bottom-0 right-0 w-1 h-1 opacity-[0.001] pointer-events-none overflow-hidden"
        />

        {/* Empty Canvas Guidance */}
        {items.length === 0 &&
          backgroundClips.length === 0 &&
          videoClips.length === 0 &&
          !isDragOverStage && (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center pointer-events-none">
              <p className="text-sm font-medium text-slate-300 mb-1">
                {t(
                  'Canvas is empty — Drag or click any 2D Object from the left panel',
                  'کینوس خالی ہے — بائیں پینل سے کوئی بھی 2D آبجیکٹ کلک یا ڈریگ کریں'
                )}
              </p>
              <p className="text-xs text-slate-400">
                {t(
                  'Add stickmen, vehicles, clocks, props, or backgrounds to start animating',
                  'اینیمیشن شروع کرنے کے لیے اسٹک مین، گاڑی، گھڑی یا بیک گراؤنڈ شامل کریں'
                )}
              </p>
            </div>
          )}
      </div>
    </div>
  );
};
