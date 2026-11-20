import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  Clock,
  Eye,
  GitBranch,
  MoveRight,
  Plus,
  RotateCcw,
  Shirt,
  Smile,
  Sparkles,
  Trash2,
  User,
  UserPlus,
} from 'lucide-react';
import { draw2DMotionObject } from '../engine/draw2DMotionObject';
import {
  isStickmanObjectId,
  STICKMAN_BODY_ACTIONS,
} from '../engine/renderers/renderStickmen';
import {
  CLOTH_COLOR_PRESETS,
  EYE_COLOR_PRESETS,
  HAIR_COLOR_PRESETS,
  LIP_COLOR_PRESETS,
  SHOE_COLOR_PRESETS,
  STICKMAN_BODY_TYPE_OPTIONS,
  STICKMAN_CLOTH_OPTIONS,
  STICKMAN_EYE_OPTIONS,
  STICKMAN_HAIR_OPTIONS,
  STICKMAN_LIP_OPTIONS,
  STICKMAN_SHOE_OPTIONS,
  WARDROBE_QUICK_LOOKS,
} from '../data/stickmanWardrobeCatalog';
import {
  CanvasSceneItem,
  CharacterRenderStyle,
  MotionPreset,
  StickmanAction,
  StickmanBodyCue,
  StickmanBodyType,
  StickmanClothStyle,
  StickmanExpression,
  StickmanExpressionCue,
  StickmanEyeStyle,
  StickmanFaceControls,
  StickmanHairStyle,
  StickmanLipStyle,
  StickmanShoeStyle,
  StickmanThickness,
  StickmanWardrobe,
} from '../types/studio';
import { useLanguage } from '../context/LanguageContext';

export const FACE_EXPRESSION_LIST: {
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

interface FaceExpressionControlPanelProps {
  allItems: CanvasSceneItem[];
  selectedItem: CanvasSceneItem | null;
  currentTime: number;
  totalDuration: number;
  onSelectInstance: (id: string | null) => void;
  onUpdateItem: (id: string, patch: Partial<CanvasSceneItem>) => void;
  onQuickAddStickman: () => void;
  onOpenSubCanvasForItem?: (item: CanvasSceneItem) => void;
  openWardrobeSignal?: number;
  openBodySectionSignal?: number;
  isLinkedToFlowStudio?: boolean;
  onSendToFlowStudio?: (item: CanvasSceneItem) => void;
}

export const FaceExpressionControlPanel: React.FC<
  FaceExpressionControlPanelProps
> = ({
  allItems,
  selectedItem,
  currentTime,
  totalDuration,
  onSelectInstance,
  onUpdateItem,
  onQuickAddStickman,
  onOpenSubCanvasForItem,
  openWardrobeSignal,
  openBodySectionSignal,
  isLinkedToFlowStudio = false,
  onSendToFlowStudio,
}) => {
  const { isUrdu, t } = useLanguage();
  const [studioMode, setStudioMode] = useState<
    'body' | 'body-parts' | 'wardrobe' | 'face'
  >('body');
  const [bodyPreviewZoom, setBodyPreviewZoom] = useState<'full' | 'face'>('full');
  const [wardrobeVariety, setWardrobeVariety] = useState<
    'all' | 'gents' | 'ladies' | 'child'
  >('all');
  const [actionGroupFilter, setActionGroupFilter] = useState<
    'all' | 'basic' | 'exercise' | 'finance'
  >('basic');
  const [cueExprToAdd, setCueExprToAdd] = useState<StickmanExpression>('happy');
  const [cueActionToAdd, setCueActionToAdd] =
    useState<StickmanAction>('running');
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (openWardrobeSignal && openWardrobeSignal > 0) {
      setStudioMode('wardrobe');
    }
  }, [openWardrobeSignal]);

  useEffect(() => {
    if (openBodySectionSignal && openBodySectionSignal > 0) {
      setStudioMode('body-parts');
    }
  }, [openBodySectionSignal]);

  const stickmenOnStage = allItems.filter((item) =>
    isStickmanObjectId(item.objectId)
  );

  // Target ONLY the selected Stickman (or first stickman if none selected)
  const isSelectedItemStickman = Boolean(
    selectedItem && isStickmanObjectId(selectedItem.objectId)
  );
  const activeStickman: CanvasSceneItem | null = isSelectedItemStickman
    ? selectedItem
    : stickmenOnStage[0] || null;

  // Determine currently active expression at playhead (considering timed cues)
  let liveExpression: StickmanExpression =
    activeStickman?.faceExpression || 'smile';
  const cues = activeStickman?.faceControls?.cues || [];
  if (cues.length > 0) {
    const sorted = [...cues].sort((a, b) => a.time - b.time);
    for (const cue of sorted) {
      if (currentTime >= cue.time - 0.001) {
        liveExpression = cue.expression;
      }
    }
  }

  // Determine currently active body action & 2-in-1 secondary combo at playhead
  let liveBodyAction: StickmanAction | undefined = activeStickman?.bodyAction;
  let liveSecondaryAction: StickmanAction | undefined =
    activeStickman?.secondaryBodyAction;
  const bodyCues = activeStickman?.bodyActionCues || [];
  if (bodyCues.length > 0) {
    const sortedBody = [...bodyCues].sort((a, b) => a.time - b.time);
    for (const cue of sortedBody) {
      if (currentTime >= cue.time - 0.001) {
        liveBodyAction = cue.action;
        liveSecondaryAction = cue.secondaryAction;
      }
    }
  }

  const liveStyle: CharacterRenderStyle =
    activeStickman?.characterRenderStyle || 'stickman';

  // Live animated full-body or face close-up preview
  useEffect(() => {
    const canvas = previewCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const start = performance.now();

    const renderLoop = (now: number) => {
      const elapsed = (now - start) / 1000;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      ctx.save();
      const zoomFace =
        studioMode === 'face' ||
        (studioMode === 'body-parts' && bodyPreviewZoom === 'face');
      if (zoomFace) {
        ctx.translate(canvas.width / 2, canvas.height / 2 + 78);
        ctx.scale(2.1, 2.1);
      } else {
        ctx.translate(canvas.width / 2, canvas.height / 2 + 6);
        ctx.scale(1.18, 1.18);
      }

      draw2DMotionObject({
        ctx,
        objectId: activeStickman?.objectId || 'stickman-med-standing',
        t: elapsed,
        strokeColor: activeStickman?.strokeColor || '#F8FAFC',
        accentColor: activeStickman?.accentColor || '#FFFFFF',
        strokeWidth: activeStickman?.strokeWidth || 3,
        sketchStyle: activeStickman?.sketchStyle || 'color-filled',
        faceExpression: liveExpression,
        faceControls: activeStickman?.faceControls,
        stickmanBuild: activeStickman?.stickmanBuild,
        bodyAction: liveBodyAction,
        secondaryBodyAction: liveSecondaryAction,
        characterRenderStyle: liveStyle,
        stickmanWardrobe: activeStickman?.stickmanWardrobe,
      });

      ctx.restore();
      rafId = requestAnimationFrame(renderLoop);
    };

    rafId = requestAnimationFrame(renderLoop);
    return () => cancelAnimationFrame(rafId);
  }, [
    studioMode,
    bodyPreviewZoom,
    activeStickman?.objectId,
    activeStickman?.strokeColor,
    activeStickman?.accentColor,
    activeStickman?.strokeWidth,
    activeStickman?.sketchStyle,
    activeStickman?.faceControls,
    activeStickman?.stickmanBuild,
    activeStickman?.stickmanWardrobe,
    liveExpression,
    liveBodyAction,
    liveSecondaryAction,
    liveStyle,
  ]);

  // Strictly update ONLY the currently active/selected Stickman instance
  const applyPatch = (patch: Partial<CanvasSceneItem>) => {
    if (!activeStickman) return;
    onUpdateItem(activeStickman.instanceId, patch);
  };

  const updateFaceControls = (patch: Partial<StickmanFaceControls>) => {
    if (!activeStickman) return;
    onUpdateItem(activeStickman.instanceId, {
      faceControls: { ...(activeStickman.faceControls || {}), ...patch },
    });
  };

  const updateWardrobe = (patch: Partial<StickmanWardrobe>) => {
    if (!activeStickman) return;
    onUpdateItem(activeStickman.instanceId, {
      stickmanWardrobe: { ...(activeStickman.stickmanWardrobe || {}), ...patch },
    });
  };

  const handleAddExpressionCue = (expr: StickmanExpression) => {
    if (!activeStickman) return;
    const tRounded = Number(
      Math.max(0, Math.min(totalDuration, currentTime)).toFixed(1)
    );
    const existing = activeStickman.faceControls?.cues || [];
    const newCue: StickmanExpressionCue = {
      id: `fcue-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      time: tRounded,
      expression: expr,
    };
    const nextCues = [...existing, newCue].sort((a, b) => a.time - b.time);
    updateFaceControls({ cues: nextCues });
  };

  const handleUpdateCue = (
    cueId: string,
    patch: Partial<StickmanExpressionCue>
  ) => {
    if (!activeStickman) return;
    const existing = activeStickman.faceControls?.cues || [];
    const nextCues = existing
      .map((c) => (c.id === cueId ? { ...c, ...patch } : c))
      .sort((a, b) => a.time - b.time);
    updateFaceControls({ cues: nextCues });
  };

  const handleDeleteCue = (cueId: string) => {
    if (!activeStickman) return;
    const existing = activeStickman.faceControls?.cues || [];
    updateFaceControls({ cues: existing.filter((c) => c.id !== cueId) });
  };

  const handleAddBodyCue = (action: StickmanAction) => {
    if (!activeStickman) return;
    const tRounded = Number(
      Math.max(0, Math.min(totalDuration, currentTime)).toFixed(1)
    );
    const existing = activeStickman.bodyActionCues || [];
    const newCue: StickmanBodyCue = {
      id: `bcue-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      time: tRounded,
      action,
    };
    const nextCues = [...existing, newCue].sort((a, b) => a.time - b.time);
    applyPatch({ bodyActionCues: nextCues });
  };

  const handleUpdateBodyCue = (
    cueId: string,
    patch: Partial<StickmanBodyCue>
  ) => {
    if (!activeStickman) return;
    const existing = activeStickman.bodyActionCues || [];
    const nextCues = existing
      .map((c) => (c.id === cueId ? { ...c, ...patch } : c))
      .sort((a, b) => a.time - b.time);
    applyPatch({ bodyActionCues: nextCues });
  };

  const handleDeleteBodyCue = (cueId: string) => {
    if (!activeStickman) return;
    const existing = activeStickman.bodyActionCues || [];
    applyPatch({ bodyActionCues: existing.filter((c) => c.id !== cueId) });
  };

  const handleResetAll = () => {
    if (!activeStickman) return;
    applyPatch({
      faceExpression: undefined,
      faceControls: undefined,
      bodyAction: undefined,
      secondaryBodyAction: undefined,
      bodyActionCues: undefined,
      characterRenderStyle: undefined,
      stickmanWardrobe: undefined,
    });
  };

  if (stickmenOnStage.length === 0) {
    return (
      <div className="p-4 space-y-4">
        <div className="rounded-xl bg-slate-900/90 border border-sky-500/30 p-4 text-center space-y-3">
          <div className="w-16 h-16 mx-auto rounded-full bg-sky-500/15 border border-sky-400/40 flex items-center justify-center">
            <Activity className="w-8 h-8 text-sky-400" />
          </div>
          <div>
            <h3 className="text-xs font-semibold text-white">
              {t('Face & Body Motion Studio', 'فیس اور باڈی موشن اسٹوڈیو')}
            </h3>
            <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
              {t(
                'Add any stickman to the canvas to control running, walking, sitting, dancing, exercises, facial expressions, wardrobe, or realistic style.',
                'کینوس پر کوئی بھی اسٹک مین ایڈ کریں اور پھر اسے دوڑنا، چلنا، بیٹھنا، ناچنا، ورزش، یا کوئی بھی فیس ایکسپریشن اور حقیقی روپ دیں۔'
              )}
            </p>
          </div>
          <button
            onClick={onQuickAddStickman}
            className="w-full py-2 px-3 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
          >
            <UserPlus className="w-4 h-4" />
            <span>
              {t('+ Add White Stickman to Stage', '+ اسٹیج پر سفید اسٹک مین ایڈ کریں')}
            </span>
          </button>
        </div>
      </div>
    );
  }

  const fc = activeStickman?.faceControls || {};
  const eyeScale = fc.eyeScale ?? 1;
  const mouthScale = fc.mouthScale ?? 1;
  const headTiltDeg = fc.headTiltDeg ?? 0;
  const autoBlink = fc.autoBlink !== false;
  const cheekBlush = Boolean(fc.cheekBlush);
  const sweatDrop = Boolean(fc.sweatDrop);

  const visibleActions = STICKMAN_BODY_ACTIONS.filter(
    (a) => actionGroupFilter === 'all' || a.group === actionGroupFilter
  );

  return (
    <div className="p-3.5 space-y-3.5">
      {/* 1. Target Stickman Picker + Live Preview + Stickman/Realistic Switch */}
      <div className="rounded-xl bg-sky-950/25 border border-sky-500/30 p-3 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 text-xs font-semibold text-sky-200">
            <Activity className="w-3.5 h-3.5 text-sky-400" />
            <span>{t('Face & Body Studio', 'فیس اور باڈی اسٹوڈیو')}</span>
          </span>
          <button
            onClick={handleResetAll}
            title={t(
              'Reset face & body motion settings to default',
              'فیس اور باڈی سیٹنگز ری سیٹ کریں'
            )}
            className="flex items-center gap-1 px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[10px] text-slate-300 cursor-pointer"
          >
            <RotateCcw className="w-2.5 h-2.5" />
            <span>{t('Reset', 'ری سیٹ')}</span>
          </button>
        </div>

        {/* Live Animated Preview + Selector */}
        <div className="flex items-center gap-3">
          <div className="w-20 h-20 rounded-lg canvas-checkerboard-dark border border-slate-700 overflow-hidden shrink-0 flex items-center justify-center">
            <canvas
              ref={previewCanvasRef}
              width={160}
              height={160}
              className="w-20 h-20 pointer-events-none"
            />
          </div>

          <div className="flex-1 min-w-0 space-y-1.5">
            <div className="flex items-center justify-between gap-1">
              <label className="text-[10px] text-sky-300 font-semibold block">
                {t(
                  `Selected Only (${stickmenOnStage.length})`,
                  `صرف منتخب اسٹک مین (${stickmenOnStage.length})`
                )}
              </label>
            </div>
            <select
              value={activeStickman?.instanceId || ''}
              onChange={(e) => onSelectInstance(e.target.value)}
              className="w-full px-2 py-1.5 rounded bg-slate-900 border border-sky-500/40 text-[11px] text-white font-medium cursor-pointer focus:outline-none focus:border-sky-400"
            >
              {stickmenOnStage.map((st, idx) => (
                <option key={st.instanceId} value={st.instanceId}>
                  #{idx + 1} · {isUrdu ? st.urduLabel : st.label}
                </option>
              ))}
            </select>
            <div className="text-[10px] text-emerald-300/90 leading-tight">
              {isLinkedToFlowStudio
                ? t(
                    'Live-linked with Multi-Action Flow Studio — every body, eye, lip, outfit & motion tweak updates your storyboard instantly.',
                    'ملٹی ایکشن فلو اسٹوڈیو کے ساتھ لائیو لنکڈ — باڈی، آنکھیں، ہونٹ، لباس اور موشن کی ہر تبدیلی فوراً فلو اسٹوڈیو میں اپڈیٹ ہوگی۔'
                  )
                : t(
                    'Changes apply only to the selected stickman; all others stay independent.',
                    'صرف سلیکٹڈ اسٹک مین کی باڈی اور فیس تبدیل ہوگا، باقی سب علیحدہ رہیں گے۔'
                  )}
            </div>
          </div>
        </div>

        {/* Bidirectional Link Action: Live Sync Banner OR 1-Click Send/Import into Multi-Action Flow Studio */}
        {isLinkedToFlowStudio ? (
          <div className="px-2.5 py-1.5 rounded-lg bg-amber-500/15 border border-amber-400/45 flex items-center justify-between gap-2 text-[11px] text-amber-200 font-medium">
            <span className="flex items-center gap-1.5 truncate">
              <GitBranch className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span className="truncate">
                {t('Synced Live ↔ Multi-Action Flow Studio', 'لائیو لنکڈ ↔ ملٹی ایکشن فلو اسٹوڈیو')}
              </span>
            </span>
          </div>
        ) : (
          onSendToFlowStudio &&
          activeStickman && (
            <button
              onClick={() => onSendToFlowStudio(activeStickman)}
              className="w-full py-2 px-3 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <GitBranch className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">
                {t(
                  'Import Character to Multi-Action Flow Studio →',
                  'اس کردار کو ملٹی ایکشن فلو اسٹوڈیو میں امپورٹ کریں →'
                )}
              </span>
            </button>
          )
        )}

        {/* Quick Per-Character Switcher Cards when multiple stickmen exist */}
        {stickmenOnStage.length > 1 && (
          <div className="flex flex-wrap gap-1 pt-0.5">
            {stickmenOnStage.map((st, idx) => {
              const isTarget = st.instanceId === activeStickman?.instanceId;
              const exprEmoji =
                FACE_EXPRESSION_LIST.find(
                  (e) => e.id === (st.faceExpression || 'smile')
                )?.emoji || '🙂';
              const actMeta = STICKMAN_BODY_ACTIONS.find(
                (a) => a.id === st.bodyAction
              );
              const actLabel = actMeta
                ? isUrdu
                  ? actMeta.urdu
                  : actMeta.label
                : t('Default', 'ڈیفالٹ');
              return (
                <button
                  key={st.instanceId}
                  onClick={() => onSelectInstance(st.instanceId)}
                  className={`px-2 py-1 rounded text-[10px] font-medium border cursor-pointer flex items-center gap-1 transition-colors ${
                    isTarget
                      ? 'bg-sky-500 text-slate-950 font-semibold border-sky-300 shadow-sm'
                      : 'bg-slate-900/90 text-slate-300 border-slate-700 hover:border-sky-400 hover:text-white'
                  }`}
                >
                  <span>#{idx + 1}</span>
                  <span>{exprEmoji}</span>
                  <span className="truncate max-w-[74px]">{actLabel}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Stickman vs Realistic Character Render Style + Body Size */}
        <div className="grid grid-cols-2 gap-1.5 pt-1">
          <button
            onClick={() => applyPatch({ characterRenderStyle: 'stickman' })}
            className={`py-1.5 px-2 rounded text-[11px] font-semibold border cursor-pointer transition-colors ${
              liveStyle === 'stickman'
                ? 'bg-white text-slate-950 border-white shadow-sm'
                : 'bg-slate-900 text-slate-300 border-slate-700 hover:text-white'
            }`}
          >
            🤍 {t('Stickman', 'اسٹک مین')}
          </button>
          <button
            onClick={() => applyPatch({ characterRenderStyle: 'realistic' })}
            className={`py-1.5 px-2 rounded text-[11px] font-semibold border cursor-pointer transition-colors ${
              liveStyle === 'realistic'
                ? 'bg-amber-500 text-slate-950 border-amber-300 shadow-sm'
                : 'bg-slate-900 text-slate-300 border-slate-700 hover:text-white'
            }`}
          >
            🧑 {t('Realistic', 'حقیقی')}
          </button>
        </div>

        {/* Open Dedicated Sub-Canvas Flow Graph Workshop */}
        {activeStickman && onOpenSubCanvasForItem && (
          <button
            onClick={() => onOpenSubCanvasForItem(activeStickman)}
            className="w-full py-1.5 px-2.5 rounded-lg bg-gradient-to-r from-sky-500/25 to-emerald-500/25 hover:from-sky-500/40 hover:to-emerald-500/40 border border-sky-400/50 text-sky-100 text-[11px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
          >
            <GitBranch className="w-3.5 h-3.5 text-sky-300" />
            <span>
              {t('Open Sub-Canvas Flow Graph', 'سب-کینوس فلو گراف کھولیں')}
            </span>
          </button>
        )}

        {/* Studio Inner Sub-Tabs: Motion | Body (Shapes, Eyes & Lips) | Outfit | Face */}
        <div className="grid grid-cols-4 gap-1 p-1 rounded-lg bg-slate-950 border border-slate-800">
          <button
            onClick={() => setStudioMode('body')}
            className={`py-1.5 px-1 rounded text-[10px] font-semibold transition-colors cursor-pointer flex items-center justify-center gap-0.5 whitespace-nowrap ${
              studioMode === 'body'
                ? 'bg-emerald-500 text-slate-950 shadow-sm'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Activity className="w-3 h-3 shrink-0" />
            <span>{t('Motion', 'موشن')}</span>
          </button>
          <button
            onClick={() => setStudioMode('body-parts')}
            className={`py-1.5 px-1 rounded text-[10px] font-semibold transition-colors cursor-pointer flex items-center justify-center gap-0.5 whitespace-nowrap ${
              studioMode === 'body-parts'
                ? 'bg-violet-500 text-white shadow-sm'
                : 'text-violet-300 hover:text-white'
            }`}
          >
            <User className="w-3 h-3 shrink-0" />
            <span>{t('Body', 'باڈی')}</span>
          </button>
          <button
            onClick={() => setStudioMode('wardrobe')}
            className={`py-1.5 px-1 rounded text-[10px] font-semibold transition-colors cursor-pointer flex items-center justify-center gap-0.5 whitespace-nowrap ${
              studioMode === 'wardrobe'
                ? 'bg-amber-500 text-slate-950 shadow-sm'
                : 'text-amber-300 hover:text-white'
            }`}
          >
            <Shirt className="w-3 h-3 shrink-0" />
            <span>{t('Outfit', 'کپڑے')}</span>
          </button>
          <button
            onClick={() => setStudioMode('face')}
            className={`py-1.5 px-1 rounded text-[10px] font-semibold transition-colors cursor-pointer flex items-center justify-center gap-0.5 whitespace-nowrap ${
              studioMode === 'face'
                ? 'bg-sky-500 text-slate-950 shadow-sm'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Smile className="w-3 h-3 shrink-0" />
            <span>{t('Face', 'چہرہ')}</span>
          </button>
        </div>
      </div>

      {studioMode === 'body' ? (
        <>
          {/* BODY MOTION CONTROL SECTION */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-200">
              <span>{t('1. Select Body Motion', '1. جسم کی حرکت منتخب کریں')}</span>
              <span className="text-[10px] font-mono text-emerald-400 uppercase">
                {liveBodyAction || t('default', 'ڈیفالٹ')}
              </span>
            </div>

            {/* Action Category Pills */}
            <div className="grid grid-cols-4 gap-1">
              {(
                [
                  { id: 'basic', label: t('Basic (21)', 'بنیادی (21)') },
                  { id: 'exercise', label: t('Gym (14)', 'ورزش (14)') },
                  { id: 'finance', label: t('Money (16)', 'مالیات (16)') },
                  { id: 'all', label: t('All (51)', 'سب (51)') },
                ] as const
              ).map((grp) => (
                <button
                  key={grp.id}
                  onClick={() => setActionGroupFilter(grp.id)}
                  className={`py-1 px-1 rounded text-[10px] font-medium border cursor-pointer truncate ${
                    actionGroupFilter === grp.id
                      ? 'bg-emerald-500 text-slate-950 font-semibold border-emerald-400'
                      : 'bg-slate-900 text-slate-300 border-slate-800 hover:text-white'
                  }`}
                >
                  {grp.label}
                </button>
              ))}
            </div>

            {/* Body Action Buttons Grid */}
            <div className="grid grid-cols-2 gap-1.5 max-h-56 overflow-y-auto pr-0.5">
              {visibleActions.map((act) => {
                const isSelected = activeStickman?.bodyAction === act.id;
                const isLive = liveBodyAction === act.id;
                return (
                  <button
                    key={act.id}
                    onClick={() => applyPatch({ bodyAction: act.id })}
                    className={`px-2 py-1.5 rounded text-left border transition-colors cursor-pointer flex items-center gap-1.5 ${
                      isSelected || isLive
                        ? 'bg-emerald-500 text-slate-950 font-semibold border-emerald-300 shadow-sm'
                        : 'bg-slate-900 border-slate-800 text-slate-200 hover:bg-slate-800'
                    }`}
                  >
                    <span className="text-sm leading-none">{act.emoji}</span>
                    <div className="min-w-0 leading-tight">
                      <div className="text-[11px] truncate">
                        {isUrdu ? act.urdu : act.label}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* 2-in-1 Simultaneous Combined Motion Picker */}
            <div className="p-2.5 rounded-lg bg-sky-950/25 border border-sky-500/30 space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-semibold text-sky-300">
                <span>{t('1B. 2-in-1 Combo Action', '1B. دوہری موشن ساتھ')}</span>
                {liveSecondaryAction && (
                  <span className="text-[10px] text-emerald-300 font-mono">
                    +{liveSecondaryAction}
                  </span>
                )}
              </div>
              <select
                value={activeStickman?.secondaryBodyAction || ''}
                onChange={(e) =>
                  applyPatch({
                    secondaryBodyAction:
                      (e.target.value as StickmanAction) || undefined,
                  })
                }
                className="w-full px-2 py-1.5 rounded bg-slate-950 border border-slate-700 text-[11px] text-white cursor-pointer"
              >
                <option value="">
                  {t('None (Single Action Only)', 'کوئی نہیں (صرف ایک موشن)')}
                </option>
                {(
                  [
                    'speaking',
                    'thinking',
                    'talking',
                    'reading',
                    'fin_thinking',
                    'waving',
                    'pointing',
                    'carrying',
                    'fin_counting',
                    'fin_moneybag',
                    'laughing',
                    'celebrating',
                  ] as StickmanAction[]
                ).map((sid) => {
                  const meta = STICKMAN_BODY_ACTIONS.find((a) => a.id === sid);
                  if (!meta) return null;
                  return (
                    <option key={sid} value={sid}>
                      + {meta.emoji} {isUrdu ? meta.urdu : meta.label}
                    </option>
                  );
                })}
              </select>
            </div>

            {/* Optional Screen Travel Path paired with Walk / Run */}
            <div className="p-2.5 rounded-lg bg-slate-900/90 border border-slate-800 space-y-1.5">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-300">
                <MoveRight className="w-3.5 h-3.5" />
                <span>{t('2. Screen Path', '2. اسکرین پر چلنا یا دوڑنا')}</span>
              </div>
              <div className="grid grid-cols-3 gap-1">
                {(
                  [
                    { id: 'stationary', label: t('In-Place', 'اپنی جگہ') },
                    { id: 'move-right', label: t('Walk/Run →', 'دائیں ←') },
                    { id: 'move-left', label: t('← Walk/Run', '→ بائیں') },
                  ] as { id: MotionPreset; label: string }[]
                ).map((mp) => {
                  const active = activeStickman?.motionPreset === mp.id;
                  return (
                    <button
                      key={mp.id}
                      onClick={() => applyPatch({ motionPreset: mp.id })}
                      className={`py-1 px-1.5 rounded text-[10px] font-medium border cursor-pointer truncate ${
                        active
                          ? 'bg-emerald-500 text-slate-950 font-semibold border-emerald-300'
                          : 'bg-slate-950 text-slate-300 border-slate-800 hover:text-white'
                      }`}
                    >
                      {mp.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Body Size Quick Toggle */}
            <div className="p-2.5 rounded-lg bg-slate-900/90 border border-slate-800 space-y-1.5">
              <span className="text-[11px] font-semibold text-slate-200 block">
                {t('3. Body Thickness', '3. جسم پتلا یا موٹا کریں')}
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
                  const active = activeStickman?.stickmanBuild === bld.id;
                  return (
                    <button
                      key={bld.id || 'auto'}
                      onClick={() => applyPatch({ stickmanBuild: bld.id })}
                      className={`py-1 px-1 rounded text-[10px] font-medium border cursor-pointer ${
                        active
                          ? 'bg-white text-slate-950 font-semibold border-white'
                          : 'bg-slate-950 border-slate-800 text-slate-300 hover:text-white'
                      }`}
                    >
                      {bld.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Timeline Keyframes for Body Motion Changes */}
            <div className="p-3 rounded-lg bg-emerald-950/20 border border-emerald-500/30 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-200">
                  <Clock className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{t('4. Timeline Motions', '4. وقت پر موشن بدلیں')}</span>
                </span>
                <span className="font-mono text-[10px] text-emerald-300 tabular-nums">
                  @{currentTime.toFixed(1)}s
                </span>
              </div>

              <p className="text-[10px] text-slate-400 leading-snug">
                {t(
                  'Set body motions at specific times (e.g. walk at 0s, run at 2s, sit at 5s — face expression stays preserved).',
                  'مختلف وقت پر جسم کی موشن سیٹ کریں (جیسے 0s پر چلنا، 2s پر دوڑنا اور 5s پر بیٹھنا — فیس ایکسپریشن وہی رہے گا)۔'
                )}
              </p>

              <div className="flex items-center gap-1.5">
                <select
                  value={cueActionToAdd}
                  onChange={(e) =>
                    setCueActionToAdd(e.target.value as StickmanAction)
                  }
                  className="flex-1 px-2 py-1.5 rounded bg-slate-900 border border-slate-700 text-[11px] text-white cursor-pointer"
                >
                  {STICKMAN_BODY_ACTIONS.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.emoji} {isUrdu ? a.urdu : a.label}
                    </option>
                  ))}
                </select>

                <button
                  onClick={() => handleAddBodyCue(cueActionToAdd)}
                  className="px-2.5 py-1.5 rounded bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-[11px] flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>
                    {t(`At ${currentTime.toFixed(1)}s`, `${currentTime.toFixed(1)}s پر`)}
                  </span>
                </button>
              </div>

              {bodyCues.length > 0 && (
                <div className="space-y-1.5 pt-1 max-h-40 overflow-y-auto">
                  {bodyCues.map((cue) => (
                    <div
                      key={cue.id}
                      className="flex items-center gap-1.5 p-1.5 rounded bg-slate-900/90 border border-slate-800"
                    >
                      <input
                        type="number"
                        step={0.5}
                        min={0}
                        max={totalDuration}
                        value={cue.time}
                        onChange={(e) =>
                          handleUpdateBodyCue(cue.id, {
                            time: Math.max(
                              0,
                              Math.min(
                                totalDuration,
                                Number(e.target.value) || 0
                              )
                            ),
                          })
                        }
                        className="w-14 px-1.5 py-1 rounded bg-slate-950 border border-slate-700 text-[11px] font-mono text-emerald-300"
                      />
                      <span className="text-[10px] text-slate-500">s</span>
                      <select
                        value={cue.action}
                        onChange={(e) =>
                          handleUpdateBodyCue(cue.id, {
                            action: e.target.value as StickmanAction,
                          })
                        }
                        className="flex-1 px-1.5 py-1 rounded bg-slate-950 border border-slate-700 text-[11px] text-slate-100"
                      >
                        {STICKMAN_BODY_ACTIONS.map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.emoji} {isUrdu ? a.urdu : a.label}
                          </option>
                        ))}
                      </select>
                      <button
                        onClick={() => handleDeleteBodyCue(cue.id)}
                        title={t('Remove body motion cue', 'موشن کیو ہٹائیں')}
                        className="p-1 rounded bg-rose-950/60 hover:bg-rose-600 text-rose-300 hover:text-white cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      ) : studioMode === 'body-parts' ? (
        <>
          {/* DEDICATED BODY PORTION: BODY TYPES (Thin, Bodybuilder, Fatty, Girl, Old Age, Child) + EYES + LIPS */}
          {(() => {
            const wd = activeStickman?.stickmanWardrobe || {};
            const activeBodyType: StickmanBodyType = wd.bodyType || 'default';
            const activeEyeStyle: StickmanEyeStyle = wd.eyeStyle || 'default';
            const activeLipStyle: StickmanLipStyle = wd.lipStyle || 'default';
            const isSpeakingNow =
              liveBodyAction === 'speaking' ||
              liveSecondaryAction === 'speaking';

            return (
              <div className="space-y-3.5">
                {/* Preview Zoom Switcher (Full Body vs Face Zoom for Eyes/Lips) */}
                <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-slate-900/90 border border-slate-800">
                  <span className="text-[10px] font-semibold text-violet-300">
                    {t('Preview Focus', 'پریویو زوم')}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setBodyPreviewZoom('full')}
                      className={`px-2 py-0.5 rounded text-[10px] font-semibold cursor-pointer ${
                        bodyPreviewZoom === 'full'
                          ? 'bg-violet-500 text-white'
                          : 'bg-slate-950 text-slate-400 hover:text-white'
                      }`}
                    >
                      {t('Full Body', 'پوری باڈی')}
                    </button>
                    <button
                      onClick={() => setBodyPreviewZoom('face')}
                      className={`px-2 py-0.5 rounded text-[10px] font-semibold cursor-pointer ${
                        bodyPreviewZoom === 'face'
                          ? 'bg-violet-500 text-white'
                          : 'bg-slate-950 text-slate-400 hover:text-white'
                      }`}
                    >
                      {t('Eyes & Lips', 'آنکھیں و ہونٹ')}
                    </button>
                  </div>
                </div>

                {/* 1. BODY SHAPES / TYPES */}
                <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold text-violet-200">
                    <span>{t('1. Body Shape', '1. باڈی شیپ / قسم')}</span>
                    <span className="text-[10px] font-mono text-violet-400">
                      {(() => {
                        const found = STICKMAN_BODY_TYPE_OPTIONS.find(
                          (b) => b.id === activeBodyType
                        );
                        return found ? (isUrdu ? found.urdu : found.label) : '';
                      })()}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5">
                    {STICKMAN_BODY_TYPE_OPTIONS.map((bt) => {
                      const active = activeBodyType === bt.id;
                      return (
                        <button
                          key={bt.id}
                          onClick={() => {
                            setBodyPreviewZoom('full');
                            updateWardrobe({ bodyType: bt.id });
                          }}
                          className={`px-2 py-1.5 rounded text-left border cursor-pointer flex items-center gap-1.5 transition-colors ${
                            active
                              ? 'bg-violet-500 text-white font-semibold border-violet-300 shadow-sm'
                              : 'bg-slate-950 border-slate-800 text-slate-200 hover:bg-slate-800'
                          }`}
                        >
                          <span className="text-sm leading-none">{bt.emoji}</span>
                          <div className="min-w-0 leading-tight">
                            <div className="text-[10px] truncate">
                              {isUrdu ? bt.urdu : bt.label}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 2. EYES STYLE + EYE COLOR */}
                <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold text-sky-200">
                    <span>{t('2. Eyes Style', '2. آنکھیں (آئیز اسٹائل)')}</span>
                    <span className="text-[10px] font-mono text-sky-400">
                      {(() => {
                        const found = STICKMAN_EYE_OPTIONS.find(
                          (e) => e.id === activeEyeStyle
                        );
                        return found ? (isUrdu ? found.urdu : found.label) : '';
                      })()}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-1 max-h-40 overflow-y-auto pr-0.5">
                    {STICKMAN_EYE_OPTIONS.map((ey) => {
                      const active = activeEyeStyle === ey.id;
                      return (
                        <button
                          key={ey.id}
                          onClick={() => {
                            setBodyPreviewZoom('face');
                            updateWardrobe({
                              eyeStyle: ey.id,
                              eyeColor: ey.defaultColor || wd.eyeColor,
                            });
                          }}
                          className={`px-2 py-1.5 rounded text-left border cursor-pointer flex items-center gap-1.5 ${
                            active
                              ? 'bg-sky-500 text-slate-950 font-semibold border-sky-300'
                              : 'bg-slate-950 border-slate-800 text-slate-200 hover:bg-slate-800'
                          }`}
                        >
                          <span className="text-xs leading-none">{ey.emoji}</span>
                          <div className="min-w-0 leading-tight">
                            <div className="text-[10px] truncate">
                              {isUrdu ? ey.urdu : ey.label}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Eye Color Swatches */}
                  <div className="flex items-center gap-1 flex-wrap pt-1">
                    <span className="text-[10px] text-slate-400 mr-1">
                      {t('Eye Color:', 'آنکھ کا رنگ:')}
                    </span>
                    {EYE_COLOR_PRESETS.map((c) => (
                      <button
                        key={c}
                        onClick={() => {
                          setBodyPreviewZoom('face');
                          updateWardrobe({ eyeColor: c });
                        }}
                        style={{ backgroundColor: c }}
                        className={`w-4 h-4 rounded-full border cursor-pointer ${
                          wd.eyeColor === c
                            ? 'border-amber-400 scale-110'
                            : 'border-slate-600'
                        }`}
                      />
                    ))}
                    <input
                      type="color"
                      value={wd.eyeColor || '#2563EB'}
                      onChange={(e) => {
                        setBodyPreviewZoom('face');
                        updateWardrobe({ eyeColor: e.target.value });
                      }}
                      title={t('Custom Eye Color', 'آنکھوں کا رنگ')}
                      className="w-5 h-5 rounded bg-transparent border-0 cursor-pointer"
                    />
                  </div>
                </div>

                {/* 3. LIPS STYLE + LIP COLOR + LIVE SPEAK TEST */}
                <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-semibold text-rose-200">
                      {t('3. Lips Style', '3. ہونٹ (لپس اسٹائل)')}
                    </span>
                    <button
                      onClick={() => {
                        setBodyPreviewZoom('face');
                        applyPatch({
                          bodyAction: isSpeakingNow ? 'standing' : 'speaking',
                        });
                      }}
                      className={`px-2 py-0.5 rounded text-[10px] font-semibold border cursor-pointer transition-colors ${
                        isSpeakingNow
                          ? 'bg-emerald-500 text-slate-950 border-emerald-300'
                          : 'bg-slate-950 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/20'
                      }`}
                    >
                      {isSpeakingNow
                        ? t('Speaking ON', 'بولنا آن')
                        : t('Test Speak', 'بولنا چیک کریں')}
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-1 max-h-40 overflow-y-auto pr-0.5">
                    {STICKMAN_LIP_OPTIONS.map((lp) => {
                      const active = activeLipStyle === lp.id;
                      return (
                        <button
                          key={lp.id}
                          onClick={() => {
                            setBodyPreviewZoom('face');
                            updateWardrobe({
                              lipStyle: lp.id,
                              lipColor: lp.defaultColor || wd.lipColor,
                            });
                          }}
                          className={`px-2 py-1.5 rounded text-left border cursor-pointer flex items-center gap-1.5 ${
                            active
                              ? 'bg-rose-500 text-white font-semibold border-rose-300'
                              : 'bg-slate-950 border-slate-800 text-slate-200 hover:bg-slate-800'
                          }`}
                        >
                          <span className="text-xs leading-none">{lp.emoji}</span>
                          <div className="min-w-0 leading-tight">
                            <div className="text-[10px] truncate">
                              {isUrdu ? lp.urdu : lp.label}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Lip Color Swatches */}
                  <div className="flex items-center gap-1 flex-wrap pt-1">
                    <span className="text-[10px] text-slate-400 mr-1">
                      {t('Lip Color:', 'ہونٹ کا رنگ:')}
                    </span>
                    {LIP_COLOR_PRESETS.map((c) => (
                      <button
                        key={c}
                        onClick={() => {
                          setBodyPreviewZoom('face');
                          updateWardrobe({ lipColor: c });
                        }}
                        style={{ backgroundColor: c }}
                        className={`w-4 h-4 rounded-full border cursor-pointer ${
                          wd.lipColor === c
                            ? 'border-amber-400 scale-110'
                            : 'border-slate-600'
                        }`}
                      />
                    ))}
                    <input
                      type="color"
                      value={wd.lipColor || '#E11D48'}
                      onChange={(e) => {
                        setBodyPreviewZoom('face');
                        updateWardrobe({ lipColor: e.target.value });
                      }}
                      title={t('Custom Lip Color', 'ہونٹوں کا رنگ')}
                      className="w-5 h-5 rounded bg-transparent border-0 cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            );
          })()}
        </>
      ) : studioMode === 'wardrobe' ? (
        <>
          {/* WARDROBE STUDIO: SEPARATE HAIR, CLOTHES & SHOES (GENTS, LADIES, CHILD VARIETIES) */}
          {(() => {
            const wd = activeStickman?.stickmanWardrobe || {};
            const activeHair: StickmanHairStyle = wd.hairStyle || 'none';
            const activeCloth: StickmanClothStyle = wd.clothStyle || 'none';
            const activeShoe: StickmanShoeStyle = wd.shoeStyle || 'none';
            const filterOpt = <T extends string>(opt: {
              id: T;
              group: 'none' | 'gents' | 'ladies' | 'child';
            }) =>
              wardrobeVariety === 'all' ||
              opt.group === 'none' ||
              opt.group === wardrobeVariety;

            const filteredHair = STICKMAN_HAIR_OPTIONS.filter(filterOpt);
            const filteredCloth = STICKMAN_CLOTH_OPTIONS.filter(filterOpt);
            const filteredShoes = STICKMAN_SHOE_OPTIONS.filter(filterOpt);

            return (
              <div className="space-y-3.5">
                {/* Variety Filter: All | Gents | Ladies | Child */}
                <div className="space-y-1.5">
                  <div className="text-[11px] font-semibold text-amber-300">
                    {t('Category Variety', 'مردانہ / زنانہ / بچوں کی ورائٹیز')}
                  </div>
                  <div className="grid grid-cols-4 gap-1">
                    {(
                      [
                        { id: 'all', label: t('All', 'سب') },
                        { id: 'gents', label: t('Gents', 'مردانہ') },
                        { id: 'ladies', label: t('Ladies', 'زنانہ') },
                        { id: 'child', label: t('Child', 'بچے') },
                      ] as const
                    ).map((vf) => (
                      <button
                        key={vf.id}
                        onClick={() => setWardrobeVariety(vf.id)}
                        className={`py-1 px-1 rounded text-[10px] font-semibold border cursor-pointer ${
                          wardrobeVariety === vf.id
                            ? 'bg-amber-500 text-slate-950 border-amber-300'
                            : 'bg-slate-900 border-slate-800 text-slate-300 hover:text-white'
                        }`}
                      >
                        {vf.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Quick Full Outfit Presets */}
                <div className="p-2.5 rounded-lg bg-slate-900/90 border border-slate-800 space-y-1.5">
                  <span className="text-[10px] font-semibold text-slate-300 block">
                    {t('Quick Full Looks', 'مکمل لک ایک کلک میں')}
                  </span>
                  <div className="grid grid-cols-2 gap-1">
                    {WARDROBE_QUICK_LOOKS.filter(
                      (ql) =>
                        wardrobeVariety === 'all' ||
                        ql.group === 'none' ||
                        ql.group === wardrobeVariety
                    ).map((ql) => (
                      <button
                        key={ql.id}
                        onClick={() =>
                          applyPatch({
                            stickmanWardrobe: { ...ql.wardrobe },
                          })
                        }
                        className="px-2 py-1.5 rounded bg-slate-950 hover:bg-slate-800 border border-slate-700 text-left flex items-center gap-1.5 cursor-pointer"
                      >
                        <span className="text-xs">{ql.emoji}</span>
                        <div className="min-w-0 leading-tight">
                          <div className="text-[10px] font-medium text-slate-200 truncate">
                            {isUrdu ? ql.urdu : ql.label}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* 1. HAIRSTYLE SELECTOR + COLOR */}
                <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold text-sky-200">
                    <span>{t('1. Hairstyle', '1. ہیئر اسٹائل')}</span>
                    <span className="text-[10px] font-mono text-sky-400">
                      {(() => {
                        const found = STICKMAN_HAIR_OPTIONS.find(
                          (h) => h.id === activeHair
                        );
                        return found ? (isUrdu ? found.urdu : found.label) : '';
                      })()}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-1 max-h-40 overflow-y-auto pr-0.5">
                    {filteredHair.map((h) => {
                      const active = activeHair === h.id;
                      return (
                        <button
                          key={h.id}
                          onClick={() =>
                            updateWardrobe({
                              hairStyle: h.id,
                              hairColor: wd.hairColor || h.defaultColor,
                            })
                          }
                          className={`px-2 py-1.5 rounded text-left border cursor-pointer flex items-center gap-1.5 ${
                            active
                              ? 'bg-sky-500 text-slate-950 font-semibold border-sky-300'
                              : 'bg-slate-950 border-slate-800 text-slate-200 hover:bg-slate-800'
                          }`}
                        >
                          <span className="text-xs leading-none">{h.emoji}</span>
                          <div className="min-w-0 leading-tight">
                            <div className="text-[10px] truncate">
                              {isUrdu ? h.urdu : h.label}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Hair Color Swatches */}
                  <div className="flex items-center gap-1 flex-wrap pt-1">
                    <span className="text-[10px] text-slate-400 mr-1">
                      {t('Color:', 'رنگ:')}
                    </span>
                    {HAIR_COLOR_PRESETS.map((c) => (
                      <button
                        key={c}
                        onClick={() => updateWardrobe({ hairColor: c })}
                        style={{ backgroundColor: c }}
                        className={`w-4 h-4 rounded-full border cursor-pointer ${
                          wd.hairColor === c
                            ? 'border-amber-400 scale-110'
                            : 'border-slate-600'
                        }`}
                      />
                    ))}
                    <input
                      type="color"
                      value={wd.hairColor || '#1E293B'}
                      onChange={(e) => updateWardrobe({ hairColor: e.target.value })}
                      title={t('Custom Hair Color', 'بالوں کا رنگ')}
                      className="w-5 h-5 rounded bg-transparent border-0 cursor-pointer"
                    />
                  </div>
                </div>

                {/* 2. CLOTHES / OUTFIT SELECTOR + COLORS */}
                <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold text-emerald-200">
                    <span>{t('2. Clothes', '2. کپڑے / کلاتھ')}</span>
                    <span className="text-[10px] font-mono text-emerald-400">
                      {(() => {
                        const found = STICKMAN_CLOTH_OPTIONS.find(
                          (c) => c.id === activeCloth
                        );
                        return found ? (isUrdu ? found.urdu : found.label) : '';
                      })()}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-1 max-h-44 overflow-y-auto pr-0.5">
                    {filteredCloth.map((cl) => {
                      const active = activeCloth === cl.id;
                      return (
                        <button
                          key={cl.id}
                          onClick={() =>
                            updateWardrobe({
                              clothStyle: cl.id,
                              clothColor: cl.defaultColor,
                              clothSecondaryColor:
                                cl.defaultSecondaryColor || wd.clothSecondaryColor,
                            })
                          }
                          className={`px-2 py-1.5 rounded text-left border cursor-pointer flex items-center gap-1.5 ${
                            active
                              ? 'bg-emerald-500 text-slate-950 font-semibold border-emerald-300'
                              : 'bg-slate-950 border-slate-800 text-slate-200 hover:bg-slate-800'
                          }`}
                        >
                          <span className="text-xs leading-none">{cl.emoji}</span>
                          <div className="min-w-0 leading-tight">
                            <div className="text-[10px] truncate">
                              {isUrdu ? cl.urdu : cl.label}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Outfit Colors (Top/Dress & Pants/Skirt) */}
                  <div className="space-y-1.5 pt-1">
                    <div className="flex items-center gap-1 flex-wrap">
                      <span className="text-[10px] text-slate-400 mr-1">
                        {t('Top:', 'شرٹ:')}
                      </span>
                      {CLOTH_COLOR_PRESETS.map((c) => (
                        <button
                          key={c}
                          onClick={() => updateWardrobe({ clothColor: c })}
                          style={{ backgroundColor: c }}
                          className={`w-4 h-4 rounded-full border cursor-pointer ${
                            wd.clothColor === c
                              ? 'border-amber-400 scale-110'
                              : 'border-slate-600'
                          }`}
                        />
                      ))}
                      <input
                        type="color"
                        value={wd.clothColor || '#2563EB'}
                        onChange={(e) =>
                          updateWardrobe({ clothColor: e.target.value })
                        }
                        title={t('Custom Shirt/Dress Color', 'شرٹ یا ڈریس کا رنگ')}
                        className="w-5 h-5 rounded bg-transparent border-0 cursor-pointer"
                      />
                    </div>
                    <div className="flex items-center gap-1 flex-wrap">
                      <span className="text-[10px] text-slate-400 mr-1">
                        {t('Pants:', 'پینٹ:')}
                      </span>
                      {CLOTH_COLOR_PRESETS.map((c) => (
                        <button
                          key={c}
                          onClick={() => updateWardrobe({ clothSecondaryColor: c })}
                          style={{ backgroundColor: c }}
                          className={`w-4 h-4 rounded-full border cursor-pointer ${
                            wd.clothSecondaryColor === c
                              ? 'border-amber-400 scale-110'
                              : 'border-slate-600'
                          }`}
                        />
                      ))}
                      <input
                        type="color"
                        value={wd.clothSecondaryColor || '#1E293B'}
                        onChange={(e) =>
                          updateWardrobe({ clothSecondaryColor: e.target.value })
                        }
                        title={t('Custom Pants/Skirt Color', 'پینٹ یا شلوار کا رنگ')}
                        className="w-5 h-5 rounded bg-transparent border-0 cursor-pointer"
                      />
                    </div>
                  </div>
                </div>

                {/* 3. SHOES SELECTOR + COLOR */}
                <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold text-rose-200">
                    <span>{t('3. Shoes', '3. شوز / جوتے')}</span>
                    <span className="text-[10px] font-mono text-rose-400">
                      {(() => {
                        const found = STICKMAN_SHOE_OPTIONS.find(
                          (s) => s.id === activeShoe
                        );
                        return found ? (isUrdu ? found.urdu : found.label) : '';
                      })()}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-1 max-h-36 overflow-y-auto pr-0.5">
                    {filteredShoes.map((sh) => {
                      const active = activeShoe === sh.id;
                      return (
                        <button
                          key={sh.id}
                          onClick={() =>
                            updateWardrobe({
                              shoeStyle: sh.id,
                              shoeColor: sh.defaultColor,
                            })
                          }
                          className={`px-2 py-1.5 rounded text-left border cursor-pointer flex items-center gap-1.5 ${
                            active
                              ? 'bg-rose-500 text-slate-950 font-semibold border-rose-300'
                              : 'bg-slate-950 border-slate-800 text-slate-200 hover:bg-slate-800'
                          }`}
                        >
                          <span className="text-xs leading-none">{sh.emoji}</span>
                          <div className="min-w-0 leading-tight">
                            <div className="text-[10px] truncate">
                              {isUrdu ? sh.urdu : sh.label}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Shoe Color Swatches */}
                  <div className="flex items-center gap-1 flex-wrap pt-1">
                    <span className="text-[10px] text-slate-400 mr-1">
                      {t('Color:', 'رنگ:')}
                    </span>
                    {SHOE_COLOR_PRESETS.map((c) => (
                      <button
                        key={c}
                        onClick={() => updateWardrobe({ shoeColor: c })}
                        style={{ backgroundColor: c }}
                        className={`w-4 h-4 rounded-full border cursor-pointer ${
                          wd.shoeColor === c
                            ? 'border-amber-400 scale-110'
                            : 'border-slate-600'
                        }`}
                      />
                    ))}
                    <input
                      type="color"
                      value={wd.shoeColor || '#0F172A'}
                      onChange={(e) => updateWardrobe({ shoeColor: e.target.value })}
                      title={t('Custom Shoe Color', 'جوتوں کا رنگ')}
                      className="w-5 h-5 rounded bg-transparent border-0 cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            );
          })()}
        </>
      ) : (
        <>
          {/* FACE EXPRESSION CONTROL SECTION */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-200">
              <span>{t('1. Choose Expression', '1. تاثرات منتخب کریں')}</span>
              <span className="text-[10px] font-mono text-sky-400 uppercase">
                {liveExpression}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              {FACE_EXPRESSION_LIST.map((exp) => {
                const isSelected = activeStickman?.faceExpression === exp.id;
                const isLive = liveExpression === exp.id;
                return (
                  <button
                    key={exp.id}
                    onClick={() => applyPatch({ faceExpression: exp.id })}
                    className={`px-2 py-1.5 rounded text-left border transition-colors cursor-pointer flex items-center gap-1.5 ${
                      isSelected || isLive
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
          </div>

          {/* Fine Facial Feature Sliders & Toggles */}
          <div className="p-3 rounded-lg bg-slate-900/90 border border-slate-800 space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-200">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>{t('2. Customize Eyes, Mouth & Tilt', '2. چہرے کی سیٹنگ')}</span>
            </div>

            <div>
              <div className="flex items-center justify-between text-[11px] mb-1">
                <span className="text-slate-300">
                  {t('Eye Size', 'آنکھوں کا سائز')}
                </span>
                <span className="font-mono text-sky-300 tabular-nums">
                  {Math.round(eyeScale * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0.6}
                max={1.6}
                step={0.05}
                value={eyeScale}
                onChange={(e) =>
                  updateFaceControls({ eyeScale: Number(e.target.value) })
                }
                className="w-full accent-sky-400 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-[11px] mb-1">
                <span className="text-slate-300">
                  {t('Mouth Size', 'منہ کا سائز')}
                </span>
                <span className="font-mono text-sky-300 tabular-nums">
                  {Math.round(mouthScale * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0.6}
                max={1.6}
                step={0.05}
                value={mouthScale}
                onChange={(e) =>
                  updateFaceControls({ mouthScale: Number(e.target.value) })
                }
                className="w-full accent-sky-400 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-[11px] mb-1">
                <span className="text-slate-300">
                  {t('Head Tilt', 'سر کا جھکاؤ')}
                </span>
                <span className="font-mono text-amber-300 tabular-nums">
                  {headTiltDeg > 0 ? `+${headTiltDeg}°` : `${headTiltDeg}°`}
                </span>
              </div>
              <input
                type="range"
                min={-25}
                max={25}
                step={1}
                value={headTiltDeg}
                onChange={(e) =>
                  updateFaceControls({ headTiltDeg: Number(e.target.value) })
                }
                className="w-full accent-amber-400 cursor-pointer"
              />
            </div>

            <div className="grid grid-cols-3 gap-1.5 pt-1">
              <button
                onClick={() => updateFaceControls({ autoBlink: !autoBlink })}
                className={`py-1.5 px-1.5 rounded text-[10px] font-medium border cursor-pointer flex items-center justify-center gap-1 ${
                  autoBlink
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                    : 'bg-slate-950 border-slate-800 text-slate-400'
                }`}
              >
                <Eye className="w-3 h-3" />
                <span>
                  {autoBlink
                    ? t('Blink ON', 'پلک آن')
                    : t('Blink OFF', 'پلک آف')}
                </span>
              </button>

              <button
                onClick={() =>
                  updateFaceControls({ cheekBlush: !cheekBlush })
                }
                className={`py-1.5 px-1.5 rounded text-[10px] font-medium border cursor-pointer truncate ${
                  cheekBlush
                    ? 'bg-pink-500/25 border-pink-400 text-pink-200'
                    : 'bg-slate-950 border-slate-800 text-slate-400'
                }`}
              >
                😊 {t('Blush', 'بلش')}
              </button>

              <button
                onClick={() => updateFaceControls({ sweatDrop: !sweatDrop })}
                className={`py-1.5 px-1.5 rounded text-[10px] font-medium border cursor-pointer truncate ${
                  sweatDrop
                    ? 'bg-sky-500/25 border-sky-400 text-sky-200'
                    : 'bg-slate-950 border-slate-800 text-slate-400'
                }`}
              >
                💧 {t('Sweat', 'پسینہ')}
              </button>
            </div>
          </div>

          {/* Timeline Keyframes: Change Expression Over Time */}
          <div className="p-3 rounded-lg bg-indigo-950/20 border border-indigo-500/30 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-indigo-200">
                <Clock className="w-3.5 h-3.5 text-indigo-400" />
                <span>{t('3. Timeline Expressions', '3. وقت پر فیس بدلیں')}</span>
              </span>
              <span className="font-mono text-[10px] text-indigo-300 tabular-nums">
                @{currentTime.toFixed(1)}s
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <select
                value={cueExprToAdd}
                onChange={(e) =>
                  setCueExprToAdd(e.target.value as StickmanExpression)
                }
                className="flex-1 px-2 py-1.5 rounded bg-slate-900 border border-slate-700 text-[11px] text-white cursor-pointer"
              >
                {FACE_EXPRESSION_LIST.map((exp) => (
                  <option key={exp.id} value={exp.id}>
                    {exp.emoji} {isUrdu ? exp.urdu : exp.label}
                  </option>
                ))}
              </select>

              <button
                onClick={() => handleAddExpressionCue(cueExprToAdd)}
                className="px-2.5 py-1.5 rounded bg-indigo-500 hover:bg-indigo-400 text-slate-950 font-semibold text-[11px] flex items-center gap-1 cursor-pointer shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>
                  {t(`At ${currentTime.toFixed(1)}s`, `${currentTime.toFixed(1)}s پر`)}
                </span>
              </button>
            </div>

            {cues.length > 0 && (
              <div className="space-y-1.5 pt-1 max-h-40 overflow-y-auto">
                {cues.map((cue) => (
                  <div
                    key={cue.id}
                    className="flex items-center gap-1.5 p-1.5 rounded bg-slate-900/90 border border-slate-800"
                  >
                    <input
                      type="number"
                      step={0.5}
                      min={0}
                      max={totalDuration}
                      value={cue.time}
                      onChange={(e) =>
                        handleUpdateCue(cue.id, {
                          time: Math.max(
                            0,
                            Math.min(
                              totalDuration,
                              Number(e.target.value) || 0
                            )
                          ),
                        })
                      }
                      className="w-14 px-1.5 py-1 rounded bg-slate-950 border border-slate-700 text-[11px] font-mono text-indigo-300"
                    />
                    <span className="text-[10px] text-slate-500">s</span>
                    <select
                      value={cue.expression}
                      onChange={(e) =>
                        handleUpdateCue(cue.id, {
                          expression: e.target.value as StickmanExpression,
                        })
                      }
                      className="flex-1 px-1.5 py-1 rounded bg-slate-950 border border-slate-700 text-[11px] text-slate-100"
                    >
                      {FACE_EXPRESSION_LIST.map((exp) => (
                        <option key={exp.id} value={exp.id}>
                          {exp.emoji} {isUrdu ? exp.urdu : exp.label}
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={() => handleDeleteCue(cue.id)}
                      title={t('Remove expression cue', 'ایکسپریشن کیو ہٹائیں')}
                      className="p-1 rounded bg-rose-950/60 hover:bg-rose-600 text-rose-300 hover:text-white cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};
