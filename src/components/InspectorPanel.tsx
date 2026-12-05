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
  Shirt,
  Smile,
  Car,
  Unlink2,
  User,
  Eraser,
  Upload,
  Film,
  Scissors,
  Volume2,
  VolumeX,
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
  StickmanAction,
  StickmanBodyType,
  StickmanClothStyle,
  StickmanExpression,
  StickmanEyeStyle,
  StickmanHairStyle,
  StickmanLipStyle,
  StickmanShoeStyle,
  StickmanThickness,
  VideoClipItem,
} from '../types/studio';
import {
  evaluateClipVolumeAtTime,
  removeVolumeKeyframe,
  upsertVolumeKeyframe,
} from '../engine/audioAutomation';
import { STICKMAN_BODY_ACTIONS } from '../engine/renderers/renderStickmen';
import {
  STICKMAN_BODY_TYPE_OPTIONS,
  STICKMAN_CLOTH_OPTIONS,
  STICKMAN_EYE_OPTIONS,
  STICKMAN_HAIR_OPTIONS,
  STICKMAN_LIP_OPTIONS,
  STICKMAN_SHOE_OPTIONS,
} from '../data/stickmanWardrobeCatalog';

import { FaceExpressionControlPanel } from './FaceExpressionControlPanel';
import { useLanguage } from '../context/LanguageContext';
import {
  getVehicleSeatProfile,
  isDriverCharacterObjectId,
  isVehicleObjectId,
} from '../engine/vehicleDriverSync';
import {
  blobToDataUrl,
  cleanElementDisplayName,
  inferImageMimeType,
  measureImageBlob,
  removeBackgroundFromImageBlob,
} from '../engine/elementFolderVault';

const STICKMAN_EXPRESSION_OPTIONS: {
  id: StickmanExpression;
  emoji: string;
  label: string;
  urdu: string;
}[] = [
  { id: 'smile', emoji: '🙂', label: 'Smile', urdu: 'مسکراہٹ' },
  { id: 'happy', emoji: '😄', label: 'Happy', urdu: 'خوش / ہنسی' },
  { id: 'serious', emoji: '😐', label: 'Serious', urdu: 'سنجیدہ' },
  { id: 'thinking', emoji: '🤔', label: 'Thinking', urdu: 'سوچتا ہوا' },
  { id: 'sad', emoji: '😟', label: 'Sad', urdu: 'اداس / پریشان' },
  { id: 'angry', emoji: '😠', label: 'Angry', urdu: 'غصہ' },
  { id: 'surprised', emoji: '😮', label: 'Surprised', urdu: 'حیران' },
  { id: 'tired', emoji: '😓', label: 'Tired', urdu: 'تھکا / پسینہ' },
  { id: 'rich', emoji: '🤑', label: 'Money $', urdu: 'پیسوں والا' },
  { id: 'wink', emoji: '😉', label: 'Wink', urdu: 'پراعتماد' },
];

interface InspectorPanelProps {
  selectedItem: CanvasSceneItem | null;
  allItems: CanvasSceneItem[];
  onSelectInstance: (id: string | null) => void;
  onUpdateItem: (id: string, patch: Partial<CanvasSceneItem>) => void;
  onQuickAddStickman: () => void;
  onOpenSubCanvasForItem?: (item: CanvasSceneItem) => void;
  onMountDriverToVehicle?: (driverInstanceId: string, vehicleInstanceId: string) => void;
  onDismountDriver?: (driverInstanceId: string) => void;
  onQuickPairWithNew?: (sourceInstanceId: string) => void;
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
  trackCount: number;
  aspectRatio: AspectRatioPreset;
  onChangeAspectRatio: (ratio: AspectRatioPreset) => void;
  backgroundConfig: CanvasBackgroundConfig;
  onChangeBackgroundConfig: (patch: Partial<CanvasBackgroundConfig>) => void;
  currentTime: number;
  totalDuration: number;
  activeTab: 'inspector' | 'face-control';
  onChangeTab: (tab: 'inspector' | 'face-control') => void;
  openFaceSignal: number;
  onLoadStoryPreset: (
    presetId: 'city-drive' | 'time-story' | 'voice-explainer'
  ) => void;
  /** Bidirectional sync overrides when Multi-Action Flow Studio is open */
  isLinkedToFlowStudio?: boolean;
  flowStudioFaceItems?: CanvasSceneItem[];
  selectedFlowStudioFaceItem?: CanvasSceneItem | null;
  onSelectFlowStudioFaceActor?: (id: string | null) => void;
  onUpdateFlowStudioFaceActor?: (
    id: string,
    patch: Partial<CanvasSceneItem>
  ) => void;
  onSendToFlowStudio?: (item: CanvasSceneItem) => void;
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
  '#FFFFFF',
  '#EF4444',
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
  onQuickAddStickman,
  onOpenSubCanvasForItem,
  onMountDriverToVehicle,
  onDismountDriver,
  onQuickPairWithNew,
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
  trackCount,
  aspectRatio,
  onChangeAspectRatio,
  backgroundConfig,
  onChangeBackgroundConfig,
  currentTime,
  totalDuration,
  activeTab,
  onChangeTab,
  openFaceSignal,
  onLoadStoryPreset,
  isLinkedToFlowStudio = false,
  flowStudioFaceItems,
  selectedFlowStudioFaceItem,
  onSelectFlowStudioFaceActor,
  onUpdateFlowStudioFaceActor,
  onSendToFlowStudio,
}) => {
  const { isUrdu, t } = useLanguage();
  const [isMinimized, setIsMinimized] = useState<boolean>(false);
  const bgUploadInputRef = useRef<HTMLInputElement | null>(null);
  const bgReplaceInputRef = useRef<HTMLInputElement | null>(null);
  const videoUploadInputRef = useRef<HTMLInputElement | null>(null);
  const customImgReplaceInputRef = useRef<HTMLInputElement | null>(null);
  const [replacingBgId, setReplacingBgId] = useState<string | null>(null);
  const [isRemovingCustomImgBg, setIsRemovingCustomImgBg] = useState<boolean>(false);
  const [openWardrobeSignal, setOpenWardrobeSignal] = useState<number>(0);
  const [openBodySectionSignal, setOpenBodySectionSignal] = useState<number>(0);

  const handleRemoveCustomElementBg = async () => {
    if (!selectedItem?.customImageUrl || isRemovingCustomImgBg) return;
    setIsRemovingCustomImgBg(true);
    try {
      const resp = await fetch(selectedItem.customImageUrl);
      const srcBlob = await resp.blob();
      const cutoutBlob = await removeBackgroundFromImageBlob(srcBlob, 44);
      const nextUrl = await blobToDataUrl(cutoutBlob);
      onUpdateItem(selectedItem.instanceId, {
        customImageUrl: nextUrl,
        customImageBgRemoved: true,
      });
    } catch {
      // Keep original image intact if decoding fails
    } finally {
      setIsRemovingCustomImgBg(false);
    }
  };

  const handleReplaceCustomElementImage = async (file: File) => {
    if (!selectedItem) return;
    try {
      const mimeType = inferImageMimeType(file.name, file.type);
      const buffer = await file.arrayBuffer();
      const safeBlob = new Blob([buffer], { type: mimeType });
      const dims = await measureImageBlob(safeBlob);
      const nextUrl = await blobToDataUrl(safeBlob);
      const displayName = cleanElementDisplayName(file.name);
      onUpdateItem(selectedItem.instanceId, {
        label: displayName,
        urduLabel: displayName,
        customImageUrl: nextUrl,
        customImageAspect: dims.height > 0 ? dims.width / dims.height : 1,
        customImageFileName: file.name,
        customImageBgRemoved: false,
      });
    } catch {
      // Ignore unreadable file
    }
  };

  React.useEffect(() => {
    if (openFaceSignal > 0) {
      setIsMinimized(false);
    }
  }, [openFaceSignal]);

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
          title={t('Open Color & Object Settings', 'سیٹنگز باکس کھولیں')}
          className="w-9 h-9 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 flex items-center justify-center shadow-md transition-colors cursor-pointer"
        >
          <PanelRightOpen className="w-4 h-4" />
        </button>

        <button
          onClick={() => {
            onChangeTab('face-control');
            setIsMinimized(false);
          }}
          title={t('Open Face Expression Studio', 'فیس ایکسپریشن کنٹرول')}
          className="w-9 h-9 rounded-lg bg-sky-500/20 hover:bg-sky-500 border border-sky-400/50 text-sky-300 hover:text-slate-950 flex items-center justify-center transition-colors cursor-pointer"
        >
          <Smile className="w-4 h-4" />
        </button>

        <button
          onClick={() => setIsMinimized(false)}
          title={t('Expand Inspector', 'انسپکٹر کھولیں')}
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
            {t('SETTINGS', 'سیٹنگز کھولیں')}
          </span>
          <ChevronLeft className="w-3.5 h-3.5 text-amber-400 mt-1" />
        </button>
      </aside>
    );
  }

  return (
    <aside className="w-76 border-l border-slate-800 bg-[#0B0F19] flex flex-col shrink-0 relative z-20">
      {/* Hidden File Inputs for Background & Video Upload */}
      <input
        ref={videoUploadInputRef}
        type="file"
        accept="video/*,.mp4,.webm,.mov,.m4v,.ogv,.mkv"
        multiple
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            onAddVideoFiles(e.target.files);
          }
          e.target.value = '';
        }}
        className="hidden"
      />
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

      <input
        ref={customImgReplaceInputRef}
        type="file"
        accept="image/*,.png,.jpg,.jpeg,.webp,.svg,.gif"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) {
            void handleReplaceCustomElementImage(f);
          }
          e.target.value = '';
        }}
        className="hidden"
      />

      {/* Top Minimize Bar + Dedicated Mode Tabs (Object/Camera vs Face Expression Studio) */}
      <div className="border-b border-slate-800 bg-[#090D16] shrink-0">
        <div className="h-10 px-3.5 flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-200 truncate">
            {activeTab === 'face-control'
              ? t('Face & Body Studio', 'فیس اور باڈی اسٹوڈیو')
              : t('Object, Camera & BG', 'آبجیکٹ، کیمرہ اور بیک گراؤنڈ')}
          </span>
          <button
            onClick={() => setIsMinimized(true)}
            title={t('Minimize Right Panel', 'دائیں پینل کو منیمائز کریں')}
            className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-slate-200 text-[11px] font-medium transition-colors cursor-pointer shrink-0"
          >
            <span>{t('Minimize', 'چھپائیں')}</span>
            <PanelRightClose className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="px-2.5 pb-2 grid grid-cols-2 gap-1.5">
          <button
            onClick={() => onChangeTab('inspector')}
            className={`py-1.5 px-2 rounded-md text-[11px] font-semibold transition-colors cursor-pointer truncate border ${
              activeTab === 'inspector'
                ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-sm'
                : 'bg-slate-900 text-slate-300 border-slate-800 hover:text-white'
            }`}
          >
            {t('Object & Camera', 'آبجیکٹ اور کیمرہ')}
          </button>
          <button
            onClick={() => onChangeTab('face-control')}
            className={`py-1.5 px-2 rounded-md text-[11px] font-semibold transition-colors cursor-pointer truncate border flex items-center justify-center gap-1 ${
              activeTab === 'face-control'
                ? 'bg-sky-500 text-slate-950 border-sky-300 shadow-sm'
                : 'bg-slate-900 text-sky-300 border-slate-800 hover:border-sky-500/40 hover:text-white'
            }`}
          >
            <Smile className="w-3.5 h-3.5 shrink-0" />
            <span>{t('Face & Body', 'فیس اور باڈی')}</span>
          </button>
        </div>
      </div>

      {/* Scrollable Inspector Body */}
      <div className="flex-1 overflow-y-auto">
        {activeTab === 'face-control' ? (
          <FaceExpressionControlPanel
            allItems={
              isLinkedToFlowStudio && flowStudioFaceItems
                ? flowStudioFaceItems
                : allItems
            }
            selectedItem={
              isLinkedToFlowStudio && flowStudioFaceItems
                ? selectedFlowStudioFaceItem || null
                : selectedItem
            }
            currentTime={currentTime}
            totalDuration={totalDuration}
            onSelectInstance={
              isLinkedToFlowStudio && onSelectFlowStudioFaceActor
                ? onSelectFlowStudioFaceActor
                : onSelectInstance
            }
            onUpdateItem={
              isLinkedToFlowStudio && onUpdateFlowStudioFaceActor
                ? onUpdateFlowStudioFaceActor
                : onUpdateItem
            }
            onQuickAddStickman={onQuickAddStickman}
            onOpenSubCanvasForItem={onOpenSubCanvasForItem}
            openWardrobeSignal={openWardrobeSignal}
            openBodySectionSignal={openBodySectionSignal}
            isLinkedToFlowStudio={isLinkedToFlowStudio}
            onSendToFlowStudio={onSendToFlowStudio}
          />
        ) : (
          <>
            {/* Section 1: Screen Size / Aspect Ratio (YouTube Long 16:9 vs YouTube Shorts 9:16) */}
        <div className="p-4 border-b border-slate-800">
          <div className="flex items-center justify-between mb-2.5">
            <h2 className="text-xs font-semibold text-slate-200">
              {t('Video Screen Size', 'ویڈیو اسکرین سائز')}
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
              <span className="whitespace-nowrap">
                {t('YouTube 16:9', 'یوٹیوب 16:9')}
              </span>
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
              <span className="whitespace-nowrap">
                {t('Shorts 9:16', 'شارٹس 9:16')}
              </span>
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
              <span className="whitespace-nowrap">
                {t('Square 1:1', 'اسکوائر 1:1')}
              </span>
              <span className="text-[10px] opacity-80">Full HD</span>
            </button>
          </div>
        </div>

        {/* Dedicated Scene Camera Movement Manager */}
        <div className="p-4 border-b border-slate-800 bg-cyan-950/15 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-cyan-300">
              <Camera className="w-3.5 h-3.5 text-cyan-400" />
              <span>{t('Camera Movement', 'کیمرہ موومنٹ')}</span>
            </span>
            <span className="font-mono text-[11px] text-cyan-400/90">
              {t(`${cameraClips.length} scene(s)`, `${cameraClips.length} سین`)}
            </span>
          </div>

          <p className="text-[11px] text-slate-400 leading-snug">
            {t(
              'Add zoom, pan, or focus cues for specific scenes. The camera stays static until a cue is active on the timeline.',
              'مختلف سینز کے لیے کیمرہ زوم، پین یا فوکس ایڈ کریں۔ ٹائم لائن اس وقت پر پہنچے گی تو اسکرین خودکار کیمرہ موومنٹ دکھائے گی۔'
            )}
          </p>

          {/* Quick Add Camera Preset Buttons */}
          <div className="grid grid-cols-2 gap-1.5">
            {CAMERA_PRESET_OPTIONS.slice(0, 6).map((preset) => (
              <button
                key={preset.id}
                onClick={() => onAddCameraClip(preset.id)}
                className="py-1.5 px-2 rounded bg-cyan-950/70 hover:bg-cyan-600 border border-cyan-500/40 text-cyan-100 hover:text-slate-950 text-left transition-colors cursor-pointer group"
              >
                <div className="text-[11px] font-semibold truncate">
                  + {isUrdu ? preset.urdu : preset.label}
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
                          {t(`Cam #${idx + 1}:`, `کیمرہ #${idx + 1}:`)}{' '}
                          {isUrdu ? presetMeta.urdu : presetMeta.label}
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
                        title={t('Delete Camera Move', 'کیمرہ موومنٹ ہٹائیں')}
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
                            {t('Camera Effect', 'کیمرہ اسٹائل')}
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
                                {isUrdu ? opt.urdu : opt.label}
                              </option>
                            ))}
                          </select>
                        </label>

                        {/* Optional Target Object when 'focus-object' is selected */}
                        {cam.preset === 'focus-object' && allItems.length > 0 && (
                          <label className="block">
                            <span className="text-[10px] text-slate-400 block mb-0.5">
                              {t('Target Object to Follow', 'کس آبجیکٹ کو فالو کرے')}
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
                                {t('Auto (Active Object on Stage)', 'آٹو (اسٹیج پر فعال آبجیکٹ)')}
                              </option>
                              {allItems.map((it) => (
                                <option key={it.instanceId} value={it.instanceId}>
                                  {isUrdu ? it.urduLabel : it.label}
                                </option>
                              ))}
                            </select>
                          </label>
                        )}

                        {/* Start Time & End Time */}
                        <div className="grid grid-cols-2 gap-2">
                          <label className="block">
                            <span className="text-[10px] text-slate-400 block mb-0.5">
                              {t('Start Time', 'شروع کا وقت')}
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
                              {t('End Time', 'ختم کا وقت')}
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
                            {t('Intensity:', 'شدت:')} {cam.intensity.toFixed(1)}x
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

        {/* Dedicated Timeline Imported Video Manager */}
        <div className="p-4 border-b border-slate-800 bg-teal-950/15 space-y-3">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-teal-300">
              <Film className="w-3.5 h-3.5 text-teal-400" />
              <span>{t('Timeline Videos', 'ٹائم لائن ویڈیوز')}</span>
            </span>
            <span className="font-mono text-[11px] text-slate-400">
              {t(`${videoClips.length} clip(s)`, `${videoClips.length} کلپ`)}
            </span>
          </div>

          <button
            onClick={() => videoUploadInputRef.current?.click()}
            className="w-full py-2 px-3 rounded-lg bg-teal-600 hover:bg-teal-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-sm transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>
              {t('Import Video to Timeline', 'ٹائم لائن میں ویڈیو امپورٹ کریں')}
            </span>
          </button>

          {videoClips.length > 0 && (
            <div className="space-y-2 pt-1">
              {videoClips.map((vid, idx) => {
                const isSelected = vid.id === selectedVideoClipId;
                const canSplitHere =
                  currentTime > vid.startTime + 0.15 &&
                  currentTime < vid.endTime - 0.15;
                return (
                  <div
                    key={vid.id}
                    onClick={() => onSelectVideoClip(vid.id)}
                    className={`p-2.5 rounded-lg border transition-colors cursor-pointer space-y-2 ${
                      isSelected
                        ? 'bg-teal-950/60 border-amber-400'
                        : 'bg-slate-900/90 border-slate-800 hover:border-teal-500/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        {vid.thumbnailUrl ? (
                          <img
                            src={vid.thumbnailUrl}
                            alt={vid.name}
                            className="w-10 h-7 rounded object-cover border border-white/20 shrink-0"
                          />
                        ) : (
                          <div className="w-10 h-7 rounded bg-teal-950 border border-teal-500/30 flex items-center justify-center shrink-0">
                            <Film className="w-3.5 h-3.5 text-teal-300" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="text-xs font-medium text-white truncate">
                            {t(`Vid #${idx + 1}:`, `ویڈیو #${idx + 1}:`)} {vid.name}
                          </div>
                          <div className="font-mono text-[10px] text-teal-300 tabular-nums">
                            {vid.startTime.toFixed(1)}s – {vid.endTime.toFixed(1)}s
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onUpdateVideoClip(vid.id, { muted: !vid.muted });
                          }}
                          title={
                            vid.muted
                              ? t('Unmute Video', 'آواز کھولیں')
                              : t('Mute Video', 'آواز بند کریں')
                          }
                          className={`p-1 rounded cursor-pointer ${
                            vid.muted
                              ? 'bg-rose-950/70 text-rose-300'
                              : 'bg-slate-800 hover:bg-slate-700 text-teal-300'
                          }`}
                        >
                          {vid.muted ? (
                            <VolumeX className="w-3 h-3" />
                          ) : (
                            <Volume2 className="w-3 h-3" />
                          )}
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onSplitVideoClip(
                              vid.id,
                              canSplitHere
                                ? currentTime
                                : (vid.startTime + vid.endTime) / 2
                            );
                          }}
                          title={
                            canSplitHere
                              ? t('Cut at Playhead', 'پلے ہیڈ پر کٹ لگائیں')
                              : t('Cut Video in Half', 'ویڈیو کو درمیان سے کاٹیں')
                          }
                          className="p-1 rounded bg-rose-500/20 hover:bg-rose-500 text-rose-200 hover:text-white cursor-pointer"
                        >
                          <Scissors className="w-3 h-3" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteVideoClip(vid.id);
                          }}
                          title={t('Delete Video Clip', 'ویڈیو کلپ ڈیلیٹ کریں')}
                          className="p-1 rounded bg-rose-950/60 hover:bg-rose-600 text-rose-300 hover:text-white cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    {isSelected && (
                      <div className="pt-2 border-t border-slate-800/80 space-y-2">
                        <div className="grid grid-cols-2 gap-2">
                          <label className="block">
                            <span className="text-[10px] text-slate-400 block mb-0.5">
                              {t('Start Time', 'شروع کا وقت')}
                            </span>
                            <input
                              type="number"
                              step={0.5}
                              min={0}
                              max={Math.max(0, vid.endTime - 0.3)}
                              value={vid.startTime}
                              onChange={(e) =>
                                onUpdateVideoClip(vid.id, {
                                  startTime: Math.max(
                                    0,
                                    Math.min(
                                      vid.endTime - 0.3,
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
                              {t('End Time', 'ختم کا وقت')}
                            </span>
                            <input
                              type="number"
                              step={0.5}
                              min={vid.startTime + 0.3}
                              value={vid.endTime}
                              onChange={(e) =>
                                onUpdateVideoClip(vid.id, {
                                  endTime: Math.max(
                                    vid.startTime + 0.3,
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
                              { id: 'cover', label: t('Cover', 'فل') },
                              { id: 'contain', label: t('Fit', 'فٹ') },
                              { id: 'stretch', label: t('Stretch', 'اسٹریچ') },
                            ] as { id: BackgroundFitMode; label: string }[]
                          ).map((mode) => (
                            <button
                              key={mode.id}
                              onClick={(e) => {
                                e.stopPropagation();
                                onUpdateVideoClip(vid.id, { fitMode: mode.id });
                              }}
                              className={`py-1 rounded text-[10px] font-medium border cursor-pointer ${
                                vid.fitMode === mode.id
                                  ? 'bg-teal-600 border-teal-400 text-white'
                                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                              }`}
                            >
                              {mode.label}
                            </button>
                          ))}
                        </div>

                        <div className="flex items-center justify-between gap-2 text-[11px] text-slate-300">
                          <span>
                            {t('Opacity:', 'شفافیت:')}{' '}
                            {Math.round(vid.opacity * 100)}%
                          </span>
                          <input
                            type="range"
                            min={0.1}
                            max={1}
                            step={0.05}
                            value={vid.opacity}
                            onChange={(e) =>
                              onUpdateVideoClip(vid.id, {
                                opacity: Number(e.target.value),
                              })
                            }
                            className="w-28 accent-teal-400 cursor-pointer"
                          />
                        </div>

                        <div className="flex items-center justify-between gap-2 text-[11px] text-slate-300">
                          <span>
                            {t('Volume:', 'آواز:')}{' '}
                            {vid.muted ? '0%' : `${Math.round(vid.volume * 100)}%`}
                          </span>
                          <input
                            type="range"
                            min={0}
                            max={1}
                            step={0.05}
                            value={vid.muted ? 0 : vid.volume}
                            onChange={(e) => {
                              const raw = Number(e.target.value);
                              const vol = Number.isFinite(raw)
                                ? Math.max(0, Math.min(1, raw))
                                : 1;
                              onUpdateVideoClip(vid.id, {
                                volume: vol,
                                muted: false,
                              });
                            }}
                            className="w-28 accent-teal-400 cursor-pointer"
                          />
                        </div>

                        {/* Specific-Time Video Audio Up / Down Automation Controls */}
                        {(() => {
                          const clipDur = Math.max(0.2, vid.endTime - vid.startTime);
                          const clampedLocalTime = Math.max(
                            0,
                            Math.min(clipDur, currentTime - vid.startTime)
                          );
                          const liveVolPct = Math.round(
                            evaluateClipVolumeAtTime(
                              vid.startTime,
                              vid.volume,
                              vid.muted,
                              vid.volumeKeyframes,
                              currentTime
                            ) * 100
                          );
                          const kfs = [...(vid.volumeKeyframes || [])].sort(
                            (a, b) => a.time - b.time
                          );

                          const setPointAtPlayhead = (targetVol: number) => {
                            onUpdateVideoClip(vid.id, {
                              muted: false,
                              volume: Math.max(vid.volume || 1, 0.05),
                              volumeKeyframes: upsertVolumeKeyframe(
                                vid.volumeKeyframes,
                                clampedLocalTime,
                                targetVol,
                                clipDur,
                                true
                              ),
                            });
                          };

                          return (
                            <div className="pt-2 mt-1 border-t border-slate-800 space-y-2">
                              <div className="flex items-center justify-between text-[11px]">
                                <span className="font-semibold text-teal-300">
                                  {t(
                                    'Video Voice Up/Down @ Time',
                                    'مخصوص وقت پر ویڈیو آواز کم/تیز'
                                  )}
                                </span>
                                <span className="font-mono text-amber-300 tabular-nums">
                                  {(vid.startTime + clampedLocalTime).toFixed(1)}s ·{' '}
                                  {liveVolPct}%
                                </span>
                              </div>

                              <div className="grid grid-cols-3 gap-1">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setPointAtPlayhead(0.15);
                                  }}
                                  className="py-1 px-1.5 rounded bg-amber-600/25 hover:bg-amber-500 border border-amber-500/40 text-amber-200 hover:text-slate-950 text-[10px] font-semibold cursor-pointer transition-colors"
                                >
                                  ↓ {t('Down 15%', 'کم 15%')}
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setPointAtPlayhead(1.0);
                                  }}
                                  className="py-1 px-1.5 rounded bg-emerald-600/25 hover:bg-emerald-500 border border-emerald-500/40 text-emerald-200 hover:text-slate-950 text-[10px] font-semibold cursor-pointer transition-colors"
                                >
                                  ↑ {t('Up 100%', 'تیز 100%')}
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setPointAtPlayhead(0);
                                  }}
                                  className="py-1 px-1.5 rounded bg-rose-600/25 hover:bg-rose-500 border border-rose-500/40 text-rose-200 hover:text-white text-[10px] font-semibold cursor-pointer transition-colors"
                                >
                                  {t('Mute 0%', 'بند 0%')}
                                </button>
                              </div>

                              {kfs.length > 0 && (
                                <div className="space-y-1 max-h-28 overflow-y-auto pr-0.5">
                                  {kfs.map((kf) => (
                                    <div
                                      key={kf.id}
                                      className="flex items-center justify-between gap-1.5 px-1.5 py-1 rounded bg-slate-950/80 border border-slate-800 text-[10px]"
                                    >
                                      <span className="font-mono text-teal-300 tabular-nums shrink-0">
                                        {(vid.startTime + kf.time).toFixed(1)}s
                                      </span>
                                      <input
                                        type="range"
                                        min={0}
                                        max={1}
                                        step={0.05}
                                        value={kf.volume}
                                        onChange={(e) => {
                                          const raw = Number(e.target.value);
                                          const nextVol = Number.isFinite(raw)
                                            ? Math.max(0, Math.min(1, raw))
                                            : 1;
                                          onUpdateVideoClip(vid.id, {
                                            muted: false,
                                            volumeKeyframes: kfs.map((item) =>
                                              item.id === kf.id
                                                ? { ...item, volume: nextVol }
                                                : item
                                            ),
                                          });
                                        }}
                                        className="flex-1 accent-amber-400 cursor-pointer"
                                      />
                                      <span className="font-mono text-amber-300 w-7 text-right tabular-nums shrink-0">
                                        {Math.round(kf.volume * 100)}%
                                      </span>
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          onUpdateVideoClip(vid.id, {
                                            volumeKeyframes: removeVolumeKeyframe(
                                              vid.volumeKeyframes,
                                              kf.id
                                            ),
                                          });
                                        }}
                                        className="p-0.5 rounded hover:bg-rose-600 text-slate-400 hover:text-white cursor-pointer"
                                      >
                                        <Trash2 className="w-3 h-3" />
                                      </button>
                                    </div>
                                  ))}
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      onUpdateVideoClip(vid.id, {
                                        volumeKeyframes: [],
                                      });
                                    }}
                                    className="w-full py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[10px] text-slate-300 hover:text-white cursor-pointer"
                                  >
                                    {t('Reset Volume Curve', 'والیوم کرو ری سیٹ کریں')}
                                  </button>
                                </div>
                              )}
                            </div>
                          );
                        })()}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Dedicated Timeline Background Image Manager */}
        <div className="p-4 border-b border-slate-800 bg-indigo-950/10 space-y-3">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-indigo-300">
              <ImageIcon className="w-3.5 h-3.5 text-indigo-400" />
              <span>{t('Timeline Backgrounds', 'ٹائم لائن بیک گراؤنڈ')}</span>
            </span>
            <span className="font-mono text-[11px] text-slate-400">
              {t(`${backgroundClips.length} clip(s)`, `${backgroundClips.length} کلپ`)}
            </span>
          </div>

          <button
            onClick={() => bgUploadInputRef.current?.click()}
            className="w-full py-2 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-sm transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>
              {t('Select Background Image', 'کمپیوٹر سے بیک گراؤنڈ امیج لگائیں')}
            </span>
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
                            {t(`BG #${idx + 1}:`, `بیک گراؤنڈ #${idx + 1}:`)} {bg.name}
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
                          title={t('Change Image from Computer', 'امیج تبدیل کریں')}
                          className="px-2 py-1 rounded bg-slate-800 hover:bg-indigo-600 text-[10px] text-indigo-200 hover:text-white flex items-center gap-1 cursor-pointer"
                        >
                          <RefreshCw className="w-3 h-3" />
                          <span>{t('Change', 'تبدیل')}</span>
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteBackgroundClip(bg.id);
                          }}
                          title={t('Delete Background Clip', 'بیک گراؤنڈ ہٹائیں')}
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
                              {t('Start Time', 'شروع کا وقت')}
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
                              {t('End Time', 'ختم کا وقت')}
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
                              { id: 'cover', label: t('Fill Screen', 'اسکرین بھریں') },
                              { id: 'contain', label: t('Fit Inside', 'اندر فٹ') },
                              { id: 'stretch', label: t('Stretch', 'کھینچیں') },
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
                          <span>
                            {t('Opacity:', 'شفافیت:')} {Math.round(bg.opacity * 100)}%
                          </span>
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
                  {isUrdu ? selectedItem.urduLabel : selectedItem.label}
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() =>
                    onDuplicateItem(selectedItem.instanceId, 1, 'parallel')
                  }
                  title={t('Duplicate Object (+1 Copy)', 'کاپی بنائیں (+1 کاپی)')}
                  className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => onDeleteItem(selectedItem.instanceId)}
                  title={t('Delete Object', 'آبجیکٹ ہٹائیں')}
                  className="p-1.5 rounded bg-rose-950/60 hover:bg-rose-900 text-rose-300 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Imported Image Element Preview & Quick Controls */}
            {selectedItem.customImageUrl && (
              <div className="p-3 rounded-lg bg-violet-500/10 border border-violet-500/35 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-violet-200 flex items-center gap-1.5">
                    <ImageIcon className="w-3.5 h-3.5 text-violet-400" />
                    <span>
                      {t('Imported Image Element', 'امپورٹڈ امیج ایلیمنٹ')}
                    </span>
                  </span>
                  {selectedItem.customImageBgRemoved && (
                    <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                      {t('BG Removed', 'بیک گراؤنڈ ہٹا دیا')}
                    </span>
                  )}
                </div>

                <div
                  className="w-full h-24 rounded-md border border-slate-700/80 flex items-center justify-center overflow-hidden p-1.5"
                  style={{
                    backgroundImage:
                      'linear-gradient(45deg, #1e293b 25%, transparent 25%), linear-gradient(-45deg, #1e293b 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #1e293b 75%), linear-gradient(-45deg, transparent 75%, #1e293b 75%)',
                    backgroundSize: '12px 12px',
                    backgroundPosition: '0 0, 0 6px, 6px -6px, -6px 0px',
                    backgroundColor: '#0f172a',
                  }}
                >
                  <img
                    src={selectedItem.customImageUrl}
                    alt={selectedItem.label}
                    className="max-w-full max-h-full object-contain"
                  />
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    disabled={isRemovingCustomImgBg}
                    onClick={() => void handleRemoveCustomElementBg()}
                    className="flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-md bg-violet-600/30 hover:bg-violet-500/40 border border-violet-400/50 text-violet-100 text-[11px] font-medium transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <Eraser className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">
                      {isRemovingCustomImgBg
                        ? t('Removing...', 'ہٹایا جا رہا ہے...')
                        : t('Remove BG', 'بیک گراؤنڈ ہٹائیں')}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => customImgReplaceInputRef.current?.click()}
                    className="flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-md bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-[11px] font-medium transition-colors cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">
                      {t('Replace Image', 'امیج تبدیل کریں')}
                    </span>
                  </button>
                </div>
              </div>
            )}

            {/* Vehicle + Driver Pairing ("Drive Together") Section */}
            {onMountDriverToVehicle &&
              onDismountDriver &&
              onQuickPairWithNew &&
              (isVehicleObjectId(selectedItem.objectId) ||
                isDriverCharacterObjectId(selectedItem.objectId)) && (() => {
                const isSelVeh = isVehicleObjectId(selectedItem.objectId);
                const stageVehicles = allItems.filter((it) =>
                  isVehicleObjectId(it.objectId)
                );
                const stageDrivers = allItems.filter((it) =>
                  isDriverCharacterObjectId(it.objectId)
                );
                const pairedDriver = isSelVeh
                  ? allItems.find(
                      (it) =>
                        it.vehicleMount?.vehicleInstanceId ===
                        selectedItem.instanceId
                    )
                  : selectedItem;
                const pairedVehicle = isSelVeh
                  ? selectedItem
                  : selectedItem.vehicleMount
                    ? allItems.find(
                        (it) =>
                          it.instanceId ===
                          selectedItem.vehicleMount?.vehicleInstanceId
                      )
                    : undefined;
                const isCurrentlyPaired = Boolean(
                  pairedDriver?.vehicleMount && pairedVehicle
                );
                const seatDefaults = pairedVehicle
                  ? getVehicleSeatProfile(pairedVehicle.objectId)
                  : null;

                return (
                  <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/35 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-amber-300 flex items-center gap-1.5">
                        <Car className="w-3.5 h-3.5 text-amber-400" />
                        <span>
                          {t('Drive Vehicle Together', 'گاڑی اور ڈرائیور اکٹھے چلائیں')}
                        </span>
                      </span>
                      {isCurrentlyPaired && pairedDriver && (
                        <button
                          onClick={() => onDismountDriver(pairedDriver.instanceId)}
                          className="flex items-center gap-1 px-2 py-0.5 rounded bg-slate-900 hover:bg-rose-700 border border-slate-700 text-[10px] text-slate-200 hover:text-white cursor-pointer"
                        >
                          <Unlink2 className="w-3 h-3" />
                          <span>{t('Dismount', 'الگ کریں')}</span>
                        </button>
                      )}
                    </div>

                    {isSelVeh ? (
                      <div className="space-y-2">
                        <select
                          value={pairedDriver?.instanceId || ''}
                          onChange={(e) => {
                            if (e.target.value === '') {
                              if (pairedDriver) {
                                onDismountDriver(pairedDriver.instanceId);
                              }
                            } else if (e.target.value === '__new__') {
                              onQuickPairWithNew(selectedItem.instanceId);
                            } else {
                              onMountDriverToVehicle(
                                e.target.value,
                                selectedItem.instanceId
                              );
                            }
                          }}
                          className="w-full px-2 py-1.5 rounded bg-slate-950 border border-amber-500/40 text-xs text-white cursor-pointer"
                        >
                          <option value="">
                            {t('No Driver (Empty Vehicle)', 'کوئی ڈرائیور نہیں (خالی گاڑی)')}
                          </option>
                          {stageDrivers.map((d) => (
                            <option key={d.instanceId} value={d.instanceId}>
                              {t('Driver:', 'ڈرائیور:')} {isUrdu ? d.urduLabel : d.label}
                            </option>
                          ))}
                          <option value="__new__">
                            {t('+ Add New Stickman Driver', '+ نیا اسٹک مین ڈرائیور ایڈ کریں')}
                          </option>
                        </select>

                        {!isCurrentlyPaired && (
                          <button
                            onClick={() =>
                              stageDrivers.length > 0
                                ? onMountDriverToVehicle(
                                    stageDrivers[0].instanceId,
                                    selectedItem.instanceId
                                  )
                                : onQuickPairWithNew(selectedItem.instanceId)
                            }
                            className="w-full py-1.5 px-2.5 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs cursor-pointer"
                          >
                            {stageDrivers.length > 0
                              ? t('Pair & Start Driving Together', 'جوڑیں اور ساتھ چلانا شروع کریں')
                              : t('+ Add Stickman & Drive Together', '+ اسٹک مین بٹھائیں اور ساتھ چلائیں')}
                          </button>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <select
                          value={pairedVehicle?.instanceId || ''}
                          onChange={(e) => {
                            if (e.target.value === '') {
                              onDismountDriver(selectedItem.instanceId);
                            } else if (e.target.value === '__new__') {
                              onQuickPairWithNew(selectedItem.instanceId);
                            } else {
                              onMountDriverToVehicle(
                                selectedItem.instanceId,
                                e.target.value
                              );
                            }
                          }}
                          className="w-full px-2 py-1.5 rounded bg-slate-950 border border-amber-500/40 text-xs text-white cursor-pointer"
                        >
                          <option value="">
                            {t('On Foot (Not Driving)', 'پیدل (بغیر گاڑی)')}
                          </option>
                          {stageVehicles.map((v) => (
                            <option key={v.instanceId} value={v.instanceId}>
                              {t('Drive:', 'چلائیں:')} {isUrdu ? v.urduLabel : v.label}
                            </option>
                          ))}
                          <option value="__new__">
                            {t('+ Add New Car & Drive', '+ نئی کار ایڈ کر کے چلائیں')}
                          </option>
                        </select>

                        {!isCurrentlyPaired && (
                          <button
                            onClick={() =>
                              stageVehicles.length > 0
                                ? onMountDriverToVehicle(
                                    selectedItem.instanceId,
                                    stageVehicles[0].instanceId
                                  )
                                : onQuickPairWithNew(selectedItem.instanceId)
                            }
                            className="w-full py-1.5 px-2.5 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs cursor-pointer"
                          >
                            {stageVehicles.length > 0
                              ? t('Board Vehicle & Drive Together', 'گاڑی میں بٹھائیں اور ساتھ چلائیں')
                              : t('+ Add Car & Drive Together', '+ کار ایڈ کر کے ساتھ چلائیں')}
                          </button>
                        )}
                      </div>
                    )}

                    {/* Fine-Tune Driver Seat Position & Size when paired */}
                    {isCurrentlyPaired && pairedDriver?.vehicleMount && seatDefaults && (
                      <div className="grid grid-cols-3 gap-2 pt-2 border-t border-amber-500/20 text-[10px] text-slate-300">
                        <label className="block">
                          <span className="font-mono tabular-nums">
                            {t('Seat X', 'سیٹ X')}:{' '}
                            {Math.round(
                              pairedDriver.vehicleMount.offsetX ?? seatDefaults.offsetX
                            )}
                          </span>
                          <input
                            type="range"
                            min={-60}
                            max={60}
                            step={1}
                            value={
                              pairedDriver.vehicleMount.offsetX ?? seatDefaults.offsetX
                            }
                            onChange={(e) =>
                              onUpdateItem(pairedDriver.instanceId, {
                                vehicleMount: {
                                  ...pairedDriver.vehicleMount!,
                                  offsetX: Number(e.target.value),
                                },
                              })
                            }
                            className="w-full accent-amber-400 cursor-pointer"
                          />
                        </label>
                        <label className="block">
                          <span className="font-mono tabular-nums">
                            {t('Seat Y', 'سیٹ Y')}:{' '}
                            {Math.round(
                              pairedDriver.vehicleMount.offsetY ?? seatDefaults.offsetY
                            )}
                          </span>
                          <input
                            type="range"
                            min={-70}
                            max={50}
                            step={1}
                            value={
                              pairedDriver.vehicleMount.offsetY ?? seatDefaults.offsetY
                            }
                            onChange={(e) =>
                              onUpdateItem(pairedDriver.instanceId, {
                                vehicleMount: {
                                  ...pairedDriver.vehicleMount!,
                                  offsetY: Number(e.target.value),
                                },
                              })
                            }
                            className="w-full accent-amber-400 cursor-pointer"
                          />
                        </label>
                        <label className="block">
                          <span className="font-mono tabular-nums">
                            {t('Size', 'سائز')}:{' '}
                            {(
                              pairedDriver.vehicleMount.driverScale ??
                              seatDefaults.driverScale
                            ).toFixed(2)}
                          </span>
                          <input
                            type="range"
                            min={0.22}
                            max={1.1}
                            step={0.02}
                            value={
                              pairedDriver.vehicleMount.driverScale ??
                              seatDefaults.driverScale
                            }
                            onChange={(e) =>
                              onUpdateItem(pairedDriver.instanceId, {
                                vehicleMount: {
                                  ...pairedDriver.vehicleMount!,
                                  driverScale: Number(e.target.value),
                                },
                              })
                            }
                            className="w-full accent-amber-400 cursor-pointer"
                          />
                        </label>
                      </div>
                    )}
                  </div>
                );
              })()}

            {/* Stickman Face Expression & Body Build Switcher */}
            {(selectedItem.objectId.startsWith('stickman-') ||
              selectedItem.objectId === 'thick-white-stickman') && (
              <div className="p-3 rounded-lg bg-sky-500/10 border border-sky-500/30 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-sky-200">
                    <Smile className="w-3.5 h-3.5 text-sky-400" />
                    <span>{t('Face Expression', 'فیس ایکسپریشن بدلیں')}</span>
                  </span>
                  {selectedItem.faceExpression && (
                    <button
                      onClick={() =>
                        onUpdateItem(selectedItem.instanceId, {
                          faceExpression: undefined,
                        })
                      }
                      className="text-[10px] text-slate-400 hover:text-white underline cursor-pointer"
                    >
                      {t('Auto', 'آٹو')}
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  {STICKMAN_EXPRESSION_OPTIONS.map((exp) => {
                    const isActive = selectedItem.faceExpression === exp.id;
                    return (
                      <button
                        key={exp.id}
                        onClick={() =>
                          onUpdateItem(selectedItem.instanceId, {
                            faceExpression: exp.id,
                          })
                        }
                        className={`px-2 py-1.5 rounded text-left border transition-colors cursor-pointer flex items-center gap-1.5 ${
                          isActive
                            ? 'bg-sky-500 text-slate-950 font-semibold border-sky-300 shadow-sm'
                            : 'bg-slate-900 border-slate-800 text-slate-200 hover:bg-slate-800'
                        }`}
                      >
                        <span className="text-sm leading-none">{exp.emoji}</span>
                        <div className="min-w-0 leading-tight">
                          <div className="text-[11px] truncate">
                            {isUrdu ? exp.urdu : exp.label}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Body Motion Switcher + Stickman vs Realistic */}
                <div className="pt-2 border-t border-sky-500/20 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-emerald-300">
                      {t('Body Motion', 'جسم کی حرکت بدلیں')}
                    </span>
                    <button
                      onClick={() => onChangeTab('face-control')}
                      className="text-[10px] text-sky-300 hover:underline cursor-pointer"
                    >
                      {t('Timeline Cues →', 'ٹائم لائن کیوز →')}
                    </button>
                  </div>

                  {/* Quick Stickman vs Realistic Style Toggle */}
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      onClick={() =>
                        onUpdateItem(selectedItem.instanceId, {
                          characterRenderStyle: 'stickman',
                        })
                      }
                      className={`py-1 px-1.5 rounded text-[10px] font-semibold border cursor-pointer ${
                        (selectedItem.characterRenderStyle || 'stickman') ===
                        'stickman'
                          ? 'bg-white text-slate-950 border-white'
                          : 'bg-slate-900 border-slate-800 text-slate-300 hover:text-white'
                      }`}
                    >
                      🤍 {t('Stickman', 'اسٹک مین')}
                    </button>
                    <button
                      onClick={() =>
                        onUpdateItem(selectedItem.instanceId, {
                          characterRenderStyle: 'realistic',
                        })
                      }
                      className={`py-1 px-1.5 rounded text-[10px] font-semibold border cursor-pointer ${
                        selectedItem.characterRenderStyle === 'realistic'
                          ? 'bg-amber-500 text-slate-950 border-amber-300'
                          : 'bg-slate-900 border-slate-800 text-slate-300 hover:text-white'
                      }`}
                    >
                      🧑 {t('Realistic', 'حقیقی')}
                    </button>
                  </div>

                  {/* Quick One-Tap Motions */}
                  <div className="grid grid-cols-3 gap-1">
                    {(
                      [
                        { id: 'standing', label: t('Stand', 'کھڑا') },
                        { id: 'walking', label: t('Walk', 'چلنا') },
                        { id: 'running', label: t('Run', 'دوڑنا') },
                        { id: 'speaking', label: t('Speak', 'بولنا') },
                        { id: 'sitting', label: t('Sit', 'بیٹھنا') },
                        { id: 'waving', label: t('Wave', 'ہاتھ ہلانا') },
                        { id: 'jumping', label: t('Jump', 'کودنا') },
                        { id: 'dancing', label: t('Dance', 'ناچنا') },
                        { id: 'working', label: t('Work', 'کام') },
                      ] as { id: StickmanAction; label: string }[]
                    ).map((qm) => {
                      const active = selectedItem.bodyAction === qm.id;
                      return (
                        <button
                          key={qm.id}
                          onClick={() =>
                            onUpdateItem(selectedItem.instanceId, {
                              bodyAction: qm.id,
                            })
                          }
                          className={`py-1 px-1 rounded text-[10px] font-medium border cursor-pointer truncate ${
                            active
                              ? 'bg-emerald-500 text-slate-950 font-semibold border-emerald-300'
                              : 'bg-slate-900 border-slate-800 text-slate-200 hover:bg-slate-800'
                          }`}
                        >
                          {qm.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Full Motion Dropdown */}
                  <select
                    value={selectedItem.bodyAction || ''}
                    onChange={(e) =>
                      onUpdateItem(selectedItem.instanceId, {
                        bodyAction: (e.target.value || undefined) as
                          | StickmanAction
                          | undefined,
                      })
                    }
                    className="w-full px-2 py-1.5 rounded bg-slate-950 border border-slate-700 text-[11px] text-emerald-200 font-medium cursor-pointer"
                  >
                    <option value="">
                      {t('Default Pose', 'اصل اسٹائل')}
                    </option>
                    {STICKMAN_BODY_ACTIONS.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.emoji} {isUrdu ? a.urdu : a.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="pt-2 border-t border-sky-500/20 space-y-1.5">
                  <span className="text-[11px] font-medium text-sky-200 block">
                    {t('Body Size (Same Face)', 'پتلا یا موٹا کریں (چہرہ سیم رہے گا)')}
                  </span>
                  <div className="grid grid-cols-4 gap-1">
                    {(
                      [
                        { id: undefined, label: t('Auto', 'آٹو') },
                        { id: 'thin', label: t('Thin', 'پتلا') },
                        { id: 'med', label: t('Med', 'درمیانہ') },
                        { id: 'thick', label: t('Thick', 'موٹا') },
                      ] as { id: StickmanThickness | undefined; label: string }[]
                    ).map((bld) => {
                      const active = selectedItem.stickmanBuild === bld.id;
                      return (
                        <button
                          key={bld.id || 'auto'}
                          onClick={() =>
                            onUpdateItem(selectedItem.instanceId, {
                              stickmanBuild: bld.id,
                            })
                          }
                          className={`py-1 px-1 rounded text-[10px] font-medium border cursor-pointer truncate ${
                            active
                              ? 'bg-white text-slate-950 font-semibold border-white'
                              : 'bg-slate-900 border-slate-800 text-slate-300 hover:text-white'
                          }`}
                        >
                          {bld.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Dedicated Body Shape, Eyes & Lips Quick Switcher */}
                <div className="pt-2 border-t border-sky-500/20 space-y-2">
                  <div className="flex items-center justify-between gap-1">
                    <span className="flex items-center gap-1 text-[11px] font-semibold text-violet-300">
                      <User className="w-3.5 h-3.5 text-violet-400" />
                      <span>{t('Body, Eyes & Lips', 'باڈی، آنکھیں اور ہونٹ')}</span>
                    </span>
                    <button
                      onClick={() => {
                        setOpenBodySectionSignal((s) => s + 1);
                        onChangeTab('face-control');
                      }}
                      className="text-[10px] text-violet-300 hover:underline cursor-pointer shrink-0"
                    >
                      {t('Full Body Studio →', 'مکمل باڈی اسٹوڈیو →')}
                    </button>
                  </div>

                  {/* Quick Body Shapes Grid */}
                  <div className="grid grid-cols-2 gap-1">
                    {STICKMAN_BODY_TYPE_OPTIONS.map((bt) => {
                      const active =
                        (selectedItem.stickmanWardrobe?.bodyType || 'default') ===
                        bt.id;
                      return (
                        <button
                          key={bt.id}
                          onClick={() =>
                            onUpdateItem(selectedItem.instanceId, {
                              stickmanWardrobe: {
                                ...(selectedItem.stickmanWardrobe || {}),
                                bodyType: bt.id as StickmanBodyType,
                              },
                            })
                          }
                          className={`px-1.5 py-1 rounded text-[10px] font-medium border cursor-pointer flex items-center gap-1 truncate ${
                            active
                              ? 'bg-violet-500 text-white font-semibold border-violet-300'
                              : 'bg-slate-900 border-slate-800 text-slate-200 hover:bg-slate-800'
                          }`}
                        >
                          <span className="text-xs leading-none">{bt.emoji}</span>
                          <span className="truncate">
                            {isUrdu ? bt.urdu : bt.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Eyes & Lips Dropdowns */}
                  <div className="space-y-1.5">
                    <select
                      value={selectedItem.stickmanWardrobe?.eyeStyle || 'default'}
                      onChange={(e) => {
                        const eyeStyle = e.target.value as StickmanEyeStyle;
                        const meta = STICKMAN_EYE_OPTIONS.find(
                          (ey) => ey.id === eyeStyle
                        );
                        onUpdateItem(selectedItem.instanceId, {
                          stickmanWardrobe: {
                            ...(selectedItem.stickmanWardrobe || {}),
                            eyeStyle,
                            eyeColor:
                              meta?.defaultColor ||
                              selectedItem.stickmanWardrobe?.eyeColor,
                          },
                        });
                      }}
                      className="w-full px-2 py-1.5 rounded bg-slate-950 border border-slate-700 text-[11px] text-sky-200 font-medium cursor-pointer"
                    >
                      {STICKMAN_EYE_OPTIONS.map((ey) => (
                        <option key={ey.id} value={ey.id}>
                          {ey.emoji} {t('Eyes:', 'آنکھیں:')}{' '}
                          {isUrdu ? ey.urdu : ey.label}
                        </option>
                      ))}
                    </select>

                    <select
                      value={selectedItem.stickmanWardrobe?.lipStyle || 'default'}
                      onChange={(e) => {
                        const lipStyle = e.target.value as StickmanLipStyle;
                        const meta = STICKMAN_LIP_OPTIONS.find(
                          (lp) => lp.id === lipStyle
                        );
                        onUpdateItem(selectedItem.instanceId, {
                          stickmanWardrobe: {
                            ...(selectedItem.stickmanWardrobe || {}),
                            lipStyle,
                            lipColor:
                              meta?.defaultColor ||
                              selectedItem.stickmanWardrobe?.lipColor,
                          },
                        });
                      }}
                      className="w-full px-2 py-1.5 rounded bg-slate-950 border border-slate-700 text-[11px] text-rose-200 font-medium cursor-pointer"
                    >
                      {STICKMAN_LIP_OPTIONS.map((lp) => (
                        <option key={lp.id} value={lp.id}>
                          {lp.emoji} {t('Lips:', 'ہونٹ:')}{' '}
                          {isUrdu ? lp.urdu : lp.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Hair, Clothes & Shoes Quick Switcher (Gents / Ladies / Child) */}
                <div className="pt-2 border-t border-sky-500/20 space-y-2">
                  <div className="flex items-center justify-between gap-1">
                    <span className="flex items-center gap-1 text-[11px] font-semibold text-amber-300">
                      <Shirt className="w-3.5 h-3.5 text-amber-400" />
                      <span>{t('Hair, Clothes & Shoes', 'بال، کپڑے اور شوز')}</span>
                    </span>
                    <button
                      onClick={() => {
                        setOpenWardrobeSignal((s) => s + 1);
                        onChangeTab('face-control');
                      }}
                      className="text-[10px] text-amber-300 hover:underline cursor-pointer shrink-0"
                    >
                      {t('All Styles →', 'تمام اسٹائل →')}
                    </button>
                  </div>

                  <div className="space-y-1.5">
                    <select
                      value={selectedItem.stickmanWardrobe?.hairStyle || 'none'}
                      onChange={(e) => {
                        const hairStyle = e.target.value as StickmanHairStyle;
                        const meta = STICKMAN_HAIR_OPTIONS.find(
                          (h) => h.id === hairStyle
                        );
                        onUpdateItem(selectedItem.instanceId, {
                          stickmanWardrobe: {
                            ...(selectedItem.stickmanWardrobe || {}),
                            hairStyle,
                            hairColor:
                              selectedItem.stickmanWardrobe?.hairColor ||
                              meta?.defaultColor ||
                              '#1E293B',
                          },
                        });
                      }}
                      className="w-full px-2 py-1.5 rounded bg-slate-950 border border-slate-700 text-[11px] text-sky-200 font-medium cursor-pointer"
                    >
                      {STICKMAN_HAIR_OPTIONS.map((h) => (
                        <option key={h.id} value={h.id}>
                          {h.emoji} {t('Hair:', 'بال:')} {isUrdu ? h.urdu : h.label}
                        </option>
                      ))}
                    </select>

                    <select
                      value={selectedItem.stickmanWardrobe?.clothStyle || 'none'}
                      onChange={(e) => {
                        const clothStyle = e.target.value as StickmanClothStyle;
                        const meta = STICKMAN_CLOTH_OPTIONS.find(
                          (c) => c.id === clothStyle
                        );
                        onUpdateItem(selectedItem.instanceId, {
                          stickmanWardrobe: {
                            ...(selectedItem.stickmanWardrobe || {}),
                            clothStyle,
                            clothColor: meta?.defaultColor || '#2563EB',
                            clothSecondaryColor:
                              meta?.defaultSecondaryColor || '#1E293B',
                          },
                        });
                      }}
                      className="w-full px-2 py-1.5 rounded bg-slate-950 border border-slate-700 text-[11px] text-emerald-200 font-medium cursor-pointer"
                    >
                      {STICKMAN_CLOTH_OPTIONS.map((cl) => (
                        <option key={cl.id} value={cl.id}>
                          {cl.emoji} {t('Cloth:', 'کپڑے:')}{' '}
                          {isUrdu ? cl.urdu : cl.label}
                        </option>
                      ))}
                    </select>

                    <select
                      value={selectedItem.stickmanWardrobe?.shoeStyle || 'none'}
                      onChange={(e) => {
                        const shoeStyle = e.target.value as StickmanShoeStyle;
                        const meta = STICKMAN_SHOE_OPTIONS.find(
                          (s) => s.id === shoeStyle
                        );
                        onUpdateItem(selectedItem.instanceId, {
                          stickmanWardrobe: {
                            ...(selectedItem.stickmanWardrobe || {}),
                            shoeStyle,
                            shoeColor: meta?.defaultColor || '#0F172A',
                          },
                        });
                      }}
                      className="w-full px-2 py-1.5 rounded bg-slate-950 border border-slate-700 text-[11px] text-rose-200 font-medium cursor-pointer"
                    >
                      {STICKMAN_SHOE_OPTIONS.map((sh) => (
                        <option key={sh.id} value={sh.id}>
                          {sh.emoji} {t('Shoes:', 'شوز:')}{' '}
                          {isUrdu ? sh.urdu : sh.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* 0. Multiple Copies & Per-Copy Movement Manager */}
            <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-amber-300">
                  <CopyPlus className="w-3.5 h-3.5 text-amber-400" />
                  <span>{t('Multiple Copies', 'ملٹیپل کاپیز بنائیں')}</span>
                </span>
                <span className="font-mono text-[11px] text-amber-200 bg-slate-900/90 px-2 py-0.5 rounded border border-amber-500/30">
                  {t(`${sameObjectCopies.length} on canvas`, `کینوس پر ${sameObjectCopies.length}`)}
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
                    <span>
                      {cnt === 1
                        ? t('1 Copy', '1 کاپی')
                        : t(`${cnt} Copies`, `${cnt} کاپیز`)}
                    </span>
                  </button>
                ))}
              </div>

              {/* List of all copies of this object on the canvas with individual movement selectors */}
              {sameObjectCopies.length > 1 && (
                <div className="pt-2 border-t border-amber-500/20 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-medium text-slate-300">
                      {t(
                        'Set separate movement per copy:',
                        'ہر کاپی کی الگ موومنٹ سیٹ کریں:'
                      )}
                    </span>
                    <button
                      onClick={() =>
                        onDiversifyCopiesMovement(selectedItem.objectId)
                      }
                      title={t(
                        'Automatically give each copy a different movement path & speed',
                        'ہر کاپی کو مختلف موومنٹ اور رفتار دیں'
                      )}
                      className="flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 text-[10px] font-medium cursor-pointer"
                    >
                      <Shuffle className="w-3 h-3" />
                      <span>{t('Auto-Vary All', 'سب کو مختلف کریں')}</span>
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
                              {t(`Copy #${cIdx + 1}`, `کاپی #${cIdx + 1}`)}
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
                                  {isUrdu ? opt.urdu : opt.label}
                                </option>
                              ))}
                            </select>

                            <button
                              onClick={() =>
                                onUpdateItem(copyItem.instanceId, {
                                  flipX: !copyItem.flipX,
                                })
                              }
                              title={t('Flip Direction', 'رخ بدلیں')}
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
                              title={t('Delete this copy', 'یہ کاپی ہٹائیں')}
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

            {/* 1. Object Size / Scale Controls */}
            <div className="space-y-2 pb-3 border-b border-slate-800">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="flex items-center gap-1.5 font-semibold text-slate-200">
                  <Maximize2 className="w-3.5 h-3.5 text-amber-400" />
                  <span>{t('Object Size', 'آبجیکٹ کا سائز')}</span>
                </span>
                <div className="flex items-center gap-1">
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
                    className="w-16 px-1.5 py-0.5 rounded bg-slate-900 border border-amber-500/40 font-mono text-xs text-amber-300 font-semibold tabular-nums text-right focus:outline-none focus:border-amber-400"
                  />
                  <span className="text-[11px] font-mono text-slate-400">%</span>
                </div>
              </div>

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
                className="w-full accent-amber-400 cursor-pointer"
              />

              <div className="grid grid-cols-5 gap-1 pt-1">
                {[
                  { label: '50%', val: 0.5 },
                  { label: '100%', val: 1.0 },
                  { label: '200%', val: 2.0 },
                  { label: '400%', val: 4.0 },
                  { label: '700%', val: 7.0 },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    onClick={() =>
                      onUpdateItem(selectedItem.instanceId, {
                        scale: preset.val,
                      })
                    }
                    className={`py-1 rounded text-[10px] font-mono tabular-nums border cursor-pointer transition-colors ${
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

            {/* 1B. Object Rotation Controls */}
            <div className="space-y-2 pb-3 border-b border-slate-800">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 font-semibold text-slate-200">
                  <RotateCw className="w-3.5 h-3.5 text-sky-400" />
                  <span>{t('Rotate Object', 'آبجیکٹ روٹیٹ کریں')}</span>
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
                  title={t('Rotate Counter-Clockwise (-15°)', 'بائیں گھمائیں (-15°)')}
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
                  title={t('Rotate Clockwise (+15°)', 'دائیں گھمائیں (+15°)')}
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

            {/* 2. Colored vs No-Color Drawing Mode */}
            <div className="space-y-2.5 pb-3 border-b border-slate-800">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-200">
                <Palette className="w-3.5 h-3.5 text-emerald-400" />
                <span>{t('Color Mode', 'کلر یا سادہ ڈرائنگ')}</span>
              </div>

              <div className="grid grid-cols-3 gap-1 bg-slate-900 p-1 rounded border border-slate-800">
                {(
                  [
                    { id: 'color-filled', label: t('Colored', 'رنگین') },
                    { id: 'outline-only', label: t('No Color', 'بغیر رنگ') },
                    { id: 'duotone-ink', label: t('2-Tone', 'دو رنگ') },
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
                <div className="space-y-2 pt-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {ACCENT_SWATCHES.map((hex) => (
                      <button
                        key={hex}
                        title={hex}
                        onClick={() =>
                          onUpdateItem(selectedItem.instanceId, {
                            accentColor: hex,
                          })
                        }
                        style={{ backgroundColor: hex }}
                        className={`w-6 h-6 rounded-full cursor-pointer transition-transform border border-slate-600/70 ${
                          selectedItem.accentColor.toUpperCase() === hex
                            ? 'scale-110 ring-2 ring-emerald-400'
                            : 'opacity-85 hover:opacity-100'
                        }`}
                      />
                    ))}
                  </div>
                  <label className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[11px] text-slate-200 cursor-pointer">
                    <span>{t('Custom Color', 'اپنی مرضی کا رنگ')}</span>
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-[10px] text-slate-400 uppercase">
                        {selectedItem.accentColor}
                      </span>
                      <input
                        type="color"
                        value={
                          /^#[0-9A-Fa-f]{6}$/.test(selectedItem.accentColor)
                            ? selectedItem.accentColor
                            : '#FFFFFF'
                        }
                        onChange={(e) =>
                          onUpdateItem(selectedItem.instanceId, {
                            accentColor: e.target.value.toUpperCase(),
                          })
                        }
                        className="w-6 h-5 p-0 border-0 rounded bg-transparent cursor-pointer"
                      />
                    </div>
                  </label>
                </div>
              )}

              <button
                onClick={() => onApplyStyleToAll(selectedItem.sketchStyle)}
                className="w-full py-1.5 px-2.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[11px] text-slate-300 cursor-pointer"
              >
                {selectedItem.sketchStyle === 'outline-only'
                  ? t('Apply No-Color Mode to All Objects', 'سب کو بغیر رنگ کریں')
                  : t('Apply Colored Mode to All Objects', 'سب کو رنگین کریں')}
              </button>

              <button
                onClick={() => setIsMinimized(true)}
                className="w-full py-1.5 px-2.5 rounded bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>{t('Done — Minimize Panel', 'مکمل — پینل منیمائز کریں')}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* 3. Timeline Line & Timestamp Window */}
            <div className="space-y-2.5 pb-3 border-b border-slate-800">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-200">
                <span className="flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-amber-400" />
                  <span>{t('Timeline Line', 'ٹائم لائن رو')}</span>
                </span>
                <span className="font-mono text-amber-300 tabular-nums">
                  {t(
                    `Line ${(selectedItem.trackIndex || 0) + 1}`,
                    `لائن ${(selectedItem.trackIndex || 0) + 1}`
                  )}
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
                      {t(`Line ${idx + 1}`, `لائن ${idx + 1}`)}
                    </button>
                  )
                )}
              </div>

              <div className="flex items-center justify-between text-xs font-semibold text-slate-200 pt-1">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-amber-400" />
                  <span>{t('Timestamp', 'چلنے کا وقت')}</span>
                </span>
                <span className="font-mono text-amber-300 tabular-nums">
                  {(selectedItem.endTime - selectedItem.startTime).toFixed(1)}s
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <label className="block">
                  <span className="text-[11px] text-slate-400 block mb-1">
                    {t('Start', 'شروع')}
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
                    {t('End', 'ختم')}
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
                {t(
                  'Place Right After Previous on Same Line',
                  'اسی لائن میں پچھلے کے فوراً بعد لگائیں'
                )}
              </button>
            </div>

            {/* 4. Stage Movement Path & Motion Speed */}
            <div className="space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-200">
                <MoveRight className="w-3.5 h-3.5 text-sky-400" />
                <span>{t('Movement Path', 'حرکت کا انداز')}</span>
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
                      {isUrdu ? opt.urdu : opt.label}
                    </div>
                  </button>
                ))}
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="flex items-center gap-1.5 text-slate-300 font-medium">
                    <Gauge className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{t('Motion Speed', 'حرکت کی رفتار')}</span>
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
                <span>{t('Flip Direction', 'رخ بدلیں')}</span>
              </button>
            </div>
          </div>
        ) : (
          /* Unselected State: Default Canvas Fill & Ready-Made Sequential Story Templates */
          <div className="p-4 space-y-5 flex-1">
            <div className="space-y-2">
              <h3 className="text-xs font-semibold text-slate-200">
                {t('Base Canvas Color', 'بنیادی کینوس کا رنگ')}
              </h3>
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    {
                      id: 'transparent',
                      label: t('Transparent (2D)', 'شفاف (2D)'),
                      desc: t('No background fill', 'کوئی بیک گراؤنڈ نہیں'),
                    },
                    {
                      id: 'blueprint-dark',
                      label: t('Dark Slate', 'ڈارک سلیٹ'),
                      desc: t('Dark studio canvas', 'ڈارک کینوس'),
                    },
                    {
                      id: 'paper-white',
                      label: t('Sketch Paper', 'اسکیچ پیپر'),
                      desc: t('Clean white paper', 'سفید کاغذ'),
                    },
                    {
                      id: 'grid-board',
                      label: t('Motion Grid', 'موشن گرڈ'),
                      desc: t('Alignment grid', 'موشن گرڈ'),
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
                <span>{t('Instant Sequential Scenes', 'تیار مناظر')}</span>
              </div>
              <div className="space-y-2">
                <button
                  onClick={() => onLoadStoryPreset('city-drive')}
                  className="w-full p-2.5 rounded-md bg-slate-900 hover:bg-slate-800 border border-slate-800 text-left transition-colors cursor-pointer"
                >
                  <div className="text-xs font-semibold text-white">
                    {t(
                      '01. Clock → Car → Helicopter (Same Line)',
                      '01. گھڑی ← کار ← ہیلی کاپٹر (ایک لائن)'
                    )}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    {t(
                      'Clock (0–4s) → Car (4–8s) → Helicopter (8–12s)',
                      'گھڑی (0-4s) ← چلتی گاڑی (4-8s) ← ہیلی کاپٹر (8-12s)'
                    )}
                  </div>
                </button>

                <button
                  onClick={() => onLoadStoryPreset('time-story')}
                  className="w-full p-2.5 rounded-md bg-slate-900 hover:bg-slate-800 border border-slate-800 text-left transition-colors cursor-pointer"
                >
                  <div className="text-xs font-semibold text-white">
                    {t('02. Time & Speed Evolution', '02. وقت اور رفتار کا سفر')}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    {t(
                      'Hourglass → Bicycle → Sports Car → Space Rocket',
                      'ریت کی گھڑی ← سائیکل ← اسپورٹس کار ← خلائی راکٹ'
                    )}
                  </div>
                </button>

                <button
                  onClick={() => onLoadStoryPreset('voice-explainer')}
                  className="w-full p-2.5 rounded-md bg-slate-900 hover:bg-slate-800 border border-slate-800 text-left transition-colors cursor-pointer"
                >
                  <div className="text-xs font-semibold text-white">
                    {t('03. Voiceover Explainer Story', '03. وائس اوور کہانی')}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    {t(
                      'Walking Presenter → Idea Bulb → Space Rocket',
                      'چلتا آدمی ← آئیڈیا بلب ← خلائی راکٹ'
                    )}
                  </div>
                </button>
              </div>
            </div>
          </div>
        )}
          </>
        )}
      </div>
    </aside>
  );
};
