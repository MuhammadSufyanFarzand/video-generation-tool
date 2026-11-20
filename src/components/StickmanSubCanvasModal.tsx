import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Check,
  GitBranch,
  Layers,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { MOTION_OBJECTS_CATALOG } from '../data/motionObjectsCatalog';
import { WARDROBE_QUICK_LOOKS } from '../data/stickmanWardrobeCatalog';
import { draw2DMotionObject } from '../engine/draw2DMotionObject';
import { STICKMAN_BODY_ACTIONS } from '../engine/renderers/renderStickmen';
import {
  CanvasSceneItem,
  CharacterRenderStyle,
  MotionObjectDefinition,
  SketchStyleMode,
  StickmanAction,
  StickmanBodyCue,
  StickmanExpression,
  StickmanThickness,
  StickmanWardrobe,
} from '../types/studio';
import { useLanguage } from '../context/LanguageContext';

export interface SubCanvasFlowStep {
  id: string;
  action: StickmanAction;
  secondaryAction?: StickmanAction;
  expression?: StickmanExpression;
  duration: number;
}

export interface SubCanvasCommitPayload {
  existingInstanceId?: string;
  baseObject: MotionObjectDefinition;
  renderStyle: CharacterRenderStyle;
  thickness?: StickmanThickness;
  wardrobe?: StickmanWardrobe;
  sketchStyle: SketchStyleMode;
  primaryColor: string;
  strokeColor: string;
  flowSteps: SubCanvasFlowStep[];
}

interface StickmanSubCanvasModalProps {
  isOpen: boolean;
  initialObject?: MotionObjectDefinition | null;
  existingItem?: CanvasSceneItem | null;
  defaultSketchStyle: SketchStyleMode;
  onClose: () => void;
  onCommit: (payload: SubCanvasCommitPayload) => void;
}

const STEP_EXPRESSIONS: {
  id: StickmanExpression;
  emoji: string;
  label: string;
  urdu: string;
}[] = [
  { id: 'smile', emoji: '🙂', label: 'Smile', urdu: 'مسکراہٹ' },
  { id: 'thinking', emoji: '🤔', label: 'Thinking', urdu: 'سوچنا' },
  { id: 'happy', emoji: '😄', label: 'Happy', urdu: 'خوش' },
  { id: 'serious', emoji: '😐', label: 'Serious', urdu: 'سنجیدہ' },
  { id: 'surprised', emoji: '😮', label: 'Surprised', urdu: 'حیران' },
  { id: 'sad', emoji: '😟', label: 'Sad', urdu: 'اداس' },
  { id: 'angry', emoji: '😠', label: 'Angry', urdu: 'غصہ' },
  { id: 'tired', emoji: '😓', label: 'Tired', urdu: 'تھکا ہوا' },
  { id: 'rich', emoji: '🤑', label: 'Money $', urdu: 'پیسے $' },
  { id: 'wink', emoji: '😉', label: 'Wink', urdu: 'آنکھ مارنا' },
];

const COMBO_QUICK_OVERLAYS: {
  id: StickmanAction | 'none';
  emoji: string;
  label: string;
  urdu: string;
}[] = [
  { id: 'none', emoji: '➖', label: 'None (Single)', urdu: 'کوئی نہیں (سنگل)' },
  { id: 'speaking', emoji: '🗣️', label: 'Speak (Moving Mouth)', urdu: 'بولنا (منہ ہلانا)' },
  { id: 'thinking', emoji: '🤔', label: 'Think', urdu: 'سوچنا' },
  { id: 'talking', emoji: '💬', label: 'Talk Gesture', urdu: 'بات کرنا' },
  { id: 'reading', emoji: '📖', label: 'Read Book', urdu: 'کتاب پڑھنا' },
  { id: 'fin_thinking', emoji: '💭', label: 'Think Money $', urdu: 'پیسوں کا سوچنا' },
  { id: 'waving', emoji: '👋', label: 'Wave', urdu: 'ہاتھ ہلانا' },
  { id: 'pointing', emoji: '👉', label: 'Point', urdu: 'اشارہ کرنا' },
  { id: 'carrying', emoji: '📦', label: 'Carry Box', urdu: 'باکس اٹھانا' },
  { id: 'fin_counting', emoji: '💵', label: 'Count Cash', urdu: 'پیسے گننا' },
  { id: 'fin_moneybag', emoji: '💰', label: 'Money Bag', urdu: 'پیسوں کا بیگ' },
  { id: 'laughing', emoji: '😂', label: 'Laugh', urdu: 'ہنسنا' },
  { id: 'celebrating', emoji: '🎉', label: 'Celebrate', urdu: 'جشن منانا' },
];

interface FlowTemplate {
  id: string;
  title: string;
  urduTitle: string;
  subtitle: string;
  urduSubtitle: string;
  steps: Omit<SubCanvasFlowStep, 'id'>[];
}

const FLOW_TEMPLATES: FlowTemplate[] = [
  {
    id: 'think-stand-walktalk',
    title: 'Think → Stand → Walk + Talk',
    urduTitle: 'سوچا ← کھڑا ہوا ← چلتا + باتیں',
    subtitle: 'Thinking, standing up, walking while talking',
    urduSubtitle: 'سوچا، کھڑا ہوا اور باتیں کرتے ہوئے چلا',
    steps: [
      { action: 'thinking', expression: 'thinking', duration: 2.0 },
      { action: 'standing', expression: 'smile', duration: 1.5 },
      {
        action: 'walking',
        secondaryAction: 'talking',
        expression: 'happy',
        duration: 3.0,
      },
    ],
  },
  {
    id: 'read-think-jump',
    title: 'Read + Think → Idea Jump!',
    urduTitle: 'پڑھتے + سوچتے ← خوشی سے چھلانگ',
    subtitle: 'Reading while thinking, then jumping with joy',
    urduSubtitle: 'پڑھتے ہوئے سوچا اور پھر خوشی سے چھلانگ لگائی',
    steps: [
      {
        action: 'reading',
        secondaryAction: 'thinking',
        expression: 'thinking',
        duration: 2.5,
      },
      {
        action: 'sitting',
        secondaryAction: 'reading',
        expression: 'serious',
        duration: 2.0,
      },
      { action: 'jumping', expression: 'surprised', duration: 1.5 },
    ],
  },
  {
    id: 'work-think-celebrate',
    title: 'Work + Think → Stand → Celebrate',
    urduTitle: 'کام + سوچ ← کھڑا ہوا ← جشن',
    subtitle: 'Working while thinking, then celebrating',
    urduSubtitle: 'کام کرتے ہوئے سوچا اور پھر جشن منایا',
    steps: [
      {
        action: 'working',
        secondaryAction: 'thinking',
        expression: 'serious',
        duration: 2.5,
      },
      {
        action: 'standing',
        secondaryAction: 'talking',
        expression: 'smile',
        duration: 1.5,
      },
      { action: 'celebrating', expression: 'happy', duration: 2.0 },
    ],
  },
  {
    id: 'walk-run-jump',
    title: 'Walk → Run (2s) → Jump!',
    urduTitle: 'چلا ← 2s دوڑا ← چھلانگ لگائی',
    subtitle: 'Walk, sprint for 2 seconds, then leap',
    urduSubtitle: 'چلنا، 2 سیکنڈ دوڑنا اور پھر چھلانگ لگانا',
    steps: [
      { action: 'walking', expression: 'smile', duration: 2.0 },
      { action: 'running', expression: 'serious', duration: 2.0 },
      { action: 'jumping', expression: 'happy', duration: 1.5 },
    ],
  },
];

// Graph intensity height (0.15 -> 0.95) for visual Flow Graph curve
function getActionIntensity(
  action: StickmanAction,
  secondary?: StickmanAction
): number {
  const baseMap: Partial<Record<StickmanAction, number>> = {
    sleeping: 0.16,
    sitting: 0.28,
    thinking: 0.3,
    fin_thinking: 0.34,
    reading: 0.36,
    standing: 0.38,
    working: 0.45,
    fin_budgeting: 0.46,
    talking: 0.52,
    waving: 0.55,
    pointing: 0.52,
    walking: 0.64,
    carrying: 0.66,
    dancing: 0.78,
    running: 0.84,
    ex_treadmill: 0.85,
    ex_cycling: 0.78,
    fighting: 0.88,
    ex_boxing: 0.9,
    jumping: 0.95,
    celebrating: 0.93,
    ex_jumpingjacks: 0.92,
    ex_jumprope: 0.9,
    fin_rich: 0.88,
  };
  const pScore = baseMap[action] ?? 0.54;
  const bonus = secondary ? 0.12 : 0;
  return Math.min(0.96, pScore + bonus);
}

const makeStepId = () =>
  `fstep-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

function inferInitialAction(objectId: string): StickmanAction {
  const meta = STICKMAN_BODY_ACTIONS.find((a) => objectId.endsWith(`-${a.id}`));
  return meta ? meta.id : 'standing';
}

export const StickmanSubCanvasModal: React.FC<StickmanSubCanvasModalProps> = ({
  isOpen,
  initialObject,
  existingItem,
  defaultSketchStyle,
  onClose,
  onCommit,
}) => {
  const { isUrdu, t } = useLanguage();
  const stickmanCatalog = useMemo(
    () =>
      MOTION_OBJECTS_CATALOG.filter((m) => m.category === 'stickman_studio'),
    []
  );

  const [selectedBaseId, setSelectedBaseId] = useState<string>(
    'stickman-med-standing'
  );
  const [renderStyle, setRenderStyle] =
    useState<CharacterRenderStyle>('stickman');
  const [thickness, setThickness] = useState<StickmanThickness | undefined>(
    undefined
  );
  const [wardrobe, setWardrobe] = useState<StickmanWardrobe | undefined>(
    undefined
  );
  const [sketchStyle, setSketchStyle] =
    useState<SketchStyleMode>(defaultSketchStyle);
  const [primaryColor, setPrimaryColor] = useState<string>('#FFFFFF');
  const [strokeColor, setStrokeColor] = useState<string>('#F8FAFC');

  const [steps, setSteps] = useState<SubCanvasFlowStep[]>([]);
  const [selectedStepId, setSelectedStepId] = useState<string>('');
  const [subTime, setSubTime] = useState<number>(0);
  const [isSubPlaying, setIsSubPlaying] = useState<boolean>(true);
  const [actionFilter, setActionFilter] = useState<
    'all' | 'basic' | 'exercise' | 'finance'
  >('all');

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Initialize workshop state whenever modal opens
  useEffect(() => {
    if (!isOpen) return;
    setSubTime(0);
    setIsSubPlaying(true);

    if (existingItem) {
      setSelectedBaseId(existingItem.objectId);
      setRenderStyle(existingItem.characterRenderStyle || 'stickman');
      setThickness(existingItem.stickmanBuild);
      setWardrobe(existingItem.stickmanWardrobe);
      setSketchStyle(existingItem.sketchStyle);
      setPrimaryColor(existingItem.accentColor || '#FFFFFF');
      setStrokeColor(existingItem.strokeColor || '#F8FAFC');

      const cues = existingItem.bodyActionCues || [];
      if (cues.length > 0) {
        const sorted = [...cues].sort((a, b) => a.time - b.time);
        const totalItemDur = Math.max(
          2,
          existingItem.endTime - existingItem.startTime
        );
        const built: SubCanvasFlowStep[] = sorted.map((c, idx) => {
          const nextTime =
            idx < sorted.length - 1
              ? sorted[idx + 1].time
              : Math.max(c.time + (c.duration || 2), existingItem.startTime + totalItemDur);
          const dur =
            c.duration ?? Math.max(0.5, Number((nextTime - c.time).toFixed(1)));
          return {
            id: makeStepId(),
            action: c.action,
            secondaryAction: c.secondaryAction,
            expression: c.expression || existingItem.faceExpression || 'smile',
            duration: dur,
          };
        });
        setSteps(built);
        setSelectedStepId(built[0].id);
        return;
      }

      const singleStep: SubCanvasFlowStep = {
        id: makeStepId(),
        action:
          existingItem.bodyAction || inferInitialAction(existingItem.objectId),
        secondaryAction: existingItem.secondaryBodyAction,
        expression: existingItem.faceExpression || 'smile',
        duration: Math.max(
          1,
          Number((existingItem.endTime - existingItem.startTime).toFixed(1))
        ),
      };
      setSteps([singleStep]);
      setSelectedStepId(singleStep.id);
      return;
    }

    const baseObj =
      initialObject ||
      stickmanCatalog.find((s) => s.id === 'stickman-med-standing') ||
      stickmanCatalog[0];
    setSelectedBaseId(baseObj?.id || 'stickman-med-standing');
    setRenderStyle('stickman');
    setThickness(undefined);
    setWardrobe(undefined);
    setSketchStyle(defaultSketchStyle);
    setPrimaryColor(baseObj?.defaultAccentColor || '#FFFFFF');
    setStrokeColor(baseObj?.defaultStrokeColor || '#F8FAFC');

    const startAct = inferInitialAction(
      baseObj?.id || 'stickman-med-standing'
    );
    const defaultFlow: SubCanvasFlowStep[] =
      startAct === 'reading' || startAct === 'thinking'
        ? [
            {
              id: makeStepId(),
              action: 'reading',
              secondaryAction: 'thinking',
              expression: 'thinking',
              duration: 2.5,
            },
            {
              id: makeStepId(),
              action: 'walking',
              secondaryAction: 'talking',
              expression: 'happy',
              duration: 2.5,
            },
          ]
        : [
            {
              id: makeStepId(),
              action: startAct,
              secondaryAction:
                startAct === 'walking'
                  ? 'talking'
                  : startAct === 'working'
                    ? 'thinking'
                    : undefined,
              expression: 'smile',
              duration: 2.5,
            },
            {
              id: makeStepId(),
              action: startAct === 'running' ? 'jumping' : 'walking',
              secondaryAction: startAct === 'running' ? undefined : 'thinking',
              expression: 'happy',
              duration: 2.5,
            },
          ];

    setSteps(defaultFlow);
    setSelectedStepId(defaultFlow[0].id);
  }, [isOpen, existingItem, initialObject, defaultSketchStyle, stickmanCatalog]);

  // Compute start/end timestamps for every step
  const timelineSteps = useMemo(() => {
    let cursor = 0;
    return steps.map((s, idx) => {
      const start = Number(cursor.toFixed(2));
      const end = Number((cursor + s.duration).toFixed(2));
      cursor = end;
      return {
        ...s,
        index: idx,
        start,
        end,
        intensity: getActionIntensity(s.action, s.secondaryAction),
      };
    });
  }, [steps]);

  const totalFlowDuration = useMemo(() => {
    if (timelineSteps.length === 0) return 2.0;
    return Math.max(0.5, timelineSteps[timelineSteps.length - 1].end);
  }, [timelineSteps]);

  // Active step at subTime
  const activeStepAtTime = useMemo(() => {
    if (timelineSteps.length === 0) return null;
    return (
      timelineSteps.find((s) => subTime >= s.start && subTime < s.end) ||
      timelineSteps[timelineSteps.length - 1]
    );
  }, [timelineSteps, subTime]);

  const selectedStep =
    timelineSteps.find((s) => s.id === selectedStepId) || timelineSteps[0] || null;

  // Sub-Canvas playback clock (loops cleanly from 0 -> totalFlowDuration)
  useEffect(() => {
    if (!isOpen || !isSubPlaying) return;
    let rafId = 0;
    let prevNow = performance.now();

    const tick = (now: number) => {
      const dt = (now - prevNow) / 1000;
      prevNow = now;
      setSubTime((prev) => {
        const next = prev + dt;
        return next >= totalFlowDuration ? 0 : next;
      });
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isOpen, isSubPlaying, totalFlowDuration]);

  // Sub-Canvas live stickman render
  useEffect(() => {
    if (!isOpen) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw subtle drafting sub-canvas floor & grid
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= canvas.width; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let y = 0; y <= canvas.height; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }

    // Ground horizon line under feet
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(110, 342);
    ctx.lineTo(530, 342);
    ctx.stroke();

    const cur = activeStepAtTime;
    ctx.save();
    ctx.translate(canvas.width / 2, 232);
    ctx.scale(2.1, 2.1);

    draw2DMotionObject({
      ctx,
      objectId: selectedBaseId,
      t: subTime,
      strokeColor,
      accentColor: primaryColor,
      strokeWidth: 3.2,
      sketchStyle,
      faceExpression: cur?.expression || 'smile',
      stickmanBuild: thickness,
      bodyAction: cur?.action,
      secondaryBodyAction: cur?.secondaryAction,
      characterRenderStyle: renderStyle,
      stickmanWardrobe: wardrobe,
    });

    ctx.restore();
  }, [
    isOpen,
    subTime,
    activeStepAtTime,
    selectedBaseId,
    strokeColor,
    primaryColor,
    sketchStyle,
    thickness,
    renderStyle,
    wardrobe,
  ]);

  if (!isOpen) return null;

  const baseObject =
    stickmanCatalog.find((o) => o.id === selectedBaseId) || stickmanCatalog[0];

  const handleAddStep = () => {
    const lastAct = steps[steps.length - 1]?.action || 'standing';
    const nextDefault: StickmanAction =
      lastAct === 'thinking'
        ? 'standing'
        : lastAct === 'standing'
          ? 'walking'
          : lastAct === 'walking'
            ? 'running'
            : lastAct === 'running'
              ? 'jumping'
              : 'talking';
    const newStep: SubCanvasFlowStep = {
      id: makeStepId(),
      action: nextDefault,
      secondaryAction: nextDefault === 'walking' ? 'talking' : undefined,
      expression: 'smile',
      duration: 2.0,
    };
    setSteps((prev) => [...prev, newStep]);
    setSelectedStepId(newStep.id);
  };

  const handleUpdateStep = (
    stepId: string,
    patch: Partial<SubCanvasFlowStep>
  ) => {
    setSteps((prev) =>
      prev.map((s) => (s.id === stepId ? { ...s, ...patch } : s))
    );
  };

  const handleMoveStep = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= steps.length) return;
    setSteps((prev) => {
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return next;
    });
  };

  const handleDeleteStep = (stepId: string) => {
    if (steps.length <= 1) return;
    setSteps((prev) => {
      const filtered = prev.filter((s) => s.id !== stepId);
      if (selectedStepId === stepId && filtered.length > 0) {
        setSelectedStepId(filtered[0].id);
      }
      return filtered;
    });
  };

  const handleApplyTemplate = (tpl: FlowTemplate) => {
    const created: SubCanvasFlowStep[] = tpl.steps.map((st) => ({
      ...st,
      id: makeStepId(),
    }));
    setSteps(created);
    setSelectedStepId(created[0].id);
    setSubTime(0);
    setIsSubPlaying(true);
  };

  const handleCommit = () => {
    if (!baseObject || steps.length === 0) return;
    onCommit({
      existingInstanceId: existingItem?.instanceId,
      baseObject,
      renderStyle,
      thickness,
      wardrobe,
      sketchStyle,
      primaryColor,
      strokeColor,
      flowSteps: steps,
    });
  };

  // Build SVG polyline points for visual activity flow graph
  const graphW = 680;
  const graphH = 128;
  const padX = 16;
  const usableW = graphW - padX * 2;
  const curveTop = 18;
  const curveBot = 78;

  const polylinePoints = timelineSteps
    .flatMap((st) => {
      const x1 = padX + (st.start / totalFlowDuration) * usableW;
      const x2 = padX + (st.end / totalFlowDuration) * usableW;
      const y = curveBot - st.intensity * (curveBot - curveTop);
      return [
        `${x1.toFixed(1)},${y.toFixed(1)}`,
        `${x2.toFixed(1)},${y.toFixed(1)}`,
      ];
    })
    .join(' ');

  const areaPoints =
    timelineSteps.length > 0
      ? `${padX},${curveBot} ${polylinePoints} ${(padX + usableW).toFixed(1)},${curveBot}`
      : '';

  const playheadX = padX + (subTime / totalFlowDuration) * usableW;

  const filteredActions = STICKMAN_BODY_ACTIONS.filter(
    (a) => actionFilter === 'all' || a.group === actionFilter
  );

  const curPrimaryMeta = activeStepAtTime
    ? STICKMAN_BODY_ACTIONS.find((a) => a.id === activeStepAtTime.action)
    : null;
  const curSecondaryMeta = activeStepAtTime?.secondaryAction
    ? STICKMAN_BODY_ACTIONS.find(
        (a) => a.id === activeStepAtTime.secondaryAction
      )
    : null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-6xl max-h-[94vh] rounded-2xl bg-[#0B0F19] border border-slate-700/80 shadow-2xl flex flex-col overflow-hidden">
        {/* Top Workshop Header */}
        <div className="px-5 py-3 border-b border-slate-800 bg-[#090D16] flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-sky-500/20 border border-sky-400/40 flex items-center justify-center shrink-0">
              <GitBranch className="w-5 h-5 text-sky-400" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-white truncate">
                {t(
                  'Stickman Sub-Canvas & Action Flow Graph',
                  'اسٹک مین سب-کینوس اور ایکشن فلو گراف'
                )}
              </h2>
              <p className="text-[11px] text-slate-400 truncate">
                {t(
                  'Build 2-in-1 combos (e.g. Reading + Thinking, Walking + Talking) and a complete action flow graph before adding to the main canvas',
                  'پہلے یہاں 2-in-1 کمبینیشن (مثلاً پڑھتے + سوچتے ہوئے، چلتے + بات کرتے ہوئے) اور پورا سیکوینس گراف بنائیں، پھر مین کینوس پر ایڈ کریں'
                )}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Main Body: Left Sub-Canvas Preview + Right Flow Builder & Graph */}
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden">
          {/* LEFT PANE: Dedicated Sub-Canvas Stage */}
          <div className="w-full lg:w-[400px] border-b lg:border-b-0 lg:border-r border-slate-800 bg-[#080C14] p-4 flex flex-col gap-3 overflow-y-auto shrink-0">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-sky-300 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" />
                <span>{t('Sub-Canvas Preview', 'سب-کینوس پری ویو')}</span>
              </span>
              <span className="text-[11px] font-mono text-amber-300 tabular-nums">
                {subTime.toFixed(1)}s / {totalFlowDuration.toFixed(1)}s
              </span>
            </div>

            {/* Dedicated 2D Sub-Canvas */}
            <div className="relative rounded-xl border border-slate-700/80 bg-slate-950 canvas-checkerboard-dark overflow-hidden">
              <canvas
                ref={canvasRef}
                width={640}
                height={440}
                className="w-full h-56 object-contain block"
              />

              {/* Live Active Step Overlay Badge (UI-only in Sub-Canvas workshop) */}
              {activeStepAtTime && (
                <div className="px-3 py-1.5 bg-slate-950/90 border-t border-slate-800 flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-semibold text-emerald-300 truncate">
                    {t('Step', 'اسٹیپ')} {activeStepAtTime.index + 1}:{' '}
                    {curPrimaryMeta?.emoji}{' '}
                    {isUrdu ? curPrimaryMeta?.urdu : curPrimaryMeta?.label}
                    {curSecondaryMeta
                      ? ` + ${curSecondaryMeta.emoji} ${isUrdu ? curSecondaryMeta.urdu : curSecondaryMeta.label}`
                      : ''}
                  </span>
                  <span className="text-slate-400 font-mono shrink-0">
                    {activeStepAtTime.start.toFixed(1)}s–
                    {activeStepAtTime.end.toFixed(1)}s
                  </span>
                </div>
              )}
            </div>

            {/* Sub-Canvas Transport Controls */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsSubPlaying((p) => !p)}
                className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                {isSubPlaying ? (
                  <>
                    <Pause className="w-3.5 h-3.5" />
                    <span>{t('Pause', 'روکیں')}</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" />
                    <span>{t('Play Flow', 'فلو چلائیں')}</span>
                  </>
                )}
              </button>
              <button
                onClick={() => {
                  setSubTime(0);
                  setIsSubPlaying(true);
                }}
                className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 cursor-pointer"
                title={t('Restart Flow Preview', 'شروع سے چلائیں')}
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <input
                type="range"
                min={0}
                max={totalFlowDuration}
                step={0.05}
                value={subTime}
                onChange={(e) => {
                  setIsSubPlaying(false);
                  setSubTime(Number(e.target.value));
                }}
                className="flex-1 accent-sky-400 cursor-pointer"
              />
            </div>

            {/* Character Base, Style, Thickness & Quick Wardrobe */}
            <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2.5">
              {!existingItem && (
                <div>
                  <label className="text-[10px] font-semibold text-slate-400 block mb-1">
                    {t('Base Stickman', 'اسٹک مین منتخب کریں')}
                  </label>
                  <select
                    value={selectedBaseId}
                    onChange={(e) => setSelectedBaseId(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700 text-xs text-white cursor-pointer"
                  >
                    {stickmanCatalog.map((st) => (
                      <option key={st.id} value={st.id}>
                        {isUrdu ? st.urduName : st.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-2 gap-1.5">
                <button
                  onClick={() => setRenderStyle('stickman')}
                  className={`py-1.5 px-2 rounded text-[11px] font-semibold border cursor-pointer ${
                    renderStyle === 'stickman'
                      ? 'bg-white text-slate-950 border-white'
                      : 'bg-slate-950 text-slate-300 border-slate-700'
                  }`}
                >
                  {t('🤍 Stickman', '🤍 اسٹک مین')}
                </button>
                <button
                  onClick={() => setRenderStyle('realistic')}
                  className={`py-1.5 px-2 rounded text-[11px] font-semibold border cursor-pointer ${
                    renderStyle === 'realistic'
                      ? 'bg-amber-500 text-slate-950 border-amber-300'
                      : 'bg-slate-950 text-slate-300 border-slate-700'
                  }`}
                >
                  {t('🧑 Realistic', '🧑 ریئلسٹک')}
                </button>
              </div>

              <div className="grid grid-cols-4 gap-1">
                {(
                  [
                    { id: undefined, en: 'Auto', ur: 'آٹو' },
                    { id: 'thin', en: 'Thin', ur: 'پتلا' },
                    { id: 'med', en: 'Med', ur: 'درمیانہ' },
                    { id: 'thick', en: 'Thick', ur: 'موٹا' },
                  ] as const
                ).map((b) => (
                  <button
                    key={b.en}
                    onClick={() => setThickness(b.id)}
                    className={`py-1 rounded text-[10px] font-medium border cursor-pointer ${
                      thickness === b.id
                        ? 'bg-sky-500 text-slate-950 border-sky-300 font-semibold'
                        : 'bg-slate-950 text-slate-300 border-slate-800'
                    }`}
                  >
                    {t(b.en, b.ur)}
                  </button>
                ))}
              </div>

              {/* Quick Hair/Clothes/Shoes Look Presets */}
              <div>
                <label className="text-[10px] font-semibold text-amber-300 block mb-1">
                  {t(
                    'Quick Dress (Gents / Ladies / Child)',
                    'تیار لباس (جینٹس / لیڈیز / بچے)'
                  )}
                </label>
                <div className="grid grid-cols-2 gap-1">
                  {WARDROBE_QUICK_LOOKS.slice(0, 6).map((ql) => (
                    <button
                      key={ql.id}
                      onClick={() => setWardrobe({ ...ql.wardrobe })}
                      className="px-2 py-1 rounded bg-slate-950 hover:bg-slate-800 border border-slate-800 text-left text-[10px] text-slate-200 truncate cursor-pointer"
                    >
                      {ql.emoji} {isUrdu ? ql.urdu : ql.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT PANE: Flow Templates + Step Chain + Visual Flow Graph + Step Editor */}
          <div className="flex-1 min-w-0 p-4 flex flex-col gap-3.5 overflow-y-auto">
            {/* 1. Ready Story Flow Templates */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-amber-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>
                    {t('Quick Flow Templates', 'تیار کمبینیشن گراف')}
                  </span>
                </span>
                <button
                  onClick={handleAddStep}
                  className="px-2.5 py-1 rounded-md bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-[11px] flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{t('Add Flow Step', 'نیا اسٹیپ شامل کریں')}</span>
                </button>
              </div>

              <div className="grid grid-cols-2 xl:grid-cols-4 gap-1.5">
                {FLOW_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    onClick={() => handleApplyTemplate(tpl)}
                    className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-amber-400/60 text-left transition-colors cursor-pointer"
                  >
                    <div className="text-[11px] font-semibold text-white truncate">
                      {isUrdu ? tpl.urduTitle : tpl.title}
                    </div>
                    <div className="text-[10px] text-slate-400 truncate mt-0.5">
                      {isUrdu ? tpl.urduSubtitle : tpl.subtitle}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* 2. Interactive Visual Flow Graph (SVG Time & Activity Intensity Graph) */}
            <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-3 space-y-2">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-sky-300 flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5" />
                  <span>
                    {t(
                      'Visual Action Flow Graph (click anywhere to scrub)',
                      'موشن فلو گراف (کلک کر کے پلے ہیڈ منتقل کریں)'
                    )}
                  </span>
                </span>
                <span className="text-slate-400 font-mono">
                  {t(
                    `${steps.length} Steps · ${totalFlowDuration.toFixed(1)}s`,
                    `${steps.length} اسٹیپس · ${totalFlowDuration.toFixed(1)}s`
                  )}
                </span>
              </div>

              <div className="w-full overflow-x-auto">
                <svg
                  viewBox={`0 0 ${graphW} ${graphH}`}
                  onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const relX =
                      ((e.clientX - rect.left) / rect.width) * graphW;
                    const norm = Math.max(
                      0,
                      Math.min(1, (relX - padX) / usableW)
                    );
                    const targetT = Number(
                      (norm * totalFlowDuration).toFixed(2)
                    );
                    setIsSubPlaying(false);
                    setSubTime(targetT);
                  }}
                  className="w-full h-32 rounded-lg bg-slate-950 border border-slate-800 cursor-pointer select-none"
                >
                  <defs>
                    <linearGradient
                      id="flowAreaGrad"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.45" />
                      <stop
                        offset="100%"
                        stopColor="#38BDF8"
                        stopOpacity="0.03"
                      />
                    </linearGradient>
                  </defs>

                  {/* Horizontal reference gridlines */}
                  {[24, 48, 72].map((gy) => (
                    <line
                      key={gy}
                      x1={padX}
                      y1={gy}
                      x2={graphW - padX}
                      y2={gy}
                      stroke="rgba(148,163,184,0.12)"
                      strokeDasharray="4 4"
                    />
                  ))}

                  {/* Activity Energy Area + Curve */}
                  {areaPoints && (
                    <polygon points={areaPoints} fill="url(#flowAreaGrad)" />
                  )}
                  {polylinePoints && (
                    <polyline
                      points={polylinePoints}
                      fill="none"
                      stroke="#38BDF8"
                      strokeWidth="2.5"
                      strokeLinejoin="round"
                    />
                  )}

                  {/* Timeline Blocks for Primary + Simultaneous 2nd Action */}
                  {timelineSteps.map((st) => {
                    const x = padX + (st.start / totalFlowDuration) * usableW;
                    const w = Math.max(
                      12,
                      ((st.end - st.start) / totalFlowDuration) * usableW - 2
                    );
                    const isSel = selectedStep?.id === st.id;
                    const pMeta = STICKMAN_BODY_ACTIONS.find(
                      (a) => a.id === st.action
                    );
                    const sMeta = st.secondaryAction
                      ? STICKMAN_BODY_ACTIONS.find(
                          (a) => a.id === st.secondaryAction
                        )
                      : null;

                    return (
                      <g
                        key={st.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedStepId(st.id);
                          setSubTime(st.start + 0.05);
                        }}
                      >
                        {/* Primary block */}
                        <rect
                          x={x}
                          y={84}
                          width={w}
                          height={20}
                          rx={4}
                          fill={isSel ? '#F59E0B' : '#1E293B'}
                          stroke={isSel ? '#FEF08A' : '#475569'}
                          strokeWidth={1.2}
                        />
                        <text
                          x={x + 6}
                          y={97}
                          fill={isSel ? '#0F172A' : '#E2E8F0'}
                          fontSize="10"
                          fontWeight="600"
                        >
                          {w > 54
                            ? `${pMeta?.emoji || ''} ${
                                isUrdu
                                  ? pMeta?.urdu || st.action
                                  : pMeta?.label || st.action
                              }`
                            : pMeta?.emoji || st.index + 1}
                        </text>

                        {/* 2-in-1 Simultaneous Combo bar underneath */}
                        {sMeta && (
                          <>
                            <rect
                              x={x}
                              y={107}
                              width={w}
                              height={15}
                              rx={3}
                              fill="#065F46"
                              stroke="#34D399"
                              strokeWidth={0.9}
                            />
                            <text
                              x={x + 5}
                              y={117.5}
                              fill="#A7F3D0"
                              fontSize="9"
                              fontWeight="600"
                            >
                              {w > 48
                                ? `+ ${sMeta.emoji} ${isUrdu ? sMeta.urdu : sMeta.label}`
                                : `+${sMeta.emoji}`}
                            </text>
                          </>
                        )}
                      </g>
                    );
                  })}

                  {/* Moving Live Playhead Needle */}
                  <line
                    x1={playheadX}
                    y1={6}
                    x2={playheadX}
                    y2={graphH - 4}
                    stroke="#F43F5E"
                    strokeWidth="2"
                  />
                  <circle cx={playheadX} cy={8} r={4} fill="#F43F5E" />
                </svg>
              </div>
            </div>

            {/* 3. Connected Node Flow Sequence Chain */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-semibold text-slate-300">
                {t(
                  'Action Flow Steps (click any step to edit)',
                  'ایک کے بعد ایک اسٹیپس (ایڈٹ کرنے کے لیے کلک کریں)'
                )}
              </div>
              <div className="flex items-stretch gap-2 overflow-x-auto pb-1.5">
                {timelineSteps.map((st, idx) => {
                  const pMeta = STICKMAN_BODY_ACTIONS.find(
                    (a) => a.id === st.action
                  );
                  const sMeta = st.secondaryAction
                    ? STICKMAN_BODY_ACTIONS.find(
                        (a) => a.id === st.secondaryAction
                      )
                    : null;
                  const expMeta = STEP_EXPRESSIONS.find(
                    (e) => e.id === (st.expression || 'smile')
                  );
                  const isSel = selectedStep?.id === st.id;
                  const isLive = activeStepAtTime?.id === st.id;

                  return (
                    <React.Fragment key={st.id}>
                      <div
                        onClick={() => {
                          setSelectedStepId(st.id);
                          setSubTime(st.start + 0.05);
                        }}
                        className={`min-w-[175px] max-w-[205px] rounded-xl p-2.5 border transition-all cursor-pointer shrink-0 flex flex-col justify-between gap-1.5 ${
                          isSel
                            ? 'bg-amber-500/15 border-amber-400 shadow-md'
                            : isLive
                              ? 'bg-sky-950/50 border-sky-400/70'
                              : 'bg-slate-900 border-slate-800 hover:border-slate-600'
                        }`}
                      >
                        <div className="flex items-center justify-between text-[10px]">
                          <span className="font-bold text-amber-300">
                            {t(`STEP ${idx + 1}`, `اسٹیپ ${idx + 1}`)} ·{' '}
                            {st.duration.toFixed(1)}s
                          </span>
                          <span className="font-mono text-slate-400">
                            {st.start.toFixed(1)}–{st.end.toFixed(1)}s
                          </span>
                        </div>

                        <div className="space-y-1">
                          <div className="text-xs font-semibold text-white truncate">
                            {pMeta?.emoji}{' '}
                            {isUrdu ? pMeta?.urdu : pMeta?.label}
                          </div>
                          {sMeta ? (
                            <div className="px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/40 text-[10px] font-semibold text-emerald-300 truncate">
                              {t('+ Combo:', '+ کمبو:')} {sMeta.emoji}{' '}
                              {isUrdu ? sMeta.urdu : sMeta.label}
                            </div>
                          ) : (
                            <div className="text-[10px] text-slate-500">
                              {t('Single Action', 'سنگل ایکشن')}
                            </div>
                          )}
                        </div>

                        <div className="flex items-center justify-between pt-1 border-t border-slate-800/80">
                          <span className="text-[10px] text-sky-300">
                            {expMeta?.emoji}{' '}
                            {isUrdu ? expMeta?.urdu : expMeta?.label}
                          </span>
                          <div className="flex items-center gap-0.5">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleMoveStep(idx, -1);
                              }}
                              disabled={idx === 0}
                              className="p-0.5 rounded bg-slate-800 disabled:opacity-30 text-slate-300 hover:text-white cursor-pointer"
                            >
                              <ArrowLeft className="w-3 h-3" />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleMoveStep(idx, 1);
                              }}
                              disabled={idx === steps.length - 1}
                              className="p-0.5 rounded bg-slate-800 disabled:opacity-30 text-slate-300 hover:text-white cursor-pointer"
                            >
                              <ArrowRight className="w-3 h-3" />
                            </button>
                            {steps.length > 1 && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteStep(st.id);
                                }}
                                className="p-0.5 rounded bg-rose-950/70 hover:bg-rose-600 text-rose-300 hover:text-white cursor-pointer ml-0.5"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>

                      {idx < timelineSteps.length - 1 && (
                        <div className="flex items-center text-slate-500 shrink-0">
                          <ArrowRight className="w-4 h-4" />
                        </div>
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
            </div>

            {/* 4. Selected Step Editor (Primary Action + 2-in-1 Simultaneous Combo + Duration + Face) */}
            {selectedStep && (
              <div className="p-3.5 rounded-xl bg-slate-900/85 border border-slate-700/80 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-amber-300">
                    {t(
                      `Edit Step ${selectedStep.index + 1} — Set Dual Motion & Duration`,
                      `اسٹیپ ${selectedStep.index + 1} ایڈٹ کریں — دوہری موشن اور وقت سیٹ کریں`
                    )}
                  </span>

                  <div className="flex items-center gap-3">
                    {/* Duration Stepper */}
                    <div className="flex items-center gap-1.5 text-[11px]">
                      <span className="text-slate-400">
                        {t('Duration:', 'وقت:')}
                      </span>
                      <input
                        type="number"
                        min={0.5}
                        max={12}
                        step={0.5}
                        value={selectedStep.duration}
                        onChange={(e) =>
                          handleUpdateStep(selectedStep.id, {
                            duration: Math.max(
                              0.5,
                              Math.min(12, Number(e.target.value) || 0.5)
                            ),
                          })
                        }
                        className="w-16 px-2 py-1 rounded bg-slate-950 border border-slate-700 text-xs font-mono text-amber-300"
                      />
                      <span className="text-slate-400">{t('sec', 'سیکنڈ')}</span>
                    </div>

                    {/* Step Expression */}
                    <div className="flex items-center gap-1.5 text-[11px]">
                      <span className="text-slate-400">{t('Face:', 'چہرہ:')}</span>
                      <select
                        value={selectedStep.expression || 'smile'}
                        onChange={(e) =>
                          handleUpdateStep(selectedStep.id, {
                            expression: e.target.value as StickmanExpression,
                          })
                        }
                        className="px-2 py-1 rounded bg-slate-950 border border-slate-700 text-xs text-sky-200 cursor-pointer"
                      >
                        {STEP_EXPRESSIONS.map((exp) => (
                          <option key={exp.id} value={exp.id}>
                            {exp.emoji} {isUrdu ? exp.urdu : exp.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Two-Column Combo Picker: Left = Primary Motion | Right = Simultaneous 2nd Motion */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {/* Primary Body Motion */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-slate-200">
                        {t('1. Primary Action', '1. پہلی موشن')}
                      </span>
                      <div className="flex gap-1">
                        {(
                          [
                            { id: 'all', en: 'ALL', ur: 'تمام' },
                            { id: 'basic', en: 'BASIC', ur: 'عام' },
                            { id: 'exercise', en: 'EXERCISE', ur: 'ورزش' },
                            { id: 'finance', en: 'FINANCE', ur: 'پیسے' },
                          ] as const
                        ).map((g) => (
                          <button
                            key={g.id}
                            onClick={() => setActionFilter(g.id)}
                            className={`px-1.5 py-0.5 rounded text-[9px] font-semibold cursor-pointer ${
                              actionFilter === g.id
                                ? 'bg-sky-500 text-slate-950'
                                : 'bg-slate-950 text-slate-400'
                            }`}
                          >
                            {t(g.en, g.ur)}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-1 max-h-36 overflow-y-auto pr-0.5">
                      {filteredActions.map((act) => {
                        const active = selectedStep.action === act.id;
                        return (
                          <button
                            key={act.id}
                            onClick={() =>
                              handleUpdateStep(selectedStep.id, {
                                action: act.id,
                              })
                            }
                            className={`px-2 py-1 rounded text-left border text-[11px] truncate cursor-pointer ${
                              active
                                ? 'bg-amber-500 text-slate-950 font-semibold border-amber-300'
                                : 'bg-slate-950 text-slate-200 border-slate-800 hover:bg-slate-800'
                            }`}
                          >
                            {act.emoji} {isUrdu ? act.urdu : act.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Simultaneous 2nd Body Motion (2-in-1 Combo!) */}
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-semibold text-emerald-300 block">
                      {t(
                        '2. Combine 2nd Action (2-in-1)',
                        '2. دوسری موشن ساتھ ملائیں (2-in-1)'
                      )}
                    </span>
                    <div className="grid grid-cols-2 gap-1 max-h-36 overflow-y-auto pr-0.5">
                      {COMBO_QUICK_OVERLAYS.map((ov) => {
                        const active =
                          (ov.id === 'none' && !selectedStep.secondaryAction) ||
                          selectedStep.secondaryAction === ov.id;
                        return (
                          <button
                            key={ov.id}
                            onClick={() =>
                              handleUpdateStep(selectedStep.id, {
                                secondaryAction:
                                  ov.id === 'none' ? undefined : ov.id,
                              })
                            }
                            className={`px-2 py-1 rounded text-left border text-[11px] truncate cursor-pointer ${
                              active
                                ? 'bg-emerald-500 text-slate-950 font-semibold border-emerald-300'
                                : 'bg-slate-950 text-slate-200 border-slate-800 hover:bg-slate-800'
                            }`}
                          >
                            {ov.emoji} {isUrdu ? ov.urdu : ov.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer Action Bar */}
        <div className="px-5 py-3 border-t border-slate-800 bg-[#090D16] flex items-center justify-between gap-4 shrink-0">
          <div className="text-xs text-slate-400">
            {t('Total Flow Graph:', 'کل فلو گراف:')}{' '}
            <span className="text-white font-semibold">
              {t(`${steps.length} Steps`, `${steps.length} اسٹیپس`)}
            </span>{' '}
            ·{' '}
            <span className="text-amber-300 font-mono">
              {totalFlowDuration.toFixed(1)}s
            </span>{' '}
            {t(
              '(Static Position on Main Canvas)',
              '(مین کینوس پر اپنی جگہ صرف یہی اسٹک مین چلے گا)'
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs font-medium cursor-pointer"
            >
              {t('Cancel', 'منسوخ کریں')}
            </button>
            <button
              onClick={handleCommit}
              className="px-5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-lg"
            >
              <Check className="w-4 h-4" />
              <span>
                {existingItem
                  ? t(
                      'Save Flow Graph to Stickman',
                      'اسٹک مین میں فلو گراف محفوظ کریں'
                    )
                  : t(
                      'Add Stickman + Flow to Main Canvas',
                      'اسٹک مین اور فلو مین کینوس پر ایڈ کریں'
                    )}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export function buildCuesFromFlowSteps(
  startTime: number,
  flowSteps: SubCanvasFlowStep[]
): {
  endTime: number;
  initialAction: StickmanAction;
  initialSecondary?: StickmanAction;
  initialExpression?: StickmanExpression;
  cues: StickmanBodyCue[];
} {
  let cursor = startTime;
  const cues: StickmanBodyCue[] = flowSteps.map((st, idx) => {
    const t = Number(cursor.toFixed(2));
    cursor += st.duration;
    return {
      id: `bcue-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
      time: t,
      duration: st.duration,
      action: st.action,
      secondaryAction: st.secondaryAction,
      expression: st.expression,
    };
  });

  const endTime = Number(Math.max(startTime + 0.5, cursor).toFixed(1));
  return {
    endTime,
    initialAction: flowSteps[0]?.action || 'standing',
    initialSecondary: flowSteps[0]?.secondaryAction,
    initialExpression: flowSteps[0]?.expression,
    cues,
  };
}
