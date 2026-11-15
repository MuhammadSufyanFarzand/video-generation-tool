import React, { useRef, useState } from 'react';
import {
  FlipHorizontal,
  Trash2,
  Copy,
  CopyPlus,
  Clock,
  Gauge,
  MoveRight,
  Palette,
  Sparkles,
  Tv,
  Smartphone,
  Square,
  Maximize2,
  Layers,
  PanelRightClose,
  PanelRightOpen,
  ChevronRight,
  ChevronLeft,
  Image as ImageIcon,
  Plus,
  RefreshCw,
  RotateCcw,
  RotateCw,
  Shuffle,
  Camera,
} from 'lucide-react';
import {
  AspectRatioPreset,
  BackgroundClipItem,
  BackgroundFitMode,
  CameraClipItem,
  CameraMovePreset,
  CanvasBackgroundConfig,
  CanvasSceneItem,
  MotionPreset,
  SketchStyleMode,
} from '../types/studio';

interface InspectorPanelProps {
  selectedItem: CanvasSceneItem | null;
  allItems: CanvasSceneItem[];
  onSelectInstance: (id: string | null) => void;
  onUpdateItem: (id: string, patch: Partial<CanvasSceneItem>) => void;
  onDeleteItem: (id: string) => void;
  onDuplicateItem: (
    id: string,
    copyCount?: number,
    timingMode?: 'parallel' | 'sequential'
  ) => void;
  onDiversifyCopiesMovement: (objectId: string) => void;
  onSnapAfterPrevious: (id: string) => void;
  onApplyStyleToAll: (style: SketchStyleMode) => void;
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
  cameraClips: CameraClipItem[];
  selectedCameraClipId: string | null;
  onSelectCameraClip: (id: string | null) => void;
  onAddCameraClip: (preset?: CameraMovePreset) => void;
  onUpdateCameraClip: (id: string, patch: Partial<CameraClipItem>) => void;
  onDeleteCameraClip: (id: string) => void;
  trackCount: number;
  aspectRatio: AspectRatioPreset;
  onChangeAspectRatio: (ratio: AspectRatioPreset) => void;
  backgroundConfig: CanvasBackgroundConfig;
  onChangeBackgroundConfig: (patch: Partial<CanvasBackgroundConfig>) => void;
  totalDuration: number;
  onLoadStoryPreset: (
    presetId: 'city-drive' | 'time-story' | 'voice-explainer'
  ) => void;
}

const CAMERA_PRESET_OPTIONS: {
  id: CameraMovePreset;
  label: string;
  urdu: string;
}[] = [
  { id: 'zoom-in', label: 'Zoom In', urdu: 'کیمرہ زوم ان (قریب)' },
  { id: 'zoom-out', label: 'Zoom Out', urdu: 'کیمرہ زوم آؤٹ (دور)' },
  { id: 'pan-right', label: 'Pan Right →', urdu: 'بائیں سے دائیں کیمرہ' },
  { id: 'pan-left', label: '← Pan Left', urdu: 'دائیں سے بائیں کیمرہ' },
  { id: 'pan-up', label: 'Pan Up ↑', urdu: 'نیچے سے اوپر کیمرہ' },
  { id: 'pan-down', label: 'Pan Down ↓', urdu: 'اوپر سے نیچے کیمرہ' },
  { id: 'focus-left', label: 'Focus Left Side', urdu: 'بائیں حصے پر فوکس' },
  { id: 'focus-right', label: 'Focus Right Side', urdu: 'دائیں حصے پر فوکس' },
  { id: 'focus-object', label: 'Follow Object', urdu: 'آبجیکٹ کے ساتھ کیمرہ' },
  { id: 'dutch-tilt', label: 'Cinematic Tilt', urdu: 'فلمی زاویہ (ٹلٹ)' },
  { id: 'handheld-shake', label: 'Action Shake', urdu: 'ایکشن کیمرہ شیک' },
];

const MOTION_PRESET_OPTIONS: {
  id: MotionPreset;
  label: string;
  urdu: string;
}[] = [
  { id: 'stationary', label: 'In-Place Motion', urdu: 'اپنی جگہ پر حرکت' },
  { id: 'move-right', label: 'Move Left → Right', urdu: 'بائیں سے دائیں سفر' },
  { id: 'move-left', label: 'Move Right → Left', urdu: 'دائیں سے بائیں سفر' },
  { id: 'float-up', label: 'Float Upward', urdu: 'نیچے سے اوپر' },
  { id: 'bounce-in', label: 'Bounce & Hop', urdu: 'اچھل کر چلنا' },
  { id: 'orbit-pulse', label: 'Orbit & Pulse', urdu: 'دائرے میں حرکت' },
];

const ACCENT_SWATCHES = [
  '#38BDF8',
  '#F59E0B',
  '#10B981',
  '#F43F5E',
  '#A855F7',
  '#F97316',
  '#22D3EE',
  '#FACC15',
];

export const InspectorPanel: React.FC<InspectorPanelProps> = ({
  selectedItem,
  allItems,
  onSelectInstance,
  onUpdateItem,
  onDeleteItem,
  onDuplicateItem,
  onDiversifyCopiesMovement,
  onSnapAfterPrevious,
  onApplyStyleToAll,
  backgroundClips,
  selectedBgClipId,
  onSelectBgClip,
  onAddBackgroundFiles,
  onReplaceBackgroundFile,
  onUpdateBackgroundClip,
  onDeleteBackgroundClip,
  cameraClips,
  selectedCameraClipId,
  onSelectCameraClip,
  onAddCameraClip,
  onUpdateCameraClip,
  onDeleteCameraClip,
  trackCount,
  aspectRatio,
  onChangeAspectRatio,
  backgroundConfig,
  onChangeBackgroundConfig,
  totalDuration,
  onLoadStoryPreset,
}) => {
  const [isMinimized, setIsMinimized] = useState<boolean>(false);
  const bgUploadInputRef = useRef<HTMLInputElement | null>(null);
  const bgReplaceInputRef = useRef<HTMLInputElement | null>(null);
  const [replacingBgId, setReplacingBgId] = useState<string | null>(null);

  const selectedBgClip =
    backgroundClips.find((b) => b.id === selectedBgClipId) || null;
  const selectedCamClip =
    cameraClips.find((c) => c.id === selectedCameraClipId) || null;

  // All copies on canvas sharing the same objectId as the currently selected item
  const sameObjectCopies = selectedItem
    ? allItems.filter((i) => i.objectId === selectedItem.objectId)
    : [];

  // Minimized Slim Right Rail
  if (isMinimized) {
    return (
      <aside className="w-12 border-l border-slate-800 bg-[#0B0F19] flex flex-col items-center py-3 gap-4 shrink-0 select-none z-20">
        <button
          onClick={() => setIsMinimized(false)}
          title="Open Color & Object Settings (سیٹنگز باکس کھولیں)"
          className="w-9 h-9 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 flex items-center justify-center shadow-md transition-colors cursor-pointer"
        >
          <PanelRightOpen className="w-4 h-4" />
        </button>

        <button
          onClick={() => setIsMinimized(false)}
          title="Expand Inspector"
          className="flex flex-col items-center gap-2 py-2 px-1 rounded-md hover:bg-slate-800/80 text-slate-300 hover:text-white transition-colors cursor-pointer"
        >
          <Palette className="w-4 h-4 text-emerald-400" />
          <Camera className="w-4 h-4 text-cyan-400" />
          <ImageIcon className="w-4 h-4 text-indigo-400" />
          <Maximize2 className="w-4 h-4 text-amber-400" />
          {selectedItem && (
            <span
              className="w-3.5 h-3.5 rounded-full border border-white/60 shadow-sm"
              style={{ backgroundColor: selectedItem.accentColor }}
            />
          )}
          <span
            style={{ writingMode: 'vertical-rl' }}
            className="text-[11px] font-medium tracking-wider text-slate-400 pt-1"
          >
            SETTINGS · سیٹنگز کھولیں
          </span>
          <ChevronLeft className="w-3.5 h-3.5 text-amber-400 mt-1" />
        </button>
      </aside>
    );
  }

  return (
    <aside className="w-76 border-l border-slate-800 bg-[#0B0F19] flex flex-col shrink-0 relative z-20">
      {/* Hidden File Inputs for Background Upload & Replacement */}
      <input
        ref={bgUploadInputRef}
        type="file"
        accept="image/*,.png,.jpg,.jpeg,.webp,.svg"
        multiple
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            onAddBackgroundFiles(e.target.files);
          }
          e.target.value = '';
        }}
        className="hidden"
      />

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

      {/* Top Minimize Bar for Right Inspector Panel */}
      <div className="h-10 px-3.5 border-b border-slate-800 bg-[#090D16] flex items-center justify-between gap-2 shrink-0">
        <span className="text-xs font-semibold text-slate-200 truncate">
          Object, Camera & Background
        </span>
        <button
          onClick={() => setIsMinimized(true)}
          title="Minimize Right Box (سیٹ کرنے کے بعد منیمائز کریں)"
          className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-slate-200 text-[11px] font-medium transition-colors cursor-pointer shrink-0"
        >
          <span>Minimize · چھپائیں</span>
          <PanelRightClose className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Scrollable Inspector Body */}
      <div className="flex-1 overflow-y-auto">
        {/* Section 1: Screen Size / Aspect Ratio (YouTube Long 16:9 vs YouTube Shorts 9:16) */}
        <div className="p-4 border-b border-slate-800">
          <div className="flex items-center justify-between mb-2.5">
            <h2 className="text-xs font-semibold text-slate-200">
              Video Screen Size · اسکرین سائز
            </h2>
          </div>

          <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-900 rounded-lg border border-slate-800">
            <button
              onClick={() => onChangeAspectRatio('16:9')}
              className={`flex flex-col items-center gap-1 py-2 px-2 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                aspectRatio === '16:9'
                  ? 'bg-amber-500 text-slate-950 font-semibold'
                  : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Tv className="w-4 h-4" />
              <span className="whitespace-nowrap">YouTube 16:9</span>
              <span className="text-[10px] opacity-80">Full HD</span>
            </button>

            <button
              onClick={() => onChangeAspectRatio('9:16')}
              className={`flex flex-col items-center gap-1 py-2 px-2 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                aspectRatio === '9:16'
                  ? 'bg-amber-500 text-slate-950 font-semibold'
                  : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Smartphone className="w-4 h-4" />
              <span className="whitespace-nowrap">Shorts 9:16</span>
              <span className="text-[10px] opacity-80">Full HD</span>
            </button>

            <button
              onClick={() => onChangeAspectRatio('1:1')}
              className={`flex flex-col items-center gap-1 py-2 px-2 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                aspectRatio === '1:1'
                  ? 'bg-amber-500 text-slate-950 font-semibold'
                  : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Square className="w-4 h-4" />
              <span className="whitespace-nowrap">Square 1:1</span>
              <span className="text-[10px] opacity-80">Full HD</span>
            </button>
          </div>
        </div>

        {/* Dedicated Scene Camera Movement Manager (مختلف سینز کے لیے مختلف کیمرہ موومنٹ سیٹ کریں) */}
        <div className="p-4 border-b border-slate-800 bg-cyan-950/15 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-cyan-300">
              <Camera className="w-3.5 h-3.5 text-cyan-400" />
              <span>Camera Movement · کیمرہ موومنٹ</span>
            </span>
            <span className="font-mono text-[11px] text-cyan-400/90">
              {cameraClips.length} scene(s)
            </span>
          </div>

          <p className="text-[11px] text-slate-400 leading-snug">
            مختلف سینز کے لیے کیمرہ زوم، پین یا فوکس ایڈ کریں۔ ٹائم لائن اس وقت پر پہنچے گی تو اسکرین خودکار کیمرہ موومنٹ دکھائے گی۔
          </p>

          {/* Quick Add Camera Preset Buttons */}
          <div className="grid grid-cols-2 gap-1.5">
            {CAMERA_PRESET_OPTIONS.slice(0, 6).map((preset) => (
              <button
                key={preset.id}
                onClick={() => onAddCameraClip(preset.id)}
                className="py-1.5 px-2 rounded bg-cyan-950/70 hover:bg-cyan-600 border border-cyan-500/40 text-cyan-100 hover:text-slate-950 text-left transition-colors cursor-pointer group"
              >
                <div className="text-[11px] font-semibold flex items-center justify-between">
                  <span>+ {preset.label}</span>
                </div>
                <div className="text-[10px] text-cyan-300/80 group-hover:text-slate-900 truncate">
                  {preset.urdu}
                </div>
              </button>
            ))}
          </div>

          {/* List of Active Camera Movement Clips on Timeline */}
          {cameraClips.length > 0 && (
            <div className="space-y-2 pt-1.5">
              {cameraClips.map((cam, idx) => {
                const isSelected = cam.id === selectedCameraClipId;
                const presetMeta =
                  CAMERA_PRESET_OPTIONS.find((p) => p.id === cam.preset) ||
                  CAMERA_PRESET_OPTIONS[0];
                return (
                  <div
                    key={cam.id}
                    onClick={() => onSelectCameraClip(cam.id)}
                    className={`p-2.5 rounded-lg border transition-colors cursor-pointer space-y-2 ${
                      isSelected
                        ? 'bg-cyan-950/60 border-amber-400'
                        : 'bg-slate-900/90 border-slate-800 hover:border-cyan-500/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-cyan-200 truncate">
                          Cam #{idx + 1}: {presetMeta.label} ({presetMeta.urdu})
                        </div>
                        <div className="font-mono text-[10px] text-cyan-400 tabular-nums">
                          {cam.startTime.toFixed(1)}s – {cam.endTime.toFixed(1)}s ·{' '}
                          {cam.intensity.toFixed(1)}x
                        </div>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteCameraClip(cam.id);
                        }}
                        title="Delete Camera Move"
                        className="p-1 rounded bg-rose-950/60 hover:bg-rose-600 text-rose-300 hover:text-white cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>

                    {isSelected && selectedCamClip && (
                      <div
                        className="pt-2 border-t border-slate-800/80 space-y-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {/* Camera Movement Type Dropdown */}
                        <label className="block">
                          <span className="text-[10px] text-slate-400 block mb-0.5">
                            Camera Effect · کیمرہ اسٹائل
                          </span>
                          <select
                            value={cam.preset}
                            onChange={(e) => {
                              const nextPreset = e.target
                                .value as CameraMovePreset;
                              const meta =
                                CAMERA_PRESET_OPTIONS.find(
                                  (p) => p.id === nextPreset
                                ) || CAMERA_PRESET_OPTIONS[0];
                              onUpdateCameraClip(cam.id, {
                                preset: nextPreset,
                                name: meta.label,
                                urduName: meta.urdu,
                              });
                            }}
                            className="w-full px-2 py-1.5 rounded bg-slate-950 border border-slate-700 text-xs text-cyan-200 font-medium cursor-pointer"
                          >
                            {CAMERA_PRESET_OPTIONS.map((opt) => (
                              <option key={opt.id} value={opt.id}>
                                {opt.label} — {opt.urdu}
                              </option>
                            ))}
                          </select>
                        </label>

                        {/* Optional Target Object when 'focus-object' is selected */}
                        {cam.preset === 'focus-object' && allItems.length > 0 && (
                          <label className="block">
                            <span className="text-[10px] text-slate-400 block mb-0.5">
                              Target Object to Follow · کس آبجیکٹ کو فالو کرے
                            </span>
                            <select
                              value={cam.targetInstanceId || ''}
                              onChange={(e) =>
                                onUpdateCameraClip(cam.id, {
                                  targetInstanceId: e.target.value || undefined,
                                })
                              }
                              className="w-full px-2 py-1 rounded bg-slate-950 border border-slate-700 text-xs text-amber-200"
                            >
                              <option value="">
                                Auto (Active Object on Stage)
                              </option>
                              {allItems.map((it) => (
                                <option key={it.instanceId} value={it.instanceId}>
                                  {it.label} ({it.urduLabel})
                                </option>
                              ))}
                            </select>
                          </label>
                        )}

                        {/* Start Time & End Time */}
                        <div className="grid grid-cols-2 gap-2">
                          <label className="block">
                            <span className="text-[10px] text-slate-400 block mb-0.5">
                              Start Time (شروع)
                            </span>
                            <input
                              type="number"
                              step={0.5}
                              min={0}
                              max={Math.max(0, cam.endTime - 0.5)}
                              value={cam.startTime}
                              onChange={(e) =>
                                onUpdateCameraClip(cam.id, {
                                  startTime: Math.max(
                                    0,
                                    Math.min(
                                      cam.endTime - 0.5,
                                      Number(e.target.value) || 0
                                    )
                                  ),
                                })
                              }
                              className="w-full px-2 py-1 rounded bg-slate-950 border border-slate-700 text-xs font-mono tabular-nums text-white"
                            />
                          </label>
                          <label className="block">
                            <span className="text-[10px] text-slate-400 block mb-0.5">
                              End Time (ختم)
                            </span>
                            <input
                              type="number"
                              step={0.5}
                              min={cam.startTime + 0.5}
                              max={totalDuration + 60}
                              value={cam.endTime}
                              onChange={(e) =>
                                onUpdateCameraClip(cam.id, {
                                  endTime: Math.max(
                                    cam.startTime + 0.5,
                                    Number(e.target.value) || 1
                                  ),
                                })
                              }
                              className="w-full px-2 py-1 rounded bg-slate-950 border border-slate-700 text-xs font-mono tabular-nums text-white"
                            />
                          </label>
                        </div>

                        {/* Camera Intensity Slider */}
                        <div className="flex items-center justify-between gap-2 text-[11px] text-slate-300">
                          <span>
                            Intensity (شدت): {cam.intensity.toFixed(1)}x
                          </span>
                          <input
                            type="range"
                            min={0.4}
                            max={2.4}
                            step={0.1}
                            value={cam.intensity}
                            onChange={(e) =>
                              onUpdateCameraClip(cam.id, {
                                intensity: Number(e.target.value),
                              })
                            }
                            className="w-28 accent-cyan-400 cursor-pointer"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Dedicated Timeline Background Image Manager (ہمیشہ دستیاب تاکہ کسی بھی وقت بیک گراؤنڈ ایڈ یا چینج ہو سکے) */}
        <div className="p-4 border-b border-slate-800 bg-indigo-950/10 space-y-3">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-indigo-300">
              <ImageIcon className="w-3.5 h-3.5 text-indigo-400" />
              <span>Timeline Backgrounds · بیک گراؤنڈ</span>
            </span>
            <span className="font-mono text-[11px] text-slate-400">
              {backgroundClips.length} clip(s)
            </span>
          </div>

          <button
            onClick={() => bgUploadInputRef.current?.click()}
            className="w-full py-2 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-sm transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Select Background Image · کمپیوٹر سے امیج لگائیں</span>
          </button>

          {/* List of Timeline Background Clips */}
          {backgroundClips.length > 0 && (
            <div className="space-y-2 pt-1">
              {backgroundClips.map((bg, idx) => {
                const isSelected = bg.id === selectedBgClipId;
                return (
                  <div
                    key={bg.id}
                    onClick={() => onSelectBgClip(bg.id)}
                    className={`p-2.5 rounded-lg border transition-colors cursor-pointer space-y-2 ${
                      isSelected
                        ? 'bg-indigo-950/60 border-amber-400'
                        : 'bg-slate-900/90 border-slate-800 hover:border-indigo-500/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <img
                          src={bg.imageUrl}
                          alt={bg.name}
                          className="w-10 h-7 rounded object-cover border border-white/20 shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-medium text-white truncate">
                            BG #{idx + 1}: {bg.name}
                          </div>
                          <div className="font-mono text-[10px] text-indigo-300 tabular-nums">
                            {bg.startTime.toFixed(1)}s – {bg.endTime.toFixed(1)}s
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setReplacingBgId(bg.id);
                            bgReplaceInputRef.current?.click();
                          }}
                          title="Change Image from Computer (امیج تبدیل کریں)"
                          className="px-2 py-1 rounded bg-slate-800 hover:bg-indigo-600 text-[10px] text-indigo-200 hover:text-white flex items-center gap-1 cursor-pointer"
                        >
                          <RefreshCw className="w-3 h-3" />
                          <span>Change</span>
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteBackgroundClip(bg.id);
                          }}
                          title="Delete Background Clip"
                          className="p-1 rounded bg-rose-950/60 hover:bg-rose-600 text-rose-300 hover:text-white cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    {/* Inline Timestamp & Fit Controls when this BG clip is selected */}
                    {isSelected && selectedBgClip && (
                      <div className="pt-2 border-t border-slate-800/80 space-y-2">
                        <div className="grid grid-cols-2 gap-2">
                          <label className="block">
                            <span className="text-[10px] text-slate-400 block mb-0.5">
                              Start Time (شروع)
                            </span>
                            <input
                              type="number"
                              step={0.5}
                              min={0}
                              max={Math.max(0, bg.endTime - 0.5)}
                              value={bg.startTime}
                              onChange={(e) =>
                                onUpdateBackgroundClip(bg.id, {
                                  startTime: Math.max(
                                    0,
                                    Math.min(
                                      bg.endTime - 0.5,
                                      Number(e.target.value) || 0
                                    )
                                  ),
                                })
                              }
                              className="w-full px-2 py-1 rounded bg-slate-950 border border-slate-700 text-xs font-mono tabular-nums text-white"
                            />
                          </label>
                          <label className="block">
                            <span className="text-[10px] text-slate-400 block mb-0.5">
                              End Time (ختم)
                            </span>
                            <input
                              type="number"
                              step={0.5}
                              min={bg.startTime + 0.5}
                              max={totalDuration + 60}
                              value={bg.endTime}
                              onChange={(e) =>
                                onUpdateBackgroundClip(bg.id, {
                                  endTime: Math.max(
                                    bg.startTime + 0.5,
                                    Number(e.target.value) || 1
                                  ),
                                })
                              }
                              className="w-full px-2 py-1 rounded bg-slate-950 border border-slate-700 text-xs font-mono tabular-nums text-white"
                            />
                          </label>
                        </div>

                        <div className="grid grid-cols-3 gap-1">
                          {(
                            [
                              { id: 'cover', label: 'Fill Screen' },
                              { id: 'contain', label: 'Fit Inside' },
                              { id: 'stretch', label: 'Stretch' },
                            ] as { id: BackgroundFitMode; label: string }[]
                          ).map((fm) => (
                            <button
                              key={fm.id}
                              onClick={() =>
                                onUpdateBackgroundClip(bg.id, {
                                  fitMode: fm.id,
                                })
                              }
                              className={`py-1 rounded text-[10px] font-medium cursor-pointer border ${
                                bg.fitMode === fm.id
                                  ? 'bg-indigo-500 text-white border-indigo-400'
                                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                              }`}
                            >
                              {fm.label}
                            </button>
                          ))}
                        </div>

                        <div className="flex items-center justify-between gap-2 text-[11px] text-slate-300">
                          <span>Opacity: {Math.round(bg.opacity * 100)}%</span>
                          <input
                            type="range"
                            min={0.15}
                            max={1}
                            step={0.05}
                            value={bg.opacity}
                            onChange={(e) =>
                              onUpdateBackgroundClip(bg.id, {
                                opacity: Number(e.target.value),
                              })
                            }
                            className="w-28 accent-indigo-400 cursor-pointer"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Section 2: Selected 2D Drawing Object Controls */}
        {selectedItem ? (
          <div className="p-4 space-y-5 flex-1">
            {/* Header & Actions */}
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-800">
              <div>
                <div className="text-sm font-semibold text-white">
                  {selectedItem.label}
                </div>
                <div className="text-xs text-amber-400 font-medium">
                  {selectedItem.urduLabel}
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() =>
                    onDuplicateItem(selectedItem.instanceId, 1, 'parallel')
                  }
                  title="Duplicate Object (+1 Copy)"
                  className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => onDeleteItem(selectedItem.instanceId)}
                  title="Delete Object"
                  className="p-1.5 rounded bg-rose-950/60 hover:bg-rose-900 text-rose-300 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* 0. Multiple Copies & Per-Copy Movement Manager (ملٹیپل کاپیز اور ہر کاپی کی علیحدہ موومنٹ) */}
            <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-amber-300">
                  <CopyPlus className="w-3.5 h-3.5 text-amber-400" />
                  <span>Multiple Copies · ملٹیپل کاپیز بنائیں</span>
                </span>
                <span className="font-mono text-[11px] text-amber-200 bg-slate-900/90 px-2 py-0.5 rounded border border-amber-500/30">
                  {sameObjectCopies.length} on canvas
                </span>
              </div>

              <div className="grid grid-cols-4 gap-1.5">
                {[1, 2, 3, 5].map((cnt) => (
                  <button
                    key={cnt}
                    onClick={() =>
                      onDuplicateItem(selectedItem.instanceId, cnt, 'parallel')
                    }
                    className="py-1.5 px-2 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs flex items-center justify-center gap-1 transition-colors cursor-pointer shadow-sm"
                  >
                    <Plus className="w-3 h-3" />
                    <span>{cnt === 1 ? '1 Copy' : `${cnt} Copies`}</span>
                  </button>
                ))}
              </div>

              {/* List of all copies of this object on the canvas with individual movement selectors */}
              {sameObjectCopies.length > 1 && (
                <div className="pt-2 border-t border-amber-500/20 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-medium text-slate-300">
                      ہر کاپی کی الگ موومنٹ سیٹ کریں:
                    </span>
                    <button
                      onClick={() =>
                        onDiversifyCopiesMovement(selectedItem.objectId)
                      }
                      title="Automatically give each copy a different movement path & speed"
                      className="flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 text-[10px] font-medium cursor-pointer"
                    >
                      <Shuffle className="w-3 h-3" />
                      <span>Auto-Vary All</span>
                    </button>
                  </div>

                  <div className="max-h-44 overflow-y-auto space-y-1.5 pr-0.5">
                    {sameObjectCopies.map((copyItem, cIdx) => {
                      const isActiveCopy =
                        copyItem.instanceId === selectedItem.instanceId;
                      return (
                        <div
                          key={copyItem.instanceId}
                          onClick={() => onSelectInstance(copyItem.instanceId)}
                          className={`p-2 rounded border transition-colors cursor-pointer flex items-center justify-between gap-1.5 ${
                            isActiveCopy
                              ? 'bg-slate-800/95 border-amber-400'
                              : 'bg-slate-900/90 border-slate-800 hover:border-slate-700'
                          }`}
                        >
                          <div className="min-w-0 flex items-center gap-1.5">
                            <span
                              className={`w-5 h-5 rounded text-[10px] font-mono font-bold flex items-center justify-center shrink-0 ${
                                isActiveCopy
                                  ? 'bg-amber-500 text-slate-950'
                                  : 'bg-slate-800 text-slate-300'
                              }`}
                            >
                              #{cIdx + 1}
                            </span>
                            <span className="text-[11px] font-medium text-slate-200 truncate">
                              Copy #{cIdx + 1}
                            </span>
                          </div>

                          <div
                            className="flex items-center gap-1 shrink-0"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <select
                              value={copyItem.motionPreset}
                              onChange={(e) =>
                                onUpdateItem(copyItem.instanceId, {
                                  motionPreset: e.target.value as MotionPreset,
                                })
                              }
                              className="px-1.5 py-1 rounded bg-slate-950 border border-slate-700 text-[11px] text-sky-300 font-medium cursor-pointer focus:outline-none focus:border-amber-400"
                            >
                              {MOTION_PRESET_OPTIONS.map((opt) => (
                                <option key={opt.id} value={opt.id}>
                                  {opt.label}
                                </option>
                              ))}
                            </select>

                            <button
                              onClick={() =>
                                onUpdateItem(copyItem.instanceId, {
                                  flipX: !copyItem.flipX,
                                })
                              }
                              title="Flip Direction (رخ بدلیں)"
                              className={`p-1 rounded border text-[10px] cursor-pointer ${
                                copyItem.flipX
                                  ? 'bg-amber-500/25 border-amber-400 text-amber-300'
                                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                              }`}
                            >
                              <FlipHorizontal className="w-3 h-3" />
                            </button>

                            <button
                              onClick={() => onDeleteItem(copyItem.instanceId)}
                              title="Delete this copy"
                              className="p-1 rounded bg-rose-950/60 hover:bg-rose-600 text-rose-300 hover:text-white cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* 1. Object Size / Scale Controls (چھوٹا بڑا کرنے کا فیچر) */}
            <div className="space-y-2 pb-3 border-b border-slate-800">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 font-semibold text-slate-200">
                  <Maximize2 className="w-3.5 h-3.5 text-amber-400" />
                  <span>Object Size · سائز چھوٹا بڑا کریں</span>
                </span>
                <span className="font-mono text-xs text-amber-300 font-semibold tabular-nums">
                  {Math.round(selectedItem.scale * 100)}%
                </span>
              </div>

              <input
                type="range"
                min={0.25}
                max={3.5}
                step={0.05}
                value={selectedItem.scale}
                onChange={(e) =>
                  onUpdateItem(selectedItem.instanceId, {
                    scale: Number(e.target.value),
                  })
                }
                className="w-full accent-amber-400 cursor-pointer"
              />

              <div className="grid grid-cols-4 gap-1.5 pt-1">
                {[
                  { label: '50%', val: 0.5 },
                  { label: '100%', val: 1.0 },
                  { label: '150%', val: 1.5 },
                  { label: '220%', val: 2.2 },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    onClick={() =>
                      onUpdateItem(selectedItem.instanceId, {
                        scale: preset.val,
                      })
                    }
                    className={`py-1 rounded text-xs font-mono tabular-nums border cursor-pointer transition-colors ${
                      Math.abs(selectedItem.scale - preset.val) < 0.08
                        ? 'bg-amber-500 text-slate-950 font-semibold border-amber-400'
                        : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 1B. Object Rotation Controls (کسی بھی اینگل پر روٹیٹ کرنے کا فیچر) */}
            <div className="space-y-2 pb-3 border-b border-slate-800">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 font-semibold text-slate-200">
                  <RotateCw className="w-3.5 h-3.5 text-sky-400" />
                  <span>Rotate Object · روٹیٹ کریں</span>
                </span>
                <span className="font-mono text-xs text-sky-300 font-semibold tabular-nums">
                  {Math.round(((selectedItem.rotation % 360) + 360) % 360)}°
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    onUpdateItem(selectedItem.instanceId, {
                      rotation: (((selectedItem.rotation - 15) % 360) + 360) % 360,
                    })
                  }
                  title="Rotate Counter-Clockwise (-15°)"
                  className="p-1.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 text-sky-300 cursor-pointer"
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
                  className="flex-1 accent-sky-400 cursor-pointer"
                />

                <button
                  onClick={() =>
                    onUpdateItem(selectedItem.instanceId, {
                      rotation: (((selectedItem.rotation + 15) % 360) + 360) % 360,
                    })
                  }
                  title="Rotate Clockwise (+15°)"
                  className="p-1.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 text-sky-300 cursor-pointer"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-5 gap-1 pt-1">
                {[
                  { label: '0°', val: 0 },
                  { label: '45°', val: 45 },
                  { label: '90°', val: 90 },
                  { label: '180°', val: 180 },
                  { label: '270°', val: 270 },
                ].map((preset) => {
                  const normRot = ((selectedItem.rotation % 360) + 360) % 360;
                  return (
                    <button
                      key={preset.label}
                      onClick={() =>
                        onUpdateItem(selectedItem.instanceId, {
                          rotation: preset.val,
                        })
                      }
                      className={`py-1 rounded text-xs font-mono tabular-nums border cursor-pointer transition-colors ${
                        Math.abs(normRot - preset.val) < 3
                          ? 'bg-sky-500 text-slate-950 font-semibold border-sky-400'
                          : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Colored vs No-Color Drawing Mode (کلر والے یا بغیر کلر کے) */}
            <div className="space-y-2.5 pb-3 border-b border-slate-800">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-200">
                <Palette className="w-3.5 h-3.5 text-emerald-400" />
                <span>Color Mode · کلر یا سادہ ڈرائنگ</span>
              </div>

              <div className="grid grid-cols-3 gap-1 bg-slate-900 p-1 rounded border border-slate-800">
                {(
                  [
                    { id: 'color-filled', label: 'Colored (رنگین)' },
                    { id: 'outline-only', label: 'No Color (سادہ)' },
                    { id: 'duotone-ink', label: '2-Tone' },
                  ] as { id: SketchStyleMode; label: string }[]
                ).map((st) => (
                  <button
                    key={st.id}
                    onClick={() =>
                      onUpdateItem(selectedItem.instanceId, {
                        sketchStyle: st.id,
                      })
                    }
                    className={`py-1.5 px-1 rounded text-[11px] font-medium cursor-pointer transition-colors truncate ${
                      selectedItem.sketchStyle === st.id
                        ? 'bg-emerald-500 text-slate-950 font-semibold'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>

              {selectedItem.sketchStyle !== 'outline-only' && (
                <div className="flex items-center gap-1.5 pt-1">
                  {ACCENT_SWATCHES.map((hex) => (
                    <button
                      key={hex}
                      onClick={() =>
                        onUpdateItem(selectedItem.instanceId, {
                          accentColor: hex,
                        })
                      }
                      style={{ backgroundColor: hex }}
                      className={`w-6 h-6 rounded-full cursor-pointer transition-transform ${
                        selectedItem.accentColor.toUpperCase() === hex
                          ? 'scale-110 ring-2 ring-white'
                          : 'opacity-80 hover:opacity-100'
                      }`}
                    />
                  ))}
                </div>
              )}

              <button
                onClick={() => onApplyStyleToAll(selectedItem.sketchStyle)}
                className="w-full py-1.5 px-2.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[11px] text-slate-300 cursor-pointer"
              >
                Apply{' '}
                {selectedItem.sketchStyle === 'outline-only'
                  ? 'No-Color'
                  : 'Colored'}{' '}
                Mode to All Objects
              </button>

              <button
                onClick={() => setIsMinimized(true)}
                className="w-full py-1.5 px-2.5 rounded bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>Done Setting Color · باکس منیمائز کریں</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* 3. Timeline Line & Timestamp Window (کونسی لائن اور چلنے کا وقت) */}
            <div className="space-y-2.5 pb-3 border-b border-slate-800">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-200">
                <span className="flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-amber-400" />
                  <span>Timeline Line · ٹائم لائن رو</span>
                </span>
                <span className="font-mono text-amber-300 tabular-nums">
                  Line {(selectedItem.trackIndex || 0) + 1}
                </span>
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                {Array.from(
                  {
                    length: Math.max(
                      trackCount,
                      (selectedItem.trackIndex || 0) + 2
                    ),
                  },
                  (_, idx) => (
                    <button
                      key={idx}
                      onClick={() =>
                        onUpdateItem(selectedItem.instanceId, {
                          trackIndex: idx,
                        })
                      }
                      className={`px-2.5 py-1 rounded text-xs font-medium cursor-pointer border ${
                        (selectedItem.trackIndex || 0) === idx
                          ? 'bg-amber-500 text-slate-950 font-semibold border-amber-400'
                          : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      Line {idx + 1}
                    </button>
                  )
                )}
              </div>

              <div className="flex items-center justify-between text-xs font-semibold text-slate-200 pt-1">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-amber-400" />
                  <span>Timestamp · چلنے کا وقت</span>
                </span>
                <span className="font-mono text-amber-300 tabular-nums">
                  {(selectedItem.endTime - selectedItem.startTime).toFixed(1)}s
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <label className="block">
                  <span className="text-[11px] text-slate-400 block mb-1">
                    Start (شروع)
                  </span>
                  <input
                    type="number"
                    step={0.5}
                    min={0}
                    max={Math.max(0, selectedItem.endTime - 0.5)}
                    value={selectedItem.startTime}
                    onChange={(e) =>
                      onUpdateItem(selectedItem.instanceId, {
                        startTime: Math.max(
                          0,
                          Math.min(
                            selectedItem.endTime - 0.5,
                            Number(e.target.value) || 0
                          )
                        ),
                      })
                    }
                    className="w-full px-2.5 py-1.5 rounded bg-slate-900 border border-slate-700 text-xs font-mono tabular-nums text-white focus:outline-none focus:border-amber-400"
                  />
                </label>

                <label className="block">
                  <span className="text-[11px] text-slate-400 block mb-1">
                    End (ختم)
                  </span>
                  <input
                    type="number"
                    step={0.5}
                    min={selectedItem.startTime + 0.5}
                    max={totalDuration}
                    value={selectedItem.endTime}
                    onChange={(e) =>
                      onUpdateItem(selectedItem.instanceId, {
                        endTime: Math.min(
                          totalDuration,
                          Math.max(
                            selectedItem.startTime + 0.5,
                            Number(e.target.value) || 1
                          )
                        ),
                      })
                    }
                    className="w-full px-2.5 py-1.5 rounded bg-slate-900 border border-slate-700 text-xs font-mono tabular-nums text-white focus:outline-none focus:border-amber-400"
                  />
                </label>
              </div>

              <button
                onClick={() => onSnapAfterPrevious(selectedItem.instanceId)}
                className="w-full py-1.5 px-3 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs text-amber-300 font-medium transition-colors cursor-pointer"
              >
                Place Right After Previous on Same Line (اسی لائن میں آگے لگائیں)
              </button>
            </div>

            {/* 4. Stage Movement Path & Motion Speed */}
            <div className="space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-200">
                <MoveRight className="w-3.5 h-3.5 text-sky-400" />
                <span>Movement Path · حرکت کا انداز</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {MOTION_PRESET_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() =>
                      onUpdateItem(selectedItem.instanceId, {
                        motionPreset: opt.id,
                      })
                    }
                    className={`px-2.5 py-1.5 rounded text-left border transition-colors cursor-pointer ${
                      selectedItem.motionPreset === opt.id
                        ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                        : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <div className="text-[11px] font-medium truncate">
                      {opt.label}
                    </div>
                    <div className="text-[10px] text-slate-400 truncate">
                      {opt.urdu}
                    </div>
                  </button>
                ))}
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="flex items-center gap-1.5 text-slate-300 font-medium">
                    <Gauge className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Motion Speed (ٹائر/گھڑی کی رفتار)</span>
                  </span>
                  <span className="font-mono text-xs text-emerald-400 tabular-nums">
                    {selectedItem.animSpeed.toFixed(1)}x
                  </span>
                </div>
                <input
                  type="range"
                  min={0.2}
                  max={3.0}
                  step={0.1}
                  value={selectedItem.animSpeed}
                  onChange={(e) =>
                    onUpdateItem(selectedItem.instanceId, {
                      animSpeed: Number(e.target.value),
                    })
                  }
                  className="w-full accent-amber-400 cursor-pointer"
                />
              </div>

              <button
                onClick={() =>
                  onUpdateItem(selectedItem.instanceId, {
                    flipX: !selectedItem.flipX,
                  })
                }
                className={`w-full flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded border text-xs font-medium cursor-pointer ${
                  selectedItem.flipX
                    ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                    : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
                }`}
              >
                <FlipHorizontal className="w-3.5 h-3.5" />
                <span>Flip Direction (رخ بدلیں)</span>
              </button>
            </div>
          </div>
        ) : (
          /* Unselected State: Default Canvas Fill & Ready-Made Sequential Story Templates */
          <div className="p-4 space-y-5 flex-1">
            <div className="space-y-2">
              <h3 className="text-xs font-semibold text-slate-200">
                Base Canvas Color (جب کوئی بیک گراؤنڈ امیج نہ ہو)
              </h3>
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    {
                      id: 'transparent',
                      label: 'Transparent (2D)',
                      desc: 'کوئی بیک گراؤنڈ نہیں',
                    },
                    {
                      id: 'blueprint-dark',
                      label: 'Dark Slate',
                      desc: 'ڈارک کینوس',
                    },
                    {
                      id: 'paper-white',
                      label: 'Sketch Paper',
                      desc: 'سفید کاغذ',
                    },
                    {
                      id: 'grid-board',
                      label: 'Motion Grid',
                      desc: 'موشن گرڈ',
                    },
                  ] as const
                ).map((bg) => (
                  <button
                    key={bg.id}
                    onClick={() => onChangeBackgroundConfig({ mode: bg.id })}
                    className={`p-2 rounded text-left border transition-colors cursor-pointer ${
                      backgroundConfig.mode === bg.id
                        ? 'bg-amber-500/15 border-amber-400 text-amber-200'
                        : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <div className="text-xs font-medium">{bg.label}</div>
                    <div className="text-[10px] text-slate-400">{bg.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2.5 pt-3 border-t border-slate-800">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-200">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Instant Sequential Scenes · تیار مناظر</span>
              </div>
              <div className="space-y-2">
                <button
                  onClick={() => onLoadStoryPreset('city-drive')}
                  className="w-full p-2.5 rounded-md bg-slate-900 hover:bg-slate-800 border border-slate-800 text-left transition-colors cursor-pointer"
                >
                  <div className="text-xs font-semibold text-white">
                    01. Clock → Car → Helicopter (Same Line)
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    گھڑی (0-4s) ← چلتی گاڑی (4-8s) ← ہیلی کاپٹر (8-12s)
                  </div>
                </button>

                <button
                  onClick={() => onLoadStoryPreset('time-story')}
                  className="w-full p-2.5 rounded-md bg-slate-900 hover:bg-slate-800 border border-slate-800 text-left transition-colors cursor-pointer"
                >
                  <div className="text-xs font-semibold text-white">
                    02. Time & Speed Evolution
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    ریت کی گھڑی ← سائیکل ← اسپورٹس کار ← خلائی راکٹ
                  </div>
                </button>

                <button
                  onClick={() => onLoadStoryPreset('voice-explainer')}
                  className="w-full p-2.5 rounded-md bg-slate-900 hover:bg-slate-800 border border-slate-800 text-left transition-colors cursor-pointer"
                >
                  <div className="text-xs font-semibold text-white">
                    03. Voiceover Explainer Story
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    بولتا پریزینٹر ← آئیڈیا بلب ← کاروباری گراف
                  </div>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
