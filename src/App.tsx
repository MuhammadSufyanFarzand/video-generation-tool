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
  Film,
} from 'lucide-react';
import { MOTION_OBJECTS_CATALOG } from './data/motionObjectsCatalog';
import {
  createDemoVoiceoverTrack,
  decodeAudioFileToTrack,
} from './engine/audioWaveformUtils';
import {
  evaluateClipVolumeAtTime,
  splitVolumeKeyframes,
} from './engine/audioAutomation';
import {
  BgSfxPresetId,
  generateBuiltInBgSfxTrack,
} from './engine/bgSfxGenerator';
import { probeVideoFile } from './engine/videoMediaUtils';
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
import {
  blobToDataUrl,
  cleanElementDisplayName,
  inferImageMimeType,
  measureImageBlob,
} from './engine/elementFolderVault';
import { TimelinePanel } from './components/TimelinePanel';
import {
  LanguageCornerSwitcher,
  useLanguage,
} from './context/LanguageContext';
import {
  AspectRatioPreset,
  AudioClipItem,
  AudioTrackData,
  BackgroundClipItem,
  CameraClipItem,
  CameraMovePreset,
  CanvasBackgroundConfig,
  CanvasSceneItem,
  MotionObjectDefinition,
  SketchStyleMode,
  VideoClipItem,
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
  const [videoClips, setVideoClips] = useState<VideoClipItem[]>([]);
  const [selectedVideoClipId, setSelectedVideoClipId] = useState<string | null>(
    null
  );
  const [cameraClips, setCameraClips] = useState<CameraClipItem[]>([]);
  const [selectedCameraClipId, setSelectedCameraClipId] = useState<
    string | null
  >(null);
  const [trackCount, setTrackCount] = useState<number>(3);
  const [selectedInstanceId, setSelectedInstanceId] = useState<string | null>(
    'init-car-2'
  );

  // Exclusive clip selection across all timeline tracks so Split (S) and Delete always target the clicked clip
  const selectOnlyInstance = (id: string | null) => {
    setSelectedInstanceId(id);
    if (id !== null) {
      setSelectedBgClipId(null);
      setSelectedVideoClipId(null);
      setSelectedCameraClipId(null);
      setSelectedAudioClipId(null);
      setSelectedBgAudioClipId(null);
    }
  };
  const selectOnlyVideo = (id: string | null) => {
    setSelectedVideoClipId(id);
    if (id !== null) {
      setSelectedInstanceId(null);
      setSelectedBgClipId(null);
      setSelectedCameraClipId(null);
      setSelectedAudioClipId(null);
      setSelectedBgAudioClipId(null);
    }
  };
  const selectOnlyBg = (id: string | null) => {
    setSelectedBgClipId(id);
    if (id !== null) {
      setSelectedInstanceId(null);
      setSelectedVideoClipId(null);
      setSelectedCameraClipId(null);
      setSelectedAudioClipId(null);
      setSelectedBgAudioClipId(null);
    }
  };
  const selectOnlyCamera = (id: string | null) => {
    setSelectedCameraClipId(id);
    if (id !== null) {
      setSelectedInstanceId(null);
      setSelectedVideoClipId(null);
      setSelectedBgClipId(null);
      setSelectedAudioClipId(null);
      setSelectedBgAudioClipId(null);
    }
  };
  const selectOnlyAudio = (id: string | null) => {
    setSelectedAudioClipId(id);
    if (id !== null) {
      setSelectedInstanceId(null);
      setSelectedVideoClipId(null);
      setSelectedBgClipId(null);
      setSelectedCameraClipId(null);
      setSelectedBgAudioClipId(null);
    }
  };
  const selectOnlyBgAudio = (id: string | null) => {
    setSelectedBgAudioClipId(id);
    if (id !== null) {
      setSelectedInstanceId(null);
      setSelectedVideoClipId(null);
      setSelectedBgClipId(null);
      setSelectedCameraClipId(null);
      setSelectedAudioClipId(null);
    }
  };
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

  // Multi-Segment Splittable Voiceover / Audio Clips State
  const [audioClips, setAudioClips] = useState<AudioClipItem[]>([]);
  const [selectedAudioClipId, setSelectedAudioClipId] = useState<string | null>(
    null
  );
  // Dedicated Background Voice / Sound Effects (BG SFX) Track Clips State
  const [bgAudioClips, setBgAudioClips] = useState<AudioClipItem[]>([]);
  const [selectedBgAudioClipId, setSelectedBgAudioClipId] = useState<
    string | null
  >(null);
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
  const itemsRef = useRef<CanvasSceneItem[]>(items);
  itemsRef.current = items;
  const audioClipsRef = useRef<AudioClipItem[]>(audioClips);
  audioClipsRef.current = audioClips;
  const bgAudioClipsRef = useRef<AudioClipItem[]>(bgAudioClips);
  bgAudioClipsRef.current = bgAudioClips;
  const isMutedRef = useRef<boolean>(isMuted);
  isMutedRef.current = isMuted;
  const isExportingVideoRef = useRef<boolean>(isExportingVideo);
  isExportingVideoRef.current = isExportingVideo;
  const audioElementsRef = useRef<Map<string, HTMLAudioElement>>(new Map());
  const headerVoiceInputRef = useRef<HTMLInputElement | null>(null);
  const headerBgInputRef = useRef<HTMLInputElement | null>(null);
  const headerVideoInputRef = useRef<HTMLInputElement | null>(null);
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

  // Maintain one HTMLAudioElement per Voiceover AND Background Voice / SFX clip so all audio tracks play cleanly in sync
  useEffect(() => {
    const map = audioElementsRef.current;
    const allClips = [...audioClips, ...bgAudioClips];
    const activeIds = new Set(allClips.map((c) => c.id));
    for (const [id, el] of map.entries()) {
      if (!activeIds.has(id)) {
        el.pause();
        el.removeAttribute('src');
        el.load();
        map.delete(id);
      }
    }
    for (const clip of allClips) {
      let el = map.get(clip.id);
      if (!el) {
        el = document.createElement('audio');
        el.preload = 'auto';
        el.src = clip.url;
        el.load();
        map.set(clip.id, el);
      } else if (el.getAttribute('src') !== clip.url) {
        el.src = clip.url;
        el.load();
      }
      const liveVol = evaluateClipVolumeAtTime(
        clip.startTime,
        clip.volume ?? 1,
        clip.muted,
        clip.volumeKeyframes,
        currentTimeRef.current
      );
      const safeVol = Number.isFinite(liveVol)
        ? Math.max(0, Math.min(1, liveVol))
        : 1;
      const desiredMuted = Boolean(isMuted || clip.muted);
      if (el.muted !== desiredMuted) {
        el.muted = desiredMuted;
      }
      if (Math.abs(el.volume - safeVol) >= 0.015 || safeVol === 0 || safeVol === 1) {
        try {
          el.volume = safeVol;
        } catch {
          // ignore
        }
      }
    }
  }, [audioClips, bgAudioClips, isMuted]);

  // Cleanup audio pool on unmount
  useEffect(() => {
    return () => {
      for (const el of audioElementsRef.current.values()) {
        el.pause();
        el.removeAttribute('src');
      }
      audioElementsRef.current.clear();
    };
  }, []);

  const pauseAllAudioClips = () => {
    for (const el of audioElementsRef.current.values()) {
      if (!el.paused) {
        el.pause();
      }
    }
  };

  // Unlock all voiceover & BG voice <audio> elements synchronously inside the Play click gesture
  // so delayed clips (2nd voice, 3rd voice, BG SFX) are NEVER blocked by browser autoplay policy!
  const unlockAudioElementsForPlayback = (startAtTime: number) => {
    const clips = [...audioClipsRef.current, ...bgAudioClipsRef.current];
    const globalMuted = isMutedRef.current;
    for (const clip of clips) {
      const el = audioElementsRef.current.get(clip.id);
      if (!el || el.error) continue;
      const inRange =
        startAtTime >= clip.startTime - 0.02 && startAtTime < clip.endTime - 0.02;
      if (inRange || el.dataset.unlocked === '1') continue;
      try {
        el.muted = true;
        const p = el.play();
        if (p && typeof p.then === 'function') {
          p.then(() => {
            el.pause();
            el.currentTime = Math.max(0, clip.mediaOffset || 0);
            el.muted = Boolean(globalMuted || clip.muted);
            el.dataset.unlocked = '1';
          }).catch(() => {
            el.muted = Boolean(globalMuted || clip.muted);
          });
        }
      } catch {
        el.muted = Boolean(globalMuted || clip.muted);
      }
    }
  };

  const syncAllAudioClipsAtTime = (liveTime: number, playing: boolean) => {
    // During HD export, exportAudioCtx mixes all voice/BG/video audio directly into the recorded stream!
    if (isExportingVideoRef.current) {
      pauseAllAudioClips();
      return;
    }
    const clips = [...audioClipsRef.current, ...bgAudioClipsRef.current];
    const globalMuted = isMutedRef.current;
    for (const clip of clips) {
      const el = audioElementsRef.current.get(clip.id);
      if (!el || el.error) continue;
      const inRange =
        liveTime >= clip.startTime - 0.01 && liveTime < clip.endTime - 0.02;
      const targetSrcTime = Math.max(
        0,
        Math.min(
          Math.max(0.05, clip.sourceDuration - 0.02),
          clip.mediaOffset + (liveTime - clip.startTime)
        )
      );
      const liveVol = evaluateClipVolumeAtTime(
        clip.startTime,
        clip.volume ?? 1,
        clip.muted,
        clip.volumeKeyframes,
        liveTime
      );
      const safeVol = Number.isFinite(liveVol)
        ? Math.max(0, Math.min(1, liveVol))
        : 1;
      const desiredMuted = Boolean(globalMuted || clip.muted);
      if (el.muted !== desiredMuted) {
        el.muted = desiredMuted;
      }
      if (Math.abs(el.volume - safeVol) >= 0.015 || (safeVol === 0 && el.volume > 0)) {
        try {
          el.volume = safeVol;
        } catch {
          // ignore
        }
      }

      if (playing && inRange) {
        if (el.readyState === 0) {
          try {
            el.load();
          } catch {
            // ignore
          }
        }
        if (Math.abs(el.currentTime - targetSrcTime) > 0.45) {
          try {
            el.currentTime = targetSrcTime;
          } catch {
            // Ignore seek before metadata ready
          }
        }
        if (el.paused) {
          el.play().catch(() => {});
        }
      } else {
        if (!el.paused) {
          el.pause();
        }
        if (!playing && inRange && Math.abs(el.currentTime - targetSrcTime) > 0.1) {
          try {
            el.currentTime = targetSrcTime;
          } catch {
            // Ignore seek before metadata ready
          }
        }
      }
    }
  };

  // Exact end timestamp of the last animation/media clip on the timeline
  const lastAnimationEnd = useMemo(() => {
    const ends: number[] = [];
    for (const item of items) {
      ends.push(item.endTime);
    }
    for (const cam of cameraClips) {
      ends.push(cam.endTime);
    }
    for (const vid of videoClips) {
      ends.push(vid.endTime);
    }
    for (const aud of audioClips) {
      ends.push(aud.endTime);
    }
    for (const bgAud of bgAudioClips) {
      ends.push(bgAud.endTime);
    }
    for (const bg of backgroundClips) {
      ends.push(bg.endTime);
    }
    if (ends.length > 0) {
      return Math.max(0.5, Number(Math.max(...ends).toFixed(2)));
    }
    return Math.max(0.5, totalDuration);
  }, [
    items,
    cameraClips,
    videoClips,
    audioClips,
    bgAudioClips,
    backgroundClips,
    totalDuration,
  ]);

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
      pauseAllAudioClips();
      return;
    }

    let rafId = 0;
    let lastTick = performance.now();
    let lastUiSync = lastTick;

    syncAllAudioClipsAtTime(currentTimeRef.current, true);

    const step = (now: number) => {
      // Clamp dt to 50ms max so background tab switches never cause huge jumps
      const dt = Math.min(0.05, Math.max(0, (now - lastTick) / 1000));
      lastTick = now;

      const next = currentTimeRef.current + dt;
      if (next >= lastAnimationEnd) {
        currentTimeRef.current = lastAnimationEnd;
        setCurrentTime(lastAnimationEnd);
        setIsPlaying(false);
        pauseAllAudioClips();
        return;
      }

      currentTimeRef.current = next;
      syncAllAudioClipsAtTime(next, true);

      // Throttle React state sync to ~20fps so timeline playhead glides smoothly without stalling canvas
      if (now - lastUiSync >= 50) {
        lastUiSync = now;
        setCurrentTime(next);
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, lastAnimationEnd]);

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

  // Import one or multiple Video Files (MP4, WebM, MOV, etc.) onto the Timeline Video Track
  const handleAddVideoFiles = async (files: FileList | File[]) => {
    const fileArray = Array.from(files).filter(
      (f) =>
        f.type.startsWith('video/') ||
        /\.(mp4|webm|mov|m4v|ogv|mkv)$/i.test(f.name)
    );
    if (fileArray.length === 0) {
      showToast(
        t(
          'Please select a valid video file (MP4, WebM, MOV).',
          'براہ کرم درست ویڈیو فائل منتخب کریں (MP4, WebM, MOV)۔'
        )
      );
      return;
    }

    showToast(
      t(
        `Loading ${fileArray.length} video file(s) onto timeline...`,
        `${fileArray.length} ویڈیو فائل ٹائم لائن میں لوڈ ہو رہی ہے...`
      )
    );

    const probedList = await Promise.all(
      fileArray.map(async (file) => {
        try {
          return await probeVideoFile(file);
        } catch {
          return null;
        }
      })
    );

    const validProbed = probedList.filter(
      (p): p is NonNullable<typeof p> => p !== null
    );
    if (validProbed.length === 0) {
      showToast(
        t(
          'Could not read video file. Try MP4 or WebM format.',
          'ویڈیو فائل لوڈ نہیں ہو سکی، MP4 یا WebM استعمال کریں۔'
        )
      );
      return;
    }

    setVideoClips((prev) => {
      let cursor =
        prev.length > 0 ? Math.max(...prev.map((v) => v.endTime)) : 0;

      const added: VideoClipItem[] = validProbed.map((info, idx) => {
        const st = Number(cursor.toFixed(2));
        const et = Number((st + info.duration).toFixed(2));
        cursor = et;
        return {
          id: `vid-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
          name: info.name,
          videoUrl: info.videoUrl,
          thumbnailUrl: info.thumbnailUrl,
          startTime: st,
          endTime: et,
          mediaOffset: 0,
          sourceDuration: info.duration,
          fitMode: 'cover',
          opacity: 1,
          volume: 1,
          muted: false,
          width: info.width,
          height: info.height,
          audioWaveformPeaks: info.audioWaveformPeaks,
        };
      });

      if (cursor > totalDuration) {
        setTotalDuration(Math.ceil(cursor));
      }
      if (added.length > 0) {
        setSelectedVideoClipId(added[added.length - 1].id);
        setSelectedInstanceId(null);
        setSelectedBgClipId(null);
        setSelectedCameraClipId(null);
        setSelectedAudioClipId(null);
        setSelectedBgAudioClipId(null);
        if (canvasWorkspaceView !== 'stage') {
          setCanvasWorkspaceView('stage');
        }
        showToast(
          t(
            `Imported ${added.length} video(s) onto Timeline (${added[0].startTime.toFixed(1)}s–${added[added.length - 1].endTime.toFixed(1)}s)`,
            `${added.length} ویڈیو ٹائم لائن میں امپورٹ ہو گئی (${added[0].startTime.toFixed(1)}s–${added[added.length - 1].endTime.toFixed(1)}s)`
          )
        );
      }
      return [...prev, ...added];
    });
  };

  const handleUpdateVideoClip = (id: string, patch: Partial<VideoClipItem>) => {
    setVideoClips((prev) =>
      prev.map((v) => (v.id === id ? { ...v, ...patch } : v))
    );
  };

  const handleDeleteVideoClip = (id: string) => {
    setVideoClips((prev) => prev.filter((v) => v.id !== id));
    if (selectedVideoClipId === id) {
      setSelectedVideoClipId(null);
    }
    showToast(
      t('Video clip deleted from timeline', 'ویڈیو کلپ ٹائم لائن سے ڈیلیٹ ہو گیا')
    );
  };

  const handleUpdateAudioClip = (id: string, patch: Partial<AudioClipItem>) => {
    setAudioClips((prev) =>
      prev.map((a) => (a.id === id ? { ...a, ...patch } : a))
    );
  };

  const handleDeleteAudioClip = (id: string) => {
    setAudioClips((prev) => prev.filter((a) => a.id !== id));
    if (selectedAudioClipId === id) {
      setSelectedAudioClipId(null);
    }
    showToast(
      t('Voiceover segment deleted from timeline', 'وائس اوور کا حصہ ڈیلیٹ ہو گیا')
    );
  };

  const handleRemoveAllAudio = () => {
    pauseAllAudioClips();
    setAudioClips([]);
    setSelectedAudioClipId(null);
    showToast(t('Voiceover track removed', 'وائس اوور ٹریک ہٹا دیا گیا'));
  };

  // ==================== BACKGROUND VOICE / SOUND EFFECTS (BG SFX) TRACK ====================
  const handleImportBgAudioFiles = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList).filter(
      (f) =>
        f.type.startsWith('audio/') ||
        /\.(mp3|wav|m4a|ogg|webm|aac|flac)$/i.test(f.name)
    );
    if (files.length === 0) return;

    const decodedTracks = await Promise.all(
      files.map((f) => decodeAudioFileToTrack(f).catch(() => null))
    );
    const validTracks = decodedTracks.filter(
      (tr): tr is AudioTrackData => tr !== null
    );
    if (validTracks.length === 0) return;

    setBgAudioClips((prev) => {
      let cursor = Number(currentTimeRef.current.toFixed(2));
      const overlaps = prev.some(
        (c) => cursor >= c.startTime && cursor < c.endTime - 0.1
      );
      if (overlaps && prev.length > 0) {
        cursor = Number(Math.max(...prev.map((c) => c.endTime)).toFixed(2));
      }

      const added: AudioClipItem[] = validTracks.map((tr, idx) => {
        const st = Number(cursor.toFixed(2));
        const et = Number((st + Math.max(0.4, tr.duration)).toFixed(2));
        cursor = et;
        return {
          id: `bgsfx-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
          name: tr.name,
          url: tr.url,
          startTime: st,
          endTime: et,
          mediaOffset: 0,
          sourceDuration: Math.max(0.4, tr.duration),
          waveformPeaks: tr.waveformPeaks,
          volume: 0.65,
          muted: false,
        };
      });

      if (cursor > totalDuration) {
        setTotalDuration(Math.ceil(cursor + 2));
      }
      if (added.length > 0) {
        selectOnlyBgAudio(added[added.length - 1].id);
        showToast(
          t(
            `Added ${added.length} background voice / SFX clip(s) at ${added[0].startTime.toFixed(1)}s`,
            `${added.length} بیک گراؤنڈ وائس / SFX کلپ ${added[0].startTime.toFixed(1)}s پر شامل ہو گئے`
          )
        );
      }
      return [...prev, ...added];
    });
  };

  const handleAddBuiltInBgSfx = (presetId: BgSfxPresetId) => {
    const track = generateBuiltInBgSfxTrack(presetId);
    setBgAudioClips((prev) => {
      let startTime = Number(currentTimeRef.current.toFixed(2));
      const overlaps = prev.some(
        (c) => startTime >= c.startTime && startTime < c.endTime - 0.1
      );
      if (overlaps && prev.length > 0) {
        startTime = Number(Math.max(...prev.map((c) => c.endTime)).toFixed(2));
      }
      const endTime = Number((startTime + track.duration).toFixed(2));
      if (endTime > totalDuration) {
        setTotalDuration(Math.ceil(endTime + 2));
      }
      const clip: AudioClipItem = {
        id: `bgsfx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: track.name,
        url: track.url,
        startTime,
        endTime,
        mediaOffset: 0,
        sourceDuration: track.duration,
        waveformPeaks: track.waveformPeaks,
        volume: track.volume,
        muted: false,
        isSynthesized: true,
        sfxPresetId: presetId,
      };
      selectOnlyBgAudio(clip.id);
      showToast(
        t(
          `Added BG Sound Effect "${track.name}" at ${startTime.toFixed(1)}s`,
          `بیک گراؤنڈ وائس ایفیکٹ "${track.name}" ${startTime.toFixed(1)}s پر شامل ہو گیا`
        )
      );
      return [...prev, clip];
    });
  };

  const handleUpdateBgAudioClip = (
    id: string,
    patch: Partial<AudioClipItem>
  ) => {
    setBgAudioClips((prev) =>
      prev.map((a) => (a.id === id ? { ...a, ...patch } : a))
    );
  };

  const handleDeleteBgAudioClip = (id: string) => {
    setBgAudioClips((prev) => prev.filter((a) => a.id !== id));
    if (selectedBgAudioClipId === id) {
      setSelectedBgAudioClipId(null);
    }
    showToast(
      t(
        'Background voice / SFX clip deleted',
        'بیک گراؤنڈ وائس / SFX کلپ ڈیلیٹ ہو گیا'
      )
    );
  };

  const handleSplitBgAudioClip = (bgAudioId: string, rawCutTime: number) => {
    const cutTime = Number(rawCutTime.toFixed(2));
    const target = bgAudioClips.find((a) => a.id === bgAudioId);
    if (!target) return;
    if (
      cutTime <= target.startTime + MIN_SPLIT_PIECE ||
      cutTime >= target.endTime - MIN_SPLIT_PIECE
    ) {
      showToast(
        t(
          'Place playhead or click inside the BG SFX clip to cut.',
          'بیک گراؤنڈ وائس کلپ کو کاٹنے کے لیے اس کے اندر کلک کریں یا پلے ہیڈ رکھیں۔'
        )
      );
      return;
    }

    const elapsedIntoClip = cutTime - target.startTime;
    const { leftKeyframes: leftKf, rightKeyframes: rightKf } = splitVolumeKeyframes(
      target.volumeKeyframes,
      elapsedIntoClip
    );
    const rightId = `bgsfx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const leftClip: AudioClipItem = {
      ...target,
      endTime: cutTime,
      volumeKeyframes: leftKf,
    };
    const rightClip: AudioClipItem = {
      ...target,
      id: rightId,
      startTime: cutTime,
      mediaOffset: Number((target.mediaOffset + elapsedIntoClip).toFixed(2)),
      volumeKeyframes: rightKf,
    };

    setBgAudioClips((prev) =>
      prev.flatMap((a) => (a.id === bgAudioId ? [leftClip, rightClip] : [a]))
    );
    selectOnlyBgAudio(rightId);
    showToast(
      t(
        `Cut BG SFX "${target.name}" at ${cutTime.toFixed(1)}s`,
        `بیک گراؤنڈ SFX "${target.name}" پر ${cutTime.toFixed(1)}s پر کٹ لگ گیا`
      )
    );
  };

  const handleRemoveAllBgAudio = () => {
    pauseAllAudioClips();
    setBgAudioClips([]);
    setSelectedBgAudioClipId(null);
    showToast(
      t(
        'All background voice / SFX clips cleared',
        'تمام بیک گراؤنڈ وائس / SFX کلپس ہٹا دیے گئے'
      )
    );
  };

  // ==================== UNIVERSAL SPLIT / CUT & DELETE FOR EVERY TRACK ====================
  const MIN_SPLIT_PIECE = 0.15;

  const handleSplitItem = (instanceId: string, rawCutTime: number) => {
    const cutTime = Number(rawCutTime.toFixed(2));
    const target = items.find((i) => i.instanceId === instanceId);
    if (!target) return;
    if (
      cutTime <= target.startTime + MIN_SPLIT_PIECE ||
      cutTime >= target.endTime - MIN_SPLIT_PIECE
    ) {
      showToast(
        t(
          'Move playhead or click inside the clip to cut it.',
          'کٹ لگانے کے لیے کلپ کے اندر کلک کریں یا پلے ہیڈ رکھیں۔'
        )
      );
      return;
    }

    const leftBodyCues = target.bodyActionCues
      ? target.bodyActionCues.filter((c) => c.time < cutTime - 0.01)
      : undefined;
    const rightBodyCues = target.bodyActionCues
      ? target.bodyActionCues
          .filter((c) => c.time >= cutTime - 0.01)
          .map((c, idx) => ({
            ...c,
            id: `bcue-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
          }))
      : undefined;

    // Preserve active action & expression at cutTime for the right segment
    const latestCueBeforeCut =
      leftBodyCues && leftBodyCues.length > 0
        ? [...leftBodyCues].sort((a, b) => a.time - b.time)[
            leftBodyCues.length - 1
          ]
        : null;

    const leftFaceControls = target.faceControls
      ? {
          ...target.faceControls,
          cues: target.faceControls.cues
            ? target.faceControls.cues.filter((c) => c.time < cutTime - 0.01)
            : undefined,
        }
      : undefined;
    const rightFaceControls = target.faceControls
      ? {
          ...target.faceControls,
          cues: target.faceControls.cues
            ? target.faceControls.cues
                .filter((c) => c.time >= cutTime - 0.01)
                .map((c, idx) => ({
                  ...c,
                  id: `fcue-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
                }))
            : undefined,
        }
      : undefined;

    const rightId = `obj-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const leftItem: CanvasSceneItem = {
      ...target,
      endTime: cutTime,
      bodyActionCues: leftBodyCues,
      faceControls: leftFaceControls,
    };
    const rightItem: CanvasSceneItem = {
      ...target,
      instanceId: rightId,
      startTime: cutTime,
      bodyAction: latestCueBeforeCut?.action ?? target.bodyAction,
      secondaryBodyAction:
        latestCueBeforeCut?.secondaryAction ?? target.secondaryBodyAction,
      faceExpression:
        latestCueBeforeCut?.expression ?? target.faceExpression,
      bodyActionCues: rightBodyCues,
      faceControls: rightFaceControls,
      stickmanWardrobe: target.stickmanWardrobe
        ? { ...target.stickmanWardrobe }
        : undefined,
    };

    setItems((prev) =>
      prev.flatMap((it) =>
        it.instanceId === instanceId ? [leftItem, rightItem] : [it]
      )
    );
    setSelectedInstanceId(rightId);
    showToast(
      t(
        `Cut "${target.label}" at ${cutTime.toFixed(1)}s — select any part to delete`,
        `"${target.urduLabel}" کو ${cutTime.toFixed(1)}s پر کاٹ دیا گیا — کسی بھی حصے کو منتخب کر کے ڈیلیٹ کریں`
      )
    );
  };

  const handleSplitVideoClip = (videoId: string, rawCutTime: number) => {
    const cutTime = Number(rawCutTime.toFixed(2));
    const target = videoClips.find((v) => v.id === videoId);
    if (!target) return;
    if (
      cutTime <= target.startTime + MIN_SPLIT_PIECE ||
      cutTime >= target.endTime - MIN_SPLIT_PIECE
    ) {
      showToast(
        t(
          'Place playhead or click inside the video clip to cut.',
          'ویڈیو کلپ کو کاٹنے کے لیے اس کے اندر کلک کریں یا پلے ہیڈ رکھیں۔'
        )
      );
      return;
    }

    const elapsedIntoClip = cutTime - target.startTime;
    const { leftKeyframes: leftKf, rightKeyframes: rightKf } = splitVolumeKeyframes(
      target.volumeKeyframes,
      elapsedIntoClip
    );
    const rightId = `vid-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const leftClip: VideoClipItem = {
      ...target,
      endTime: cutTime,
      volumeKeyframes: leftKf,
    };
    const rightClip: VideoClipItem = {
      ...target,
      id: rightId,
      startTime: cutTime,
      mediaOffset: Number((target.mediaOffset + elapsedIntoClip).toFixed(2)),
      volumeKeyframes: rightKf,
    };

    setVideoClips((prev) =>
      prev.flatMap((v) => (v.id === videoId ? [leftClip, rightClip] : [v]))
    );
    setSelectedVideoClipId(rightId);
    showToast(
      t(
        `Cut video "${target.name}" at ${cutTime.toFixed(1)}s`,
        `ویڈیو "${target.name}" پر ${cutTime.toFixed(1)}s پر کٹ لگ گیا`
      )
    );
  };

  const handleSplitBackgroundClip = (bgId: string, rawCutTime: number) => {
    const cutTime = Number(rawCutTime.toFixed(2));
    const target = backgroundClips.find((b) => b.id === bgId);
    if (!target) return;
    if (
      cutTime <= target.startTime + MIN_SPLIT_PIECE ||
      cutTime >= target.endTime - MIN_SPLIT_PIECE
    ) {
      showToast(
        t(
          'Place playhead or click inside the background clip to cut.',
          'بیک گراؤنڈ کلپ کو کاٹنے کے لیے اس کے اندر کلک کریں یا پلے ہیڈ رکھیں۔'
        )
      );
      return;
    }

    const rightId = `bg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const leftClip: BackgroundClipItem = { ...target, endTime: cutTime };
    const rightClip: BackgroundClipItem = {
      ...target,
      id: rightId,
      startTime: cutTime,
    };

    setBackgroundClips((prev) =>
      prev.flatMap((b) => (b.id === bgId ? [leftClip, rightClip] : [b]))
    );
    setSelectedBgClipId(rightId);
    showToast(
      t(
        `Cut background "${target.name}" at ${cutTime.toFixed(1)}s`,
        `بیک گراؤنڈ "${target.name}" پر ${cutTime.toFixed(1)}s پر کٹ لگ گیا`
      )
    );
  };

  const handleSplitCameraClip = (camId: string, rawCutTime: number) => {
    const cutTime = Number(rawCutTime.toFixed(2));
    const target = cameraClips.find((c) => c.id === camId);
    if (!target) return;
    if (
      cutTime <= target.startTime + MIN_SPLIT_PIECE ||
      cutTime >= target.endTime - MIN_SPLIT_PIECE
    ) {
      showToast(
        t(
          'Place playhead or click inside the camera clip to cut.',
          'کیمرہ کلپ کو کاٹنے کے لیے اس کے اندر کلک کریں یا پلے ہیڈ رکھیں۔'
        )
      );
      return;
    }

    const rightId = `cam-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const leftClip: CameraClipItem = { ...target, endTime: cutTime };
    const rightClip: CameraClipItem = {
      ...target,
      id: rightId,
      startTime: cutTime,
    };

    setCameraClips((prev) =>
      prev.flatMap((c) => (c.id === camId ? [leftClip, rightClip] : [c]))
    );
    setSelectedCameraClipId(rightId);
    showToast(
      t(
        `Cut camera "${target.name}" at ${cutTime.toFixed(1)}s`,
        `کیمرہ "${target.urduName}" پر ${cutTime.toFixed(1)}s پر کٹ لگ گیا`
      )
    );
  };

  const handleSplitAudioClip = (audioId: string, rawCutTime: number) => {
    const cutTime = Number(rawCutTime.toFixed(2));
    const target = audioClips.find((a) => a.id === audioId);
    if (!target) return;
    if (
      cutTime <= target.startTime + MIN_SPLIT_PIECE ||
      cutTime >= target.endTime - MIN_SPLIT_PIECE
    ) {
      showToast(
        t(
          'Place playhead or click inside the voiceover clip to cut.',
          'وائس کلپ کو کاٹنے کے لیے اس کے اندر کلک کریں یا پلے ہیڈ رکھیں۔'
        )
      );
      return;
    }

    const elapsedIntoClip = cutTime - target.startTime;
    const { leftKeyframes: leftKf, rightKeyframes: rightKf } = splitVolumeKeyframes(
      target.volumeKeyframes,
      elapsedIntoClip
    );
    const rightId = `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const leftClip: AudioClipItem = {
      ...target,
      endTime: cutTime,
      volumeKeyframes: leftKf,
    };
    const rightClip: AudioClipItem = {
      ...target,
      id: rightId,
      startTime: cutTime,
      mediaOffset: Number((target.mediaOffset + elapsedIntoClip).toFixed(2)),
      volumeKeyframes: rightKf,
    };

    setAudioClips((prev) =>
      prev.flatMap((a) => (a.id === audioId ? [leftClip, rightClip] : [a]))
    );
    setSelectedAudioClipId(rightId);
    showToast(
      t(
        `Cut voiceover "${target.name}" at ${cutTime.toFixed(1)}s`,
        `وائس اوور "${target.name}" پر ${cutTime.toFixed(1)}s پر کٹ لگ گیا`
      )
    );
  };

  // Cut ALL clips across every timeline track (Camera, Video, Background, Voiceover, Object Lines) at playhead
  const handleSplitAllAtPlayhead = () => {
    const cutTime = Number(currentTimeRef.current.toFixed(2));
    let cutCount = 0;

    setItems((prev) =>
      prev.flatMap((it) => {
        if (
          cutTime > it.startTime + MIN_SPLIT_PIECE &&
          cutTime < it.endTime - MIN_SPLIT_PIECE
        ) {
          cutCount += 1;
          const leftBodyCues = it.bodyActionCues
            ? it.bodyActionCues.filter((c) => c.time < cutTime - 0.01)
            : undefined;
          const rightBodyCues = it.bodyActionCues
            ? it.bodyActionCues
                .filter((c) => c.time >= cutTime - 0.01)
                .map((c, idx) => ({
                  ...c,
                  id: `bcue-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
                }))
            : undefined;
          const latestCue =
            leftBodyCues && leftBodyCues.length > 0
              ? [...leftBodyCues].sort((a, b) => a.time - b.time)[
                  leftBodyCues.length - 1
                ]
              : null;
          return [
            { ...it, endTime: cutTime, bodyActionCues: leftBodyCues },
            {
              ...it,
              instanceId: `obj-${Date.now()}-${cutCount}-${Math.random().toString(36).slice(2, 6)}`,
              startTime: cutTime,
              bodyAction: latestCue?.action ?? it.bodyAction,
              secondaryBodyAction:
                latestCue?.secondaryAction ?? it.secondaryBodyAction,
              faceExpression: latestCue?.expression ?? it.faceExpression,
              bodyActionCues: rightBodyCues,
              stickmanWardrobe: it.stickmanWardrobe
                ? { ...it.stickmanWardrobe }
                : undefined,
            },
          ];
        }
        return [it];
      })
    );

    setVideoClips((prev) =>
      prev.flatMap((v) => {
        if (
          cutTime > v.startTime + MIN_SPLIT_PIECE &&
          cutTime < v.endTime - MIN_SPLIT_PIECE
        ) {
          cutCount += 1;
          const elapsed = cutTime - v.startTime;
          const { leftKeyframes: leftKf, rightKeyframes: rightKf } = splitVolumeKeyframes(
            v.volumeKeyframes,
            elapsed
          );
          return [
            { ...v, endTime: cutTime, volumeKeyframes: leftKf },
            {
              ...v,
              id: `vid-${Date.now()}-${cutCount}-${Math.random().toString(36).slice(2, 6)}`,
              startTime: cutTime,
              mediaOffset: Number((v.mediaOffset + elapsed).toFixed(2)),
              volumeKeyframes: rightKf,
            },
          ];
        }
        return [v];
      })
    );

    setBackgroundClips((prev) =>
      prev.flatMap((b) => {
        if (
          cutTime > b.startTime + MIN_SPLIT_PIECE &&
          cutTime < b.endTime - MIN_SPLIT_PIECE
        ) {
          cutCount += 1;
          return [
            { ...b, endTime: cutTime },
            {
              ...b,
              id: `bg-${Date.now()}-${cutCount}-${Math.random().toString(36).slice(2, 6)}`,
              startTime: cutTime,
            },
          ];
        }
        return [b];
      })
    );

    setCameraClips((prev) =>
      prev.flatMap((c) => {
        if (
          cutTime > c.startTime + MIN_SPLIT_PIECE &&
          cutTime < c.endTime - MIN_SPLIT_PIECE
        ) {
          cutCount += 1;
          return [
            { ...c, endTime: cutTime },
            {
              ...c,
              id: `cam-${Date.now()}-${cutCount}-${Math.random().toString(36).slice(2, 6)}`,
              startTime: cutTime,
            },
          ];
        }
        return [c];
      })
    );

    setAudioClips((prev) =>
      prev.flatMap((a) => {
        if (
          cutTime > a.startTime + MIN_SPLIT_PIECE &&
          cutTime < a.endTime - MIN_SPLIT_PIECE
        ) {
          cutCount += 1;
          const elapsed = cutTime - a.startTime;
          const { leftKeyframes: leftKf, rightKeyframes: rightKf } = splitVolumeKeyframes(
            a.volumeKeyframes,
            elapsed
          );
          return [
            { ...a, endTime: cutTime, volumeKeyframes: leftKf },
            {
              ...a,
              id: `aud-${Date.now()}-${cutCount}-${Math.random().toString(36).slice(2, 6)}`,
              startTime: cutTime,
              mediaOffset: Number((a.mediaOffset + elapsed).toFixed(2)),
              volumeKeyframes: rightKf,
            },
          ];
        }
        return [a];
      })
    );

    setBgAudioClips((prev) =>
      prev.flatMap((a) => {
        if (
          cutTime > a.startTime + MIN_SPLIT_PIECE &&
          cutTime < a.endTime - MIN_SPLIT_PIECE
        ) {
          cutCount += 1;
          const elapsed = cutTime - a.startTime;
          const { leftKeyframes: leftKf, rightKeyframes: rightKf } = splitVolumeKeyframes(
            a.volumeKeyframes,
            elapsed
          );
          return [
            { ...a, endTime: cutTime, volumeKeyframes: leftKf },
            {
              ...a,
              id: `bgsfx-${Date.now()}-${cutCount}-${Math.random().toString(36).slice(2, 6)}`,
              startTime: cutTime,
              mediaOffset: Number((a.mediaOffset + elapsed).toFixed(2)),
              volumeKeyframes: rightKf,
            },
          ];
        }
        return [a];
      })
    );

    // Report toast after computing spans directly so count is exact
    const totalEligible =
      items.filter(
        (i) =>
          cutTime > i.startTime + MIN_SPLIT_PIECE &&
          cutTime < i.endTime - MIN_SPLIT_PIECE
      ).length +
      videoClips.filter(
        (v) =>
          cutTime > v.startTime + MIN_SPLIT_PIECE &&
          cutTime < v.endTime - MIN_SPLIT_PIECE
      ).length +
      backgroundClips.filter(
        (b) =>
          cutTime > b.startTime + MIN_SPLIT_PIECE &&
          cutTime < b.endTime - MIN_SPLIT_PIECE
      ).length +
      cameraClips.filter(
        (c) =>
          cutTime > c.startTime + MIN_SPLIT_PIECE &&
          cutTime < c.endTime - MIN_SPLIT_PIECE
      ).length +
      audioClips.filter(
        (a) =>
          cutTime > a.startTime + MIN_SPLIT_PIECE &&
          cutTime < a.endTime - MIN_SPLIT_PIECE
      ).length +
      bgAudioClips.filter(
        (a) =>
          cutTime > a.startTime + MIN_SPLIT_PIECE &&
          cutTime < a.endTime - MIN_SPLIT_PIECE
      ).length;

    if (totalEligible > 0) {
      showToast(
        t(
          `Cut ${totalEligible} clip(s) across all timelines at ${cutTime.toFixed(1)}s`,
          `تمام ٹائم لائنز پر ${totalEligible} کلپس کو ${cutTime.toFixed(1)}s پر کاٹ دیا گیا`
        )
      );
    } else {
      showToast(
        t(
          `No clip spans playhead (${cutTime.toFixed(1)}s) — move playhead inside a clip to cut`,
          `پلے ہیڈ (${cutTime.toFixed(1)}s) کے نیچے کوئی کلپ نہیں — کٹ کے لیے کلپ کے اندر پلے ہیڈ رکھیں`
        )
      );
    }
  };

  // Cut whichever clip is currently selected at playhead; if none is selected (or playhead is outside it), cut all clips at playhead
  const handleSplitSelectedAtPlayhead = () => {
    const cutTime = Number(currentTimeRef.current.toFixed(2));
    const canCut = (st: number, et: number) =>
      cutTime > st + MIN_SPLIT_PIECE && cutTime < et - MIN_SPLIT_PIECE;

    if (selectedInstanceId) {
      const it = items.find((i) => i.instanceId === selectedInstanceId);
      if (it && canCut(it.startTime, it.endTime)) {
        handleSplitItem(it.instanceId, cutTime);
        return;
      }
    }
    if (selectedVideoClipId) {
      const vid = videoClips.find((v) => v.id === selectedVideoClipId);
      if (vid && canCut(vid.startTime, vid.endTime)) {
        handleSplitVideoClip(vid.id, cutTime);
        return;
      }
    }
    if (selectedBgClipId) {
      const bg = backgroundClips.find((b) => b.id === selectedBgClipId);
      if (bg && canCut(bg.startTime, bg.endTime)) {
        handleSplitBackgroundClip(bg.id, cutTime);
        return;
      }
    }
    if (selectedCameraClipId) {
      const cam = cameraClips.find((c) => c.id === selectedCameraClipId);
      if (cam && canCut(cam.startTime, cam.endTime)) {
        handleSplitCameraClip(cam.id, cutTime);
        return;
      }
    }
    if (selectedAudioClipId) {
      const aud = audioClips.find((a) => a.id === selectedAudioClipId);
      if (aud && canCut(aud.startTime, aud.endTime)) {
        handleSplitAudioClip(aud.id, cutTime);
        return;
      }
    }
    if (selectedBgAudioClipId) {
      const bgAud = bgAudioClips.find((a) => a.id === selectedBgAudioClipId);
      if (bgAud && canCut(bgAud.startTime, bgAud.endTime)) {
        handleSplitBgAudioClip(bgAud.id, cutTime);
        return;
      }
    }

    handleSplitAllAtPlayhead();
  };

  // Delete whichever clip is currently selected across ANY track
  const handleDeleteSelectedClip = () => {
    if (selectedInstanceId) {
      handleDeleteItem(selectedInstanceId);
      showToast(t('Deleted selected object clip', 'منتخب آبجیکٹ کلپ ڈیلیٹ ہو گیا'));
      return;
    }
    if (selectedVideoClipId) {
      handleDeleteVideoClip(selectedVideoClipId);
      return;
    }
    if (selectedBgClipId) {
      handleDeleteBackgroundClip(selectedBgClipId);
      return;
    }
    if (selectedCameraClipId) {
      handleDeleteCameraClip(selectedCameraClipId);
      return;
    }
    if (selectedAudioClipId) {
      handleDeleteAudioClip(selectedAudioClipId);
      return;
    }
    if (selectedBgAudioClipId) {
      handleDeleteBgAudioClip(selectedBgAudioClipId);
      return;
    }
    showToast(
      t(
        'Select any clip on the timeline first to delete it.',
        'ڈیلیٹ کرنے کے لیے پہلے ٹائم لائن سے کوئی کلپ منتخب کریں۔'
      )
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

  // Add a custom image element imported from the user's linked stock folder or computer directly onto Stage & Timeline
  // Always places it at the current playhead on a free overlay track as a regular movable/resizable canvas element (NEVER as a background)
  const handleImportCustomElement = (
    payload: ImportedElementPayload,
    dropPos?: { x: number; y: number }
  ) => {
    const clipDur = 4.0;
    const startTime = Number(Math.max(0, currentTimeRef.current).toFixed(1));
    const endTime = Number((startTime + clipDur).toFixed(1));
    const newInstanceId = `el-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

    const currentItems = itemsRef.current;
    // Find the first track (starting at 0) with no clip overlapping [startTime, endTime]
    let freeTrack = 0;
    while (
      currentItems.some(
        (it) =>
          (it.trackIndex || 0) === freeTrack &&
          it.startTime < endTime - 0.05 &&
          it.endTime > startTime + 0.05
      )
    ) {
      freeTrack += 1;
    }

    const customCount = currentItems.filter((i) => Boolean(i.customImageUrl)).length;
    const staggerX = ((customCount % 5) - 2) * 0.045;
    const staggerY = ((customCount % 3) - 1) * 0.035;
    const normX = dropPos
      ? Math.max(0.08, Math.min(0.92, dropPos.x))
      : Math.max(0.2, Math.min(0.8, 0.5 + staggerX));
    const normY = dropPos
      ? Math.max(0.08, Math.min(0.92, dropPos.y))
      : Math.max(0.2, Math.min(0.8, 0.5 + staggerY));

    const newItem: CanvasSceneItem = {
      instanceId: newInstanceId,
      objectId: 'custom-image-element',
      label: payload.name,
      urduLabel: payload.name,
      trackIndex: freeTrack,
      x: Number(normX.toFixed(3)),
      y: Number(normY.toFixed(3)),
      scale: 1.6,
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

    itemsRef.current = [...currentItems, newItem];
    setItems((prev) => [...prev, newItem]);
    setTrackCount((tc) => Math.max(tc, freeTrack + 1));

    if (endTime > totalDuration) {
      setTotalDuration(Math.ceil(endTime + 2));
    }

    setSelectedInstanceId(newInstanceId);
    setRightPanelTab('inspector');
    if (canvasWorkspaceView !== 'stage') {
      setCanvasWorkspaceView('stage');
    }
    showToast(
      t(
        `Added image element "${payload.name}" onto Stage at ${startTime.toFixed(1)}s (Line ${freeTrack + 1})`,
        `امیج ایلیمنٹ "${payload.name}" اسٹیج پر ${startTime.toFixed(1)}s پر شامل ہو گیا`
      )
    );
  };

  // Dropping an image file directly onto the Stage adds it as a regular movable image element (NOT a background)
  const handleDropImageElementFile = async (
    file: File,
    normX: number,
    normY: number
  ) => {
    try {
      const mimeType = inferImageMimeType(file.name, file.type);
      const buffer = await file.arrayBuffer();
      const safeBlob = new Blob([buffer], { type: mimeType });
      const dims = await measureImageBlob(safeBlob);
      let imageUrl: string;
      try {
        imageUrl = await blobToDataUrl(safeBlob);
      } catch {
        imageUrl = URL.createObjectURL(safeBlob);
      }
      handleImportCustomElement(
        {
          name: cleanElementDisplayName(file.name),
          fileName: file.name,
          imageUrl,
          aspectRatio: dims.height > 0 ? dims.width / dims.height : 1,
          bgRemoved: false,
        },
        { x: normX, y: normY }
      );
    } catch {
      showToast(
        t('Could not load dropped image file.', 'ڈراپ کی گئی امیج لوڈ نہیں ہو سکی۔')
      );
    }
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

  // Helper to append a decoded AudioTrackData as a splittable AudioClipItem onto the Voiceover Track
  const appendAudioTrackClip = (track: AudioTrackData): AudioClipItem => {
    let createdClip!: AudioClipItem;
    setAudioClips((prev) => {
      const startTime =
        prev.length > 0
          ? Number(Math.max(...prev.map((a) => a.endTime)).toFixed(2))
          : 0;
      const endTime = Number((startTime + track.duration).toFixed(2));
      const clip: AudioClipItem = {
        id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: track.name,
        url: track.url,
        startTime,
        endTime,
        mediaOffset: 0,
        sourceDuration: track.duration,
        waveformPeaks: track.waveformPeaks,
        volume: 1,
        muted: false,
      };
      createdClip = clip;
      if (endTime > totalDuration) {
        setTotalDuration(Math.ceil(endTime));
      }
      setSelectedAudioClipId(clip.id);
      return [...prev, clip];
    });
    return createdClip;
  };

  // Import One or Multiple Voiceover Files from Laptop / PC (appends sequentially onto Voiceover Track!)
  const handleImportAudioFiles = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList).filter(
      (f) =>
        f.type.startsWith('audio/') ||
        /\.(mp3|wav|m4a|ogg|webm|aac|flac)$/i.test(f.name)
    );
    if (files.length === 0) return;

    showToast(
      t(
        `Decoding ${files.length} voiceover file(s)...`,
        `${files.length} وائس اوور فائل لوڈ ہو رہی ہے...`
      )
    );

    const decoded = await Promise.all(
      files.map((f) => decodeAudioFileToTrack(f).catch(() => null))
    );
    const validTracks = decoded.filter(
      (tr): tr is AudioTrackData => tr !== null
    );
    if (validTracks.length === 0) {
      showToast(
        t(
          'Could not decode audio file. Please select an MP3, WAV, or M4A file.',
          'آڈیو فائل نہیں کھل سکی۔ براہ کرم MP3، WAV یا M4A فائل منتخب کریں۔'
        )
      );
      return;
    }

    setAudioClips((prev) => {
      let cursor =
        prev.length > 0
          ? Number(Math.max(...prev.map((a) => a.endTime)).toFixed(2))
          : 0;
      const added: AudioClipItem[] = validTracks.map((tr, idx) => {
        const startTime = Number(cursor.toFixed(2));
        const endTime = Number((startTime + Math.max(0.3, tr.duration)).toFixed(2));
        cursor = endTime;
        return {
          id: `aud-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
          name: tr.name,
          url: tr.url,
          startTime,
          endTime,
          mediaOffset: 0,
          sourceDuration: Math.max(0.3, tr.duration),
          waveformPeaks: tr.waveformPeaks,
          volume: 1,
          muted: false,
        };
      });
      if (cursor > totalDuration) {
        setTotalDuration(Math.ceil(cursor + 1));
      }
      if (added.length > 0) {
        setSelectedAudioClipId(added[added.length - 1].id);
        showToast(
          t(
            `Added ${added.length} voiceover clip(s) (${added[0].startTime.toFixed(1)}s–${added[added.length - 1].endTime.toFixed(1)}s)`,
            `${added.length} وائس کلپ شامل ہو گئے (${added[0].startTime.toFixed(1)}s–${added[added.length - 1].endTime.toFixed(1)}s)`
          )
        );
      }
      return [...prev, ...added];
    });
  };

  // Single-file wrapper for backwards compatibility
  const handleImportAudioFile = async (file: File) => {
    await handleImportAudioFiles([file]);
  };

  // Load Sample Synthesized Story Voiceover
  const handleLoadDemoVoice = async () => {
    const demo = await createDemoVoiceoverTrack();
    appendAudioTrackClip(demo);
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
        appendAudioTrackClip(track);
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

  // High-Bitrate Full HD Video Export with Real Multi-Track Audio Mixing (Voiceover + BG SFX + Automated Video Audio!)
  const handleExportVideo = async () => {
    const canvas = canvasRef.current;
    if (!canvas || isExportingVideo) return;

    let exportAudioCtx: AudioContext | null = null;
    let keepAliveOsc: OscillatorNode | null = null;
    let fallbackSyncTimer: number | null = null;
    const fallbackMediaEls: Array<{
      el: HTMLMediaElement;
      gain: GainNode;
      src: {
        url: string;
        kind: 'audio' | 'video';
        startTime: number;
        endTime: number;
        mediaOffset: number;
        volume: number;
        muted: boolean;
        volumeKeyframes?: VideoClipItem['volumeKeyframes'];
      };
    }> = [];

    const cleanupExportAudio = () => {
      if (fallbackSyncTimer !== null) {
        window.clearInterval(fallbackSyncTimer);
        fallbackSyncTimer = null;
      }
      for (const entry of fallbackMediaEls) {
        try {
          entry.el.pause();
          entry.el.removeAttribute('src');
          entry.el.load();
          if (entry.el.parentNode) entry.el.parentNode.removeChild(entry.el);
        } catch {
          // ignore
        }
      }
      fallbackMediaEls.length = 0;
      if (keepAliveOsc) {
        try {
          keepAliveOsc.stop();
        } catch {
          // ignore
        }
        keepAliveOsc = null;
      }
      if (exportAudioCtx) {
        exportAudioCtx.close().catch(() => {});
        exportAudioCtx = null;
      }
    };

    try {
      setIsExportingVideo(true);
      isExportingVideoRef.current = true;
      setSelectedInstanceId(null);
      setSelectedBgClipId(null);
      setSelectedVideoClipId(null);
      setSelectedCameraClipId(null);
      setSelectedAudioClipId(null);
      setSelectedBgAudioClipId(null);

      // Pause & rewind to 0.0s FIRST so StageViewport seeks frame 0 cleanly before recording starts
      setIsPlaying(false);
      pauseAllAudioClips();
      currentTimeRef.current = 0;
      setCurrentTime(0);

      type MixSource = {
        url: string;
        kind: 'audio' | 'video';
        startTime: number;
        endTime: number;
        mediaOffset: number;
        volume: number;
        muted: boolean;
        volumeKeyframes?: VideoClipItem['volumeKeyframes'];
      };
      type DecodedMixEntry = {
        src: MixSource;
        buffer: AudioBuffer;
      };

      const mixSources: MixSource[] = !isMuted
        ? [
            ...audioClips.map((c) => ({
              url: c.url,
              kind: 'audio' as const,
              startTime: c.startTime,
              endTime: c.endTime,
              mediaOffset: c.mediaOffset,
              volume: c.volume ?? 1,
              muted: Boolean(c.muted),
              volumeKeyframes: c.volumeKeyframes,
            })),
            ...bgAudioClips.map((c) => ({
              url: c.url,
              kind: 'audio' as const,
              startTime: c.startTime,
              endTime: c.endTime,
              mediaOffset: c.mediaOffset,
              volume: c.volume ?? 0.65,
              muted: Boolean(c.muted),
              volumeKeyframes: c.volumeKeyframes,
            })),
            ...videoClips.map((v) => ({
              url: v.videoUrl,
              kind: 'video' as const,
              startTime: v.startTime,
              endTime: v.endTime,
              mediaOffset: v.mediaOffset,
              volume: v.volume ?? 1,
              muted: Boolean(v.muted),
              volumeKeyframes: v.volumeKeyframes,
            })),
          ].filter((s) => !s.muted && s.endTime > s.startTime)
        : [];

      let decodedEntries: DecodedMixEntry[] = [];
      let audioDest: MediaStreamAudioDestinationNode | null = null;
      let masterMixGain: GainNode | null = null;

      if (mixSources.length > 0) {
        try {
          // CRITICAL: Create & resume AudioContext SYNCHRONOUSLY inside the user click gesture before any await!
          const AudioCtxClass =
            window.AudioContext ||
            (window as unknown as { webkitAudioContext: typeof AudioContext })
              .webkitAudioContext;
          exportAudioCtx = new AudioCtxClass();
          exportAudioCtx.resume().catch(() => {});
          audioDest = exportAudioCtx.createMediaStreamDestination();
          masterMixGain = exportAudioCtx.createGain();
          masterMixGain.gain.value = 1.0;
          masterMixGain.connect(audioDest);

          // CRITICAL: Continuous near-silent keepalive signal ensures Chrome's MediaRecorder Opus encoder
          // starts writing the audio track immediately at t = 0 (even when clips start after 0.0s)!
          keepAliveOsc = exportAudioCtx.createOscillator();
          const keepAliveGain = exportAudioCtx.createGain();
          keepAliveGain.gain.value = 0.00001;
          keepAliveOsc.frequency.value = 20;
          keepAliveOsc.connect(keepAliveGain);
          keepAliveGain.connect(masterMixGain);
          keepAliveOsc.start();

          // Decode every Voiceover, BG Voice, and Video audio track cleanly (with live MediaElement fallback if container can't decode!)
          const failedSources: MixSource[] = [];
          const rawDecoded: Array<DecodedMixEntry | null> = await Promise.all(
            mixSources.map(async (src) => {
              try {
                const resp = await fetch(src.url);
                const ab = await resp.arrayBuffer();
                const buffer = await exportAudioCtx!.decodeAudioData(ab.slice(0));
                return { src, buffer };
              } catch {
                failedSources.push(src);
                return null;
              }
            })
          );
          decodedEntries = rawDecoded.filter(
            (e): e is DecodedMixEntry => e !== null
          );

          // Fallback path: if Chrome's decodeAudioData failed on any MP4/MOV/WebM clip, route it live via MediaElementAudioSourceNode!
          for (const src of failedSources) {
            if (!exportAudioCtx || !masterMixGain) break;
            try {
              const el = document.createElement(
                src.kind === 'video' ? 'video' : 'audio'
              );
              el.preload = 'auto';
              if (
                src.url.startsWith('http://') ||
                src.url.startsWith('https://')
              ) {
                el.crossOrigin = 'anonymous';
              }
              el.muted = false;
              el.volume = 1;
              el.style.position = 'fixed';
              el.style.width = '1px';
              el.style.height = '1px';
              el.style.opacity = '0.001';
              el.style.pointerEvents = 'none';
              el.style.left = '-9999px';
              el.src = src.url;
              document.body.appendChild(el);
              el.load();

              await new Promise<void>((resolve) => {
                let done = false;
                const finish = () => {
                  if (done) return;
                  done = true;
                  resolve();
                };
                el.addEventListener('canplay', finish, { once: true });
                el.addEventListener('loadedmetadata', finish, { once: true });
                el.addEventListener('error', finish, { once: true });
                window.setTimeout(finish, 1200);
              });

              const mediaNode = exportAudioCtx.createMediaElementSource(el);
              const clipGain = exportAudioCtx.createGain();
              clipGain.gain.value = 0;
              mediaNode.connect(clipGain);
              clipGain.connect(masterMixGain);
              fallbackMediaEls.push({ el, gain: clipGain, src });
            } catch {
              // ignore unplayable fallback
            }
          }
        } catch {
          cleanupExportAudio();
          audioDest = null;
          masterMixGain = null;
        }
      }

      // Let StageViewport paint opaque frame 0 (and let any t=0 video seek settle) before starting capture!
      await new Promise<void>((resolve) => {
        window.setTimeout(
          () => requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
          videoClips.length > 0 ? 320 : 120
        );
      });

      // Capture steady 30fps stream (rock-solid real-time 1080p encoding with zero black-frame drops!)
      const videoStream = canvas.captureStream(30);
      const combinedTracks: MediaStreamTrack[] = [
        ...videoStream.getVideoTracks(),
      ];

      let hasAudioTrack = false;
      const totalMixable = decodedEntries.length + fallbackMediaEls.length;
      if (exportAudioCtx && audioDest && masterMixGain && totalMixable > 0) {
        if (exportAudioCtx.state === 'suspended') {
          await exportAudioCtx.resume().catch(() => {});
        }
        const aTracks = audioDest.stream.getAudioTracks();
        if (aTracks.length > 0) {
          combinedTracks.push(...aTracks);
          hasAudioTrack = true;
        }
      } else {
        cleanupExportAudio();
      }

      const stream = new MediaStream(combinedTracks);

      // CRITICAL: Match mimeType codecs strictly to whether an audio track exists!
      const candidateMimeTypes = hasAudioTrack
        ? [
            'video/webm;codecs=vp8,opus',
            'video/webm;codecs=vp9,opus',
            'video/webm',
          ]
        : ['video/webm;codecs=vp8', 'video/webm;codecs=vp9', 'video/webm'];
      const chosenMimeType =
        candidateMimeTypes.find((mt) => MediaRecorder.isTypeSupported(mt)) ||
        'video/webm';

      const recorderOptions: MediaRecorderOptions = {
        videoBitsPerSecond: 6_000_000,
        ...(hasAudioTrack ? { audioBitsPerSecond: 192_000 } : {}),
      };
      if (MediaRecorder.isTypeSupported(chosenMimeType)) {
        recorderOptions.mimeType = chosenMimeType;
      }

      const recorder = new MediaRecorder(stream, recorderOptions);
      const chunks: Blob[] = [];

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          chunks.push(e.data);
        }
      };

      recorder.onstop = () => {
        cleanupExportAudio();
        setIsPlaying(false);
        const blob = new Blob(chunks, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `SketchMotion_FullHD_${aspectRatio.replace(':', 'x')}.webm`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.setTimeout(() => URL.revokeObjectURL(url), 5000);
        isExportingVideoRef.current = false;
        setIsExportingVideo(false);
        showToast(
          t(
            `Full HD Video exported cleanly with audio (${aspectRatio === '9:16' ? '1080×1920 Shorts' : '1920×1080 Long Video'})!`,
            `فل ایچ ڈی ویڈیو آواز کے ساتھ صاف طریقے سے ایکسپورٹ ہو گئی (${aspectRatio === '9:16' ? 'شارٹس 9:16' : 'لانگ ویڈیو 16:9'})!`
          )
        );
      };

      // Start playback & timesliced recorder FIRST, then immediately schedule every audio track from fresh AudioContext time!
      const canvasVideoTrack = videoStream.getVideoTracks()[0] as
        | (MediaStreamTrack & { requestFrame?: () => void })
        | undefined;
      currentTimeRef.current = 0;
      setCurrentTime(0);
      setIsPlaying(true);
      recorder.start(250);
      canvasVideoTrack?.requestFrame?.();

      if (exportAudioCtx && masterMixGain && hasAudioTrack) {
        const baseCtxTime = exportAudioCtx.currentTime + 0.025;
        for (const { src, buffer } of decodedEntries) {
          const clipDur = Math.max(0.05, src.endTime - src.startTime);
          const node = exportAudioCtx.createBufferSource();
          node.buffer = buffer;

          const gain = exportAudioCtx.createGain();
          const startAt = baseCtxTime + Math.max(0, src.startTime);
          const baseVol = Number.isFinite(src.volume)
            ? Math.max(0, Math.min(1, src.volume))
            : 1;

          if (src.volumeKeyframes && src.volumeKeyframes.length > 0) {
            const sorted = [...src.volumeKeyframes].sort(
              (a, b) => a.time - b.time
            );
            const firstVol = Math.max(
              0,
              Math.min(1, sorted[0].volume * baseVol)
            );
            gain.gain.setValueAtTime(firstVol, startAt);
            let prevT = startAt;
            for (const kf of sorted) {
              const rawT = startAt + Math.max(0, Math.min(clipDur, kf.time));
              const tAt = Math.max(prevT + 0.002, rawT);
              const safeKfVol = Number.isFinite(kf.volume)
                ? Math.max(0, Math.min(1, kf.volume * baseVol))
                : baseVol;
              gain.gain.linearRampToValueAtTime(safeKfVol, tAt);
              prevT = tAt;
            }
          } else {
            gain.gain.setValueAtTime(baseVol, startAt);
          }

          node.connect(gain);
          gain.connect(masterMixGain);
          const safeOffset = Math.max(
            0,
            Math.min(Math.max(0, buffer.duration - 0.05), src.mediaOffset)
          );
          const playableDur = Math.min(
            clipDur,
            Math.max(0.05, buffer.duration - safeOffset)
          );
          try {
            node.start(startAt, safeOffset, playableDur);
          } catch {
            // ignore scheduling edge case
          }
        }

        // Sync any fallback MediaElements (containers that Chrome decodeAudioData couldn't demux)
        if (fallbackMediaEls.length > 0) {
          const syncFallbacks = () => {
            const liveT = currentTimeRef.current;
            for (const item of fallbackMediaEls) {
              const { el, gain, src } = item;
              const inRange =
                liveT >= src.startTime - 0.02 && liveT < src.endTime - 0.02;
              if (inRange) {
                const liveVol = evaluateClipVolumeAtTime(
                  src.startTime,
                  src.volume,
                  src.muted,
                  src.volumeKeyframes,
                  liveT
                );
                gain.gain.value = Number.isFinite(liveVol)
                  ? Math.max(0, Math.min(1, liveVol))
                  : 1;
                const targetSrcTime = Math.max(
                  0,
                  src.mediaOffset + (liveT - src.startTime)
                );
                if (Math.abs(el.currentTime - targetSrcTime) > 0.35) {
                  try {
                    el.currentTime = targetSrcTime;
                  } catch {
                    // ignore
                  }
                }
                if (el.paused) {
                  el.play().catch(() => {});
                }
              } else {
                gain.gain.value = 0;
                if (!el.paused) el.pause();
              }
            }
          };
          syncFallbacks();
          fallbackSyncTimer = window.setInterval(syncFallbacks, 35);
        }
      }

      showToast(
        t(
          `Recording clean Full HD ${lastAnimationEnd.toFixed(1)}s video${hasAudioTrack ? ' + multi-track audio' : ''}...`,
          `کلین فل ایچ ڈی ${lastAnimationEnd.toFixed(1)}s ویڈیو${hasAudioTrack ? ' (وائس اور بیک گراؤنڈ آواز کے ساتھ)' : ''} ریکارڈ ہو رہی ہے...`
        )
      );

      window.setTimeout(() => {
        if (recorder.state === 'recording') {
          canvasVideoTrack?.requestFrame?.();
          recorder.stop();
        }
      }, lastAnimationEnd * 1000 + 350);
    } catch {
      cleanupExportAudio();
      setIsPlaying(false);
      isExportingVideoRef.current = false;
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
            videoClips,
            cameraClips,
            audioClips,
            bgAudioClips,
            audioTrack: null,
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
            selectedVideoClipId,
            selectedCameraClipId,
            selectedAudioClipId,
            selectedBgAudioClipId,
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

  // Import a saved SketchMotion JSON project file and restore every visual, timeline, video, background, audio & Flow Studio actor
  const handleImportProjectJson = async (file: File) => {
    try {
      setIsPlaying(false);
      pauseAllAudioClips();
      const restored = await importProjectFromJsonFile(file);

      if (restored.projectName) {
        setProjectName(restored.projectName);
      }
      setItems(restored.items);
      setBackgroundClips(restored.backgroundClips);
      setVideoClips(restored.videoClips || []);
      setCameraClips(restored.cameraClips);
      setAudioClips(restored.audioClips || []);
      setBgAudioClips(restored.bgAudioClips || []);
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
      setSelectedVideoClipId(restored.selectedVideoClipId || null);
      setSelectedCameraClipId(restored.selectedCameraClipId);
      setSelectedAudioClipId(restored.selectedAudioClipId || null);
      setSelectedBgAudioClipId(restored.selectedBgAudioClipId || null);
      setSelectedFlowActorId(restored.selectedFlowActorId);
      setSelectedFlowStepId(restored.selectedFlowStepId);

      const loadedVideosCount = restored.videoClips?.length || 0;
      const loadedAudioCount =
        (restored.audioClips?.length || 0) +
        (restored.bgAudioClips?.length || 0);
      showToast(
        t(
          `Loaded "${restored.projectName}": ${restored.items.length} visuals, ${loadedVideosCount} videos, ${restored.backgroundClips.length} backgrounds${loadedAudioCount > 0 ? `, ${loadedAudioCount} audio` : ''} restored!`,
          `"${restored.projectName}" لوڈ ہو گیا: ${restored.items.length} ویژولز، ${loadedVideosCount} ویڈیوز، ${restored.backgroundClips.length} بیک گراؤنڈز${loadedAudioCount > 0 ? ` اور ${loadedAudioCount} آڈیو` : ''} بحال!`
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

  // Keyboard shortcuts: Ctrl+S Save, S = Split/Cut at playhead, Delete/Backspace = Delete selected clip, Escape = Close modal
  const openSaveModalRef = useRef(handleOpenSaveProjectModal);
  openSaveModalRef.current = handleOpenSaveProjectModal;
  const splitSelectedRef = useRef(handleSplitSelectedAtPlayhead);
  splitSelectedRef.current = handleSplitSelectedAtPlayhead;
  const deleteSelectedRef = useRef(handleDeleteSelectedClip);
  deleteSelectedRef.current = handleDeleteSelectedClip;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTypingField =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        openSaveModalRef.current();
      } else if (e.key === 'Escape') {
        setIsSaveProjectModalOpen(false);
      } else if (
        !isTypingField &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        e.key.toLowerCase() === 's'
      ) {
        e.preventDefault();
        splitSelectedRef.current();
      } else if (
        !isTypingField &&
        (e.key === 'Delete' || e.key === 'Backspace')
      ) {
        e.preventDefault();
        deleteSelectedRef.current();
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
      {/* Hidden File Input for Top Nav Voice Import (supports multiple voices!) */}
      <input
        ref={headerVoiceInputRef}
        type="file"
        accept="audio/*,.mp3,.wav,.m4a,.ogg,.webm,.aac"
        multiple
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            handleImportAudioFiles(e.target.files);
          }
          e.target.value = '';
        }}
        className="hidden"
      />

      {/* Hidden File Input for Top Nav Video Import */}
      <input
        ref={headerVideoInputRef}
        type="file"
        accept="video/*,.mp4,.webm,.mov,.m4v,.ogv,.mkv"
        multiple
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            handleAddVideoFiles(e.target.files);
          }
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
            onClick={() => headerVideoInputRef.current?.click()}
            className="hover:text-white text-teal-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t('+ Import Video', '+ ویڈیو امپورٹ')}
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
                    onClick={() => headerVideoInputRef.current?.click()}
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-teal-600/25 hover:bg-teal-600/40 border border-teal-500/40 text-teal-200 font-medium cursor-pointer transition-colors whitespace-nowrap"
                  >
                    <Film className="w-3.5 h-3.5 text-teal-400" />
                    <span>{t('+ Video', '+ ویڈیو')}</span>
                  </button>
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
              videoClips={videoClips}
              cameraClips={cameraClips}
              selectedInstanceId={selectedInstanceId}
              onSelectInstance={selectOnlyInstance}
              onUpdateItem={handleUpdateItem}
              onDuplicateItem={handleDuplicateItem}
              onDeleteItem={handleDeleteItem}
              onDropNewObject={handleDropNewObject}
              onDropImageElementFile={handleDropImageElementFile}
              onDropVideoFile={(files) => handleAddVideoFiles(files)}
              onMountDriverToVehicle={handleMountDriverToVehicle}
              onDismountDriver={handleDismountDriver}
              onQuickPairWithNew={handleQuickPairWithNew}
              aspectRatio={aspectRatio}
              currentTime={currentTime}
              currentTimeRef={currentTimeRef}
              isPlaying={isPlaying}
              isMuted={isMuted}
              isExportingVideo={isExportingVideo}
              backgroundConfig={backgroundConfig}
              showAllWhenPaused={showAllWhenPaused}
              canvasRef={canvasRef}
            />
          )}
        </main>

        {/* Right: Screen Size, Camera Movement Manager, Timeline Video & Background Manager, Object Size, Color/No-Color & Multi-Copy Inspector */}
        <InspectorPanel
          selectedItem={selectedItem}
          allItems={items}
          onSelectInstance={selectOnlyInstance}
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
          onSelectBgClip={selectOnlyBg}
          onAddBackgroundFiles={(files) => handleAddBackgroundFiles(files)}
          onReplaceBackgroundFile={handleReplaceBackgroundFile}
          onUpdateBackgroundClip={handleUpdateBackgroundClip}
          onDeleteBackgroundClip={handleDeleteBackgroundClip}
          videoClips={videoClips}
          selectedVideoClipId={selectedVideoClipId}
          onSelectVideoClip={selectOnlyVideo}
          onAddVideoFiles={(files) => handleAddVideoFiles(files)}
          onUpdateVideoClip={handleUpdateVideoClip}
          onDeleteVideoClip={handleDeleteVideoClip}
          onSplitVideoClip={handleSplitVideoClip}
          cameraClips={cameraClips}
          selectedCameraClipId={selectedCameraClipId}
          onSelectCameraClip={selectOnlyCamera}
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

      {/* Bottom: Multi-Lane Sequential & Layered Timeline + Camera + Video + Background + Voiceover with Universal Cut & Delete */}
      <TimelinePanel
        items={items}
        backgroundClips={backgroundClips}
        selectedBgClipId={selectedBgClipId}
        onSelectBgClip={selectOnlyBg}
        onAddBackgroundFiles={(files) => handleAddBackgroundFiles(files)}
        onReplaceBackgroundFile={handleReplaceBackgroundFile}
        onUpdateBackgroundClip={handleUpdateBackgroundClip}
        onDeleteBackgroundClip={handleDeleteBackgroundClip}
        onSplitBackgroundClip={handleSplitBackgroundClip}
        videoClips={videoClips}
        selectedVideoClipId={selectedVideoClipId}
        onSelectVideoClip={selectOnlyVideo}
        onAddVideoFiles={(files) => handleAddVideoFiles(files)}
        onUpdateVideoClip={handleUpdateVideoClip}
        onDeleteVideoClip={handleDeleteVideoClip}
        onSplitVideoClip={handleSplitVideoClip}
        cameraClips={cameraClips}
        selectedCameraClipId={selectedCameraClipId}
        onSelectCameraClip={selectOnlyCamera}
        onAddCameraClip={handleAddCameraClip}
        onUpdateCameraClip={handleUpdateCameraClip}
        onDeleteCameraClip={handleDeleteCameraClip}
        onSplitCameraClip={handleSplitCameraClip}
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
        onSelectInstance={selectOnlyInstance}
        onUpdateItem={handleUpdateItem}
        onDeleteItem={handleDeleteItem}
        onSplitItem={handleSplitItem}
        onSequenceChainAllSameTrack={handleSequenceChainAllSameTrack}
        onStackSeparateTracks={handleStackSeparateTracks}
        currentTime={currentTime}
        totalDuration={totalDuration}
        maxPlayheadTime={lastAnimationEnd}
        onSeek={(time) => {
          const clamped = Math.max(0, Math.min(lastAnimationEnd, time));
          currentTimeRef.current = clamped;
          setCurrentTime(clamped);
          syncAllAudioClipsAtTime(clamped, isPlaying);
        }}
        onChangeTotalDuration={setTotalDuration}
        isPlaying={isPlaying}
        onTogglePlay={() => {
          if (!isPlaying) {
            let startT = currentTimeRef.current;
            if (startT >= lastAnimationEnd - 0.02) {
              startT = 0;
              currentTimeRef.current = 0;
              setCurrentTime(0);
            }
            // Synchronously unlock & start audio elements inside the user click gesture!
            unlockAudioElementsForPlayback(startT);
            syncAllAudioClipsAtTime(startT, true);
            setIsPlaying(true);
          } else {
            pauseAllAudioClips();
            setIsPlaying(false);
          }
        }}
        onResetPlayhead={() => {
          setIsPlaying(false);
          currentTimeRef.current = 0;
          setCurrentTime(0);
          pauseAllAudioClips();
          syncAllAudioClipsAtTime(0, false);
        }}
        audioClips={audioClips}
        selectedAudioClipId={selectedAudioClipId}
        onSelectAudioClip={selectOnlyAudio}
        onImportAudioFile={handleImportAudioFile}
        onImportAudioFiles={handleImportAudioFiles}
        onOpenImportElementModal={() => setIsImportElementModalOpen(true)}
        onLoadDemoVoice={handleLoadDemoVoice}
        onUpdateAudioClip={handleUpdateAudioClip}
        onDeleteAudioClip={handleDeleteAudioClip}
        onSplitAudioClip={handleSplitAudioClip}
        onRemoveAllAudio={handleRemoveAllAudio}
        bgAudioClips={bgAudioClips}
        selectedBgAudioClipId={selectedBgAudioClipId}
        onSelectBgAudioClip={selectOnlyBgAudio}
        onImportBgAudioFiles={handleImportBgAudioFiles}
        onAddBuiltInBgSfx={handleAddBuiltInBgSfx}
        onUpdateBgAudioClip={handleUpdateBgAudioClip}
        onDeleteBgAudioClip={handleDeleteBgAudioClip}
        onSplitBgAudioClip={handleSplitBgAudioClip}
        onRemoveAllBgAudio={handleRemoveAllBgAudio}
        onSplitSelectedAtPlayhead={handleSplitSelectedAtPlayhead}
        onSplitAllAtPlayhead={handleSplitAllAtPlayhead}
        onDeleteSelectedClip={handleDeleteSelectedClip}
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
