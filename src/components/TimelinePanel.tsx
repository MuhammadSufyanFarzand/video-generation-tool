import React, { useRef, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Upload,
  Mic,
  Square,
  Volume2,
  VolumeX,
  ArrowRightLeft,
  Layers,
  Trash2,
  Plus,
  ChevronDown,
  ChevronUp,
  GripHorizontal,
  ZoomIn,
  ZoomOut,
  Image as ImageIcon,
  RefreshCw,
  Video,
  Film,
  Scissors,
} from 'lucide-react';
import {
  AudioClipItem,
  BackgroundClipItem,
  CameraClipItem,
  CameraMovePreset,
  CanvasSceneItem,
  VideoClipItem,
} from '../types/studio';
import { useLanguage } from '../context/LanguageContext';

interface TimelinePanelProps {
  items: CanvasSceneItem[];
  backgroundClips: BackgroundClipItem[];
  selectedBgClipId: string | null;
  onSelectBgClip: (id: string | null) => void;
  onAddBackgroundFiles: (files: FileList) => void;
  onReplaceBackgroundFile: (bgId: string, file: File) => void;
  onUpdateBackgroundClip: (
    id: string,
    patch: Partial<BackgroundClipItem>
  ) => void;
  onDeleteBackgroundClip: (id: string) => void;
  onSplitBackgroundClip: (id: string, cutTime: number) => void;
  videoClips: VideoClipItem[];
  selectedVideoClipId: string | null;
  onSelectVideoClip: (id: string | null) => void;
  onAddVideoFiles: (files: FileList | File[]) => void;
  onUpdateVideoClip: (id: string, patch: Partial<VideoClipItem>) => void;
  onDeleteVideoClip: (id: string) => void;
  onSplitVideoClip: (id: string, cutTime: number) => void;
  cameraClips: CameraClipItem[];
  selectedCameraClipId: string | null;
  onSelectCameraClip: (id: string | null) => void;
  onAddCameraClip: (preset?: CameraMovePreset) => void;
  onUpdateCameraClip: (id: string, patch: Partial<CameraClipItem>) => void;
  onDeleteCameraClip: (id: string) => void;
  onSplitCameraClip: (id: string, cutTime: number) => void;
  trackCount: number;
  onAddTrackLine: () => void;
  selectedInstanceId: string | null;
  onSelectInstance: (id: string | null) => void;
  onUpdateItem: (id: string, patch: Partial<CanvasSceneItem>) => void;
  onDeleteItem: (id: string) => void;
  onSplitItem: (id: string, cutTime: number) => void;
  onSequenceChainAllSameTrack: () => void;
  onStackSeparateTracks: () => void;
  currentTime: number;
  totalDuration: number;
  maxPlayheadTime?: number;
  onSeek: (time: number) => void;
  onChangeTotalDuration: (dur: number) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onResetPlayhead: () => void;
  audioClips: AudioClipItem[];
  selectedAudioClipId: string | null;
  onSelectAudioClip: (id: string | null) => void;
  onImportAudioFile: (file: File) => void;
  onLoadDemoVoice: () => void;
  onUpdateAudioClip: (id: string, patch: Partial<AudioClipItem>) => void;
  onDeleteAudioClip: (id: string) => void;
  onSplitAudioClip: (id: string, cutTime: number) => void;
  onRemoveAllAudio: () => void;
  onSplitSelectedAtPlayhead: () => void;
  onSplitAllAtPlayhead: () => void;
  onDeleteSelectedClip: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
  isRecordingMic: boolean;
  onToggleRecordMic: () => void;
}

const TRACK_ROW_HEIGHT = 44;
const TRANSPORT_BAR_HEIGHT = 50; // Play button bar height that always stays visible when minimized

export const TimelinePanel: React.FC<TimelinePanelProps> = ({
  items,
  backgroundClips,
  selectedBgClipId,
  onSelectBgClip,
  onAddBackgroundFiles,
  onReplaceBackgroundFile,
  onUpdateBackgroundClip,
  onDeleteBackgroundClip,
  onSplitBackgroundClip,
  videoClips,
  selectedVideoClipId,
  onSelectVideoClip,
  onAddVideoFiles,
  onUpdateVideoClip,
  onDeleteVideoClip,
  onSplitVideoClip,
  cameraClips,
  selectedCameraClipId,
  onSelectCameraClip,
  onAddCameraClip,
  onUpdateCameraClip,
  onDeleteCameraClip,
  onSplitCameraClip,
  trackCount,
  onAddTrackLine,
  selectedInstanceId,
  onSelectInstance,
  onUpdateItem,
  onDeleteItem,
  onSplitItem,
  onSequenceChainAllSameTrack,
  onStackSeparateTracks,
  currentTime,
  totalDuration,
  maxPlayheadTime,
  onSeek,
  onChangeTotalDuration,
  isPlaying,
  onTogglePlay,
  onResetPlayhead,
  audioClips,
  selectedAudioClipId,
  onSelectAudioClip,
  onImportAudioFile,
  onLoadDemoVoice,
  onUpdateAudioClip,
  onDeleteAudioClip,
  onSplitAudioClip,
  onRemoveAllAudio,
  onSplitSelectedAtPlayhead,
  onSplitAllAtPlayhead,
  onDeleteSelectedClip,
  isMuted,
  onToggleMute,
  isRecordingMic,
  onToggleRecordMic,
}) => {
  const { isUrdu, t } = useLanguage();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const videoFileInputRef = useRef<HTMLInputElement | null>(null);
  const bgFileInputRef = useRef<HTMLInputElement | null>(null);
  const bgReplaceInputRef = useRef<HTMLInputElement | null>(null);
  const [replacingBgId, setReplacingBgId] = useState<string | null>(null);
  const trackAreaRef = useRef<HTMLDivElement | null>(null);
  const rulerLaneRef = useRef<HTMLDivElement | null>(null);

  // Interactive Razor / Cut Tool Mode (click anywhere on ANY clip in ANY track to slice!)
  const [cutToolActive, setCutToolActive] = useState<boolean>(false);
  const [razorHoverTime, setRazorHoverTime] = useState<number | null>(null);

  // Playhead ("Candle") interactive scrubbing state
  const [isScrubbingPlayhead, setIsScrubbingPlayhead] =
    useState<boolean>(false);

  // Panel vertical resize & minimize state
  const [panelHeight, setPanelHeight] = useState<number>(360);
  const [isMinimized, setIsMinimized] = useState<boolean>(false);
  const [lastExpandedHeight, setLastExpandedHeight] = useState<number>(360);
  const [isResizingPanel, setIsResizingPanel] = useState<boolean>(false);
  const panelResizeStartRef = useRef<{
    startY: number;
    startHeight: number;
  } | null>(null);

  // Horizontal zoom (pixels per second) for scrollable large timelines
  const [pxPerSec, setPxPerSec] = useState<number>(85);

  // Object Clip Dragging State
  const [dragState, setDragState] = useState<{
    instanceId: string;
    mode: 'move' | 'trim-start' | 'trim-end';
    initialX: number;
    initialY: number;
    initialStart: number;
    initialEnd: number;
    initialTrack: number;
  } | null>(null);

  // Background Clip Dragging State
  const [bgDragState, setBgDragState] = useState<{
    bgId: string;
    mode: 'move' | 'trim-start' | 'trim-end';
    initialX: number;
    initialStart: number;
    initialEnd: number;
  } | null>(null);

  // Video Clip Dragging State
  const [videoDragState, setVideoDragState] = useState<{
    videoId: string;
    mode: 'move' | 'trim-start' | 'trim-end';
    initialX: number;
    initialStart: number;
    initialEnd: number;
    initialMediaOffset: number;
    sourceDuration: number;
  } | null>(null);

  // Audio Clip Dragging State
  const [audioDragState, setAudioDragState] = useState<{
    audioId: string;
    mode: 'move' | 'trim-start' | 'trim-end';
    initialX: number;
    initialStart: number;
    initialEnd: number;
    initialMediaOffset: number;
    sourceDuration: number;
  } | null>(null);

  // Camera Clip Dragging State
  const [camDragState, setCamDragState] = useState<{
    camId: string;
    mode: 'move' | 'trim-start' | 'trim-end';
    initialX: number;
    initialStart: number;
    initialEnd: number;
  } | null>(null);

  const hasAnySelection = Boolean(
    selectedInstanceId ||
      selectedBgClipId ||
      selectedVideoClipId ||
      selectedCameraClipId ||
      selectedAudioClipId
  );

  const clearOtherSelections = (
    keep: 'item' | 'bg' | 'video' | 'cam' | 'audio'
  ) => {
    if (keep !== 'item') onSelectInstance(null);
    if (keep !== 'bg') onSelectBgClip(null);
    if (keep !== 'video') onSelectVideoClip(null);
    if (keep !== 'cam') onSelectCameraClip(null);
    if (keep !== 'audio') onSelectAudioClip(null);
  };

  // Ensure enough track lanes to display all items' trackIndex
  const maxItemTrack = items.reduce(
    (max, item) => Math.max(max, item.trackIndex || 0),
    0
  );
  const effectiveTrackCount = Math.max(trackCount, maxItemTrack + 1, 3);
  const trackIndices = Array.from({ length: effectiveTrackCount }, (_, i) => i);

  // Total scrollable pixel width of the timeline track canvas
  const timelinePixelWidth = Math.max(920, Math.round(totalDuration * pxPerSec));

  // Candle (playhead) is strictly bounded to the end of the last animation
  const effectiveMaxPlayhead = Math.max(
    0.5,
    maxPlayheadTime !== undefined ? maxPlayheadTime : totalDuration
  );
  const clampedPlayheadTime = Math.max(
    0,
    Math.min(effectiveMaxPlayhead, currentTime)
  );
  const endBoundaryPx = Math.max(
    0,
    Math.min(
      timelinePixelWidth,
      (effectiveMaxPlayhead / Math.max(0.1, totalDuration)) * timelinePixelWidth
    )
  );

  // Start dragging the Play Button Bar / Top Handle up or down to Minimize or Maximize
  const handleBarPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('button') || target.closest('input')) {
      return;
    }
    e.preventDefault();
    const currentEffectiveHeight = isMinimized
      ? TRANSPORT_BAR_HEIGHT
      : panelHeight;
    panelResizeStartRef.current = {
      startY: e.clientY,
      startHeight: currentEffectiveHeight,
    };
    setIsResizingPanel(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleBarPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!panelResizeStartRef.current) return;
    const deltaY = panelResizeStartRef.current.startY - e.clientY;
    const rawNextHeight = panelResizeStartRef.current.startHeight + deltaY;

    if (rawNextHeight <= 105) {
      setIsMinimized(true);
    } else {
      const clamped = Math.min(540, Math.max(150, rawNextHeight));
      setIsMinimized(false);
      setPanelHeight(clamped);
      setLastExpandedHeight(clamped);
    }
  };

  const handleBarPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (panelResizeStartRef.current) {
      panelResizeStartRef.current = null;
      setIsResizingPanel(false);
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    }
  };

  const toggleMinimizeTimeline = () => {
    if (isMinimized) {
      setIsMinimized(false);
      setPanelHeight(Math.max(240, lastExpandedHeight));
    } else {
      setLastExpandedHeight(panelHeight);
      setIsMinimized(true);
    }
  };

  // Convert any clientX coordinate accurately to timeline seconds (0.0s .. effectiveMaxPlayhead)
  // using rulerLaneRef (which starts right after the 208px left sidebar header!)
  const clientXToTimelineSeconds = (clientX: number): number => {
    const rulerEl = rulerLaneRef.current;
    if (rulerEl) {
      const rect = rulerEl.getBoundingClientRect();
      const rawPx = clientX - rect.left;
      const ratio = Math.max(0, Math.min(1, rawPx / timelinePixelWidth));
      const rawSeconds = ratio * totalDuration;
      return Number(
        Math.max(0, Math.min(effectiveMaxPlayhead, rawSeconds)).toFixed(2)
      );
    }
    const container = trackAreaRef.current;
    if (!container) return 0;
    const rect = container.getBoundingClientRect();
    // Subtract the 208px (w-52) left track header width
    const rawPx = clientX - (rect.left + 208);
    const ratio = Math.max(0, Math.min(1, rawPx / timelinePixelWidth));
    const rawSeconds = ratio * totalDuration;
    return Number(
      Math.max(0, Math.min(effectiveMaxPlayhead, rawSeconds)).toFixed(2)
    );
  };

  const handleRulerOrTrackClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (
      dragState ||
      bgDragState ||
      videoDragState ||
      audioDragState ||
      camDragState ||
      isScrubbingPlayhead
    ) {
      return;
    }
    onSeek(clientXToTimelineSeconds(e.clientX));
  };

  // Interactive Playhead ("Candle") & Ruler Scrubbing Handlers
  const handlePlayheadPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.preventDefault();
    setIsScrubbingPlayhead(true);
    onSeek(clientXToTimelineSeconds(e.clientX));
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePlayheadPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isScrubbingPlayhead) return;
    e.stopPropagation();
    onSeek(clientXToTimelineSeconds(e.clientX));
  };

  const handlePlayheadPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isScrubbingPlayhead) return;
    e.stopPropagation();
    setIsScrubbingPlayhead(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  // Object Clip Pointer Handlers (supports Razor Cut Tool click-to-split!)
  const handleClipPointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    item: CanvasSceneItem,
    mode: 'move' | 'trim-start' | 'trim-end'
  ) => {
    e.stopPropagation();
    clearOtherSelections('item');
    onSelectInstance(item.instanceId);
    if (cutToolActive && mode === 'move') {
      const clickSec = clientXToTimelineSeconds(e.clientX);
      onSplitItem(item.instanceId, clickSec);
      return;
    }
    setDragState({
      instanceId: item.instanceId,
      mode,
      initialX: e.clientX,
      initialY: e.clientY,
      initialStart: item.startTime,
      initialEnd: item.endTime,
      initialTrack: item.trackIndex || 0,
    });
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleClipPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragState) return;
    const deltaSeconds =
      ((e.clientX - dragState.initialX) / timelinePixelWidth) * totalDuration;

    if (dragState.mode === 'move') {
      const clipLen = dragState.initialEnd - dragState.initialStart;
      const nextStart = Math.max(0, dragState.initialStart + deltaSeconds);
      if (nextStart + clipLen > totalDuration) {
        onChangeTotalDuration(Math.ceil(nextStart + clipLen + 4));
      }

      const deltaY = e.clientY - dragState.initialY;
      const trackDelta = Math.round(deltaY / TRACK_ROW_HEIGHT);
      const nextTrack = Math.max(
        0,
        Math.min(effectiveTrackCount - 1, dragState.initialTrack + trackDelta)
      );

      onUpdateItem(dragState.instanceId, {
        startTime: Number(nextStart.toFixed(1)),
        endTime: Number((nextStart + clipLen).toFixed(1)),
        trackIndex: nextTrack,
      });
    } else if (dragState.mode === 'trim-start') {
      const nextStart = Math.max(
        0,
        Math.min(
          dragState.initialEnd - 0.3,
          dragState.initialStart + deltaSeconds
        )
      );
      onUpdateItem(dragState.instanceId, {
        startTime: Number(nextStart.toFixed(1)),
      });
    } else if (dragState.mode === 'trim-end') {
      const nextEnd = Math.max(
        dragState.initialStart + 0.3,
        dragState.initialEnd + deltaSeconds
      );
      if (nextEnd > totalDuration) {
        onChangeTotalDuration(Math.ceil(nextEnd + 4));
      }
      onUpdateItem(dragState.instanceId, {
        endTime: Number(nextEnd.toFixed(1)),
      });
    }
  };

  const handleClipPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragState) {
      setDragState(null);
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  // Background Clip Pointer Handlers
  const handleBgClipPointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    bg: BackgroundClipItem,
    mode: 'move' | 'trim-start' | 'trim-end'
  ) => {
    e.stopPropagation();
    clearOtherSelections('bg');
    onSelectBgClip(bg.id);
    if (cutToolActive && mode === 'move') {
      const clickSec = clientXToTimelineSeconds(e.clientX);
      onSplitBackgroundClip(bg.id, clickSec);
      return;
    }
    setBgDragState({
      bgId: bg.id,
      mode,
      initialX: e.clientX,
      initialStart: bg.startTime,
      initialEnd: bg.endTime,
    });
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleBgClipPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!bgDragState) return;
    const deltaSeconds =
      ((e.clientX - bgDragState.initialX) / timelinePixelWidth) * totalDuration;

    if (bgDragState.mode === 'move') {
      const clipLen = bgDragState.initialEnd - bgDragState.initialStart;
      const nextStart = Math.max(0, bgDragState.initialStart + deltaSeconds);
      if (nextStart + clipLen > totalDuration) {
        onChangeTotalDuration(Math.ceil(nextStart + clipLen + 4));
      }
      onUpdateBackgroundClip(bgDragState.bgId, {
        startTime: Number(nextStart.toFixed(1)),
        endTime: Number((nextStart + clipLen).toFixed(1)),
      });
    } else if (bgDragState.mode === 'trim-start') {
      const nextStart = Math.max(
        0,
        Math.min(
          bgDragState.initialEnd - 0.3,
          bgDragState.initialStart + deltaSeconds
        )
      );
      onUpdateBackgroundClip(bgDragState.bgId, {
        startTime: Number(nextStart.toFixed(1)),
      });
    } else if (bgDragState.mode === 'trim-end') {
      const nextEnd = Math.max(
        bgDragState.initialStart + 0.3,
        bgDragState.initialEnd + deltaSeconds
      );
      if (nextEnd > totalDuration) {
        onChangeTotalDuration(Math.ceil(nextEnd + 4));
      }
      onUpdateBackgroundClip(bgDragState.bgId, {
        endTime: Number(nextEnd.toFixed(1)),
      });
    }
  };

  const handleBgClipPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (bgDragState) {
      setBgDragState(null);
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  // Video Clip Pointer Handlers (preserves mediaOffset on left trim & supports Razor Cut Tool!)
  const handleVideoClipPointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    vid: VideoClipItem,
    mode: 'move' | 'trim-start' | 'trim-end'
  ) => {
    e.stopPropagation();
    clearOtherSelections('video');
    onSelectVideoClip(vid.id);
    if (cutToolActive && mode === 'move') {
      const clickSec = clientXToTimelineSeconds(e.clientX);
      onSplitVideoClip(vid.id, clickSec);
      return;
    }
    setVideoDragState({
      videoId: vid.id,
      mode,
      initialX: e.clientX,
      initialStart: vid.startTime,
      initialEnd: vid.endTime,
      initialMediaOffset: vid.mediaOffset,
      sourceDuration: vid.sourceDuration,
    });
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleVideoClipPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!videoDragState) return;
    const deltaSeconds =
      ((e.clientX - videoDragState.initialX) / timelinePixelWidth) *
      totalDuration;

    if (videoDragState.mode === 'move') {
      const clipLen = videoDragState.initialEnd - videoDragState.initialStart;
      const nextStart = Math.max(0, videoDragState.initialStart + deltaSeconds);
      if (nextStart + clipLen > totalDuration) {
        onChangeTotalDuration(Math.ceil(nextStart + clipLen + 4));
      }
      onUpdateVideoClip(videoDragState.videoId, {
        startTime: Number(nextStart.toFixed(1)),
        endTime: Number((nextStart + clipLen).toFixed(1)),
      });
    } else if (videoDragState.mode === 'trim-start') {
      const minStart = Math.max(
        0,
        videoDragState.initialStart - videoDragState.initialMediaOffset
      );
      const nextStart = Math.max(
        minStart,
        Math.min(
          videoDragState.initialEnd - 0.3,
          videoDragState.initialStart + deltaSeconds
        )
      );
      const shift = nextStart - videoDragState.initialStart;
      const nextOffset = Math.max(
        0,
        Math.min(
          videoDragState.sourceDuration - 0.2,
          videoDragState.initialMediaOffset + shift
        )
      );
      onUpdateVideoClip(videoDragState.videoId, {
        startTime: Number(nextStart.toFixed(1)),
        mediaOffset: Number(nextOffset.toFixed(2)),
      });
    } else if (videoDragState.mode === 'trim-end') {
      const maxClipLen = Math.max(
        0.3,
        videoDragState.sourceDuration - videoDragState.initialMediaOffset
      );
      const nextEnd = Math.max(
        videoDragState.initialStart + 0.3,
        Math.min(
          videoDragState.initialStart + maxClipLen,
          videoDragState.initialEnd + deltaSeconds
        )
      );
      if (nextEnd > totalDuration) {
        onChangeTotalDuration(Math.ceil(nextEnd + 4));
      }
      onUpdateVideoClip(videoDragState.videoId, {
        endTime: Number(nextEnd.toFixed(1)),
      });
    }
  };

  const handleVideoClipPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (videoDragState) {
      setVideoDragState(null);
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  // Audio / Voiceover Clip Pointer Handlers (supports splitting, trimming with mediaOffset, moving, and deleting!)
  const handleAudioClipPointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    aud: AudioClipItem,
    mode: 'move' | 'trim-start' | 'trim-end'
  ) => {
    e.stopPropagation();
    clearOtherSelections('audio');
    onSelectAudioClip(aud.id);
    if (cutToolActive && mode === 'move') {
      const clickSec = clientXToTimelineSeconds(e.clientX);
      onSplitAudioClip(aud.id, clickSec);
      return;
    }
    setAudioDragState({
      audioId: aud.id,
      mode,
      initialX: e.clientX,
      initialStart: aud.startTime,
      initialEnd: aud.endTime,
      initialMediaOffset: aud.mediaOffset,
      sourceDuration: aud.sourceDuration,
    });
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleAudioClipPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!audioDragState) return;
    const deltaSeconds =
      ((e.clientX - audioDragState.initialX) / timelinePixelWidth) *
      totalDuration;

    if (audioDragState.mode === 'move') {
      const clipLen = audioDragState.initialEnd - audioDragState.initialStart;
      const nextStart = Math.max(0, audioDragState.initialStart + deltaSeconds);
      if (nextStart + clipLen > totalDuration) {
        onChangeTotalDuration(Math.ceil(nextStart + clipLen + 4));
      }
      onUpdateAudioClip(audioDragState.audioId, {
        startTime: Number(nextStart.toFixed(1)),
        endTime: Number((nextStart + clipLen).toFixed(1)),
      });
    } else if (audioDragState.mode === 'trim-start') {
      const minStart = Math.max(
        0,
        audioDragState.initialStart - audioDragState.initialMediaOffset
      );
      const nextStart = Math.max(
        minStart,
        Math.min(
          audioDragState.initialEnd - 0.3,
          audioDragState.initialStart + deltaSeconds
        )
      );
      const shift = nextStart - audioDragState.initialStart;
      const nextOffset = Math.max(
        0,
        Math.min(
          audioDragState.sourceDuration - 0.2,
          audioDragState.initialMediaOffset + shift
        )
      );
      onUpdateAudioClip(audioDragState.audioId, {
        startTime: Number(nextStart.toFixed(1)),
        mediaOffset: Number(nextOffset.toFixed(2)),
      });
    } else if (audioDragState.mode === 'trim-end') {
      const maxClipLen = Math.max(
        0.3,
        audioDragState.sourceDuration - audioDragState.initialMediaOffset
      );
      const nextEnd = Math.max(
        audioDragState.initialStart + 0.3,
        Math.min(
          audioDragState.initialStart + maxClipLen,
          audioDragState.initialEnd + deltaSeconds
        )
      );
      if (nextEnd > totalDuration) {
        onChangeTotalDuration(Math.ceil(nextEnd + 4));
      }
      onUpdateAudioClip(audioDragState.audioId, {
        endTime: Number(nextEnd.toFixed(1)),
      });
    }
  };

  const handleAudioClipPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (audioDragState) {
      setAudioDragState(null);
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  // Camera Clip Pointer Handlers
  const handleCamClipPointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    cam: CameraClipItem,
    mode: 'move' | 'trim-start' | 'trim-end'
  ) => {
    e.stopPropagation();
    clearOtherSelections('cam');
    onSelectCameraClip(cam.id);
    if (cutToolActive && mode === 'move') {
      const clickSec = clientXToTimelineSeconds(e.clientX);
      onSplitCameraClip(cam.id, clickSec);
      return;
    }
    setCamDragState({
      camId: cam.id,
      mode,
      initialX: e.clientX,
      initialStart: cam.startTime,
      initialEnd: cam.endTime,
    });
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleCamClipPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!camDragState) return;
    const deltaSeconds =
      ((e.clientX - camDragState.initialX) / timelinePixelWidth) *
      totalDuration;

    if (camDragState.mode === 'move') {
      const clipLen = camDragState.initialEnd - camDragState.initialStart;
      const nextStart = Math.max(0, camDragState.initialStart + deltaSeconds);
      if (nextStart + clipLen > totalDuration) {
        onChangeTotalDuration(Math.ceil(nextStart + clipLen + 4));
      }
      onUpdateCameraClip(camDragState.camId, {
        startTime: Number(nextStart.toFixed(1)),
        endTime: Number((nextStart + clipLen).toFixed(1)),
      });
    } else if (camDragState.mode === 'trim-start') {
      const nextStart = Math.max(
        0,
        Math.min(
          camDragState.initialEnd - 0.3,
          camDragState.initialStart + deltaSeconds
        )
      );
      onUpdateCameraClip(camDragState.camId, {
        startTime: Number(nextStart.toFixed(1)),
      });
    } else if (camDragState.mode === 'trim-end') {
      const nextEnd = Math.max(
        camDragState.initialStart + 0.3,
        camDragState.initialEnd + deltaSeconds
      );
      if (nextEnd > totalDuration) {
        onChangeTotalDuration(Math.ceil(nextEnd + 4));
      }
      onUpdateCameraClip(camDragState.camId, {
        endTime: Number(nextEnd.toFixed(1)),
      });
    }
  };

  const handleCamClipPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (camDragState) {
      setCamDragState(null);
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const tickStep = totalDuration <= 20 ? 1 : totalDuration <= 45 ? 2 : 5;
  const ticks: number[] = [];
  for (let s = 0; s <= totalDuration; s += tickStep) {
    ticks.push(Number(s.toFixed(1)));
  }

  return (
    <section
      style={{
        height: isMinimized ? `${TRANSPORT_BAR_HEIGHT}px` : `${panelHeight}px`,
      }}
      className={`bg-[#0D1322] border-t border-slate-800 flex flex-col shrink-0 select-none ${
        isResizingPanel ? '' : 'transition-[height] duration-150 ease-out'
      }`}
    >
      {/* Hidden Laptop Audio File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*,.mp3,.wav,.m4a,.ogg,.webm"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onImportAudioFile(f);
          e.target.value = '';
        }}
        className="hidden"
      />

      {/* Hidden Laptop Video File Input (supports multiple videos!) */}
      <input
        ref={videoFileInputRef}
        type="file"
        accept="video/*,.mp4,.webm,.mov,.m4v,.ogv,.mkv"
        multiple
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            onAddVideoFiles(e.target.files);
            if (isMinimized) setIsMinimized(false);
          }
          e.target.value = '';
        }}
        className="hidden"
      />

      {/* Hidden Laptop Background Image Input (supports multiple images!) */}
      <input
        ref={bgFileInputRef}
        type="file"
        accept="image/*,.png,.jpg,.jpeg,.webp,.svg"
        multiple
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            onAddBackgroundFiles(e.target.files);
            if (isMinimized) setIsMinimized(false);
          }
          e.target.value = '';
        }}
        className="hidden"
      />

      {/* Hidden Replace Single Background Image Input */}
      <input
        ref={bgReplaceInputRef}
        type="file"
        accept="image/*,.png,.jpg,.jpeg,.webp,.svg"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f && replacingBgId) {
            onReplaceBackgroundFile(replacingBgId, f);
          }
          setReplacingBgId(null);
          e.target.value = '';
        }}
        className="hidden"
      />

      {/* Top Timeline Transport & Drag-to-Minimize / Drag-to-Maximize Bar */}
      <div
        onPointerDown={handleBarPointerDown}
        onPointerMove={handleBarPointerMove}
        onPointerUp={handleBarPointerUp}
        title={t(
          'Drag this Play bar down to minimize or drag up to maximize timeline',
          'ٹائم لائن کو منیمائز یا بڑا کرنے کے لیے اس بار کو نیچے یا اوپر کھینچیں'
        )}
        className="h-[50px] px-4 border-b border-slate-800/90 flex items-center justify-between gap-3 bg-[#0B0F19] cursor-ns-resize relative shrink-0"
      >
        {/* Center Top Drag Pill Indicator */}
        <div className="absolute top-0.5 left-1/2 -translate-x-1/2 flex items-center gap-1 text-slate-500 hover:text-amber-400 pointer-events-none">
          <GripHorizontal className="w-4 h-3" />
          <span className="text-[9px] font-medium tracking-wider uppercase">
            {isMinimized
              ? t('Drag Up to Show Timeline', 'ٹائم لائن کھولنے کے لیے اوپر کھینچیں')
              : t('Drag Down to Minimize', 'چھپانے کے لیے نیچے کھینچیں')}
          </span>
        </div>

        {/* Left: Playback Controls & Digital Counter */}
        <div className="flex items-center gap-2">
          <button
            onClick={onTogglePlay}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {isPlaying ? (
              <Pause className="w-3.5 h-3.5 fill-current" />
            ) : (
              <Play className="w-3.5 h-3.5 fill-current" />
            )}
            <span>
              {isPlaying ? t('Pause', 'روکیں') : t('Play Video', 'ویڈیو چلائیں')}
            </span>
          </button>

          <button
            onClick={onResetPlayhead}
            title={t('Restart from 0.0s', 'شروع 0.0s سے چلائیں')}
            className="p-1.5 rounded-md bg-slate-800/80 hover:bg-slate-700 text-slate-300 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <div className="px-2.5 py-1 rounded bg-slate-900 border border-slate-800 font-mono text-xs tabular-nums text-slate-200 flex items-center gap-2">
            <div>
              <span className="text-amber-400 font-semibold">
                {clampedPlayheadTime.toFixed(1)}s
              </span>
              <span className="text-slate-500 mx-1">/</span>
              <span
                title={t(
                  'Last Animation End (playhead stops here)',
                  'آخری اینیمیشن کا اختتام (کینڈل صرف یہیں تک چلے گی)'
                )}
                className="text-slate-200"
              >
                {effectiveMaxPlayhead.toFixed(1)}s
              </span>
            </div>
            {/* Direct Scrubber Slider clamped strictly to last animation end */}
            <input
              type="range"
              min={0}
              max={effectiveMaxPlayhead}
              step={0.05}
              value={clampedPlayheadTime}
              onChange={(e) => onSeek(Number(e.target.value))}
              title={t(
                'Slide to scrub timeline from 0.0s to last animation end',
                'ٹائم لائن کو 0.0s سے آخری اینیمیشن تک آگے پیچھے کریں'
              )}
              className="w-24 sm:w-32 accent-amber-400 cursor-pointer"
            />
          </div>

          <div className="hidden lg:flex items-center gap-1 text-xs text-slate-400 ml-1">
            {[12, 24, 40, 60].map((sec) => (
              <button
                key={sec}
                onClick={() => onChangeTotalDuration(sec)}
                className={`px-2 py-0.5 rounded font-mono text-[11px] tabular-nums transition-colors cursor-pointer ${
                  Math.round(totalDuration) === sec
                    ? 'bg-slate-700 text-white font-semibold'
                    : 'bg-slate-900 text-slate-400 hover:text-slate-200'
                }`}
              >
                {sec}s
              </button>
            ))}
            <button
              onClick={() => onChangeTotalDuration(totalDuration + 10)}
              title={t(
                'Extend Timeline by +10 Seconds',
                'ٹائم لائن میں +10 سیکنڈ بڑھائیں'
              )}
              className="px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-amber-300 font-mono text-[11px] cursor-pointer"
            >
              +10s
            </button>
          </div>
        </div>

        {/* Center: Universal Cut / Split / Delete + Same-Line Chain + Zoom */}
        <div className="flex items-center gap-1.5">
          {/* Split / Cut Selected Clip at Playhead */}
          <button
            onClick={() => {
              onSplitSelectedAtPlayhead();
              if (isMinimized) setIsMinimized(false);
            }}
            title={t(
              'Cut / Split selected clip at playhead (Shortcut: S)',
              'منتخب کلپ کو پلے ہیڈ پر کاٹیں (شارٹ کٹ: S)'
            )}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-rose-600/25 hover:bg-rose-600 border border-rose-500/50 text-rose-200 hover:text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Scissors className="w-3.5 h-3.5" />
            <span>{t('Split', 'کٹ')}</span>
          </button>

          {/* Interactive Razor / Cut Tool Toggle (Click anywhere on any track to cut!) */}
          <button
            onClick={() => {
              setCutToolActive((prev) => !prev);
              if (isMinimized) setIsMinimized(false);
            }}
            title={t(
              'Razor Cut Tool: click directly on any clip in ANY track (Voice, Video, BG, Camera, Objects) to cut it',
              'کینچی ٹول: کسی بھی ٹریک (وائس، ویڈیو، بیک گراؤنڈ، کیمرہ، آبجیکٹ) پر کلک کر کے کٹ لگائیں'
            )}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-md border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              cutToolActive
                ? 'bg-rose-500 border-rose-300 text-white shadow-md shadow-rose-500/30'
                : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200'
            }`}
          >
            <Scissors className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">
              {cutToolActive
                ? t('Razor ON', 'کینچی آن')
                : t('Cut Tool', 'کینچی ٹول')}
            </span>
          </button>

          {/* Split ALL Tracks at Playhead */}
          <button
            onClick={() => {
              onSplitAllAtPlayhead();
              if (isMinimized) setIsMinimized(false);
            }}
            title={t(
              'Cut ALL tracks at playhead simultaneously',
              'پلے ہیڈ پر تمام ٹریکس کو ایک ساتھ کاٹیں'
            )}
            className="hidden 2xl:flex items-center gap-1 px-2 py-1.5 rounded-md bg-slate-900 hover:bg-rose-950/70 border border-slate-700 hover:border-rose-500/50 text-slate-300 hover:text-rose-200 text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Scissors className="w-3 h-3 text-rose-400" />
            <span>{t('Cut All', 'سب کٹ')}</span>
          </button>

          {/* Delete Selected Clip (Works on Voice, Video, BG, Camera, or Object clip!) */}
          <button
            onClick={onDeleteSelectedClip}
            disabled={!hasAnySelection}
            title={t(
              'Delete selected cut clip from timeline (Shortcut: Delete)',
              'منتخب کٹے ہوئے حصے کو ٹائم لائن سے ڈیلیٹ کریں (شارٹ کٹ: Delete)'
            )}
            className="flex items-center gap-1 px-2 py-1.5 rounded-md bg-slate-900 hover:bg-rose-600 disabled:opacity-40 disabled:hover:bg-slate-900 border border-slate-700 hover:border-rose-400 text-rose-300 hover:text-white text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">{t('Delete', 'ڈیلیٹ')}</span>
          </button>

          <button
            onClick={onSequenceChainAllSameTrack}
            title={t(
              'Put all objects on Track 1 one after another',
              'تمام آبجیکٹس کو ایک ہی لائن میں ایک کے آگے ایک لگائیں'
            )}
            className="hidden xl:flex items-center gap-1 px-2 py-1.5 rounded-md bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowRightLeft className="w-3.5 h-3.5 text-amber-400" />
            <span>{t('Same Line', 'ایک لائن')}</span>
          </button>

          <button
            onClick={onStackSeparateTracks}
            title={t(
              'Move objects to separate lines so they play together',
              'آبجیکٹس کو الگ الگ لائنوں پر رکھیں تاکہ ساتھ چلیں'
            )}
            className="hidden 2xl:flex items-center gap-1 px-2 py-1.5 rounded-md bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Layers className="w-3.5 h-3.5 text-sky-400" />
            <span>{t('Separate', 'الگ لائنیں')}</span>
          </button>

          <button
            onClick={() => {
              onAddTrackLine();
              if (isMinimized) setIsMinimized(false);
            }}
            title={t(
              'Add a new empty track line below',
              'نیچے نئی خالی ٹریک لائن شامل کریں'
            )}
            className="flex items-center gap-1 px-2 py-1.5 rounded-md bg-slate-900 hover:bg-slate-800 border border-slate-800 text-amber-300 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t('+ Line', '+ لائن')}</span>
          </button>

          {/* Timeline Horizontal Zoom for Scrollbar Control */}
          <div className="hidden lg:flex items-center gap-0.5 bg-slate-900 border border-slate-800 rounded-md px-1 py-0.5">
            <button
              onClick={() => setPxPerSec((p) => Math.max(40, p - 20))}
              title={t('Zoom Out Timeline', 'ٹائم لائن زوم آؤٹ')}
              className="p-1 text-slate-400 hover:text-white cursor-pointer"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setPxPerSec((p) => Math.min(200, p + 25))}
              title={t('Zoom In Timeline', 'ٹائم لائن زوم ان')}
              className="p-1 text-slate-400 hover:text-white cursor-pointer"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Right: Import Video + Camera Move + Background + Voiceover + Minimize/Maximize */}
        <div className="flex items-center gap-1.5">
          {/* Import Video to Timeline Button */}
          <button
            onClick={() => videoFileInputRef.current?.click()}
            title={t(
              'Import Video (MP4, WebM, MOV) directly onto the Timeline',
              'کمپیوٹر سے ویڈیو (MP4, WebM, MOV) ٹائم لائن میں امپورٹ کریں'
            )}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Film className="w-3.5 h-3.5" />
            <span>{t('+ Video', '+ ویڈیو')}</span>
          </button>

          {/* Add Camera Movement to Timeline Button */}
          <button
            onClick={() => {
              onAddCameraClip('zoom-in');
              if (isMinimized) setIsMinimized(false);
            }}
            title={t(
              'Add Camera Movement at Current Time',
              'موجودہ وقت پر کیمرہ موومنٹ شامل کریں'
            )}
            className="hidden sm:flex items-center gap-1 px-2 py-1.5 rounded-md bg-rose-600 hover:bg-rose-500 text-white text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Video className="w-3.5 h-3.5" />
            <span className="hidden 2xl:inline">{t('+ Camera', '+ کیمرہ')}</span>
          </button>

          {/* Add Background Image to Timeline Button */}
          <button
            onClick={() => bgFileInputRef.current?.click()}
            title={t(
              'Select Background Image from Computer for Timeline',
              'کمپیوٹر سے ٹائم لائن کے لیے بیک گراؤنڈ امیج منتخب کریں'
            )}
            className="flex items-center gap-1 px-2 py-1.5 rounded-md bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span className="hidden 2xl:inline">
              {t('+ BG', '+ بیک گراؤنڈ')}
            </span>
          </button>

          <button
            onClick={() => fileInputRef.current?.click()}
            title={t('Import Voiceover Audio', 'آواز امپورٹ کریں')}
            className="flex items-center gap-1 px-2 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Upload className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">
              {t('Voice', 'آواز')}
            </span>
          </button>

          <button
            onClick={onToggleRecordMic}
            title={t('Record Microphone Voiceover', 'مائیک سے آواز ریکارڈ کریں')}
            className={`flex items-center gap-1 px-2 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              isRecordingMic
                ? 'bg-rose-600 text-white'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
            }`}
          >
            {isRecordingMic ? (
              <>
                <Square className="w-3 h-3 fill-current" />
                <span>{t('Stop', 'بند')}</span>
              </>
            ) : (
              <Mic className="w-3.5 h-3.5 text-rose-400" />
            )}
          </button>

          {audioClips.length === 0 && (
            <button
              onClick={onLoadDemoVoice}
              className="hidden 2xl:flex items-center gap-1 px-2 py-1.5 rounded-md bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-3 h-3 text-emerald-400" />
              <span>{t('Sample', 'سیمپل')}</span>
            </button>
          )}

          {/* Direct Minimize / Maximize Timeline Button */}
          <button
            onClick={toggleMinimizeTimeline}
            title={
              isMinimized
                ? t('Maximize Timeline', 'ٹائم لائن کھولیں')
                : t('Minimize Timeline to Play Bar', 'ٹائم لائن منیمائز کریں')
            }
            className={`flex items-center gap-1 px-2 py-1.5 rounded-md border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              isMinimized
                ? 'bg-amber-500 text-slate-950 border-amber-400'
                : 'bg-slate-800 hover:bg-slate-700 text-amber-300 border-slate-700'
            }`}
          >
            {isMinimized ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" />
                <span>{t('Show', 'کھولیں')}</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5" />
                <span className="hidden xl:inline">{t('Hide', 'چھپائیں')}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Scrollable Timeline Area (Hidden when minimized so only Play Button Bar remains) */}
      {!isMinimized && (
        <div
          onMouseMove={(e) => {
            if (!cutToolActive) return;
            setRazorHoverTime(clientXToTimelineSeconds(e.clientX));
          }}
          onMouseLeave={() => setRazorHoverTime(null)}
          className={`flex-1 overflow-x-scroll overflow-y-scroll timeline-scroll relative bg-[#0D1322] ${
            cutToolActive ? 'cursor-crosshair' : ''
          }`}
        >
          {/* Active Razor Mode Hint Banner */}
          {cutToolActive && (
            <div className="sticky top-0 left-0 right-0 z-50 px-3 py-1 bg-rose-600/95 text-white text-[11px] font-medium flex items-center justify-between gap-2 shadow">
              <div className="flex items-center gap-1.5">
                <Scissors className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {t(
                    'Cut Tool Active — Click on any clip in ANY track (Voice, Video, Background, Camera, or Object) to cut it. Then click a cut piece & press Delete.',
                    'کینچی ٹول آن ہے — کسی بھی ٹریک (وائس، ویڈیو، بیک گراؤنڈ، کیمرہ یا آبجیکٹ) کے کلپ پر کلک کر کے کٹ لگائیں، پھر کٹے حصے کو منتخب کر کے ڈیلیٹ کریں۔'
                  )}
                </span>
              </div>
              <button
                onClick={() => setCutToolActive(false)}
                className="px-2 py-0.5 rounded bg-slate-950/70 hover:bg-slate-950 text-white text-[10px] font-semibold cursor-pointer shrink-0"
              >
                {t('Done', 'مکمل')}
              </button>
            </div>
          )}

          <div
            style={{ width: `${208 + timelinePixelWidth}px` }}
            className="min-w-full flex flex-col relative"
          >
            {/* Row 1: Sticky Time Ruler Header */}
            <div className="sticky top-0 z-30 flex h-7 border-b border-slate-800 bg-[#090D16]">
              {/* Top-Left Corner (Sticky Left & Top) */}
              <div className="sticky left-0 z-40 w-52 px-3 border-r border-slate-800 bg-[#0A0E1A] flex items-center justify-between text-[11px] font-medium text-slate-400 shrink-0">
                <span>{t('TIMELINE TRACKS', 'ٹائم لائن ٹریکس')}</span>
                <span className="font-mono tabular-nums">
                  {t(
                    `${items.length + videoClips.length + backgroundClips.length + audioClips.length} clips`,
                    `${items.length + videoClips.length + backgroundClips.length + audioClips.length} کلپس`
                  )}
                </span>
              </div>

              {/* Scrollable Time Ruler (Drag anywhere on ruler to scrub smoothly to 0.0s!) */}
              <div
                ref={rulerLaneRef}
                onPointerDown={handlePlayheadPointerDown}
                onPointerMove={handlePlayheadPointerMove}
                onPointerUp={handlePlayheadPointerUp}
                style={{ width: `${timelinePixelWidth}px` }}
                className="relative h-7 bg-[#090D16] cursor-ew-resize shrink-0"
              >
                {ticks.map((sec) => {
                  const leftPx = (sec / totalDuration) * timelinePixelWidth;
                  return (
                    <div
                      key={sec}
                      style={{ left: `${leftPx}px` }}
                      className="absolute top-0 bottom-0 flex flex-col justify-between pointer-events-none"
                    >
                      <div className="h-2 border-l border-slate-600" />
                      <span className="text-[10px] font-mono tabular-nums text-slate-400 -translate-x-1/2 pb-0.5">
                        {sec}s
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Row 1B: Dedicated Scene Camera Movement Track */}
            <div className="flex h-12 border-b border-slate-800/90 bg-rose-950/15">
              {/* Sticky Left Camera Track Header */}
              <div className="sticky left-0 z-20 w-52 px-2.5 border-r border-slate-800 bg-[#1A0D18] flex items-center justify-between gap-1.5 shrink-0">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-rose-300 flex items-center gap-1.5 truncate">
                    <Video className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                    <span>{t('Camera', 'کیمرہ')}</span>
                  </div>
                  <div className="text-[10px] text-slate-400 truncate">
                    {cameraClips.length > 0
                      ? t(`${cameraClips.length} clip(s)`, `${cameraClips.length} کلپ`)
                      : t('Set camera moves', 'کیمرہ موو لگائیں')}
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  {cameraClips.some(
                    (c) =>
                      currentTime > c.startTime + 0.15 &&
                      currentTime < c.endTime - 0.15
                  ) && (
                    <button
                      onClick={() => {
                        const target = cameraClips.find(
                          (c) =>
                            currentTime > c.startTime + 0.15 &&
                            currentTime < c.endTime - 0.15
                        );
                        if (target) onSplitCameraClip(target.id, currentTime);
                      }}
                      title={t(
                        'Cut Camera clip at playhead',
                        'پلے ہیڈ پر کیمرہ کلپ کاٹیں'
                      )}
                      className="p-1 rounded bg-rose-600/30 hover:bg-rose-500 text-rose-200 hover:text-white border border-rose-500/40 cursor-pointer"
                    >
                      <Scissors className="w-3 h-3" />
                    </button>
                  )}
                  <button
                    onClick={() => onAddCameraClip('zoom-in')}
                    title={t(
                      'Add Camera Movement at Playhead',
                      'کیمرہ موومنٹ شامل کریں'
                    )}
                    className="px-1.5 py-1 rounded bg-rose-600/30 hover:bg-rose-600 text-rose-200 hover:text-white border border-rose-500/40 text-[11px] font-medium flex items-center gap-0.5 cursor-pointer transition-colors"
                  >
                    <Plus className="w-3 h-3" />
                    <span>{t('Add', 'شامل')}</span>
                  </button>
                </div>
              </div>

              {/* Scrollable Camera Movement Clips Lane */}
              <div
                onClick={handleRulerOrTrackClick}
                style={{ width: `${timelinePixelWidth}px` }}
                className="relative h-12 bg-rose-950/10 flex items-center px-1 shrink-0 cursor-pointer"
              >
                {cameraClips.length > 0 ? (
                  cameraClips.map((cam) => {
                    const isSelectedCam = cam.id === selectedCameraClipId;
                    const canSplitAtPlayhead =
                      currentTime > cam.startTime + 0.15 &&
                      currentTime < cam.endTime - 0.15;
                    const leftPx = Math.max(
                      0,
                      (cam.startTime / totalDuration) * timelinePixelWidth
                    );
                    const widthPx = Math.max(
                      64,
                      ((cam.endTime - cam.startTime) / totalDuration) *
                        timelinePixelWidth
                    );

                    return (
                      <div
                        key={cam.id}
                        onPointerDown={(e) =>
                          handleCamClipPointerDown(e, cam, 'move')
                        }
                        onPointerMove={handleCamClipPointerMove}
                        onPointerUp={handleCamClipPointerUp}
                        style={{
                          left: `${leftPx}px`,
                          width: `${widthPx}px`,
                        }}
                        className={`absolute h-9 rounded-md flex items-center justify-between px-1.5 border transition-shadow overflow-hidden ${
                          cutToolActive
                            ? 'cursor-crosshair hover:ring-2 hover:ring-rose-400'
                            : 'cursor-grab active:cursor-grabbing'
                        } ${
                          isSelectedCam
                            ? 'bg-rose-600/45 border-amber-400 text-white shadow-md z-10'
                            : 'bg-rose-900/60 border-rose-500/60 text-rose-100 hover:border-rose-300'
                        }`}
                      >
                        {/* Left Trim Handle */}
                        <div
                          onPointerDown={(e) =>
                            handleCamClipPointerDown(e, cam, 'trim-start')
                          }
                          title={t(
                            'Drag to change camera start time',
                            'شروع کا وقت تبدیل کریں'
                          )}
                          className="w-2.5 h-full -ml-1 cursor-ew-resize flex items-center justify-center group shrink-0"
                        >
                          <div className="w-1 h-4 rounded-full bg-rose-300 group-hover:bg-amber-400" />
                        </div>

                        {/* Camera Preset Selector & Timestamp */}
                        <div className="flex items-center gap-1.5 min-w-0 px-1 flex-1">
                          <Video className="w-3.5 h-3.5 text-rose-300 shrink-0 pointer-events-none" />
                          <select
                            value={cam.preset}
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) => {
                              const nextPreset = e.target
                                .value as CameraMovePreset;
                              const labelMap: Record<
                                CameraMovePreset,
                                [string, string]
                              > = {
                                'zoom-in': ['Zoom In Close-Up', 'زوم ان'],
                                'zoom-out': ['Wide Zoom Out', 'زوم آؤٹ'],
                                'pan-right': [
                                  'Pan Left → Right',
                                  'بائیں سے دائیں پین',
                                ],
                                'pan-left': [
                                  'Pan Right → Left',
                                  'دائیں سے بائیں پین',
                                ],
                                'pan-up': ['Tilt Down → Up', 'نیچے سے اوپر'],
                                'pan-down': ['Tilt Up → Down', 'اوپر سے نیچے'],
                                'focus-left': [
                                  'Focus Left Side',
                                  'بائیں حصے پر فوکس',
                                ],
                                'focus-right': [
                                  'Focus Right Side',
                                  'دائیں حصے پر فوکس',
                                ],
                                'focus-object': [
                                  'Follow Object',
                                  'آبجیکٹ پر فوکس',
                                ],
                                'dutch-tilt': [
                                  'Cinematic Angle Tilt',
                                  'سینماٹک ٹلٹ',
                                ],
                                'handheld-shake': [
                                  'Handheld Action',
                                  'ہینڈ ہیلڈ کیمرہ',
                                ],
                              };
                              const [name, urduName] = labelMap[nextPreset];
                              onUpdateCameraClip(cam.id, {
                                preset: nextPreset,
                                name,
                                urduName,
                              });
                            }}
                            className="bg-slate-950/80 border border-rose-400/40 rounded px-1 py-0.5 text-[11px] font-medium text-white cursor-pointer max-w-[115px] truncate"
                          >
                            <option value="zoom-in">{t('Zoom In', 'زوم ان')}</option>
                            <option value="zoom-out">{t('Zoom Out', 'زوم آؤٹ')}</option>
                            <option value="pan-right">{t('Pan Right →', 'دائیں پین →')}</option>
                            <option value="pan-left">{t('← Pan Left', '← بائیں پین')}</option>
                            <option value="pan-up">{t('Pan Up ↑', 'اوپر پین ↑')}</option>
                            <option value="pan-down">{t('Pan Down ↓', 'نیچے پین ↓')}</option>
                            <option value="focus-left">{t('Focus Left', 'بائیں فوکس')}</option>
                            <option value="focus-right">{t('Focus Right', 'دائیں فوکس')}</option>
                            <option value="focus-object">{t('Follow Object', 'آبجیکٹ فوکس')}</option>
                            <option value="dutch-tilt">{t('Cinematic Tilt', 'فلمی ٹلٹ')}</option>
                            <option value="handheld-shake">{t('Handheld Shake', 'ہینڈ ہیلڈ شیک')}</option>
                          </select>
                          <span className="font-mono text-[10px] text-rose-200 tabular-nums shrink-0 pointer-events-none">
                            {cam.startTime.toFixed(1)}s–{cam.endTime.toFixed(1)}s
                          </span>
                        </div>

                        {/* Quick Cut & Delete Buttons inside Camera Clip */}
                        <div className="flex items-center gap-0.5 mr-1 shrink-0">
                          {canSplitAtPlayhead && (
                            <button
                              onPointerDown={(e) => e.stopPropagation()}
                              onClick={(e) => {
                                e.stopPropagation();
                                onSplitCameraClip(cam.id, currentTime);
                              }}
                              title={t('Cut here at playhead', 'یہاں کٹ لگائیں')}
                              className="p-1 rounded bg-slate-900/75 hover:bg-amber-500 text-amber-300 hover:text-slate-950 cursor-pointer"
                            >
                              <Scissors className="w-3 h-3" />
                            </button>
                          )}
                          <button
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteCameraClip(cam.id);
                            }}
                            title={t('Delete Camera Clip', 'کیمرہ کلپ ڈیلیٹ کریں')}
                            className="p-1 rounded bg-slate-900/75 hover:bg-rose-600 text-slate-300 hover:text-white cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>

                        {/* Right Trim Handle */}
                        <div
                          onPointerDown={(e) =>
                            handleCamClipPointerDown(e, cam, 'trim-end')
                          }
                          title={t(
                            'Drag to change camera end time',
                            'کیمرہ اینڈ ٹائم تبدیل کریں'
                          )}
                          className="w-2.5 h-full -mr-1 cursor-ew-resize flex items-center justify-center group shrink-0"
                        >
                          <div className="w-1 h-4 rounded-full bg-rose-300 group-hover:bg-amber-400" />
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="flex items-center gap-3 px-3 text-xs text-slate-400">
                    <span>
                      {t(
                        'Add Camera Movements (Zoom, Pan, Focus) at any point on the timeline',
                        'ٹائم لائن پر جس پوائنٹ پر چاہیں کیمرہ موومنٹ (زوم، پین، فوکس) لگائیں'
                      )}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onAddCameraClip('zoom-in');
                      }}
                      className="px-2.5 py-1 rounded bg-rose-600/25 border border-rose-500/40 text-rose-300 text-xs hover:bg-rose-600/40 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      {t('+ Add Camera Move', '+ کیمرہ موومنٹ لگائیں')}
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Row 1C: Dedicated Imported Video Track (MP4, WebM, MOV — splittable & deletable!) */}
            <div className="flex h-12 border-b border-slate-800/90 bg-cyan-950/15">
              {/* Sticky Left Video Track Header */}
              <div className="sticky left-0 z-20 w-52 px-2.5 border-r border-slate-800 bg-[#0A1722] flex items-center justify-between gap-1.5 shrink-0">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-cyan-300 flex items-center gap-1.5 truncate">
                    <Film className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                    <span>{t('Video Track', 'ویڈیو ٹریک')}</span>
                  </div>
                  <div className="text-[10px] text-slate-400 truncate">
                    {videoClips.length > 0
                      ? t(`${videoClips.length} video clip(s)`, `${videoClips.length} ویڈیو کلپ`)
                      : t('Import MP4 / WebM', 'ویڈیو امپورٹ کریں')}
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  {videoClips.some(
                    (v) =>
                      currentTime > v.startTime + 0.15 &&
                      currentTime < v.endTime - 0.15
                  ) && (
                    <button
                      onClick={() => {
                        const target = videoClips.find(
                          (v) =>
                            currentTime > v.startTime + 0.15 &&
                            currentTime < v.endTime - 0.15
                        );
                        if (target) onSplitVideoClip(target.id, currentTime);
                      }}
                      title={t(
                        'Cut Video clip at playhead',
                        'پلے ہیڈ پر ویڈیو کلپ کاٹیں'
                      )}
                      className="p-1 rounded bg-rose-600/30 hover:bg-rose-500 text-rose-200 hover:text-white border border-rose-500/40 cursor-pointer"
                    >
                      <Scissors className="w-3 h-3" />
                    </button>
                  )}
                  <button
                    onClick={() => videoFileInputRef.current?.click()}
                    title={t(
                      'Import Video File from Computer',
                      'کمپیوٹر سے ویڈیو امپورٹ کریں'
                    )}
                    className="px-1.5 py-1 rounded bg-cyan-600/30 hover:bg-cyan-600 text-cyan-200 hover:text-white border border-cyan-500/40 text-[11px] font-medium flex items-center gap-0.5 cursor-pointer transition-colors"
                  >
                    <Plus className="w-3 h-3" />
                    <span>{t('Video', 'ویڈیو')}</span>
                  </button>
                </div>
              </div>

              {/* Scrollable Video Clips Lane */}
              <div
                onClick={handleRulerOrTrackClick}
                style={{ width: `${timelinePixelWidth}px` }}
                className="relative h-12 bg-cyan-950/10 flex items-center px-1 shrink-0 cursor-pointer"
              >
                {videoClips.length > 0 ? (
                  videoClips.map((vid) => {
                    const isSelectedVid = vid.id === selectedVideoClipId;
                    const canSplitAtPlayhead =
                      currentTime > vid.startTime + 0.15 &&
                      currentTime < vid.endTime - 0.15;
                    const leftPx = Math.max(
                      0,
                      (vid.startTime / totalDuration) * timelinePixelWidth
                    );
                    const widthPx = Math.max(
                      56,
                      ((vid.endTime - vid.startTime) / totalDuration) *
                        timelinePixelWidth
                    );

                    return (
                      <div
                        key={vid.id}
                        onPointerDown={(e) =>
                          handleVideoClipPointerDown(e, vid, 'move')
                        }
                        onPointerMove={handleVideoClipPointerMove}
                        onPointerUp={handleVideoClipPointerUp}
                        style={{
                          left: `${leftPx}px`,
                          width: `${widthPx}px`,
                        }}
                        className={`absolute h-9 rounded-md flex items-center justify-between px-1.5 border transition-shadow overflow-hidden ${
                          cutToolActive
                            ? 'cursor-crosshair hover:ring-2 hover:ring-rose-400'
                            : 'cursor-grab active:cursor-grabbing'
                        } ${
                          isSelectedVid
                            ? 'bg-cyan-600/45 border-amber-400 text-white shadow-md z-10'
                            : 'bg-cyan-900/60 border-cyan-500/60 text-cyan-100 hover:border-cyan-300'
                        }`}
                      >
                        {/* Left Trim Handle */}
                        <div
                          onPointerDown={(e) =>
                            handleVideoClipPointerDown(e, vid, 'trim-start')
                          }
                          title={t(
                            'Drag to trim video start',
                            'ویڈیو شروع سے ٹرم کریں'
                          )}
                          className="w-2.5 h-full -ml-1 cursor-ew-resize flex items-center justify-center group shrink-0"
                        >
                          <div className="w-1 h-4 rounded-full bg-cyan-300 group-hover:bg-amber-400" />
                        </div>

                        {/* Video Thumbnail + Name + Timestamp */}
                        <div className="flex items-center gap-1.5 min-w-0 px-1 flex-1 pointer-events-none">
                          {vid.thumbnailUrl ? (
                            <img
                              src={vid.thumbnailUrl}
                              alt=""
                              className="w-8 h-6 rounded object-cover border border-white/25 shrink-0"
                            />
                          ) : (
                            <Film className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
                          )}
                          <span className="text-xs font-medium truncate">
                            {vid.name}
                          </span>
                          <span className="font-mono text-[10px] text-cyan-200 tabular-nums shrink-0">
                            {vid.startTime.toFixed(1)}s–{vid.endTime.toFixed(1)}s
                          </span>
                        </div>

                        {/* Inline Mute + Cut + Delete Controls */}
                        <div className="flex items-center gap-0.5 mr-1 shrink-0">
                          <button
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={(e) => {
                              e.stopPropagation();
                              onUpdateVideoClip(vid.id, { muted: !vid.muted });
                            }}
                            title={
                              vid.muted
                                ? t('Unmute video audio', 'ویڈیو آواز آن کریں')
                                : t('Mute video audio', 'ویڈیو آواز میوٹ کریں')
                            }
                            className="p-1 rounded bg-slate-900/75 hover:bg-cyan-600 text-cyan-200 hover:text-white cursor-pointer"
                          >
                            {vid.muted ? (
                              <VolumeX className="w-3 h-3 text-rose-400" />
                            ) : (
                              <Volume2 className="w-3 h-3" />
                            )}
                          </button>
                          {canSplitAtPlayhead && (
                            <button
                              onPointerDown={(e) => e.stopPropagation()}
                              onClick={(e) => {
                                e.stopPropagation();
                                onSplitVideoClip(vid.id, currentTime);
                              }}
                              title={t(
                                'Cut video clip at playhead',
                                'پلے ہیڈ پر ویڈیو کلپ کاٹیں'
                              )}
                              className="p-1 rounded bg-slate-900/75 hover:bg-amber-500 text-amber-300 hover:text-slate-950 cursor-pointer"
                            >
                              <Scissors className="w-3 h-3" />
                            </button>
                          )}
                          <button
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteVideoClip(vid.id);
                            }}
                            title={t('Delete Video Clip', 'ویڈیو کلپ ڈیلیٹ کریں')}
                            className="p-1 rounded bg-slate-900/75 hover:bg-rose-600 text-slate-300 hover:text-white cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>

                        {/* Right Trim Handle */}
                        <div
                          onPointerDown={(e) =>
                            handleVideoClipPointerDown(e, vid, 'trim-end')
                          }
                          title={t(
                            'Drag to trim video end',
                            'ویڈیو اختتام سے ٹرم کریں'
                          )}
                          className="w-2.5 h-full -mr-1 cursor-ew-resize flex items-center justify-center group shrink-0"
                        >
                          <div className="w-1 h-4 rounded-full bg-cyan-300 group-hover:bg-amber-400" />
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="flex items-center gap-3 px-3 text-xs text-slate-400">
                    <span>
                      {t(
                        'Import MP4, WebM, or MOV video files onto the timeline — play, cut, trim & overlay 2D animations on top',
                        'کمپیوٹر سے MP4، WebM یا MOV ویڈیو ٹائم لائن میں امپورٹ کریں — کٹ، ٹرم اور 2D اینیمیشن ساتھ چلائیں'
                      )}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        videoFileInputRef.current?.click();
                      }}
                      className="px-2.5 py-1 rounded bg-cyan-600/25 border border-cyan-500/40 text-cyan-200 text-xs hover:bg-cyan-600/40 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      {t('Import Video File', 'ویڈیو امپورٹ کریں')}
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Row 2: Dedicated Timeline Background Image Track */}
            <div className="flex h-12 border-b border-slate-800/90 bg-indigo-950/15">
              {/* Sticky Left Background Track Header */}
              <div className="sticky left-0 z-20 w-52 px-2.5 border-r border-slate-800 bg-[#0B1022] flex items-center justify-between gap-1.5 shrink-0">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-indigo-300 flex items-center gap-1.5 truncate">
                    <ImageIcon className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                    <span>{t('Background', 'بیک گراؤنڈ')}</span>
                  </div>
                  <div className="text-[10px] text-slate-400 truncate">
                    {backgroundClips.length > 0
                      ? t(`${backgroundClips.length} clip(s)`, `${backgroundClips.length} کلپ`)
                      : t('Add background image', 'بیک گراؤنڈ لگائیں')}
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  {backgroundClips.some(
                    (b) =>
                      currentTime > b.startTime + 0.15 &&
                      currentTime < b.endTime - 0.15
                  ) && (
                    <button
                      onClick={() => {
                        const target = backgroundClips.find(
                          (b) =>
                            currentTime > b.startTime + 0.15 &&
                            currentTime < b.endTime - 0.15
                        );
                        if (target) onSplitBackgroundClip(target.id, currentTime);
                      }}
                      title={t(
                        'Cut Background clip at playhead',
                        'پلے ہیڈ پر بیک گراؤنڈ کلپ کاٹیں'
                      )}
                      className="p-1 rounded bg-rose-600/30 hover:bg-rose-500 text-rose-200 hover:text-white border border-rose-500/40 cursor-pointer"
                    >
                      <Scissors className="w-3 h-3" />
                    </button>
                  )}
                  <button
                    onClick={() => bgFileInputRef.current?.click()}
                    title={t(
                      'Add Background Image from Computer',
                      'کمپیوٹر سے بیک گراؤنڈ امیج منتخب کریں'
                    )}
                    className="px-1.5 py-1 rounded bg-indigo-600/30 hover:bg-indigo-600 text-indigo-200 hover:text-white border border-indigo-500/40 text-[11px] font-medium flex items-center gap-0.5 cursor-pointer transition-colors"
                  >
                    <Plus className="w-3 h-3" />
                    <span>{t('Add', 'شامل')}</span>
                  </button>
                </div>
              </div>

              {/* Scrollable Background Clips Lane */}
              <div
                onClick={handleRulerOrTrackClick}
                style={{ width: `${timelinePixelWidth}px` }}
                className="relative h-12 bg-indigo-950/10 flex items-center px-1 shrink-0 cursor-pointer"
              >
                {backgroundClips.length > 0 ? (
                  backgroundClips.map((bg) => {
                    const isSelectedBg = bg.id === selectedBgClipId;
                    const canSplitAtPlayhead =
                      currentTime > bg.startTime + 0.15 &&
                      currentTime < bg.endTime - 0.15;
                    const leftPx = Math.max(
                      0,
                      (bg.startTime / totalDuration) * timelinePixelWidth
                    );
                    const widthPx = Math.max(
                      56,
                      ((bg.endTime - bg.startTime) / totalDuration) *
                        timelinePixelWidth
                    );

                    return (
                      <div
                        key={bg.id}
                        onPointerDown={(e) =>
                          handleBgClipPointerDown(e, bg, 'move')
                        }
                        onPointerMove={handleBgClipPointerMove}
                        onPointerUp={handleBgClipPointerUp}
                        style={{
                          left: `${leftPx}px`,
                          width: `${widthPx}px`,
                        }}
                        className={`absolute h-9 rounded-md flex items-center justify-between px-1.5 border transition-shadow overflow-hidden ${
                          cutToolActive
                            ? 'cursor-crosshair hover:ring-2 hover:ring-rose-400'
                            : 'cursor-grab active:cursor-grabbing'
                        } ${
                          isSelectedBg
                            ? 'bg-indigo-600/40 border-amber-400 text-white shadow-md z-10'
                            : 'bg-indigo-900/60 border-indigo-500/60 text-indigo-100 hover:border-indigo-300'
                        }`}
                      >
                        {/* Left Trim Handle */}
                        <div
                          onPointerDown={(e) =>
                            handleBgClipPointerDown(e, bg, 'trim-start')
                          }
                          title={t(
                            'Drag to change background start time',
                            'شروع کا وقت تبدیل کریں'
                          )}
                          className="w-2.5 h-full -ml-1 cursor-ew-resize flex items-center justify-center group shrink-0"
                        >
                          <div className="w-1 h-4 rounded-full bg-indigo-300 group-hover:bg-amber-400" />
                        </div>

                        {/* Background Image Thumbnail + Name + Timestamp */}
                        <div className="flex items-center gap-2 min-w-0 px-1 flex-1 pointer-events-none">
                          <img
                            src={bg.imageUrl}
                            alt={bg.name}
                            className="w-7 h-6 rounded object-cover border border-white/20 shrink-0"
                          />
                          <span className="text-xs font-medium truncate">
                            {bg.name}
                          </span>
                          <span className="font-mono text-[10px] text-indigo-200 tabular-nums shrink-0">
                            {bg.startTime.toFixed(1)}s–{bg.endTime.toFixed(1)}s
                          </span>
                        </div>

                        {/* Quick Cut, Change Image & Delete Buttons inside Clip */}
                        <div className="flex items-center gap-0.5 mr-1 shrink-0">
                          {canSplitAtPlayhead && (
                            <button
                              onPointerDown={(e) => e.stopPropagation()}
                              onClick={(e) => {
                                e.stopPropagation();
                                onSplitBackgroundClip(bg.id, currentTime);
                              }}
                              title={t('Cut background here', 'یہاں بیک گراؤنڈ کاٹیں')}
                              className="p-1 rounded bg-slate-900/75 hover:bg-amber-500 text-amber-300 hover:text-slate-950 cursor-pointer"
                            >
                              <Scissors className="w-3 h-3" />
                            </button>
                          )}
                          <button
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={(e) => {
                              e.stopPropagation();
                              setReplacingBgId(bg.id);
                              bgReplaceInputRef.current?.click();
                            }}
                            title={t(
                              'Change Background Image from Computer',
                              'کمپیوٹر سے بیک گراؤنڈ امیج تبدیل کریں'
                            )}
                            className="p-1 rounded bg-slate-900/75 hover:bg-indigo-500 text-indigo-200 hover:text-white cursor-pointer"
                          >
                            <RefreshCw className="w-3 h-3" />
                          </button>
                          <button
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteBackgroundClip(bg.id);
                            }}
                            title={t(
                              'Delete Background Clip',
                              'بیک گراؤنڈ کلپ ڈیلیٹ کریں'
                            )}
                            className="p-1 rounded bg-slate-900/75 hover:bg-rose-600 text-slate-300 hover:text-white cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>

                        {/* Right Trim Handle */}
                        <div
                          onPointerDown={(e) =>
                            handleBgClipPointerDown(e, bg, 'trim-end')
                          }
                          title={t(
                            'Drag to change background end time',
                            'بیک گراؤنڈ اینڈ ٹائم تبدیل کریں'
                          )}
                          className="w-2.5 h-full -mr-1 cursor-ew-resize flex items-center justify-center group shrink-0"
                        >
                          <div className="w-1 h-4 rounded-full bg-indigo-300 group-hover:bg-amber-400" />
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="flex items-center gap-4 px-3 text-xs text-slate-400">
                    <span>
                      {t(
                        'Select one or multiple images from your computer to add timeline backgrounds',
                        'ٹائم لائن پر بیک گراؤنڈ لگانے کے لیے کمپیوٹر سے ایک یا زیادہ تصاویر منتخب کریں'
                      )}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        bgFileInputRef.current?.click();
                      }}
                      className="px-2.5 py-1 rounded bg-indigo-600/25 border border-indigo-500/40 text-indigo-300 text-xs hover:bg-indigo-600/40 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      {t('Select Background Image', 'بیک گراؤنڈ امیج منتخب کریں')}
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Row 3: Splittable Multi-Clip Voiceover Audio Waveform Row */}
            <div className="flex h-12 border-b border-slate-800/90 bg-[#0B1220]">
              {/* Sticky Left Voiceover Header */}
              <div className="sticky left-0 z-20 w-52 px-2.5 border-r border-slate-800 bg-[#0B1520] flex items-center justify-between gap-1.5 shrink-0">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-emerald-300 truncate">
                    {t('Voiceover Track', 'وائس اوور ٹریک')}
                  </div>
                  <div className="text-[10px] text-slate-400 truncate">
                    {audioClips.length > 0
                      ? t(
                          `${audioClips.length} segment(s) · Cuttable`,
                          `${audioClips.length} حصے · کٹ ایبل`
                        )
                      : t('Import audio from PC', 'آڈیو امپورٹ کریں')}
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  {audioClips.some(
                    (a) =>
                      currentTime > a.startTime + 0.15 &&
                      currentTime < a.endTime - 0.15
                  ) && (
                    <button
                      onClick={() => {
                        const target = audioClips.find(
                          (a) =>
                            currentTime > a.startTime + 0.15 &&
                            currentTime < a.endTime - 0.15
                        );
                        if (target) onSplitAudioClip(target.id, currentTime);
                      }}
                      title={t(
                        'Cut Voiceover clip at playhead',
                        'پلے ہیڈ پر وائس اوور کاٹیں'
                      )}
                      className="p-1 rounded bg-rose-600/30 hover:bg-rose-500 text-rose-200 hover:text-white border border-rose-500/40 cursor-pointer"
                    >
                      <Scissors className="w-3 h-3" />
                    </button>
                  )}
                  {audioClips.length > 0 ? (
                    <>
                      <button
                        onClick={onToggleMute}
                        title={
                          isMuted
                            ? t('Unmute Voice', 'آواز آن کریں')
                            : t('Mute Voice', 'آواز میوٹ کریں')
                        }
                        className="p-1 rounded hover:bg-slate-800 text-slate-300 cursor-pointer"
                      >
                        {isMuted ? (
                          <VolumeX className="w-3.5 h-3.5 text-rose-400" />
                        ) : (
                          <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                        )}
                      </button>
                      <button
                        onClick={onRemoveAllAudio}
                        title={t('Clear all voice clips', 'تمام وائس کلپس ہٹائیں')}
                        className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="px-1.5 py-1 rounded bg-emerald-600/25 hover:bg-emerald-600 text-emerald-200 hover:text-white border border-emerald-500/40 text-[11px] font-medium flex items-center gap-0.5 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>{t('Add', 'شامل')}</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Scrollable Multi-Segment Voiceover Waveform Lane */}
              <div
                onClick={handleRulerOrTrackClick}
                style={{ width: `${timelinePixelWidth}px` }}
                className="relative h-12 bg-emerald-950/10 flex items-center px-1 shrink-0 cursor-pointer"
              >
                {audioClips.length > 0 ? (
                  audioClips.map((aud) => {
                    const isSelectedAud = aud.id === selectedAudioClipId;
                    const canSplitAtPlayhead =
                      currentTime > aud.startTime + 0.15 &&
                      currentTime < aud.endTime - 0.15;
                    const leftPx = Math.max(
                      0,
                      (aud.startTime / totalDuration) * timelinePixelWidth
                    );
                    const clipDur = Math.max(0.2, aud.endTime - aud.startTime);
                    const widthPx = Math.max(
                      48,
                      (clipDur / totalDuration) * timelinePixelWidth
                    );

                    // Slice waveform peaks strictly for this segment's [mediaOffset, mediaOffset + clipDur] window!
                    const totalPeaks = aud.waveformPeaks.length;
                    const safeSrcDur = Math.max(0.2, aud.sourceDuration);
                    const startPeakIdx = Math.max(
                      0,
                      Math.min(
                        totalPeaks - 1,
                        Math.floor((aud.mediaOffset / safeSrcDur) * totalPeaks)
                      )
                    );
                    const endPeakIdx = Math.max(
                      startPeakIdx + 1,
                      Math.min(
                        totalPeaks,
                        Math.ceil(
                          ((aud.mediaOffset + clipDur) / safeSrcDur) * totalPeaks
                        )
                      )
                    );
                    const segmentPeaks =
                      totalPeaks > 0
                        ? aud.waveformPeaks.slice(startPeakIdx, endPeakIdx)
                        : [];

                    return (
                      <div
                        key={aud.id}
                        onPointerDown={(e) =>
                          handleAudioClipPointerDown(e, aud, 'move')
                        }
                        onPointerMove={handleAudioClipPointerMove}
                        onPointerUp={handleAudioClipPointerUp}
                        style={{
                          left: `${leftPx}px`,
                          width: `${widthPx}px`,
                        }}
                        className={`absolute h-9 rounded-md flex items-center justify-between px-1.5 border transition-shadow overflow-hidden ${
                          cutToolActive
                            ? 'cursor-crosshair hover:ring-2 hover:ring-rose-400'
                            : 'cursor-grab active:cursor-grabbing'
                        } ${
                          isSelectedAud
                            ? 'bg-emerald-600/35 border-amber-400 text-white shadow-md z-10'
                            : 'bg-emerald-900/45 border-emerald-500/55 text-emerald-100 hover:border-emerald-300'
                        }`}
                      >
                        {/* Left Trim Handle */}
                        <div
                          onPointerDown={(e) =>
                            handleAudioClipPointerDown(e, aud, 'trim-start')
                          }
                          title={t(
                            'Drag to trim voice start',
                            'آواز شروع سے ٹرم کریں'
                          )}
                          className="w-2.5 h-full -ml-1 cursor-ew-resize flex items-center justify-center group shrink-0 z-10"
                        >
                          <div className="w-1 h-4 rounded-full bg-emerald-300 group-hover:bg-amber-400" />
                        </div>

                        {/* Sliced Waveform Background + Clip Name */}
                        <div className="relative flex-1 h-full flex items-center overflow-hidden mx-0.5 pointer-events-none">
                          <div className="absolute inset-0 flex items-center justify-between gap-[1.5px] opacity-85">
                            {segmentPeaks.map((peak, idx) => {
                              const barTime =
                                aud.startTime +
                                (idx / Math.max(1, segmentPeaks.length)) * clipDur;
                              return (
                                <div
                                  key={idx}
                                  style={{
                                    height: `${Math.max(14, peak * 90)}%`,
                                  }}
                                  className={`flex-1 rounded-full ${
                                    barTime <= currentTime
                                      ? 'bg-emerald-300'
                                      : 'bg-emerald-500/45'
                                  }`}
                                />
                              );
                            })}
                          </div>
                          <div className="relative z-10 flex items-center gap-1.5 px-1 bg-slate-950/55 rounded text-[10px] truncate max-w-full">
                            <span className="font-medium text-emerald-100 truncate">
                              {aud.name}
                            </span>
                            <span className="font-mono text-emerald-300 tabular-nums shrink-0">
                              {aud.startTime.toFixed(1)}s–{aud.endTime.toFixed(1)}s
                            </span>
                          </div>
                        </div>

                        {/* Quick Cut & Delete Buttons inside Voice Clip */}
                        <div className="flex items-center gap-0.5 mr-0.5 shrink-0 z-10">
                          {canSplitAtPlayhead && (
                            <button
                              onPointerDown={(e) => e.stopPropagation()}
                              onClick={(e) => {
                                e.stopPropagation();
                                onSplitAudioClip(aud.id, currentTime);
                              }}
                              title={t(
                                'Cut voiceover here at playhead',
                                'یہاں وائس اوور کاٹیں'
                              )}
                              className="p-1 rounded bg-slate-950/80 hover:bg-amber-500 text-amber-300 hover:text-slate-950 cursor-pointer"
                            >
                              <Scissors className="w-3 h-3" />
                            </button>
                          )}
                          <button
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteAudioClip(aud.id);
                            }}
                            title={t(
                              'Delete this voice segment',
                              'وائس کا یہ حصہ ڈیلیٹ کریں'
                            )}
                            className="p-1 rounded bg-slate-950/80 hover:bg-rose-600 text-slate-300 hover:text-white cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>

                        {/* Right Trim Handle */}
                        <div
                          onPointerDown={(e) =>
                            handleAudioClipPointerDown(e, aud, 'trim-end')
                          }
                          title={t(
                            'Drag to trim voice end',
                            'آواز اختتام سے ٹرم کریں'
                          )}
                          className="w-2.5 h-full -mr-1 cursor-ew-resize flex items-center justify-center group shrink-0 z-10"
                        >
                          <div className="w-1 h-4 rounded-full bg-emerald-300 group-hover:bg-amber-400" />
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="flex items-center gap-4 px-3 text-xs text-slate-400">
                    <span>
                      {t(
                        'Import voiceover from your PC — split, cut out pauses & align 2D objects with your voice',
                        'کمپیوٹر سے وائس اوور امپورٹ کریں — کسی بھی حصے کو کاٹیں، ڈیلیٹ کریں اور اینیمیشن سنک کریں'
                      )}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        fileInputRef.current?.click();
                      }}
                      className="px-2.5 py-1 rounded bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 text-xs hover:bg-emerald-600/30 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      {t('Browse Audio File', 'آڈیو فائل منتخب کریں')}
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Rows 4..N: Multi-Clip Object / Element Track Lanes (Line 1, Line 2, Line 3...) */}
            <div ref={trackAreaRef} className="divide-y divide-slate-800/60">
              {trackIndices.map((tIdx) => {
                const trackClips = items.filter(
                  (item) => (item.trackIndex || 0) === tIdx
                );
                const clipUnderPlayhead = trackClips.find(
                  (c) =>
                    currentTime > c.startTime + 0.15 &&
                    currentTime < c.endTime - 0.15
                );

                return (
                  <div
                    key={tIdx}
                    style={{ height: `${TRACK_ROW_HEIGHT}px` }}
                    className="flex items-stretch"
                  >
                    {/* Sticky Left Track Line Header with Quick Cut Button */}
                    <div className="sticky left-0 z-20 w-52 px-2.5 border-r border-slate-800 bg-[#0A0E1A] flex items-center justify-between text-xs text-slate-300 shrink-0">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="font-mono text-[11px] text-amber-400 font-semibold tabular-nums">
                          {t(`Line ${tIdx + 1}`, `لائن ${tIdx + 1}`)}
                        </span>
                        <span className="text-[10px] text-slate-400 truncate">
                          ({t(`${trackClips.length}`, `${trackClips.length}`)})
                        </span>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        {clipUnderPlayhead ? (
                          <button
                            onClick={() =>
                              onSplitItem(clipUnderPlayhead.instanceId, currentTime)
                            }
                            title={t(
                              `Cut clip on Line ${tIdx + 1} at playhead`,
                              `لائن ${tIdx + 1} کے کلپ کو پلے ہیڈ پر کاٹیں`
                            )}
                            className="px-1.5 py-0.5 rounded bg-rose-600/30 hover:bg-rose-500 text-rose-200 hover:text-white border border-rose-500/40 text-[10px] font-medium flex items-center gap-0.5 cursor-pointer"
                          >
                            <Scissors className="w-3 h-3" />
                            <span>{t('Cut', 'کٹ')}</span>
                          </button>
                        ) : (
                          <span className="text-[10px] text-slate-500">
                            {t('Drag clips', 'کلپ کھینچیں')}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Scrollable Track Lane */}
                    <div
                      onClick={handleRulerOrTrackClick}
                      style={{ width: `${timelinePixelWidth}px` }}
                      className="relative flex items-center bg-[#0D1322]/80 hover:bg-slate-900/50 cursor-pointer shrink-0"
                    >
                      {trackClips.map((item) => {
                        const isSelected =
                          item.instanceId === selectedInstanceId;
                        const canSplitAtPlayhead =
                          currentTime > item.startTime + 0.15 &&
                          currentTime < item.endTime - 0.15;
                        const leftPx = Math.max(
                          0,
                          (item.startTime / totalDuration) * timelinePixelWidth
                        );
                        const widthPx = Math.max(
                          48,
                          ((item.endTime - item.startTime) / totalDuration) *
                            timelinePixelWidth
                        );

                        return (
                          <div
                            key={item.instanceId}
                            onPointerDown={(e) =>
                              handleClipPointerDown(e, item, 'move')
                            }
                            onPointerMove={handleClipPointerMove}
                            onPointerUp={handleClipPointerUp}
                            style={{
                              left: `${leftPx}px`,
                              width: `${widthPx}px`,
                            }}
                            className={`absolute h-8 rounded-md flex items-center justify-between px-1.5 border transition-shadow overflow-hidden ${
                              cutToolActive
                                ? 'cursor-crosshair hover:ring-2 hover:ring-rose-400'
                                : 'cursor-grab active:cursor-grabbing'
                            } ${
                              isSelected
                                ? 'bg-amber-500/30 border-amber-400 text-amber-100 shadow-md z-10'
                                : item.customImageUrl
                                  ? 'bg-violet-950/75 border-violet-500/70 text-violet-100 hover:border-violet-300'
                                  : 'bg-slate-800/95 border-slate-600/80 text-slate-200 hover:border-slate-400'
                            }`}
                          >
                            {/* Left Trim Handle */}
                            <div
                              onPointerDown={(e) =>
                                handleClipPointerDown(e, item, 'trim-start')
                              }
                              title={t(
                                'Drag to adjust start time',
                                'شروع کا وقت تبدیل کریں'
                              )}
                              className="w-2.5 h-full -ml-1 cursor-ew-resize flex items-center justify-center group shrink-0"
                            >
                              <div className="w-1 h-4 rounded-full bg-amber-400/80 group-hover:bg-white" />
                            </div>

                            {/* Clip Label & Timestamp Span */}
                            <div className="flex items-center gap-1.5 min-w-0 px-1 flex-1 pointer-events-none">
                              {item.customImageUrl ? (
                                <img
                                  src={item.customImageUrl}
                                  alt=""
                                  className="w-5 h-5 rounded object-contain bg-slate-950/90 border border-violet-400/60 shrink-0"
                                />
                              ) : (
                                <span
                                  className="w-2 h-2 rounded-full shrink-0"
                                  style={{ backgroundColor: item.accentColor }}
                                />
                              )}
                              <span className="text-xs font-medium truncate">
                                {isUrdu ? item.urduLabel : item.label}
                              </span>
                              <span className="font-mono text-[10px] text-amber-300/90 tabular-nums shrink-0">
                                {item.startTime.toFixed(1)}s–
                                {item.endTime.toFixed(1)}s
                              </span>
                            </div>

                            {/* Inline Cut & Delete Buttons on Selected/Active Object Clip */}
                            {(isSelected || canSplitAtPlayhead) && (
                              <div className="flex items-center gap-0.5 mr-0.5 shrink-0">
                                {canSplitAtPlayhead && (
                                  <button
                                    onPointerDown={(e) => e.stopPropagation()}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      onSplitItem(item.instanceId, currentTime);
                                    }}
                                    title={t(
                                      'Cut clip here at playhead',
                                      'یہاں کلپ کاٹیں'
                                    )}
                                    className="p-0.5 rounded bg-slate-950/80 hover:bg-amber-500 text-amber-300 hover:text-slate-950 cursor-pointer"
                                  >
                                    <Scissors className="w-3 h-3" />
                                  </button>
                                )}
                                {isSelected && (
                                  <button
                                    onPointerDown={(e) => e.stopPropagation()}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      onDeleteItem(item.instanceId);
                                    }}
                                    title={t('Delete clip', 'کلپ ڈیلیٹ کریں')}
                                    className="p-0.5 rounded bg-slate-950/80 hover:bg-rose-600 text-slate-300 hover:text-white cursor-pointer"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                )}
                              </div>
                            )}

                            {/* Right Trim Handle */}
                            <div
                              onPointerDown={(e) =>
                                handleClipPointerDown(e, item, 'trim-end')
                              }
                              title={t(
                                'Drag to adjust end time',
                                'اختتامی وقت تبدیل کریں'
                              )}
                              className="w-2.5 h-full -mr-1 cursor-ew-resize flex items-center justify-center group shrink-0"
                            >
                              <div className="w-1 h-4 rounded-full bg-amber-400/80 group-hover:bg-white" />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Live Razor Cut Laser Guide Line when Cut Tool is Active */}
            {cutToolActive && razorHoverTime !== null && (
              <div
                style={{
                  left: `${
                    208 +
                    Math.max(
                      0,
                      Math.min(
                        timelinePixelWidth,
                        (razorHoverTime / Math.max(0.1, totalDuration)) *
                          timelinePixelWidth
                      )
                    )
                  }px`,
                }}
                className="absolute top-0 bottom-0 pointer-events-none z-50 -translate-x-1/2 flex flex-col items-center"
              >
                <div className="px-1.5 py-0.5 rounded bg-rose-500 text-white font-mono text-[9px] font-bold shadow whitespace-nowrap flex items-center gap-0.5">
                  <Scissors className="w-2.5 h-2.5" />
                  <span>{razorHoverTime.toFixed(1)}s</span>
                </div>
                <div className="w-[2px] flex-1 bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.9)]" />
              </div>
            )}

            {/* End-of-Animation Boundary Marker & Shaded Empty Tail (Candle stops strictly here) */}
            {effectiveMaxPlayhead < totalDuration - 0.05 && (
              <>
                <div
                  style={{
                    left: `${208 + endBoundaryPx}px`,
                    right: 0,
                  }}
                  className="absolute top-7 bottom-0 bg-slate-950/55 pointer-events-none z-10 border-l-2 border-dashed border-rose-500/70"
                />
                <div
                  style={{ left: `${208 + endBoundaryPx}px` }}
                  className="absolute top-0 bottom-0 pointer-events-none z-30 flex flex-col items-center -translate-x-1/2"
                >
                  <div className="px-1 py-0.5 rounded bg-rose-600/90 text-white font-mono text-[9px] font-semibold whitespace-nowrap shadow">
                    {t('End', 'اختتام')} {effectiveMaxPlayhead.toFixed(1)}s
                  </div>
                </div>
              </>
            )}

            {/* Interactive Draggable Playhead ("Candle" / Scrubber) Spanning Across Ruler + Camera + Video + Background + Voiceover + Tracks */}
            <div
              onPointerDown={handlePlayheadPointerDown}
              onPointerMove={handlePlayheadPointerMove}
              onPointerUp={handlePlayheadPointerUp}
              title={t(
                'Drag Playhead left or right up to the last animation end',
                'پلے ہیڈ (کینڈل) کو آخری اینیمیشن تک آگے پیچھے لے جائیں'
              )}
              style={{
                left: `${
                  208 +
                  Math.max(
                    0,
                    Math.min(
                      endBoundaryPx,
                      (clampedPlayheadTime / Math.max(0.1, totalDuration)) *
                        timelinePixelWidth
                    )
                  )
                }px`,
              }}
              className="absolute top-0 bottom-0 w-6 -translate-x-1/2 cursor-ew-resize z-40 flex flex-col items-center group"
            >
              {/* Top Easy-Grip Scrubber Candle Head */}
              <div className="px-1.5 py-0.5 rounded bg-amber-400 group-hover:bg-amber-300 text-slate-950 font-mono text-[10px] font-bold shadow-md border border-white/60 whitespace-nowrap select-none">
                {clampedPlayheadTime.toFixed(1)}s
              </div>
              <div className="w-3 h-3 bg-amber-400 group-hover:bg-amber-300 rotate-45 -mt-1.5 shadow" />
              {/* Vertical Playhead Line */}
              <div className="w-[2.5px] flex-1 bg-amber-400 group-hover:bg-amber-300 shadow-[0_0_8px_rgba(251,191,36,0.8)]" />
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
