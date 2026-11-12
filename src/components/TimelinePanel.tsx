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
} from 'lucide-react';
import { AudioTrackData, CanvasSceneItem } from '../types/studio';

interface TimelinePanelProps {
  items: CanvasSceneItem[];
  trackCount: number;
  onAddTrackLine: () => void;
  selectedInstanceId: string | null;
  onSelectInstance: (id: string | null) => void;
  onUpdateItem: (id: string, patch: Partial<CanvasSceneItem>) => void;
  onDeleteItem: (id: string) => void;
  onSequenceChainAllSameTrack: () => void;
  onStackSeparateTracks: () => void;
  currentTime: number;
  totalDuration: number;
  onSeek: (time: number) => void;
  onChangeTotalDuration: (dur: number) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onResetPlayhead: () => void;
  audioTrack: AudioTrackData | null;
  onImportAudioFile: (file: File) => void;
  onLoadDemoVoice: () => void;
  onRemoveAudio: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
  isRecordingMic: boolean;
  onToggleRecordMic: () => void;
}

const TRACK_ROW_HEIGHT = 44;
const TRANSPORT_BAR_HEIGHT = 50; // Play button bar height that always stays visible when minimized

export const TimelinePanel: React.FC<TimelinePanelProps> = ({
  items,
  trackCount,
  onAddTrackLine,
  selectedInstanceId,
  onSelectInstance,
  onUpdateItem,
  onSequenceChainAllSameTrack,
  onStackSeparateTracks,
  currentTime,
  totalDuration,
  onSeek,
  onChangeTotalDuration,
  isPlaying,
  onTogglePlay,
  onResetPlayhead,
  audioTrack,
  onImportAudioFile,
  onLoadDemoVoice,
  onRemoveAudio,
  isMuted,
  onToggleMute,
  isRecordingMic,
  onToggleRecordMic,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const trackAreaRef = useRef<HTMLDivElement | null>(null);

  // Panel vertical resize & minimize state
  const [panelHeight, setPanelHeight] = useState<number>(284);
  const [isMinimized, setIsMinimized] = useState<boolean>(false);
  const [lastExpandedHeight, setLastExpandedHeight] = useState<number>(284);
  const [isResizingPanel, setIsResizingPanel] = useState<boolean>(false);
  const panelResizeStartRef = useRef<{
    startY: number;
    startHeight: number;
  } | null>(null);

  // Horizontal zoom (pixels per second) for scrollable large timelines
  const [pxPerSec, setPxPerSec] = useState<number>(85);

  const [dragState, setDragState] = useState<{
    instanceId: string;
    mode: 'move' | 'trim-start' | 'trim-end';
    initialX: number;
    initialY: number;
    initialStart: number;
    initialEnd: number;
    initialTrack: number;
  } | null>(null);

  // Ensure enough track lanes to display all items' trackIndex
  const maxItemTrack = items.reduce(
    (max, item) => Math.max(max, item.trackIndex || 0),
    0
  );
  const effectiveTrackCount = Math.max(trackCount, maxItemTrack + 1, 3);
  const trackIndices = Array.from({ length: effectiveTrackCount }, (_, i) => i);

  // Total scrollable pixel width of the timeline track canvas
  const timelinePixelWidth = Math.max(920, Math.round(totalDuration * pxPerSec));

  // Start dragging the Play Button Bar / Top Handle up or down to Minimize or Maximize
  const handleBarPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    // Do not intercept clicks on interactive buttons or inputs inside the Play bar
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
    // Pulling UP (clientY decreases) increases height; Pulling DOWN (clientY increases) decreases height
    const deltaY = panelResizeStartRef.current.startY - e.clientY;
    const rawNextHeight = panelResizeStartRef.current.startHeight + deltaY;

    if (rawNextHeight <= 105) {
      // Snap to Minimized: Only the Play Button line stays visible!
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
        // ignore if already released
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

  const handleRulerOrTrackClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (dragState) return;
    const container = trackAreaRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const clickRatio = Math.max(
      0,
      Math.min(1, (e.clientX - rect.left) / timelinePixelWidth)
    );
    onSeek(Number((clickRatio * totalDuration).toFixed(2)));
  };

  const handleClipPointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    item: CanvasSceneItem,
    mode: 'move' | 'trim-start' | 'trim-end'
  ) => {
    e.stopPropagation();
    onSelectInstance(item.instanceId);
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
      let nextStart = Math.max(0, dragState.initialStart + deltaSeconds);
      if (nextStart + clipLen > totalDuration) {
        onChangeTotalDuration(Math.ceil(nextStart + clipLen + 4));
      }

      // Also allow dragging vertically between Line 1, Line 2, Line 3...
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
          dragState.initialEnd - 0.5,
          dragState.initialStart + deltaSeconds
        )
      );
      onUpdateItem(dragState.instanceId, {
        startTime: Number(nextStart.toFixed(1)),
      });
    } else if (dragState.mode === 'trim-end') {
      const nextEnd = Math.max(
        dragState.initialStart + 0.5,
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

      {/* Top Timeline Transport & Drag-to-Minimize / Drag-to-Maximize Bar */}
      <div
        onPointerDown={handleBarPointerDown}
        onPointerMove={handleBarPointerMove}
        onPointerUp={handleBarPointerUp}
        title="Drag this Play bar down to minimize or drag up to maximize timeline"
        className="h-[50px] px-4 border-b border-slate-800/90 flex items-center justify-between gap-3 bg-[#0B0F19] cursor-ns-resize relative shrink-0"
      >
        {/* Center Top Drag Pill Indicator */}
        <div className="absolute top-0.5 left-1/2 -translate-x-1/2 flex items-center gap-1 text-slate-500 hover:text-amber-400 pointer-events-none">
          <GripHorizontal className="w-4 h-3" />
          <span className="text-[9px] font-medium tracking-wider uppercase">
            {isMinimized
              ? 'Drag Up to Show Timeline · اوپر کھینچیں'
              : 'Drag Down to Minimize · نیچے ڈراپ کریں'}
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
            <span>{isPlaying ? 'Pause' : 'Play Video'}</span>
          </button>

          <button
            onClick={onResetPlayhead}
            title="Restart from 0.0s"
            className="p-1.5 rounded-md bg-slate-800/80 hover:bg-slate-700 text-slate-300 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <div className="px-2.5 py-1 rounded bg-slate-900 border border-slate-800 font-mono text-xs tabular-nums text-slate-200">
            <span className="text-amber-400 font-semibold">
              {currentTime.toFixed(1)}s
            </span>
            <span className="text-slate-500 mx-1">/</span>
            <span>{totalDuration.toFixed(1)}s</span>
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
              title="Extend Timeline by +10 Seconds"
              className="px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-amber-300 font-mono text-[11px] cursor-pointer"
            >
              +10s
            </button>
          </div>
        </div>

        {/* Center: Same-Line Chain, New Line & Timeline Scroll Zoom */}
        <div className="flex items-center gap-2">
          <button
            onClick={onSequenceChainAllSameTrack}
            title="Put all objects on Track 1 one after another (ایک ہی لائن میں ایک کے آگے ایک)"
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowRightLeft className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">
              Same Line (ایک ہی لائن میں)
            </span>
          </button>

          <button
            onClick={onStackSeparateTracks}
            title="Move objects to separate lines so they play together"
            className="hidden xl:flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Layers className="w-3.5 h-3.5 text-sky-400" />
            <span>Separate Lines</span>
          </button>

          <button
            onClick={() => {
              onAddTrackLine();
              if (isMinimized) setIsMinimized(false);
            }}
            title="Add a new empty track line below"
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-slate-900 hover:bg-slate-800 border border-slate-800 text-amber-300 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>+ Line</span>
          </button>

          {/* Timeline Horizontal Zoom for Scrollbar Control */}
          <div className="hidden md:flex items-center gap-1 bg-slate-900 border border-slate-800 rounded-md px-1.5 py-0.5">
            <button
              onClick={() => setPxPerSec((p) => Math.max(40, p - 20))}
              title="Zoom Out Timeline"
              className="p-1 text-slate-400 hover:text-white cursor-pointer"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-[10px] font-mono text-slate-400 px-1">
              Scroll
            </span>
            <button
              onClick={() => setPxPerSec((p) => Math.min(200, p + 25))}
              title="Zoom In Timeline for Fine Scrolling"
              className="p-1 text-slate-400 hover:text-white cursor-pointer"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Right: Voiceover Import + Minimize/Maximize Toggle Button */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Upload className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Import Voice</span>
          </button>

          <button
            onClick={onToggleRecordMic}
            className={`flex items-center gap-1 px-2 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              isRecordingMic
                ? 'bg-rose-600 text-white'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
            }`}
          >
            {isRecordingMic ? (
              <>
                <Square className="w-3 h-3 fill-current" />
                <span>Stop</span>
              </>
            ) : (
              <Mic className="w-3.5 h-3.5 text-rose-400" />
            )}
          </button>

          {!audioTrack && (
            <button
              onClick={onLoadDemoVoice}
              className="hidden 2xl:flex items-center gap-1 px-2 py-1.5 rounded-md bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-3 h-3 text-emerald-400" />
              <span>Sample</span>
            </button>
          )}

          {/* Direct Minimize / Maximize Timeline Button */}
          <button
            onClick={toggleMinimizeTimeline}
            title={
              isMinimized
                ? 'Maximize Timeline (ٹائم لائن اوپر کھولیں)'
                : 'Minimize Timeline to Play Bar (صرف پلے بٹن تک منیمائز کریں)'
            }
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-md border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              isMinimized
                ? 'bg-amber-500 text-slate-950 border-amber-400'
                : 'bg-slate-800 hover:bg-slate-700 text-amber-300 border-slate-700'
            }`}
          >
            {isMinimized ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" />
                <span>Show Timeline · کھولیں</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5" />
                <span>Minimize · چھپائیں</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Scrollable Timeline Area (Hidden when minimized so only Play Button Bar remains) */}
      {!isMinimized && (
        <div className="flex-1 overflow-x-scroll overflow-y-scroll timeline-scroll relative bg-[#0D1322]">
          <div
            style={{ width: `${208 + timelinePixelWidth}px` }}
            className="min-w-full flex flex-col relative"
          >
            {/* Row 1: Sticky Time Ruler Header */}
            <div className="sticky top-0 z-30 flex h-7 border-b border-slate-800 bg-[#090D16]">
              {/* Top-Left Corner (Sticky Left & Top) */}
              <div className="sticky left-0 z-40 w-52 px-3 border-r border-slate-800 bg-[#0A0E1A] flex items-center justify-between text-[11px] font-medium text-slate-400 shrink-0">
                <span>TIMELINE TRACKS</span>
                <span className="font-mono tabular-nums">
                  {items.length} clips
                </span>
              </div>

              {/* Scrollable Time Ruler */}
              <div
                onClick={handleRulerOrTrackClick}
                style={{ width: `${timelinePixelWidth}px` }}
                className="relative h-7 bg-[#090D16] cursor-pointer shrink-0"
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

            {/* Row 2: Voiceover Audio Waveform Row */}
            <div className="flex h-12 border-b border-slate-800/90 bg-[#0B1220]">
              {/* Sticky Left Voiceover Header */}
              <div className="sticky left-0 z-20 w-52 px-3 border-r border-slate-800 bg-[#0B1520] flex items-center justify-between gap-2 shrink-0">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-emerald-300 truncate">
                    {audioTrack ? audioTrack.name : 'Voiceover Track'}
                  </div>
                  <div className="text-[11px] text-slate-400 truncate">
                    {audioTrack
                      ? `${audioTrack.duration}s · Audio Synced`
                      : 'Import audio from PC'}
                  </div>
                </div>
                {audioTrack && (
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={onToggleMute}
                      title={isMuted ? 'Unmute Voice' : 'Mute Voice'}
                      className="p-1 rounded hover:bg-slate-800 text-slate-300 cursor-pointer"
                    >
                      {isMuted ? (
                        <VolumeX className="w-3.5 h-3.5 text-rose-400" />
                      ) : (
                        <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                      )}
                    </button>
                    <button
                      onClick={onRemoveAudio}
                      title="Remove Voice Track"
                      className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>

              {/* Scrollable Voiceover Waveform Lane */}
              <div
                onClick={handleRulerOrTrackClick}
                style={{ width: `${timelinePixelWidth}px` }}
                className="relative h-12 bg-emerald-950/10 flex items-center px-1 shrink-0 cursor-pointer"
              >
                {audioTrack ? (
                  <div
                    style={{
                      width: `${Math.min(
                        timelinePixelWidth,
                        (audioTrack.duration / totalDuration) *
                          timelinePixelWidth
                      )}px`,
                    }}
                    className="h-9 rounded bg-emerald-900/30 border border-emerald-500/40 flex items-center justify-between px-1.5 gap-[2px] overflow-hidden"
                  >
                    {audioTrack.waveformPeaks.map((peak, idx) => (
                      <div
                        key={idx}
                        style={{ height: `${Math.max(14, peak * 92)}%` }}
                        className={`flex-1 rounded-full transition-colors ${
                          (idx / audioTrack.waveformPeaks.length) *
                            audioTrack.duration <=
                          currentTime
                            ? 'bg-emerald-400'
                            : 'bg-emerald-500/45'
                        }`}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="flex items-center gap-4 px-3 text-xs text-slate-400">
                    <span>
                      Import voiceover from your PC to align 2D objects with
                      your voice
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        fileInputRef.current?.click();
                      }}
                      className="px-2.5 py-1 rounded bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 text-xs hover:bg-emerald-600/30 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Browse Audio File
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Rows 3..N: Multi-Clip Track Lanes (Line 1, Line 2, Line 3...) */}
            <div ref={trackAreaRef} className="divide-y divide-slate-800/60">
              {trackIndices.map((tIdx) => {
                const trackClips = items.filter(
                  (item) => (item.trackIndex || 0) === tIdx
                );

                return (
                  <div
                    key={tIdx}
                    style={{ height: `${TRACK_ROW_HEIGHT}px` }}
                    className="flex items-stretch"
                  >
                    {/* Sticky Left Track Line Header */}
                    <div className="sticky left-0 z-20 w-52 px-3 border-r border-slate-800 bg-[#0A0E1A] flex items-center justify-between text-xs text-slate-300 shrink-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] text-amber-400 font-semibold tabular-nums">
                          Line {tIdx + 1}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          ({trackClips.length} clips)
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-500">
                        Drag clips
                      </span>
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
                            className={`absolute h-8 rounded-md flex items-center justify-between px-2 cursor-grab active:cursor-grabbing border transition-shadow ${
                              isSelected
                                ? 'bg-amber-500/30 border-amber-400 text-amber-100 shadow-md z-10'
                                : 'bg-slate-800/95 border-slate-600/80 text-slate-200 hover:border-slate-400'
                            }`}
                          >
                            {/* Left Trim Handle */}
                            <div
                              onPointerDown={(e) =>
                                handleClipPointerDown(e, item, 'trim-start')
                              }
                              title="Drag to adjust start time"
                              className="w-2.5 h-full -ml-1.5 cursor-ew-resize flex items-center justify-center group"
                            >
                              <div className="w-1 h-4 rounded-full bg-amber-400/80 group-hover:bg-white" />
                            </div>

                            {/* Clip Label & Timestamp Span (Only inside timeline editor, never on video!) */}
                            <div className="flex items-center gap-1.5 min-w-0 px-1 pointer-events-none">
                              <span
                                className="w-2 h-2 rounded-full shrink-0"
                                style={{ backgroundColor: item.accentColor }}
                              />
                              <span className="text-xs font-medium truncate">
                                {item.urduLabel}
                              </span>
                              <span className="font-mono text-[10px] text-amber-300/90 tabular-nums shrink-0">
                                {item.startTime.toFixed(1)}s–
                                {item.endTime.toFixed(1)}s
                              </span>
                            </div>

                            {/* Right Trim Handle */}
                            <div
                              onPointerDown={(e) =>
                                handleClipPointerDown(e, item, 'trim-end')
                              }
                              title="Drag to adjust end time"
                              className="w-2.5 h-full -mr-1.5 cursor-ew-resize flex items-center justify-center group"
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

            {/* Vertical Playhead Line Spanning Across Ruler + Tracks */}
            <div
              style={{
                left: `${
                  208 +
                  Math.min(
                    timelinePixelWidth,
                    (currentTime / totalDuration) * timelinePixelWidth
                  )
                }px`,
              }}
              className="absolute top-0 bottom-0 w-[2px] bg-amber-400 pointer-events-none z-30"
            >
              <div className="w-3 h-3 rounded-sm bg-amber-400 -translate-x-[5px] rotate-45" />
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
