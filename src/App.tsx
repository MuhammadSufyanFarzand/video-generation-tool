/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Download,
  Eye,
  EyeOff,
  Trash2,
  CheckCircle2,
  Loader2,
  Image as ImageIcon,
  Camera,
  Smile,
  GitBranch,
  Car,
  Layers,
  Save,
  FolderOpen,
  ImagePlus,
  X,
} from 'lucide-react';
import { MOTION_OBJECTS_CATALOG } from './data/motionObjectsCatalog';
import {
  createDemoVoiceoverTrack,
  decodeAudioFileToTrack,
} from './engine/audioWaveformUtils';
import {
  exportProjectToJsonFile,
  importProjectFromJsonFile,
  sanitizeProjectFileName,
} from './engine/projectSerializer';
import {
  createDefaultVehicleMount,
  isDriverCharacterObjectId,
  isVehicleObjectId,
} from './engine/vehicleDriverSync';
import { InspectorPanel } from './components/InspectorPanel';
import { ObjectLibrarySidebar } from './components/ObjectLibrarySidebar';
import { StageViewport } from './components/StageViewport';
import {
  buildCanvasItemsFromStudioFlow,
  createInitialFlowActors,
  createStudioActorFromCanvasItem,
  MultiActionFlowStudio,
  studioActorToSceneItem,
  StudioFlowActor,
} from './components/MultiActionFlowStudio';
import { isStickmanObjectId } from './engine/renderers/renderStickmen';
import {
  buildCuesFromFlowSteps,
  StickmanSubCanvasModal,
  SubCanvasCommitPayload,
} from './components/StickmanSubCanvasModal';
import {
  ImportElementModal,
  ImportedElementPayload,
} from './components/ImportElementModal';
import { TimelinePanel } from './components/TimelinePanel';
import {
  LanguageCornerSwitcher,
  useLanguage,
} from './context/LanguageContext';
import {
  AspectRatioPreset,
  AudioTrackData,
  BackgroundClipItem,
  CameraClipItem,
  CameraMovePreset,
  CanvasBackgroundConfig,
  CanvasSceneItem,
  MotionObjectDefinition,
  SketchStyleMode,
} from './types/studio';

const CAMERA_PRESET_LABELS: Record<
  CameraMovePreset,
  { name: string; urduName: string }
> = {
  'zoom-in': { name: 'Zoom In', urduName: 'کیمرہ زوم ان' },
  'zoom-out': { name: 'Zoom Out', urduName: 'کیمرہ زوم آؤٹ' },
  'pan-right': { name: 'Pan Right →', urduName: 'دائیں پین' },
  'pan-left': { name: '← Pan Left', urduName: 'بائیں پین' },
  'pan-up': { name: 'Pan Up ↑', urduName: 'اوپر پین' },
  'pan-down': { name: 'Pan Down ↓', urduName: 'نیچے پین' },
  'focus-left': { name: 'Focus Left', urduName: 'بائیں فوکس' },
  'focus-right': { name: 'Focus Right', urduName: 'دائیں فوکس' },
  'focus-object': { name: 'Follow Object', urduName: 'آبجیکٹ فوکس' },
  'dutch-tilt': { name: 'Cinematic Tilt', urduName: 'فلمی زاویہ' },
  'handheld-shake': { name: 'Handheld Shake', urduName: 'کیمرہ شیک' },
};

const INITIAL_SCENE_ITEMS: CanvasSceneItem[] = [
  {
    instanceId: 'init-clock-1',
    objectId: 'wall-clock',
    label: 'Animated Wall Clock',
    urduLabel: 'چلتی گھڑی (وال کلاک)',
    trackIndex: 0,
    x: 0.25,
    y: 0.36,
    scale: 1.2,
    rotation: 0,
    flipX: false,
    strokeColor: '#F8FAFC',
    accentColor: '#F59E0B',
    strokeWidth: 3,
    sketchStyle: 'color-filled',
    animSpeed: 1.2,
    motionPreset: 'stationary',
    entryEffect: 'pop',
    startTime: 0.0,
    endTime: 4.0,
  },
  {
    instanceId: 'init-car-2',
    objectId: 'car-sedan',
    label: 'Classic 2D Car',
    urduLabel: 'چلتی کار (گھومتے ٹائر)',
    trackIndex: 0,
    x: 0.5,
    y: 0.68,
    scale: 1.35,
    rotation: 0,
    flipX: false,
    strokeColor: '#F8FAFC',
    accentColor: '#38BDF8',
    strokeWidth: 3.2,
    sketchStyle: 'color-filled',
    animSpeed: 1.3,
    motionPreset: 'stationary',
    entryEffect: 'slide',
    startTime: 4.0,
    endTime: 8.0,
  },
  {
    instanceId: 'init-heli-3',
    objectId: 'helicopter',
    label: 'Chopper Helicopter',
    urduLabel: 'اڑتا ہیلی کاپٹر',
    trackIndex: 0,
    x: 0.72,
    y: 0.34,
    scale: 1.2,
    rotation: 0,
    flipX: false,
    strokeColor: '#F8FAFC',
    accentColor: '#22D3EE',
    strokeWidth: 3,
    sketchStyle: 'color-filled',
    animSpeed: 1.2,
    motionPreset: 'stationary',
    entryEffect: 'pop',
    startTime: 8.0,
    endTime: 12.0,
  },
];

export default function App() {
  const { isUrdu, t } = useLanguage();
  const [items, setItems] = useState<CanvasSceneItem[]>(INITIAL_SCENE_ITEMS);
  const [backgroundClips, setBackgroundClips] = useState<BackgroundClipItem[]>(
    []
  );
  const [selectedBgClipId, setSelectedBgClipId] = useState<string | null>(null);
  const [cameraClips, setCameraClips] = useState<CameraClipItem[]>([]);
  const [selectedCameraClipId, setSelectedCameraClipId] = useState<
    string | null
  >(null);
  const [trackCount, setTrackCount] = useState<number>(3);
  const [selectedInstanceId, setSelectedInstanceId] = useState<string | null>(
    'init-car-2'
  );
  const [aspectRatio, setAspectRatio] = useState<AspectRatioPreset>('16:9');
  const [defaultSketchStyle, setDefaultSketchStyle] =
    useState<SketchStyleMode>('color-filled');
  const [backgroundConfig, setBackgroundConfig] =
    useState<CanvasBackgroundConfig>({
      mode: 'transparent',
      customColor: '#0F172A',
      showSketchGrid: true,
    });

  // Timeline & Playback state
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [totalDuration, setTotalDuration] = useState<number>(12);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [appendSequentially, setAppendSequentially] = useState<boolean>(true);
  const [showAllWhenPaused, setShowAllWhenPaused] = useState<boolean>(true);
  const [rightPanelTab, setRightPanelTab] = useState<'inspector' | 'face-control'>('inspector');
  const [canvasWorkspaceView, setCanvasWorkspaceView] = useState<'stage' | 'flow-studio'>('stage');
  const [openFaceSignal, setOpenFaceSignal] = useState<number>(0);

  // Lifted Multi-Action Flow Studio state so Face & Body Studio links LIVE bidirectionally
  const [flowActors, setFlowActors] = useState<StudioFlowActor[]>(() =>
    createInitialFlowActors('color-filled')
  );
  const [selectedFlowActorId, setSelectedFlowActorId] = useState<string>('');
  const [selectedFlowStepId, setSelectedFlowStepId] = useState<string>('');

  const [subCanvasState, setSubCanvasState] = useState<{
    isOpen: boolean;
    initialObject?: MotionObjectDefinition | null;
    existingItem?: CanvasSceneItem | null;
  }>({ isOpen: false });

  // Voiceover Audio State
  const [audioTrack, setAudioTrack] = useState<AudioTrackData | null>(null);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isRecordingMic, setIsRecordingMic] = useState<boolean>(false);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  // Video Export & Project Save State
  const [isExportingVideo, setIsExportingVideo] = useState<boolean>(false);
  const [isSavingProject, setIsSavingProject] = useState<boolean>(false);
  const [projectName, setProjectName] = useState<string>('My Animation Project');
  const [isSaveProjectModalOpen, setIsSaveProjectModalOpen] =
    useState<boolean>(false);
  const [saveProjectNameDraft, setSaveProjectNameDraft] = useState<string>(
    'My Animation Project'
  );
  const [isImportElementModalOpen, setIsImportElementModalOpen] =
    useState<boolean>(false);
  const [linkedElementFolderInfo, setLinkedElementFolderInfo] = useState<{
    linked: boolean;
    count: number;
    folderName?: string;
  }>({ linked: false, count: 0 });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const currentTimeRef = useRef<number>(0);
  const audioElementRef = useRef<HTMLAudioElement | null>(null);
  const headerVoiceInputRef = useRef<HTMLInputElement | null>(null);
  const headerBgInputRef = useRef<HTMLInputElement | null>(null);
  const projectImportInputRef = useRef<HTMLInputElement | null>(null);
  const saveNameInputRef = useRef<HTMLInputElement | null>(null);
  const micRecorderRef = useRef<MediaRecorder | null>(null);
  const micChunksRef = useRef<Blob[]>([]);

  const showToast = (msg: string) => {
    setStatusBanner(msg);
    window.setTimeout(() => {
      setStatusBanner((prev) => (prev === msg ? null : prev));
    }, 4000);
  };

  useEffect(() => {
    const audioEl = audioElementRef.current;
    if (!audioEl || !audioTrack) return;
    audioEl.muted = isMuted;
  }, [isMuted, audioTrack]);

  // Exact end timestamp of the last animation on the timeline (candle must never go past this!)
  const lastAnimationEnd = useMemo(() => {
    const ends: number[] = [];
    for (const item of items) {
      ends.push(item.endTime);
    }
    for (const cam of cameraClips) {
      ends.push(cam.endTime);
    }
    if (ends.length > 0) {
      return Math.max(0.5, Number(Math.max(...ends).toFixed(2)));
    }
    if (backgroundClips.length > 0) {
      return Math.max(
        0.5,
        Number(Math.max(...backgroundClips.map((b) => b.endTime)).toFixed(2))
      );
    }
    return Math.max(0.5, totalDuration);
  }, [items, cameraClips, backgroundClips, totalDuration]);

  // Keep candle clamped inside [0, lastAnimationEnd] whenever clips are shortened or deleted
  useEffect(() => {
    setCurrentTime((prev) => {
      const clamped = prev > lastAnimationEnd ? lastAnimationEnd : prev;
      currentTimeRef.current = clamped;
      return clamped;
    });
  }, [lastAnimationEnd]);

  // Keep ref in sync whenever user scrubs or jumps while paused
  useEffect(() => {
    if (!isPlaying) {
      currentTimeRef.current = currentTime;
    }
  }, [currentTime, isPlaying]);

  // High-precision silky-smooth 60fps+ playback clock:
  // Advances currentTimeRef every native animation frame without forcing 60Hz full React tree re-renders!
  // Syncs timeline scrubber UI cleanly at ~20Hz so StageViewport runs locked 60fps with zero stutter.
  useEffect(() => {
    if (!isPlaying) {
      if (audioElementRef.current) {
        audioElementRef.current.pause();
      }
      return;
    }

    let rafId = 0;
    let lastTick = performance.now();
    let lastUiSync = lastTick;

    if (audioElementRef.current && audioTrack) {
      audioElementRef.current.currentTime = Math.min(
        audioTrack.duration,
        currentTimeRef.current
      );
      if (currentTimeRef.current < audioTrack.duration) {
        audioElementRef.current.play().catch(() => {});
      }
    }

    const step = (now: number) => {
      // Clamp dt to 50ms max so background tab switches never cause huge jumps
      const dt = Math.min(0.05, Math.max(0, (now - lastTick) / 1000));
      lastTick = now;

      const next = currentTimeRef.current + dt;
      if (next >= lastAnimationEnd) {
        currentTimeRef.current = lastAnimationEnd;
        setCurrentTime(lastAnimationEnd);
        setIsPlaying(false);
        if (audioElementRef.current) {
          audioElementRef.current.pause();
        }
        return;
      }

      currentTimeRef.current = next;

      // Throttle React state sync to ~20fps so timeline playhead glides smoothly without stalling canvas
      if (now - lastUiSync >= 50) {
        lastUiSync = now;
        setCurrentTime(next);
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, lastAnimationEnd, audioTrack]);

  // Add one or multiple Background Images from the user's computer onto the Timeline Background Track
  const handleAddBackgroundFiles = (files: FileList | File[]) => {
    const fileArray = Array.from(files).filter((f) =>
      f.type.startsWith('image/')
    );
    if (fileArray.length === 0) return;

    setBackgroundClips((prev) => {
      let cursor =
        prev.length > 0 ? Math.max(...prev.map((b) => b.endTime)) : 0;
      const defaultClipSpan =
        prev.length === 0 && fileArray.length === 1
          ? Math.max(4, totalDuration)
          : 4.0;

      const added: BackgroundClipItem[] = fileArray.map((file, idx) => {
        const st = Number(cursor.toFixed(1));
        const et = Number((st + defaultClipSpan).toFixed(1));
        cursor = et;
        return {
          id: `bg-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
          name: file.name.replace(/\.[^/.]+$/, ''),
          imageUrl: URL.createObjectURL(file),
          startTime: st,
          endTime: et,
          fitMode: 'cover',
          opacity: 1,
        };
      });

      if (cursor > totalDuration) {
        setTotalDuration(Math.ceil(cursor));
      }

      if (added.length > 0) {
        setSelectedBgClipId(added[added.length - 1].id);
        showToast(
          t(
            `Added ${added.length} background image(s) (${added[0].startTime.toFixed(1)}s–${added[added.length - 1].endTime.toFixed(1)}s)`,
            `${added.length} بیک گراؤنڈ امیج ٹائم لائن میں شامل (${added[0].startTime.toFixed(1)}s–${added[added.length - 1].endTime.toFixed(1)}s)`
          )
        );
      }

      return [...prev, ...added];
    });
  };

  // Replace the image of an existing Background Clip on the timeline from the user's computer
  const handleReplaceBackgroundFile = (bgId: string, file: File) => {
    if (!file.type.startsWith('image/')) return;
    const newUrl = URL.createObjectURL(file);
    const cleanName = file.name.replace(/\.[^/.]+$/, '');
    setBackgroundClips((prev) =>
      prev.map((bg) =>
        bg.id === bgId ? { ...bg, name: cleanName, imageUrl: newUrl } : bg
      )
    );
    showToast(
      t(
        `Changed timeline background image to "${cleanName}"`,
        `بیک گراؤنڈ امیج تبدیل ہو کر "${cleanName}" ہو گیا`
      )
    );
  };

  const handleUpdateBackgroundClip = (
    id: string,
    patch: Partial<BackgroundClipItem>
  ) => {
    setBackgroundClips((prev) =>
      prev.map((bg) => (bg.id === id ? { ...bg, ...patch } : bg))
    );
  };

  const handleDeleteBackgroundClip = (id: string) => {
    setBackgroundClips((prev) => prev.filter((bg) => bg.id !== id));
    if (selectedBgClipId === id) {
      setSelectedBgClipId(null);
    }
    showToast(
      t('Background clip removed from timeline', 'بیک گراؤنڈ کلپ ٹائم لائن سے ہٹا دیا گیا')
    );
  };

  // Add a Scene Camera Movement clip to the Timeline Camera Track
  const handleAddCameraClip = (preset: CameraMovePreset = 'zoom-in') => {
    const meta = CAMERA_PRESET_LABELS[preset] || CAMERA_PRESET_LABELS['zoom-in'];
    setCameraClips((prev) => {
      // Place at current playhead time if free, or right after the last camera clip
      let startTime = Number(currentTime.toFixed(1));
      const overlapsAtPlayhead = prev.some(
        (c) => startTime >= c.startTime && startTime < c.endTime - 0.2
      );
      if (overlapsAtPlayhead && prev.length > 0) {
        startTime = Number(
          Math.max(...prev.map((c) => c.endTime)).toFixed(1)
        );
      }
      const clipSpan = 3.5;
      const endTime = Number((startTime + clipSpan).toFixed(1));
      if (endTime > totalDuration) {
        setTotalDuration(Math.ceil(endTime + 1));
      }

      const newCam: CameraClipItem = {
        id: `cam-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: meta.name,
        urduName: meta.urduName,
        preset,
        startTime,
        endTime,
        intensity: 1.0,
        targetX: 0.5,
        targetY: 0.5,
        targetInstanceId: selectedInstanceId || undefined,
      };

      setSelectedCameraClipId(newCam.id);
      showToast(
        t(
          `Added Camera Movement "${meta.name}" at ${startTime.toFixed(1)}s–${endTime.toFixed(1)}s`,
          `کیمرہ موومنٹ "${meta.urduName}" شامل (${startTime.toFixed(1)}s–${endTime.toFixed(1)}s)`
        )
      );
      return [...prev, newCam];
    });
  };

  const handleUpdateCameraClip = (
    id: string,
    patch: Partial<CameraClipItem>
  ) => {
    setCameraClips((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...patch } : c))
    );
  };

  const handleDeleteCameraClip = (id: string) => {
    setCameraClips((prev) => prev.filter((c) => c.id !== id));
    if (selectedCameraClipId === id) {
      setSelectedCameraClipId(null);
    }
    showToast(
      t('Camera movement clip removed from timeline', 'کیمرہ موومنٹ ٹائم لائن سے ہٹا دی گئی')
    );
  };

  // Add a 2D Motion Drawing Object from library (either onto Same Track Line sequentially or onto a New Track Line)
  const addObjectToScene = (
    obj: MotionObjectDefinition,
    customX?: number,
    customY?: number
  ) => {
    const selectedItem = items.find((i) => i.instanceId === selectedInstanceId);
    const clipDur = obj.defaultDuration || 4.0;

    let targetTrackIndex = 0;
    let startTime = Number(currentTime.toFixed(1));

    if (appendSequentially) {
      targetTrackIndex = selectedItem ? selectedItem.trackIndex || 0 : 0;
      const clipsOnSameLine = items.filter(
        (i) => (i.trackIndex || 0) === targetTrackIndex
      );
      if (clipsOnSameLine.length > 0) {
        const latestEnd = Math.max(...clipsOnSameLine.map((i) => i.endTime));
        startTime = Number(latestEnd.toFixed(1));
      } else {
        startTime = 0;
      }
    } else {
      const maxUsedTrack =
        items.length > 0
          ? Math.max(...items.map((i) => i.trackIndex || 0))
          : -1;
      targetTrackIndex = maxUsedTrack + 1;
      if (targetTrackIndex + 1 > trackCount) {
        setTrackCount(targetTrackIndex + 1);
      }
    }

    const endTime = Number((startTime + clipDur).toFixed(1));
    if (endTime > totalDuration) {
      setTotalDuration(Math.ceil(endTime + 2));
    }

    const countOffset = (items.length % 5) * 0.08 - 0.16;
    const normX =
      customX !== undefined
        ? customX
        : Math.max(0.18, Math.min(0.82, 0.5 + countOffset));
    const normY =
      customY !== undefined
        ? customY
        : Math.max(0.22, Math.min(0.78, 0.52 + countOffset * 0.6));

    const newItem: CanvasSceneItem = {
      instanceId: `obj-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      objectId: obj.id,
      label: obj.name,
      urduLabel: obj.urduName,
      trackIndex: targetTrackIndex,
      x: normX,
      y: normY,
      scale: obj.defaultScale,
      rotation: 0,
      flipX: false,
      strokeColor: obj.defaultStrokeColor,
      accentColor: obj.defaultAccentColor,
      strokeWidth: 3,
      sketchStyle: defaultSketchStyle,
      animSpeed: 1.2,
      // Always start static in place so characters/objects never drift back-and-forth on their own
      motionPreset: 'stationary',
      entryEffect: 'pop',
      startTime,
      endTime,
    };

    setItems((prev) => [...prev, newItem]);
    setSelectedInstanceId(newItem.instanceId);
    showToast(
      t(
        `Added "${obj.name}" on Line ${targetTrackIndex + 1} (${startTime.toFixed(1)}s–${endTime.toFixed(1)}s)`,
        `"${obj.urduName}" لائن ${targetTrackIndex + 1} پر شامل (${startTime.toFixed(1)}s–${endTime.toFixed(1)}s)`
      )
    );
  };

  const handleDropNewObject = (
    objectId: string,
    normX: number,
    normY: number
  ) => {
    const found = MOTION_OBJECTS_CATALOG.find((o) => o.id === objectId);
    if (!found) return;
    addObjectToScene(found, normX, normY);
  };

  // Add a custom image element imported from the user's linked stock folder onto Stage & Timeline
  const handleImportCustomElement = (payload: ImportedElementPayload) => {
    const selected = items.find((i) => i.instanceId === selectedInstanceId);
    const clipDur = 4.0;

    let targetTrackIndex = 0;
    let startTime = Number(currentTime.toFixed(1));

    if (appendSequentially) {
      targetTrackIndex = selected ? selected.trackIndex || 0 : 0;
      const clipsOnSameLine = items.filter(
        (i) => (i.trackIndex || 0) === targetTrackIndex
      );
      if (clipsOnSameLine.length > 0) {
        const latestEnd = Math.max(...clipsOnSameLine.map((i) => i.endTime));
        startTime = Number(latestEnd.toFixed(1));
      } else {
        startTime = 0;
      }
    } else {
      const maxUsedTrack =
        items.length > 0
          ? Math.max(...items.map((i) => i.trackIndex || 0))
          : -1;
      targetTrackIndex = maxUsedTrack + 1;
      if (targetTrackIndex + 1 > trackCount) {
        setTrackCount(targetTrackIndex + 1);
      }
    }

    const endTime = Number((startTime + clipDur).toFixed(1));
    if (endTime > totalDuration) {
      setTotalDuration(Math.ceil(endTime + 2));
    }

    const countOffset = (items.length % 5) * 0.08 - 0.16;
    const normX = Math.max(0.18, Math.min(0.82, 0.5 + countOffset));
    const normY = Math.max(0.22, Math.min(0.78, 0.52 + countOffset * 0.6));

    const newItem: CanvasSceneItem = {
      instanceId: `el-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      objectId: 'custom-image-element',
      label: payload.name,
      urduLabel: payload.name,
      trackIndex: targetTrackIndex,
      x: normX,
      y: normY,
      scale: 1.4,
      rotation: 0,
      flipX: false,
      strokeColor: '#F8FAFC',
      accentColor: '#A78BFA',
      strokeWidth: 2,
      sketchStyle: 'color-filled',
      animSpeed: 1.2,
      motionPreset: 'stationary',
      entryEffect: 'pop',
      customImageUrl: payload.imageUrl,
      customImageAspect: payload.aspectRatio,
      customImageFileName: payload.fileName,
      customImageBgRemoved: payload.bgRemoved,
      startTime,
      endTime,
    };

    setItems((prev) => [...prev, newItem]);
    setSelectedInstanceId(newItem.instanceId);
    if (canvasWorkspaceView !== 'stage') {
      setCanvasWorkspaceView('stage');
    }
    showToast(
      t(
        `Imported "${payload.name}" onto Line ${targetTrackIndex + 1} (${startTime.toFixed(1)}s–${endTime.toFixed(1)}s)`,
        `"${payload.name}" لائن ${targetTrackIndex + 1} پر امپورٹ ہو گیا (${startTime.toFixed(1)}s–${endTime.toFixed(1)}s)`
      )
    );
  };

  const handleUpdateItem = (id: string, patch: Partial<CanvasSceneItem>) => {
    setItems((prev) =>
      prev.map((item) => (item.instanceId === id ? { ...item, ...patch } : item))
    );
  };

  const handleQuickAddStickman = () => {
    const defaultStickman = MOTION_OBJECTS_CATALOG.find(
      (o) => o.id === 'stickman-med-standing'
    );
    if (defaultStickman) {
      addObjectToScene(defaultStickman);
    }
  };

  const handleOpenSubCanvasForNew = (obj?: MotionObjectDefinition) => {
    const fallback =
      obj ||
      MOTION_OBJECTS_CATALOG.find((o) => o.id === 'stickman-med-standing') ||
      MOTION_OBJECTS_CATALOG.find((o) => o.category === 'stickman_studio');
    setIsPlaying(false);
    setSubCanvasState({
      isOpen: true,
      initialObject: fallback || null,
      existingItem: null,
    });
  };

  const handleOpenSubCanvasForItem = (item: CanvasSceneItem) => {
    setIsPlaying(false);
    setSubCanvasState({
      isOpen: true,
      initialObject: null,
      existingItem: item,
    });
  };

  const handleCommitSubCanvas = (payload: SubCanvasCommitPayload) => {
    if (payload.existingInstanceId) {
      const existing = items.find(
        (i) => i.instanceId === payload.existingInstanceId
      );
      if (existing) {
        const built = buildCuesFromFlowSteps(
          existing.startTime,
          payload.flowSteps
        );
        if (built.endTime > totalDuration) {
          setTotalDuration(Math.ceil(built.endTime + 1));
        }
        handleUpdateItem(existing.instanceId, {
          endTime: built.endTime,
          bodyAction: built.initialAction,
          secondaryBodyAction: built.initialSecondary,
          faceExpression: built.initialExpression,
          bodyActionCues: built.cues,
          characterRenderStyle: payload.renderStyle,
          stickmanBuild: payload.thickness,
          stickmanWardrobe: payload.wardrobe,
          sketchStyle: payload.sketchStyle,
          accentColor: payload.primaryColor,
          strokeColor: payload.strokeColor,
        });
        setSubCanvasState({ isOpen: false });
        showToast(
          t(
            `Updated Flow Graph (${payload.flowSteps.length} steps) on "${existing.label}"`,
            `"${existing.urduLabel}" کا فلو گراف (${payload.flowSteps.length} مراحل) اپڈیٹ ہو گیا`
          )
        );
        return;
      }
    }

    const selected = items.find((i) => i.instanceId === selectedInstanceId);
    let targetTrackIndex = 0;
    let startTime = 0;
    if (appendSequentially) {
      targetTrackIndex = selected ? selected.trackIndex || 0 : 0;
      const sameLine = items.filter(
        (i) => (i.trackIndex || 0) === targetTrackIndex
      );
      startTime =
        sameLine.length > 0
          ? Number(Math.max(...sameLine.map((i) => i.endTime)).toFixed(1))
          : 0;
    } else {
      const maxUsed =
        items.length > 0
          ? Math.max(...items.map((i) => i.trackIndex || 0))
          : -1;
      targetTrackIndex = maxUsed + 1;
      if (targetTrackIndex + 1 > trackCount) {
        setTrackCount(targetTrackIndex + 1);
      }
    }

    const built = buildCuesFromFlowSteps(startTime, payload.flowSteps);
    if (built.endTime > totalDuration) {
      setTotalDuration(Math.ceil(built.endTime + 2));
    }

    const countOffset = (items.length % 5) * 0.08 - 0.16;
    const newItem: CanvasSceneItem = {
      instanceId: `obj-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      objectId: payload.baseObject.id,
      label: `${payload.baseObject.name} (Flow)`,
      urduLabel: `${payload.baseObject.urduName} · فلو گراف`,
      trackIndex: targetTrackIndex,
      x: Math.max(0.18, Math.min(0.82, 0.5 + countOffset)),
      y: Math.max(0.22, Math.min(0.78, 0.54 + countOffset * 0.5)),
      scale: payload.baseObject.defaultScale,
      rotation: 0,
      flipX: false,
      strokeColor: payload.strokeColor,
      accentColor: payload.primaryColor,
      strokeWidth: 3,
      sketchStyle: payload.sketchStyle,
      animSpeed: 1.2,
      motionPreset: 'stationary',
      entryEffect: 'pop',
      startTime,
      endTime: built.endTime,
      bodyAction: built.initialAction,
      secondaryBodyAction: built.initialSecondary,
      faceExpression: built.initialExpression,
      bodyActionCues: built.cues,
      characterRenderStyle: payload.renderStyle,
      stickmanBuild: payload.thickness,
      stickmanWardrobe: payload.wardrobe,
    };

    setItems((prev) => [...prev, newItem]);
    setSelectedInstanceId(newItem.instanceId);
    setSubCanvasState({ isOpen: false });
    showToast(
      t(
        `Added Stickman + ${payload.flowSteps.length}-Step Flow Graph (${startTime.toFixed(1)}s–${built.endTime.toFixed(1)}s)`,
        `اسٹک مین اور ${payload.flowSteps.length} مراحل کا فلو گراف شامل (${startTime.toFixed(1)}s–${built.endTime.toFixed(1)}s)`
      )
    );
  };

  const handleDeleteItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.instanceId !== id));
    if (selectedInstanceId === id) {
      setSelectedInstanceId(null);
    }
    // Also dismount any driver who was riding a deleted vehicle
    setItems((prev) =>
      prev.map((it) =>
        it.vehicleMount?.vehicleInstanceId === id
          ? { ...it, vehicleMount: undefined }
          : it
      )
    );
  };

  // Pair an existing Character/Stickman with an existing Vehicle so they drive together smoothly
  const handleMountDriverToVehicle = (
    driverInstanceId: string,
    vehicleInstanceId: string
  ) => {
    const driver = items.find((i) => i.instanceId === driverInstanceId);
    const vehicle = items.find((i) => i.instanceId === vehicleInstanceId);
    if (!driver || !vehicle) return;

    const mount = createDefaultVehicleMount(vehicle);
    const syncedStart = vehicle.startTime;
    const syncedEnd = Math.max(vehicle.endTime, driver.endTime);

    setItems((prev) =>
      prev.map((it) => {
        if (it.instanceId === driverInstanceId) {
          return {
            ...it,
            vehicleMount: mount,
            bodyAction: 'driving',
            x: vehicle.x,
            y: vehicle.y,
            startTime: syncedStart,
            endTime: syncedEnd,
            trackIndex:
              it.trackIndex === vehicle.trackIndex
                ? vehicle.trackIndex + 1
                : it.trackIndex,
          };
        }
        if (it.instanceId === vehicleInstanceId) {
          return {
            ...it,
            endTime: syncedEnd,
            motionPreset:
              it.motionPreset === 'stationary' ? 'move-right' : it.motionPreset,
          };
        }
        return it;
      })
    );

    if (syncedEnd > totalDuration) {
      setTotalDuration(Math.ceil(syncedEnd + 1));
    }
    setTrackCount((prev) => Math.max(prev, vehicle.trackIndex + 2));
    setSelectedInstanceId(vehicleInstanceId);
    showToast(
      t(
        `Paired "${driver.label}" with "${vehicle.label}" — ready to drive together!`,
        `"${driver.urduLabel}" اور "${vehicle.urduLabel}" اکٹھے ہو گئے — اب ساتھ گاڑی چلائیں!`
      )
    );
  };

  // Dismount a paired driver back onto the stage independently
  const handleDismountDriver = (driverInstanceId: string) => {
    const driver = items.find((i) => i.instanceId === driverInstanceId);
    if (!driver) return;
    const parentVeh = driver.vehicleMount
      ? items.find((i) => i.instanceId === driver.vehicleMount?.vehicleInstanceId)
      : undefined;

    setItems((prev) =>
      prev.map((it) =>
        it.instanceId === driverInstanceId
          ? {
              ...it,
              vehicleMount: undefined,
              bodyAction: it.bodyAction === 'driving' ? 'standing' : it.bodyAction,
              x: parentVeh ? Math.max(0.1, parentVeh.x - 0.14) : it.x,
              y: parentVeh ? parentVeh.y : it.y,
            }
          : it
      )
    );
    showToast(
      t(
        `Dismounted "${driver.label}" from vehicle`,
        `"${driver.urduLabel}" کو گاڑی سے الگ کر دیا گیا`
      )
    );
  };

  // 1-Click Quick Pair: creates a matching Stickman Driver or Sports Car and immediately mounts them together!
  const handleQuickPairWithNew = (sourceInstanceId: string) => {
    const source = items.find((i) => i.instanceId === sourceInstanceId);
    if (!source) return;

    const isSourceVeh = isVehicleObjectId(source.objectId);
    const newId = `pair-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

    if (isSourceVeh) {
      const stickmanDef =
        MOTION_OBJECTS_CATALOG.find((o) => o.id === 'stickman-med-standing') ||
        MOTION_OBJECTS_CATALOG.find((o) => o.category === 'stickman_studio');
      if (!stickmanDef) return;

      const mount = createDefaultVehicleMount(source);
      const newDriver: CanvasSceneItem = {
        instanceId: newId,
        objectId: stickmanDef.id,
        label: 'Driver Stickman',
        urduLabel: 'ڈرائیور اسٹک مین',
        trackIndex: source.trackIndex + 1,
        x: source.x,
        y: source.y,
        scale: 1.15,
        rotation: 0,
        flipX: source.flipX,
        strokeColor: '#F8FAFC',
        accentColor: '#FFFFFF',
        strokeWidth: 3.1,
        sketchStyle: defaultSketchStyle,
        faceExpression: 'happy',
        bodyAction: 'driving',
        animSpeed: 1.25,
        motionPreset: source.motionPreset === 'stationary' ? 'move-right' : source.motionPreset,
        entryEffect: 'pop',
        vehicleMount: mount,
        startTime: source.startTime,
        endTime: source.endTime,
      };

      setTrackCount((prev) => Math.max(prev, source.trackIndex + 2));
      setItems((prev) => [
        ...prev.map((it) =>
          it.instanceId === source.instanceId && it.motionPreset === 'stationary'
            ? { ...it, motionPreset: 'move-right' as const }
            : it
        ),
        newDriver,
      ]);
      setSelectedInstanceId(source.instanceId);
      showToast(
        t(
          `Added Driver Stickman into "${source.label}" — driving together!`,
          `"${source.urduLabel}" میں ڈرائیور اسٹک مین بٹھا دیا گیا!`
        )
      );
    } else {
      const carDef =
        MOTION_OBJECTS_CATALOG.find((o) => o.id === 'sports-car') ||
        MOTION_OBJECTS_CATALOG.find((o) => o.category === 'vehicles');
      if (!carDef) return;

      const newVehicle: CanvasSceneItem = {
        instanceId: newId,
        objectId: carDef.id,
        label: carDef.name,
        urduLabel: carDef.urduName,
        trackIndex: source.trackIndex,
        x: source.x,
        y: Math.min(0.75, source.y + 0.04),
        scale: 1.35,
        rotation: 0,
        flipX: false,
        strokeColor: '#F8FAFC',
        accentColor: carDef.defaultAccentColor,
        strokeWidth: 3.1,
        sketchStyle: defaultSketchStyle,
        animSpeed: 1.3,
        motionPreset: 'move-right',
        entryEffect: 'pop',
        startTime: source.startTime,
        endTime: Math.max(source.endTime, source.startTime + 4),
      };

      const mount = createDefaultVehicleMount(newVehicle);
      setTrackCount((prev) => Math.max(prev, source.trackIndex + 2));
      setItems((prev) => [
        ...prev.map((it) =>
          it.instanceId === source.instanceId
            ? {
                ...it,
                vehicleMount: mount,
                bodyAction: 'driving' as const,
                trackIndex: source.trackIndex + 1,
                startTime: newVehicle.startTime,
                endTime: newVehicle.endTime,
              }
            : it
        ),
        newVehicle,
      ]);
      if (newVehicle.endTime > totalDuration) {
        setTotalDuration(Math.ceil(newVehicle.endTime + 1));
      }
      setSelectedInstanceId(newVehicle.instanceId);
      showToast(
        t(
          `Paired "${source.label}" with "${carDef.name}" — driving together!`,
          `"${source.urduLabel}" اور "${carDef.urduName}" کو اکٹھا کر دیا گیا!`
        )
      );
    }
  };

  // Commit complete Multi-Action Flow Studio choreography onto Main Canvas & Timeline
  const handleCommitMultiActionFlow = (
    actors: StudioFlowActor[],
    mode: 'replace' | 'append'
  ) => {
    if (actors.length === 0) return;

    const startOffset =
      mode === 'replace'
        ? 0
        : appendSequentially && items.length > 0
          ? Number(Math.max(...items.map((i) => i.endTime)).toFixed(1))
          : 0;
    const startTrack = mode === 'replace' ? 0 : 0;

    const existingIdSet =
      mode === 'append'
        ? new Set(items.map((i) => i.instanceId))
        : undefined;

    const generated = buildCanvasItemsFromStudioFlow(
      actors,
      startTrack,
      startOffset,
      mode === 'replace',
      existingIdSet
    );
    const maxEnd = Math.max(...generated.map((g) => g.endTime));
    const maxTrack = Math.max(...generated.map((g) => g.trackIndex));

    if (mode === 'replace') {
      setItems(generated);
      setTotalDuration(Math.max(8, Math.ceil(maxEnd + 1)));
    } else {
      setItems((prev) => {
        const seen = new Set(prev.map((p) => p.instanceId));
        const safeAdded = generated.map((g, idx) =>
          seen.has(g.instanceId)
            ? {
                ...g,
                instanceId: `${g.instanceId}-u${idx}-${Math.random().toString(36).slice(2, 6)}`,
              }
            : g
        );
        return [...prev, ...safeAdded];
      });
      if (maxEnd > totalDuration) {
        setTotalDuration(Math.ceil(maxEnd + 1));
      }
    }

    setTrackCount((prev) => Math.max(prev, maxTrack + 1));
    setSelectedInstanceId(generated[0]?.instanceId || null);
    setCanvasWorkspaceView('stage');
    currentTimeRef.current = startOffset;
    setCurrentTime(startOffset);
    setIsPlaying(true);

    showToast(
      t(
        `Applied Multi-Action Flow (${generated.length} actors, ${maxEnd.toFixed(1)}s) to Main Canvas!`,
        `ملٹیپل ایکشن فلو (${generated.length} کردار، ${maxEnd.toFixed(1)}s) مین کینوس پر ایڈ ہو گیا!`
      )
    );
  };

  const handleDuplicateItem = (
    id: string,
    copyCount: number = 1,
    timingMode: 'parallel' | 'sequential' = 'parallel'
  ) => {
    const target = items.find((i) => i.instanceId === id);
    if (!target) return;

    const count = Math.max(1, Math.min(12, copyCount));
    const existingSameTypeCount = items.filter(
      (i) => i.objectId === target.objectId
    ).length;

    const dur = Math.max(0.5, target.endTime - target.startTime);
    const maxUsedTrack =
      items.length > 0 ? Math.max(...items.map((i) => i.trackIndex || 0)) : 0;

    const baseLabel = target.label.replace(/\s*\(#\d+\)$/, '');
    const baseUrduLabel = target.urduLabel.replace(/\s*\(#\d+\)$/, '');

    const newCopies: CanvasSceneItem[] = [];
    let latestEndTime = totalDuration;

    for (let c = 0; c < count; c++) {
      const copyNumber = existingSameTypeCount + c + 1;
      // Spread copies across the canvas in a clean non-overlapping pattern
      const angle = ((c + 1) * Math.PI * 0.38) + existingSameTypeCount * 0.4;
      const radiusX = 0.09 + (c % 3) * 0.05;
      const radiusY = 0.07 + Math.floor(c / 2) * 0.05;

      const rawX =
        count === 1
          ? target.x + (existingSameTypeCount % 2 === 1 ? 0.1 : -0.1)
          : target.x + Math.cos(angle) * radiusX;
      const rawY =
        count === 1
          ? target.y + 0.05
          : target.y + Math.sin(angle) * radiusY;

      const normX = Number(Math.max(0.1, Math.min(0.9, rawX)).toFixed(3));
      const normY = Number(Math.max(0.14, Math.min(0.86, rawY)).toFixed(3));

      let startTime = target.startTime;
      let endTime = target.endTime;
      let trackIdx = maxUsedTrack + c + 1;

      if (timingMode === 'sequential') {
        startTime = Number((target.endTime + c * dur).toFixed(1));
        endTime = Number((startTime + dur).toFixed(1));
        trackIdx = target.trackIndex || 0;
      }

      if (endTime > latestEndTime) {
        latestEndTime = endTime;
      }

      const clonedFaceControls = target.faceControls
        ? {
            ...target.faceControls,
            cues: target.faceControls.cues
              ? target.faceControls.cues.map((cue, qIdx) => ({
                  ...cue,
                  id: `fcue-${Date.now()}-${c}-${qIdx}-${Math.random().toString(36).slice(2, 5)}`,
                }))
              : undefined,
          }
        : undefined;

      const clonedBodyCues = target.bodyActionCues
        ? target.bodyActionCues.map((cue, qIdx) => ({
            ...cue,
            id: `bcue-${Date.now()}-${c}-${qIdx}-${Math.random().toString(36).slice(2, 5)}`,
          }))
        : undefined;

      newCopies.push({
        ...target,
        instanceId: `obj-${Date.now()}-${c}-${Math.random().toString(36).slice(2, 6)}`,
        label: `${baseLabel} (#${copyNumber})`,
        urduLabel: `${baseUrduLabel} (#${copyNumber})`,
        trackIndex: trackIdx,
        x: normX,
        y: normY,
        startTime,
        endTime,
        faceControls: clonedFaceControls,
        bodyActionCues: clonedBodyCues,
        stickmanWardrobe: target.stickmanWardrobe
          ? { ...target.stickmanWardrobe }
          : undefined,
      });
    }

    if (latestEndTime > totalDuration) {
      setTotalDuration(Math.ceil(latestEndTime + 2));
    }
    if (timingMode === 'parallel') {
      const highestTrack = Math.max(...newCopies.map((n) => n.trackIndex));
      if (highestTrack + 1 > trackCount) {
        setTrackCount(highestTrack + 1);
      }
    }

    setItems((prev) => [...prev, ...newCopies]);
    setSelectedInstanceId(newCopies[newCopies.length - 1].instanceId);
    const displayName = isUrdu ? baseUrduLabel : baseLabel;
    showToast(
      count === 1
        ? t(
            `Created Copy #${existingSameTypeCount + 1} of "${displayName}"`,
            `"${displayName}" کی کاپی #${existingSameTypeCount + 1} بن گئی`
          )
        : t(
            `Created ${count} copies of "${displayName}" on canvas`,
            `کینوس پر "${displayName}" کی ${count} کاپیز بن گئیں`
          )
    );
  };

  // Assign distinct movements & speeds to all copies of an object on the canvas
  const handleDiversifyCopiesMovement = (objectId: string) => {
    const presets: CanvasSceneItem['motionPreset'][] = [
      'move-right',
      'move-left',
      'bounce-in',
      'float-up',
      'orbit-pulse',
      'stationary',
    ];
    let copyIdx = 0;
    setItems((prev) =>
      prev.map((item) => {
        if (item.objectId !== objectId) return item;
        const preset = presets[copyIdx % presets.length];
        const speed = Number((1.0 + (copyIdx % 4) * 0.25).toFixed(1));
        const flipX = preset === 'move-left';
        copyIdx++;
        return {
          ...item,
          motionPreset: preset,
          animSpeed: speed,
          flipX,
        };
      })
    );
    showToast(
      'Assigned distinct movement paths & speeds to each copy on canvas!'
    );
  };

  // Snap selected object's timestamp right after the preceding object on the same line
  const handleSnapAfterPrevious = (id: string) => {
    const idx = items.findIndex((i) => i.instanceId === id);
    if (idx <= 0) {
      handleUpdateItem(id, {
        trackIndex: 0,
        startTime: 0,
        endTime: Number(
          Math.max(1, items[0].endTime - items[0].startTime).toFixed(1)
        ),
      });
      return;
    }
    const prevItem = items[idx - 1];
    const currItem = items[idx];
    const dur = Math.max(1, currItem.endTime - currItem.startTime);
    const nextStart = Number(prevItem.endTime.toFixed(1));
    const nextEnd = Number((nextStart + dur).toFixed(1));
    if (nextEnd > totalDuration) {
      setTotalDuration(Math.ceil(nextEnd + 2));
    }
    handleUpdateItem(id, {
      trackIndex: prevItem.trackIndex || 0,
      startTime: nextStart,
      endTime: nextEnd,
    });
    showToast(
      t(
        `Placed on Line ${(prevItem.trackIndex || 0) + 1} right after "${prevItem.label}" (${nextStart}s–${nextEnd}s)`,
        `لائن ${(prevItem.trackIndex || 0) + 1} پر "${prevItem.urduLabel}" کے فوراً بعد لگا دیا گیا (${nextStart}s–${nextEnd}s)`
      )
    );
  };

  // Place ALL objects on Track Line 1 sequentially one after another ("ایک ہی لائن میں آگے پیچھے")
  const handleSequenceChainAllSameTrack = () => {
    if (items.length === 0) return;
    let cursor = 0;
    const updated = items.map((item) => {
      const clipDuration = Math.max(
        2.0,
        Math.min(6.0, item.endTime - item.startTime || 3.5)
      );
      const st = Number(cursor.toFixed(1));
      const et = Number((cursor + clipDuration).toFixed(1));
      cursor = et;
      return {
        ...item,
        trackIndex: 0,
        startTime: st,
        endTime: et,
      };
    });
    setItems(updated);
    if (cursor > totalDuration) {
      setTotalDuration(Math.ceil(cursor + 1));
    }
    currentTimeRef.current = 0;
    setCurrentTime(0);
    showToast(
      t(
        `Placed all ${updated.length} objects on Line 1 sequentially (0.0s → ${cursor.toFixed(1)}s)`,
        `تمام ${updated.length} آبجیکٹس کو لائن 1 میں ایک کے بعد ایک لگا دیا گیا (0.0s → ${cursor.toFixed(1)}s)`
      )
    );
  };

  // Move objects onto separate track lines so they can play simultaneously
  const handleStackSeparateTracks = () => {
    if (items.length === 0) return;
    const updated = items.map((item, idx) => ({
      ...item,
      trackIndex: idx,
      startTime: 0,
      endTime: Number(totalDuration.toFixed(1)),
    }));
    setTrackCount(Math.max(trackCount, updated.length));
    setItems(updated);
    showToast(
      t(
        'Moved objects to separate timeline lines',
        'آبجیکٹس کو الگ الگ ٹائم لائن لائنوں پر منتقل کر دیا گیا'
      )
    );
  };

  // Apply Colored or No-Color mode to all objects at once
  const handleApplyStyleToAll = (style: SketchStyleMode) => {
    setDefaultSketchStyle(style);
    setItems((prev) => prev.map((item) => ({ ...item, sketchStyle: style })));
    showToast(
      style === 'outline-only'
        ? t(
            'Switched all objects to No-Color Outline mode',
            'تمام آبجیکٹس بغیر کلر آؤٹ لائن موڈ میں ہو گئے'
          )
        : t(
            'Switched all objects to Colored 2D Vector mode',
            'تمام آبجیکٹس کلر والے موڈ میں ہو گئے'
          )
    );
  };

  // Import Voiceover File from Laptop / PC
  const handleImportAudioFile = async (file: File) => {
    try {
      showToast(
        t(
          `Decoding voiceover "${file.name}"...`,
          `وائس اوور "${file.name}" لوڈ ہو رہا ہے...`
        )
      );
      const track = await decodeAudioFileToTrack(file);
      setAudioTrack(track);
      if (track.duration > totalDuration) {
        setTotalDuration(Math.ceil(track.duration));
      }
      currentTimeRef.current = 0;
      setCurrentTime(0);
      showToast(
        t(
          `Voice imported: "${track.name}" (${track.duration}s) — Waveform synced below`,
          `آواز امپورٹ ہو گئی: "${track.name}" (${track.duration}s) — نیچے ویو فارم سنک ہے`
        )
      );
    } catch {
      showToast(
        t(
          'Could not decode audio file. Please select an MP3, WAV, or M4A file.',
          'آڈیو فائل نہیں کھل سکی۔ براہ کرم MP3، WAV یا M4A فائل منتخب کریں۔'
        )
      );
    }
  };

  // Load Sample Synthesized Story Voiceover
  const handleLoadDemoVoice = async () => {
    const demo = await createDemoVoiceoverTrack();
    setAudioTrack(demo);
    setTotalDuration(Math.max(totalDuration, demo.duration));
    showToast(
      t(
        'Loaded 12s Sample Voiceover Track with waveform peaks',
        '12 سیکنڈ کا سیمپل وائس اوور ٹریک لوڈ ہو گیا'
      )
    );
  };

  // Record Voice directly from Laptop Microphone
  const handleToggleRecordMic = async () => {
    if (isRecordingMic) {
      micRecorderRef.current?.stop();
      setIsRecordingMic(false);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      micChunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) micChunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((tr) => tr.stop());
        const blob = new Blob(micChunksRef.current, { type: 'audio/webm' });
        const track = await decodeAudioFileToTrack(
          blob,
          'Laptop_Mic_Voiceover.webm'
        );
        setAudioTrack(track);
        if (track.duration > totalDuration) {
          setTotalDuration(Math.ceil(track.duration));
        }
        showToast(
          t(
            `Recorded ${track.duration}s voiceover to timeline!`,
            `${track.duration} سیکنڈ کا وائس اوور ٹائم لائن پر ریکارڈ ہو گیا!`
          )
        );
      };

      micRecorderRef.current = recorder;
      recorder.start();
      setIsRecordingMic(true);
      showToast(
        t(
          'Recording microphone voiceover... Click Stop when finished.',
          'مائیک سے وائس اوور ریکارڈ ہو رہا ہے... مکمل ہونے پر Stop دبائیں۔'
        )
      );
    } catch {
      showToast(
        t(
          'Microphone permission unavailable — use "Import Voice" or "Sample Voice".',
          'مائیکروفون کی اجازت دستیاب نہیں — "آواز امپورٹ کریں" یا "سیمپل" استعمال کریں۔'
        )
      );
    }
  };

  // Load curated multi-object sequential story presets (All on Line 1 with zero text captions!)
  const handleLoadStoryPreset = (
    presetId: 'city-drive' | 'time-story' | 'voice-explainer'
  ) => {
    setIsPlaying(false);
    currentTimeRef.current = 0;
    setCurrentTime(0);
    if (presetId === 'city-drive') {
      setItems(INITIAL_SCENE_ITEMS);
      setTotalDuration(12);
      setSelectedInstanceId('init-car-2');
      showToast('Loaded Clock → Car → Helicopter on Line 1');
    } else if (presetId === 'time-story') {
      const story: CanvasSceneItem[] = [
        {
          instanceId: 'st-1',
          objectId: 'hourglass',
          label: 'Flowing Hourglass',
          urduLabel: 'ریت کی گھڑی',
          trackIndex: 0,
          x: 0.25,
          y: 0.5,
          scale: 1.25,
          rotation: 0,
          flipX: false,
          strokeColor: '#F8FAFC',
          accentColor: '#F59E0B',
          strokeWidth: 3,
          sketchStyle: defaultSketchStyle,
          animSpeed: 1.3,
          motionPreset: 'stationary',
          entryEffect: 'pop',
          startTime: 0,
          endTime: 3.5,
        },
        {
          instanceId: 'st-2',
          objectId: 'bicycle',
          label: 'Spinning Bicycle',
          urduLabel: 'چلتی سائیکل',
          trackIndex: 0,
          x: 0.45,
          y: 0.62,
          scale: 1.3,
          rotation: 0,
          flipX: false,
          strokeColor: '#F8FAFC',
          accentColor: '#A855F7',
          strokeWidth: 3,
          sketchStyle: defaultSketchStyle,
          animSpeed: 1.3,
          motionPreset: 'move-right',
          entryEffect: 'slide',
          startTime: 3.5,
          endTime: 7.0,
        },
        {
          instanceId: 'st-3',
          objectId: 'sports-car',
          label: 'Turbo Sports Car',
          urduLabel: 'تیز اسپورٹس کار',
          trackIndex: 0,
          x: 0.55,
          y: 0.66,
          scale: 1.35,
          rotation: 0,
          flipX: false,
          strokeColor: '#F8FAFC',
          accentColor: '#F43F5E',
          strokeWidth: 3.2,
          sketchStyle: defaultSketchStyle,
          animSpeed: 1.6,
          motionPreset: 'move-right',
          entryEffect: 'slide',
          startTime: 7.0,
          endTime: 10.5,
        },
        {
          instanceId: 'st-4',
          objectId: 'rocket',
          label: 'Launch Rocket',
          urduLabel: 'خلائی راکٹ',
          trackIndex: 0,
          x: 0.72,
          y: 0.5,
          scale: 1.3,
          rotation: 0,
          flipX: false,
          strokeColor: '#F8FAFC',
          accentColor: '#F97316',
          strokeWidth: 3.2,
          sketchStyle: defaultSketchStyle,
          animSpeed: 1.5,
          motionPreset: 'float-up',
          entryEffect: 'pop',
          startTime: 10.5,
          endTime: 14.0,
        },
      ];
      setItems(story);
      setTotalDuration(14);
      setSelectedInstanceId('st-3');
      showToast('Loaded 4-Stage Sequential Story on Line 1 (0s → 14s)');
    } else {
      const explainer: CanvasSceneItem[] = [
        {
          instanceId: 'ex-1',
          objectId: 'walking-man',
          label: 'Walking Man',
          urduLabel: 'چلتا ہوا آدمی',
          trackIndex: 0,
          x: 0.28,
          y: 0.56,
          scale: 1.35,
          rotation: 0,
          flipX: false,
          strokeColor: '#F8FAFC',
          accentColor: '#F59E0B',
          strokeWidth: 3,
          sketchStyle: defaultSketchStyle,
          animSpeed: 1.2,
          motionPreset: 'stationary',
          entryEffect: 'pop',
          startTime: 0,
          endTime: 4.0,
        },
        {
          instanceId: 'ex-2',
          objectId: 'idea-bulb',
          label: 'Glowing Idea Bulb',
          urduLabel: 'روشن آئیڈیا بلب',
          trackIndex: 0,
          x: 0.52,
          y: 0.42,
          scale: 1.25,
          rotation: 0,
          flipX: false,
          strokeColor: '#F8FAFC',
          accentColor: '#FACC15',
          strokeWidth: 3,
          sketchStyle: defaultSketchStyle,
          animSpeed: 1.4,
          motionPreset: 'bounce-in',
          entryEffect: 'pop',
          startTime: 4.0,
          endTime: 8.0,
        },
        {
          instanceId: 'ex-3',
          objectId: 'rocket',
          label: 'Space Rocket',
          urduLabel: 'خلائی راکٹ',
          trackIndex: 0,
          x: 0.74,
          y: 0.55,
          scale: 1.3,
          rotation: 0,
          flipX: false,
          strokeColor: '#F8FAFC',
          accentColor: '#10B981',
          strokeWidth: 3,
          sketchStyle: defaultSketchStyle,
          animSpeed: 1.3,
          motionPreset: 'stationary',
          entryEffect: 'slide',
          startTime: 8.0,
          endTime: 12.0,
        },
      ];
      setItems(explainer);
      setTotalDuration(12);
      setSelectedInstanceId('ex-1');
      showToast('Loaded Voiceover Explainer Story on Line 1');
    }
  };

  // High-Bitrate Full HD Video Export using Canvas CaptureStream + MediaRecorder (Zero labels or selection borders!)
  const handleExportVideo = async () => {
    const canvas = canvasRef.current;
    if (!canvas || isExportingVideo) return;

    try {
      setIsExportingVideo(true);
      setSelectedInstanceId(null);
      currentTimeRef.current = 0;
      setCurrentTime(0);
      setIsPlaying(true);

      const stream = canvas.captureStream(60);
      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : 'video/webm';

      const recorder = new MediaRecorder(stream, {
        mimeType,
        videoBitsPerSecond: 8_000_000, // 8 Mbps Full HD crispness
      });
      const chunks: Blob[] = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `SketchMotion_FullHD_${aspectRatio.replace(':', 'x')}.webm`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setIsExportingVideo(false);
        showToast(
          t(
            `Full HD Video exported cleanly (${aspectRatio === '9:16' ? '1080×1920 Shorts' : '1920×1080 Long Video'})!`,
            `فل ایچ ڈی ویڈیو صاف طریقے سے ایکسپورٹ ہو گئی (${aspectRatio === '9:16' ? 'شارٹس 9:16' : 'لانگ ویڈیو 16:9'})!`
          )
        );
      };

      recorder.start();
      showToast(
        t(
          `Recording clean Full HD ${lastAnimationEnd.toFixed(1)}s video...`,
          `کلین فل ایچ ڈی ${lastAnimationEnd.toFixed(1)}s ویڈیو ریکارڈ ہو رہی ہے...`
        )
      );

      window.setTimeout(() => {
        if (recorder.state === 'recording') {
          recorder.stop();
        }
      }, lastAnimationEnd * 1000 + 250);
    } catch {
      setIsExportingVideo(false);
      showToast(t('Video export finished.', 'ویڈیو ایکسپورٹ مکمل ہو گئی۔'));
    }
  };

  const selectedItem =
    items.find((i) => i.instanceId === selectedInstanceId) || null;

  // Open Save Project Name modal so user can type a custom name and press Enter to save
  const handleOpenSaveProjectModal = () => {
    setSaveProjectNameDraft(projectName || 'My Animation Project');
    setIsSaveProjectModalOpen(true);
    window.setTimeout(() => {
      saveNameInputRef.current?.focus();
      saveNameInputRef.current?.select();
    }, 20);
  };

  // Save entire studio project (visuals, timelines, backgrounds, audio, camera, Flow Studio) to a named JSON file
  const handleSaveProjectJson = async (chosenName?: string) => {
    if (isSavingProject) return;
    const finalName = (chosenName ?? saveProjectNameDraft ?? projectName).trim();
    if (!finalName) {
      saveNameInputRef.current?.focus();
      return;
    }
    try {
      setIsSavingProject(true);
      const { fileName, sizeKb, projectName: savedName } =
        await exportProjectToJsonFile(
          {
            projectName: finalName,
            items,
            backgroundClips,
            cameraClips,
            audioTrack,
            flowActors,
            aspectRatio,
            defaultSketchStyle,
            backgroundConfig,
            trackCount,
            totalDuration,
            currentTime: currentTimeRef.current,
            appendSequentially,
            showAllWhenPaused,
            canvasWorkspaceView,
            selectedInstanceId,
            selectedBgClipId,
            selectedCameraClipId,
            selectedFlowActorId,
            selectedFlowStepId,
          },
          finalName
        );
      setProjectName(savedName);
      setIsSaveProjectModalOpen(false);
      showToast(
        t(
          `Project saved: ${fileName} (${sizeKb} KB)`,
          `پروجیکٹ سیو ہو گیا: ${fileName} (${sizeKb} KB)`
        )
      );
    } catch {
      showToast(
        t(
          'Could not save project file. Please try again.',
          'پروجیکٹ فائل سیو نہیں ہو سکی، براہ کرم دوبارہ کوشش کریں۔'
        )
      );
    } finally {
      setIsSavingProject(false);
    }
  };

  // Import a saved SketchMotion JSON project file and restore every visual, timeline, background, audio & Flow Studio actor
  const handleImportProjectJson = async (file: File) => {
    try {
      setIsPlaying(false);
      if (audioElementRef.current) {
        audioElementRef.current.pause();
      }
      const restored = await importProjectFromJsonFile(file);

      if (restored.projectName) {
        setProjectName(restored.projectName);
      }
      setItems(restored.items);
      setBackgroundClips(restored.backgroundClips);
      setCameraClips(restored.cameraClips);
      setAudioTrack(restored.audioTrack);
      setFlowActors(
        restored.flowActors.length > 0
          ? restored.flowActors
          : createInitialFlowActors(restored.defaultSketchStyle)
      );
      setAspectRatio(restored.aspectRatio);
      setDefaultSketchStyle(restored.defaultSketchStyle);
      setBackgroundConfig(restored.backgroundConfig);
      setTrackCount(restored.trackCount);
      setTotalDuration(restored.totalDuration);
      currentTimeRef.current = restored.currentTime;
      setCurrentTime(restored.currentTime);
      setAppendSequentially(restored.appendSequentially);
      setShowAllWhenPaused(restored.showAllWhenPaused);
      setCanvasWorkspaceView(restored.canvasWorkspaceView);
      setSelectedInstanceId(restored.selectedInstanceId);
      setSelectedBgClipId(restored.selectedBgClipId);
      setSelectedCameraClipId(restored.selectedCameraClipId);
      setSelectedFlowActorId(restored.selectedFlowActorId);
      setSelectedFlowStepId(restored.selectedFlowStepId);

      showToast(
        t(
          `Loaded "${restored.projectName}": ${restored.items.length} visuals, ${restored.backgroundClips.length} backgrounds${restored.audioTrack ? ', voiceover' : ''} restored!`,
          `"${restored.projectName}" لوڈ ہو گیا: ${restored.items.length} ویژولز، ${restored.backgroundClips.length} بیک گراؤنڈز${restored.audioTrack ? ' اور وائس اوور' : ''} بحال!`
        )
      );
    } catch {
      showToast(
        t(
          'Invalid project file. Please choose a SketchMotion .json project file.',
          'غلط فائل! براہ کرم SketchMotion کی سیو کی ہوئی .json پروجیکٹ فائل منتخب کریں۔'
        )
      );
    }
  };

  // Ctrl+S / Cmd+S shortcut opens Save Project Name dialog (Enter confirms save)
  const openSaveModalRef = useRef(handleOpenSaveProjectModal);
  openSaveModalRef.current = handleOpenSaveProjectModal;
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        openSaveModalRef.current();
      } else if (e.key === 'Escape') {
        setIsSaveProjectModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Send/Import a customized character from Face & Body Studio into Multi-Action Flow Studio
  const handleSendCharacterToFlowStudio = (item: CanvasSceneItem) => {
    const existing = flowActors.find(
      (a) => a.sourceInstanceId && a.sourceInstanceId === item.instanceId
    );
    const freshActor = existing ? null : createStudioActorFromCanvasItem(item);
    const targetActorId = existing ? existing.id : freshActor!.id;
    const targetStepId = existing
      ? existing.steps[0]?.id || ''
      : freshActor!.steps[0]?.id || '';

    setFlowActors((prev) => {
      const existingIdx = prev.findIndex(
        (a) => a.sourceInstanceId && a.sourceInstanceId === item.instanceId
      );
      if (existingIdx >= 0) {
        const cur = prev[existingIdx];
        const updated: StudioFlowActor = {
          ...cur,
          objectId: item.objectId,
          name: item.label,
          urduName: item.urduLabel,
          scale: item.scale,
          strokeColor: item.strokeColor,
          accentColor: item.accentColor,
          sketchStyle: item.sketchStyle,
          renderStyle: item.characterRenderStyle || 'stickman',
          thickness: item.stickmanBuild,
          wardrobe: item.stickmanWardrobe
            ? { ...item.stickmanWardrobe }
            : undefined,
          faceControls: item.faceControls
            ? { ...item.faceControls }
            : undefined,
        };
        const next = [...prev];
        next[existingIdx] = updated;
        return next;
      }

      return [...prev, freshActor || createStudioActorFromCanvasItem(item)];
    });

    setIsPlaying(false);
    setCanvasWorkspaceView('flow-studio');
    setRightPanelTab('face-control');
    setSelectedFlowActorId(targetActorId);
    setSelectedFlowStepId(targetStepId);
    showToast(
      t(
        `Imported "${item.label}" into Multi-Action Flow Studio — live-synced with Face & Body!`,
        `"${item.urduLabel}" ملٹی ایکشن فلو اسٹوڈیو میں امپورٹ ہو گیا — فیس اور باڈی کے ساتھ لائیو لنکڈ!`
      )
    );
  };

  // Import the currently selected (or first) character from Main Stage / Face & Body into Flow Studio
  const handleImportSelectedFromFaceBody = () => {
    const candidate =
      (selectedItem && isStickmanObjectId(selectedItem.objectId)
        ? selectedItem
        : null) ||
      items.find((i) => isStickmanObjectId(i.objectId)) ||
      selectedItem;
    if (!candidate) return;
    handleSendCharacterToFlowStudio(candidate);
  };

  // Apply live edits made inside Face & Body Studio directly to the selected Flow Studio actor
  const handleUpdateFlowActorFromFaceBody = (
    actorId: string,
    patch: Partial<CanvasSceneItem>
  ) => {
    setFlowActors((prev) =>
      prev.map((actor) => {
        if (actor.id !== actorId) return actor;
        const targetStepId =
          selectedFlowStepId && actor.steps.some((s) => s.id === selectedFlowStepId)
            ? selectedFlowStepId
            : actor.steps[0]?.id;

        const nextSteps = actor.steps.map((st) => {
          if (st.id !== targetStepId) return st;
          return {
            ...st,
            action:
              'bodyAction' in patch && patch.bodyAction
                ? patch.bodyAction
                : st.action,
            secondaryAction:
              'secondaryBodyAction' in patch
                ? patch.secondaryBodyAction
                : st.secondaryAction,
            expression:
              'faceExpression' in patch && patch.faceExpression
                ? patch.faceExpression
                : st.expression,
            motionPreset:
              'motionPreset' in patch && patch.motionPreset
                ? patch.motionPreset
                : st.motionPreset,
          };
        });

        return {
          ...actor,
          strokeColor: patch.strokeColor ?? actor.strokeColor,
          accentColor: patch.accentColor ?? actor.accentColor,
          sketchStyle: patch.sketchStyle ?? actor.sketchStyle,
          renderStyle:
            'characterRenderStyle' in patch
              ? patch.characterRenderStyle || 'stickman'
              : actor.renderStyle,
          thickness:
            'stickmanBuild' in patch ? patch.stickmanBuild : actor.thickness,
          wardrobe:
            'stickmanWardrobe' in patch ? patch.stickmanWardrobe : actor.wardrobe,
          faceControls:
            'faceControls' in patch ? patch.faceControls : actor.faceControls,
          steps: nextSteps,
        };
      })
    );
  };

  // Synthetic CanvasSceneItem list representing Flow Studio actors for live Face & Body editing
  const flowStudioFaceItems = useMemo(
    () =>
      flowActors.map((actor) =>
        studioActorToSceneItem(
          actor,
          actor.id === selectedFlowActorId ? selectedFlowStepId : undefined
        )
      ),
    [flowActors, selectedFlowActorId, selectedFlowStepId]
  );

  const selectedFlowStudioFaceItem = useMemo(() => {
    const picked = flowStudioFaceItems.find(
      (it) => it.instanceId === selectedFlowActorId
    );
    if (picked && isStickmanObjectId(picked.objectId)) return picked;
    return (
      flowStudioFaceItems.find((it) => isStickmanObjectId(it.objectId)) || null
    );
  }, [flowStudioFaceItems, selectedFlowActorId]);

  const activeStageBackgroundUrl = useMemo(() => {
    const activeBg =
      backgroundClips.find(
        (bg) => currentTime >= bg.startTime && currentTime <= bg.endTime
      ) || backgroundClips[0];
    return activeBg?.imageUrl || null;
  }, [backgroundClips, currentTime]);

  return (
    <div className="h-screen w-screen flex flex-col bg-[#080C14] text-slate-100 overflow-hidden">
      {/* Hidden Audio Element for Voiceover Sync */}
      {audioTrack && (
        <audio
          ref={audioElementRef}
          src={audioTrack.url}
          preload="auto"
          className="hidden"
        />
      )}

      {/* Hidden File Input for Top Nav Voice Import */}
      <input
        ref={headerVoiceInputRef}
        type="file"
        accept="audio/*,.mp3,.wav,.m4a,.ogg"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleImportAudioFile(f);
          e.target.value = '';
        }}
        className="hidden"
      />

      {/* Hidden File Input for Top Nav Background Image Import */}
      <input
        ref={headerBgInputRef}
        type="file"
        accept="image/*,.png,.jpg,.jpeg,.webp,.svg"
        multiple
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            handleAddBackgroundFiles(e.target.files);
          }
          e.target.value = '';
        }}
        className="hidden"
      />

      {/* Hidden File Input for Import Project (.json) */}
      <input
        ref={projectImportInputRef}
        type="file"
        accept=".json,application/json"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleImportProjectJson(f);
          e.target.value = '';
        }}
        className="hidden"
      />

      {/* Top Navigation Bar */}
      <header className="h-14 px-5 border-b border-slate-800 bg-[#0B0F19] flex items-center justify-between gap-4 shrink-0">
        {/* Zone 1: Single Brand Wordmark */}
        <a
          href="#studio"
          onClick={(e) => e.preventDefault()}
          className="text-base font-bold tracking-tight text-white font-display whitespace-nowrap shrink-0"
        >
          {t('SketchMotion 2D Studio', 'اسکیچ موشن 2D اسٹوڈیو')}
        </a>

        {/* Zone 2: Concise Single-Line Workspace Navigation Links */}
        <nav className="hidden lg:flex items-center gap-5 text-xs font-medium text-slate-300">
          <button
            onClick={() => setAspectRatio('16:9')}
            className={`hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              aspectRatio === '16:9'
                ? 'text-amber-400 underline underline-offset-4'
                : ''
            }`}
          >
            {t('YouTube Long (16:9)', 'یوٹیوب لانگ (16:9)')}
          </button>
          <button
            onClick={() => setAspectRatio('9:16')}
            className={`hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              aspectRatio === '9:16'
                ? 'text-amber-400 underline underline-offset-4'
                : ''
            }`}
          >
            {t('YouTube Shorts (9:16)', 'یوٹیوب شارٹس (9:16)')}
          </button>
          <button
            onClick={() => headerBgInputRef.current?.click()}
            className="hover:text-white text-indigo-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t('+ Add Background', '+ بیک گراؤنڈ')}
          </button>
          <button
            onClick={() => headerVoiceInputRef.current?.click()}
            className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t('Import Voiceover', 'وائس اوور')}
          </button>
        </nav>

        {/* Zone 3: Project Save/Import JSON + Export HD Video + Compact Corner Language Icon */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleOpenSaveProjectModal}
            disabled={isSavingProject}
            title={t(
              'Choose a project name and save as JSON file (Ctrl+S)',
              'پروجیکٹ کا نام منتخب کریں اور JSON فائل سیو کریں (Ctrl+S)'
            )}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 hover:text-white disabled:opacity-60 font-medium text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isSavingProject ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-400" />
            ) : (
              <Save className="w-3.5 h-3.5 text-emerald-400" />
            )}
            <span>{t('Save Project', 'پروجیکٹ سیو')}</span>
          </button>

          <button
            onClick={() => projectImportInputRef.current?.click()}
            title={t(
              'Import a saved .json project file to restore all visuals and timelines',
              'سیو کی گئی .json پروجیکٹ فائل امپورٹ کر کے تمام ویژولز اور ٹائم لائن واپس لائیں'
            )}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 hover:text-white font-medium text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FolderOpen className="w-3.5 h-3.5 text-sky-400" />
            <span>{t('Import Project', 'پروجیکٹ امپورٹ')}</span>
          </button>

          <button
            onClick={() => setIsImportElementModalOpen(true)}
            title={
              linkedElementFolderInfo.linked
                ? t(
                    `Linked stock folder: ${linkedElementFolderInfo.folderName || 'Elements'} (${linkedElementFolderInfo.count} items)`,
                    `لنکڈ اسٹاک فولڈر: ${linkedElementFolderInfo.folderName || 'Elements'} (${linkedElementFolderInfo.count} آئٹمز)`
                  )
                : t(
                    'Link a computer folder of stock images / transparent PNGs and import elements directly',
                    'اپنے کمپیوٹر کا اسٹاک فولڈر لنک کریں اور ایلیمنٹس ڈائریکٹ امپورٹ کریں'
                  )
            }
            className="relative flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-violet-500/45 text-slate-100 hover:text-white font-medium text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ImagePlus className="w-3.5 h-3.5 text-violet-400" />
            <span>{t('Import Element', 'ایلیمنٹ امپورٹ')}</span>
            {linkedElementFolderInfo.linked && (
              <span
                className="w-2 h-2 rounded-full bg-emerald-400 shrink-0"
                aria-hidden="true"
              />
            )}
          </button>

          <button
            onClick={handleExportVideo}
            disabled={isExportingVideo}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-slate-950 font-semibold text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isExportingVideo ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>
                  {t('Rendering Clean HD Video...', 'ایچ ڈی ویڈیو بن رہی ہے...')}
                </span>
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5" />
                <span>{t('Export HD Video', 'ایچ ڈی ویڈیو بنائیں')}</span>
              </>
            )}
          </button>

          {/* Compact Corner Language Icon (English default / Urdu option) */}
          <LanguageCornerSwitcher />
        </div>
      </header>

      {/* Main Middle Workspace: Left 2D Object Library + Center Stage + Right Inspector */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* Left: Canva-Style Transparent 2D Animated Drawing Objects Library */}
        <ObjectLibrarySidebar
          onAddObject={(obj) => addObjectToScene(obj)}
          onOpenInSubCanvas={(obj) => handleOpenSubCanvasForNew(obj)}
          appendSequentially={appendSequentially}
          onToggleAppendMode={setAppendSequentially}
          defaultSketchStyle={defaultSketchStyle}
          onChangeDefaultSketchStyle={(style) => {
            setDefaultSketchStyle(style);
            handleApplyStyleToAll(style);
          }}
        />

        {/* Center: Canvas Workspace Switcher (Main Stage vs Multi-Action Flow Studio) */}
        <main className="flex-1 flex flex-col min-w-0 bg-[#080C14]">
          {/* Sub-Toolbar for Workspace Switch, Drive Together Quick Pair, Background & Camera */}
          <div className="h-10 px-3.5 border-b border-slate-800/80 bg-[#0A0E19] flex items-center justify-between gap-3 text-xs shrink-0 overflow-x-auto">
            <div className="flex items-center gap-2 text-slate-400 whitespace-nowrap">
              {/* Segmented Workspace Mode Switch directly inside Canvas */}
              <div className="flex items-center p-0.5 rounded-md bg-slate-950 border border-slate-800">
                <button
                  onClick={() => setCanvasWorkspaceView('stage')}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                    canvasWorkspaceView === 'stage'
                      ? 'bg-slate-800 text-white font-semibold'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5 text-sky-400" />
                  <span>{t('Main Stage', 'مین کینوس')}</span>
                </button>
                <button
                  onClick={() => {
                    setIsPlaying(false);
                    setCanvasWorkspaceView('flow-studio');
                  }}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                    canvasWorkspaceView === 'flow-studio'
                      ? 'bg-amber-500 text-slate-950 font-semibold'
                      : 'text-amber-300 hover:text-amber-200'
                  }`}
                >
                  <GitBranch className="w-3.5 h-3.5" />
                  <span>
                    {t('Multi-Action Flow Studio', 'ملٹیپل ایکشن فلو اسٹوڈیو')}
                  </span>
                </button>
              </div>

              {/* 1-Click Pair Vehicle + Character on Canvas whenever both exist unmounted */}
              {canvasWorkspaceView === 'stage' && (() => {
                const freeVeh = items.find(
                  (v) =>
                    isVehicleObjectId(v.objectId) &&
                    !items.some(
                      (d) => d.vehicleMount?.vehicleInstanceId === v.instanceId
                    )
                );
                const freeDrv = items.find(
                  (d) =>
                    isDriverCharacterObjectId(d.objectId) && !d.vehicleMount
                );
                if (!freeVeh || !freeDrv) return null;
                return (
                  <button
                    onClick={() =>
                      handleMountDriverToVehicle(
                        freeDrv.instanceId,
                        freeVeh.instanceId
                      )
                    }
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/50 text-amber-200 font-semibold cursor-pointer transition-colors whitespace-nowrap"
                  >
                    <Car className="w-3.5 h-3.5 text-amber-400" />
                    <span>{t('Drive Together', 'ساتھ گاڑی چلائیں')}</span>
                  </button>
                );
              })()}

              {canvasWorkspaceView === 'stage' && (
                <>
                  <button
                    onClick={() => headerBgInputRef.current?.click()}
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-indigo-600/25 hover:bg-indigo-600/40 border border-indigo-500/40 text-indigo-200 font-medium cursor-pointer transition-colors whitespace-nowrap"
                  >
                    <ImageIcon className="w-3.5 h-3.5 text-indigo-400" />
                    <span>{t('+ Background', '+ بیک گراؤنڈ')}</span>
                  </button>
                  <button
                    onClick={() => handleAddCameraClip('zoom-in')}
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-cyan-600/25 hover:bg-cyan-600/40 border border-cyan-500/40 text-cyan-200 font-medium cursor-pointer transition-colors whitespace-nowrap"
                  >
                    <Camera className="w-3.5 h-3.5 text-cyan-400" />
                    <span>{t('+ Camera', '+ کیمرہ')}</span>
                  </button>
                </>
              )}

              {/* Face & Body Studio button works in BOTH Main Stage AND Multi-Action Flow Studio */}
              <button
                onClick={() => {
                  setRightPanelTab('face-control');
                  setOpenFaceSignal((s) => s + 1);
                }}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded border font-medium cursor-pointer transition-colors whitespace-nowrap ${
                  rightPanelTab === 'face-control'
                    ? 'bg-sky-500 border-sky-300 text-slate-950 font-semibold shadow-sm'
                    : 'bg-sky-600/25 hover:bg-sky-600/40 border-sky-500/40 text-sky-200'
                }`}
              >
                <Smile className="w-3.5 h-3.5" />
                <span>
                  {canvasWorkspaceView === 'flow-studio'
                    ? t('Face & Body (Synced)', 'فیس و باڈی (لنکڈ)')
                    : t('Face & Body', 'فیس و باڈی')}
                </span>
              </button>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {statusBanner && (
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 text-xs">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate max-w-xs">{statusBanner}</span>
                </div>
              )}

              {canvasWorkspaceView === 'stage' && (
                <>
                  <button
                    onClick={() => setShowAllWhenPaused((prev) => !prev)}
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 text-xs cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {showAllWhenPaused ? (
                      <>
                        <Eye className="w-3.5 h-3.5 text-amber-400" />
                        <span>{t('Preview All', 'سب دکھائیں')}</span>
                      </>
                    ) : (
                      <>
                        <EyeOff className="w-3.5 h-3.5 text-slate-400" />
                        <span>{t('Timestamp Only', 'صرف ٹائم اسٹیمپ')}</span>
                      </>
                    )}
                  </button>

                  {items.length > 0 && (
                    <button
                      onClick={() => {
                        setItems([]);
                        setSelectedInstanceId(null);
                      }}
                      className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-900 hover:bg-rose-950/60 border border-slate-800 text-slate-400 hover:text-rose-300 text-xs cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>{t('Clear', 'صاف کریں')}</span>
                    </button>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Center Viewport: Main Interactive 2D Motion Stage OR Embedded Multi-Action Flow Studio */}
          {canvasWorkspaceView === 'flow-studio' ? (
            <MultiActionFlowStudio
              canvasItems={items}
              selectedCanvasItem={selectedItem}
              defaultSketchStyle={defaultSketchStyle}
              actors={flowActors}
              onChangeActors={setFlowActors}
              selectedActorId={selectedFlowActorId}
              onSelectActorId={setSelectedFlowActorId}
              selectedStepId={selectedFlowStepId}
              onSelectStepId={setSelectedFlowStepId}
              onOpenFaceBodyStudio={() => {
                setRightPanelTab('face-control');
                setOpenFaceSignal((s) => s + 1);
              }}
              onImportSelectedFromFaceBody={handleImportSelectedFromFaceBody}
              stageBackgroundUrl={activeStageBackgroundUrl}
              onCommitFlowToCanvas={handleCommitMultiActionFlow}
              onReturnToStage={() => setCanvasWorkspaceView('stage')}
            />
          ) : (
            <StageViewport
              items={items}
              backgroundClips={backgroundClips}
              cameraClips={cameraClips}
              selectedInstanceId={selectedInstanceId}
              onSelectInstance={setSelectedInstanceId}
              onUpdateItem={handleUpdateItem}
              onDuplicateItem={handleDuplicateItem}
              onDeleteItem={handleDeleteItem}
              onDropNewObject={handleDropNewObject}
              onDropBackgroundFile={(file) => handleAddBackgroundFiles([file])}
              onMountDriverToVehicle={handleMountDriverToVehicle}
              onDismountDriver={handleDismountDriver}
              onQuickPairWithNew={handleQuickPairWithNew}
              aspectRatio={aspectRatio}
              currentTime={currentTime}
              currentTimeRef={currentTimeRef}
              isPlaying={isPlaying}
              isExportingVideo={isExportingVideo}
              backgroundConfig={backgroundConfig}
              showAllWhenPaused={showAllWhenPaused}
              canvasRef={canvasRef}
            />
          )}
        </main>

        {/* Right: Screen Size, Camera Movement Manager, Timeline Background Manager, Object Size, Color/No-Color & Multi-Copy Inspector */}
        <InspectorPanel
          selectedItem={selectedItem}
          allItems={items}
          onSelectInstance={setSelectedInstanceId}
          onUpdateItem={handleUpdateItem}
          onQuickAddStickman={handleQuickAddStickman}
          onOpenSubCanvasForItem={handleOpenSubCanvasForItem}
          onMountDriverToVehicle={handleMountDriverToVehicle}
          onDismountDriver={handleDismountDriver}
          onQuickPairWithNew={handleQuickPairWithNew}
          onDeleteItem={handleDeleteItem}
          onDuplicateItem={handleDuplicateItem}
          onDiversifyCopiesMovement={handleDiversifyCopiesMovement}
          onSnapAfterPrevious={handleSnapAfterPrevious}
          onApplyStyleToAll={handleApplyStyleToAll}
          backgroundClips={backgroundClips}
          selectedBgClipId={selectedBgClipId}
          onSelectBgClip={setSelectedBgClipId}
          onAddBackgroundFiles={(files) => handleAddBackgroundFiles(files)}
          onReplaceBackgroundFile={handleReplaceBackgroundFile}
          onUpdateBackgroundClip={handleUpdateBackgroundClip}
          onDeleteBackgroundClip={handleDeleteBackgroundClip}
          cameraClips={cameraClips}
          selectedCameraClipId={selectedCameraClipId}
          onSelectCameraClip={setSelectedCameraClipId}
          onAddCameraClip={handleAddCameraClip}
          onUpdateCameraClip={handleUpdateCameraClip}
          onDeleteCameraClip={handleDeleteCameraClip}
          trackCount={trackCount}
          aspectRatio={aspectRatio}
          onChangeAspectRatio={setAspectRatio}
          backgroundConfig={backgroundConfig}
          onChangeBackgroundConfig={(patch) =>
            setBackgroundConfig((prev) => ({ ...prev, ...patch }))
          }
          currentTime={currentTime}
          totalDuration={totalDuration}
          activeTab={rightPanelTab}
          onChangeTab={setRightPanelTab}
          openFaceSignal={openFaceSignal}
          onLoadStoryPreset={handleLoadStoryPreset}
          isLinkedToFlowStudio={canvasWorkspaceView === 'flow-studio'}
          flowStudioFaceItems={flowStudioFaceItems}
          selectedFlowStudioFaceItem={selectedFlowStudioFaceItem}
          onSelectFlowStudioFaceActor={(id) => {
            if (id) setSelectedFlowActorId(id);
          }}
          onUpdateFlowStudioFaceActor={handleUpdateFlowActorFromFaceBody}
          onSendToFlowStudio={handleSendCharacterToFlowStudio}
        />
      </div>

      {/* Bottom: Multi-Lane Sequential & Layered Timeline + Camera Track + Background Track + Voiceover Waveform Panel */}
      <TimelinePanel
        items={items}
        backgroundClips={backgroundClips}
        selectedBgClipId={selectedBgClipId}
        onSelectBgClip={setSelectedBgClipId}
        onAddBackgroundFiles={(files) => handleAddBackgroundFiles(files)}
        onReplaceBackgroundFile={handleReplaceBackgroundFile}
        onUpdateBackgroundClip={handleUpdateBackgroundClip}
        onDeleteBackgroundClip={handleDeleteBackgroundClip}
        cameraClips={cameraClips}
        selectedCameraClipId={selectedCameraClipId}
        onSelectCameraClip={setSelectedCameraClipId}
        onAddCameraClip={handleAddCameraClip}
        onUpdateCameraClip={handleUpdateCameraClip}
        onDeleteCameraClip={handleDeleteCameraClip}
        trackCount={trackCount}
        onAddTrackLine={() => {
          setTrackCount((prev) => prev + 1);
          showToast(
            t(
              `Added Line ${trackCount + 1} to timeline`,
              `ٹائم لائن میں لائن ${trackCount + 1} شامل کر دی گئی`
            )
          );
        }}
        selectedInstanceId={selectedInstanceId}
        onSelectInstance={setSelectedInstanceId}
        onUpdateItem={handleUpdateItem}
        onDeleteItem={handleDeleteItem}
        onSequenceChainAllSameTrack={handleSequenceChainAllSameTrack}
        onStackSeparateTracks={handleStackSeparateTracks}
        currentTime={currentTime}
        totalDuration={totalDuration}
        maxPlayheadTime={lastAnimationEnd}
        onSeek={(time) => {
          const clamped = Math.max(0, Math.min(lastAnimationEnd, time));
          currentTimeRef.current = clamped;
          setCurrentTime(clamped);
          if (audioElementRef.current && audioTrack) {
            audioElementRef.current.currentTime = Math.min(
              audioTrack.duration,
              clamped
            );
          }
        }}
        onChangeTotalDuration={setTotalDuration}
        isPlaying={isPlaying}
        onTogglePlay={() => {
          setIsPlaying((prev) => {
            if (!prev && currentTimeRef.current >= lastAnimationEnd - 0.02) {
              currentTimeRef.current = 0;
              setCurrentTime(0);
              if (audioElementRef.current) {
                audioElementRef.current.currentTime = 0;
              }
            }
            return !prev;
          });
        }}
        onResetPlayhead={() => {
          setIsPlaying(false);
          currentTimeRef.current = 0;
          setCurrentTime(0);
          if (audioElementRef.current) {
            audioElementRef.current.pause();
            audioElementRef.current.currentTime = 0;
          }
        }}
        audioTrack={audioTrack}
        onImportAudioFile={handleImportAudioFile}
        onLoadDemoVoice={handleLoadDemoVoice}
        onRemoveAudio={() => {
          setAudioTrack(null);
          showToast(
            t('Voiceover track removed', 'وائس اوور ٹریک ہٹا دیا گیا')
          );
        }}
        isMuted={isMuted}
        onToggleMute={() => setIsMuted((prev) => !prev)}
        isRecordingMic={isRecordingMic}
        onToggleRecordMic={handleToggleRecordMic}
      />

      {/* Dedicated Stickman Sub-Canvas Workshop & Action Flow Graph Modal */}
      <StickmanSubCanvasModal
        isOpen={subCanvasState.isOpen}
        initialObject={subCanvasState.initialObject}
        existingItem={subCanvasState.existingItem}
        defaultSketchStyle={defaultSketchStyle}
        onClose={() => setSubCanvasState({ isOpen: false })}
        onCommit={handleCommitSubCanvas}
      />

      {/* Save Project Name Dialog (Type Project Name + Press Enter to Save JSON) */}
      {isSaveProjectModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => !isSavingProject && setIsSaveProjectModalOpen(false)}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSaveProjectJson(saveProjectNameDraft);
            }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-xl border border-slate-700 bg-[#0B101D] shadow-2xl overflow-hidden"
          >
            <div className="px-4 py-3 border-b border-slate-800 bg-[#0E1424] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Save className="w-4 h-4 text-emerald-400 shrink-0" />
                <h2 className="text-sm font-semibold text-white">
                  {t('Save Project', 'پروجیکٹ سیو کریں')}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsSaveProjectModalOpen(false)}
                disabled={isSavingProject}
                className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-3">
              <div className="space-y-1.5">
                <label
                  htmlFor="save-project-name-input"
                  className="text-xs font-medium text-slate-300 block"
                >
                  {t(
                    'Enter Project Name (press Enter to save)',
                    'پروجیکٹ کا نام لکھیں (سیو کرنے کے لیے Enter دبائیں)'
                  )}
                </label>
                <input
                  id="save-project-name-input"
                  ref={saveNameInputRef}
                  type="text"
                  autoFocus
                  value={saveProjectNameDraft}
                  onChange={(e) => setSaveProjectNameDraft(e.target.value)}
                  placeholder={t(
                    'e.g. Episode 1 - Car Story',
                    'مثلاً قسط 1 - کار اسٹوری'
                  )}
                  className="w-full px-3 py-2.5 rounded-lg bg-slate-950 border border-slate-700 focus:border-emerald-400 focus:outline-none text-sm text-white placeholder:text-slate-500"
                />
              </div>

              <div className="px-3 py-2 rounded-lg bg-slate-950/90 border border-slate-800 flex items-center justify-between gap-2 text-[11px]">
                <span className="text-slate-400 shrink-0">
                  {t('File Name:', 'فائل کا نام:')}
                </span>
                <span className="font-mono text-emerald-300 truncate">
                  {sanitizeProjectFileName(saveProjectNameDraft)}
                </span>
              </div>
            </div>

            <div className="px-4 py-3 border-t border-slate-800 bg-[#0E1424] flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsSaveProjectModalOpen(false)}
                disabled={isSavingProject}
                className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs font-medium cursor-pointer"
              >
                {t('Cancel', 'منسوخ')}
              </button>
              <button
                type="submit"
                disabled={isSavingProject || !saveProjectNameDraft.trim()}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 text-xs font-semibold cursor-pointer"
              >
                {isSavingProject ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>{t('Saving...', 'سیو ہو رہا ہے...')}</span>
                  </>
                ) : (
                  <>
                    <Save className="w-3.5 h-3.5" />
                    <span>{t('Save JSON File', 'JSON فائل سیو کریں')}</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}
      {/* Linked Local Stock Folder & Import Element Modal */}
      <ImportElementModal
        isOpen={isImportElementModalOpen}
        onClose={() => setIsImportElementModalOpen(false)}
        onImportElementToStage={handleImportCustomElement}
        onFolderStatusChange={(linked, count, folderName) =>
          setLinkedElementFolderInfo({ linked, count, folderName })
        }
      />
    </div>
  );
}
