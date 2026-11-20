import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Car,
  Check,
  Copy,
  Download,
  GitBranch,
  Link2,
  Maximize2,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Smile,
  Trash2,
  Unlink2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { MOTION_OBJECTS_CATALOG } from '../data/motionObjectsCatalog';
import { WARDROBE_QUICK_LOOKS } from '../data/stickmanWardrobeCatalog';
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
  getDefaultStepDistance,
  smoothCruiseCurve,
} from '../engine/chainedStepMotion';
import {
  CanvasSceneItem,
  CharacterRenderStyle,
  MotionPreset,
  SketchStyleMode,
  StickmanAction,
  StickmanBodyCue,
  StickmanExpression,
  StickmanFaceControls,
  StickmanThickness,
  StickmanWardrobe,
} from '../types/studio';
import { useLanguage } from '../context/LanguageContext';

export interface StudioFlowStep {
  id: string;
  action: StickmanAction;
  secondaryAction?: StickmanAction;
  expression: StickmanExpression;
  motionPreset: MotionPreset;
  duration: number;
  /** Optional vehicle actor ID to board & drive during THIS step only (storyboard Walk -> Run -> Sit in Car!) */
  mountVehicleActorId?: string;
  /** Optional normalized stage travel distance (0.08 - 0.55) for moving steps */
  stepDistance?: number;
}

export interface StudioFlowActor {
  id: string;
  sourceInstanceId?: string;
  objectId: string;
  name: string;
  urduName: string;
  x: number;
  y: number;
  scale: number;
  flipX: boolean;
  strokeColor: string;
  accentColor: string;
  sketchStyle: SketchStyleMode;
  renderStyle: CharacterRenderStyle;
  thickness?: StickmanThickness;
  wardrobe?: StickmanWardrobe;
  faceControls?: StickmanFaceControls;
  /** If set, this character sits in and drives the target vehicle actor across the entire flow */
  pairedVehicleActorId?: string;
  seatOffsetX?: number;
  seatOffsetY?: number;
  driverScale?: number;
  steps: StudioFlowStep[];
}

interface MultiActionFlowStudioProps {
  canvasItems: CanvasSceneItem[];
  selectedCanvasItem?: CanvasSceneItem | null;
  defaultSketchStyle: SketchStyleMode;
  /** Optional controlled state lifted into App.tsx for live bidirectional Face & Body sync */
  actors?: StudioFlowActor[];
  onChangeActors?: React.Dispatch<React.SetStateAction<StudioFlowActor[]>>;
  selectedActorId?: string;
  onSelectActorId?: (id: string) => void;
  selectedStepId?: string;
  onSelectStepId?: (id: string) => void;
  onOpenFaceBodyStudio?: () => void;
  onImportSelectedFromFaceBody?: () => void;
  stageBackgroundUrl?: string | null;
  onCommitFlowToCanvas: (
    actors: StudioFlowActor[],
    mode: 'replace' | 'append'
  ) => void;
  onReturnToStage: () => void;
}

const STEP_EXPRESSIONS: {
  id: StickmanExpression;
  emoji: string;
  label: string;
  urdu: string;
}[] = [
  { id: 'smile', emoji: '🙂', label: 'Smile', urdu: 'مسکراہٹ' },
  { id: 'happy', emoji: '😄', label: 'Happy', urdu: 'خوش' },
  { id: 'thinking', emoji: '🤔', label: 'Thinking', urdu: 'سوچنا' },
  { id: 'serious', emoji: '😐', label: 'Serious', urdu: 'سنجیدہ' },
  { id: 'surprised', emoji: '😮', label: 'Surprised', urdu: 'حیران' },
  { id: 'sad', emoji: '😟', label: 'Sad', urdu: 'اداس' },
  { id: 'angry', emoji: '😠', label: 'Angry', urdu: 'غصہ' },
  { id: 'tired', emoji: '😓', label: 'Tired', urdu: 'تھکا ہوا' },
  { id: 'rich', emoji: '🤑', label: 'Money $', urdu: 'پیسے $' },
  { id: 'wink', emoji: '😉', label: 'Wink', urdu: 'آنکھ مارنا' },
];

const COMBO_OVERLAYS: {
  id: StickmanAction | 'none';
  emoji: string;
  label: string;
  urdu: string;
}[] = [
  { id: 'none', emoji: '➖', label: 'Single Action', urdu: 'سنگل ایکشن' },
  { id: 'speaking', emoji: '🗣️', label: 'Speak (Moving Mouth)', urdu: 'بولنا (منہ ہلانا)' },
  { id: 'thinking', emoji: '🤔', label: 'Think', urdu: 'سوچنا' },
  { id: 'talking', emoji: '💬', label: 'Talk Gesture', urdu: 'بات کرنا' },
  { id: 'waving', emoji: '👋', label: 'Wave', urdu: 'ہاتھ ہلانا' },
  { id: 'reading', emoji: '📖', label: 'Read', urdu: 'پڑھنا' },
  { id: 'pointing', emoji: '👉', label: 'Point', urdu: 'اشارہ کرنا' },
  { id: 'fin_thinking', emoji: '💭', label: 'Think Money', urdu: 'پیسوں کا سوچنا' },
  { id: 'fin_counting', emoji: '💵', label: 'Count Cash', urdu: 'پیسے گننا' },
  { id: 'carrying', emoji: '📦', label: 'Carry Box', urdu: 'باکس اٹھانا' },
  { id: 'laughing', emoji: '😂', label: 'Laugh', urdu: 'ہنسنا' },
  { id: 'celebrating', emoji: '🎉', label: 'Celebrate', urdu: 'جشن منانا' },
];

const MOVEMENT_OPTIONS: {
  id: MotionPreset;
  label: string;
  urdu: string;
}[] = [
  { id: 'stationary', label: 'In-Place', urdu: 'اپنی جگہ' },
  { id: 'move-right', label: 'Move Right →', urdu: 'بائیں سے دائیں →' },
  { id: 'move-left', label: '← Move Left', urdu: '← دائیں سے بائیں' },
  { id: 'float-up', label: 'Float Up ↑', urdu: 'اوپر جائیں ↑' },
  { id: 'bounce-in', label: 'Bounce & Hop', urdu: 'اچھلنا' },
  { id: 'orbit-pulse', label: 'Orbit Loop', urdu: 'دائرے میں حرکت' },
];

const QUICK_VEHICLES = [
  { id: 'sports-car', label: 'Sports Car', urdu: 'اسپورٹس کار', accent: '#F43F5E' },
  { id: 'car-sedan', label: 'Sedan Car', urdu: 'سیڈان کار', accent: '#38BDF8' },
  { id: 'police-car', label: 'Police Car', urdu: 'پولیس کار', accent: '#3B82F6' },
  { id: 'taxi-car', label: 'Taxi', urdu: 'ٹیکسی', accent: '#FACC15' },
  { id: 'suv-car', label: 'SUV Car', urdu: 'ایس یو وی کار', accent: '#8B5CF6' },
  { id: 'school-bus', label: 'School Bus', urdu: 'اسکول بس', accent: '#FBBF24' },
  { id: 'delivery-truck', label: 'Delivery Van', urdu: 'ڈیلیوری وین', accent: '#10B981' },
  { id: 'sport-bike', label: 'Sport Bike', urdu: 'اسپورٹس بائیک', accent: '#F43F5E' },
  { id: 'bicycle', label: 'Bicycle', urdu: 'سائیکل', accent: '#A855F7' },
  { id: 'helicopter', label: 'Helicopter', urdu: 'ہیلی کاپٹر', accent: '#22D3EE' },
  { id: 'airplane', label: 'Airplane', urdu: 'ہوائی جہاز', accent: '#60A5FA' },
  { id: 'speedboat', label: 'Speedboat', urdu: 'اسپیڈ بوٹ', accent: '#F43F5E' },
];

const QUICK_HUMANS = [
  { id: 'stickman-med-standing', label: 'White Stickman', urdu: 'سفید اسٹک مین', accent: '#FFFFFF' },
  { id: 'stickman-thick-standing', label: 'Thick Stickman', urdu: 'موٹا اسٹک مین', accent: '#FFFFFF' },
  { id: 'walker-character', label: 'Walking Man', urdu: 'چلتا ہوا آدمی', accent: '#38BDF8' },
  { id: 'runner-character', label: 'Running Woman', urdu: 'دوڑتی خاتون', accent: '#F43F5E' },
  { id: 'police-officer', label: 'Police Officer', urdu: 'پولیس افسر', accent: '#3B82F6' },
  { id: 'scientist-working', label: 'Scientist', urdu: 'سائنسدان', accent: '#10B981' },
  { id: 'chef-cooking', label: 'Chef', urdu: 'باورچی', accent: '#F97316' },
  { id: 'delivery-worker', label: 'Delivery Rider', urdu: 'ڈیلیوری ورکر', accent: '#10B981' },
];

const uid = (prefix: string) =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

const DEFAULT_STEP_DURATION = 2.0;

function clampStepDuration(raw: number): number {
  if (!Number.isFinite(raw)) return DEFAULT_STEP_DURATION;
  return Math.max(0.2, Math.min(60, Number(raw.toFixed(1))));
}

/**
 * Storyboard Preset: Walk -> Continue Running (Zero Snap-Back!) -> Board Parked Car & Drive -> Dismount & Celebrate
 */
export function buildWalkRunDriveStoryboardPreset(
  sketchStyle: SketchStyleMode
): StudioFlowActor[] {
  const carId = uid('veh');
  const heroId = uid('hero');
  const seat = getVehicleSeatProfile('sports-car');
  return [
    {
      id: carId,
      objectId: 'sports-car',
      name: 'Sports Car',
      urduName: 'اسپورٹس کار',
      x: 0.56,
      y: 0.66,
      scale: 1.42,
      flipX: false,
      strokeColor: '#F8FAFC',
      accentColor: '#F43F5E',
      sketchStyle,
      renderStyle: 'stickman',
      steps: [
        {
          id: uid('st'),
          action: 'standing',
          expression: 'smile',
          motionPreset: 'stationary',
          duration: DEFAULT_STEP_DURATION * 2,
        },
        {
          id: uid('st'),
          action: 'standing',
          expression: 'happy',
          motionPreset: 'move-right',
          stepDistance: 0.28,
          duration: DEFAULT_STEP_DURATION,
        },
        {
          id: uid('st'),
          action: 'standing',
          expression: 'happy',
          motionPreset: 'stationary',
          duration: DEFAULT_STEP_DURATION,
        },
      ],
    },
    {
      id: heroId,
      objectId: 'stickman-med-standing',
      name: 'Story Stickman',
      urduName: 'اسٹوری اسٹک مین',
      x: 0.14,
      y: 0.65,
      scale: 1.25,
      flipX: false,
      strokeColor: '#F8FAFC',
      accentColor: '#FFFFFF',
      sketchStyle,
      renderStyle: 'stickman',
      seatOffsetX: seat.offsetX,
      seatOffsetY: seat.offsetY,
      driverScale: seat.driverScale,
      steps: [
        {
          id: uid('st'),
          action: 'walking',
          secondaryAction: 'speaking',
          expression: 'smile',
          motionPreset: 'move-right',
          stepDistance: 0.18,
          duration: DEFAULT_STEP_DURATION,
        },
        {
          id: uid('st'),
          action: 'running',
          expression: 'happy',
          motionPreset: 'move-right',
          stepDistance: 0.24,
          duration: DEFAULT_STEP_DURATION,
        },
        {
          id: uid('st'),
          action: 'driving',
          secondaryAction: 'waving',
          expression: 'wink',
          motionPreset: 'move-right',
          mountVehicleActorId: carId,
          duration: DEFAULT_STEP_DURATION,
        },
        {
          id: uid('st'),
          action: 'celebrating',
          secondaryAction: 'speaking',
          expression: 'happy',
          motionPreset: 'stationary',
          duration: DEFAULT_STEP_DURATION,
        },
      ],
    },
  ];
}

export function createInitialFlowActors(
  sketchStyle: SketchStyleMode
): StudioFlowActor[] {
  return buildWalkRunDriveStoryboardPreset(sketchStyle);
}

/** Convert a Main Stage / Face & Body CanvasSceneItem into a StudioFlowActor preserving ALL customizations */
export function createStudioActorFromCanvasItem(
  it: CanvasSceneItem,
  existingId?: string
): StudioFlowActor {
  const cues = it.bodyActionCues || [];
  const steps: StudioFlowStep[] =
    cues.length > 0
      ? [...cues]
          .sort((a, b) => a.time - b.time)
          .map((c, idx, arr) => {
            const nextT = idx < arr.length - 1 ? arr[idx + 1].time : it.endTime;
            const dur =
              c.duration ??
              Math.max(0.5, Number((nextT - c.time).toFixed(1)));
            return {
              id: uid('st'),
              action: c.action,
              secondaryAction: c.secondaryAction,
              expression: c.expression || it.faceExpression || 'smile',
              motionPreset: c.motionPreset || it.motionPreset,
              stepDistance: c.stepDistance,
              duration: dur,
            };
          })
      : [
          {
            id: uid('st'),
            action: it.bodyAction || 'walking',
            secondaryAction: it.secondaryBodyAction,
            expression: it.faceExpression || 'smile',
            motionPreset:
              it.motionPreset === 'stationary' ? 'move-right' : it.motionPreset,
            stepDistance: 0.2,
            duration: DEFAULT_STEP_DURATION,
          },
          {
            id: uid('st'),
            action: 'running',
            expression: 'happy',
            motionPreset: 'move-right',
            stepDistance: 0.24,
            duration: DEFAULT_STEP_DURATION,
          },
        ];

  return {
    id: existingId || uid('fb'),
    sourceInstanceId: it.instanceId,
    objectId: it.objectId,
    name: it.label,
    urduName: it.urduLabel,
    x: Math.min(0.45, Math.max(0.14, it.x)),
    y: it.y,
    scale: it.scale,
    flipX: it.flipX,
    strokeColor: it.strokeColor,
    accentColor: it.accentColor,
    sketchStyle: it.sketchStyle,
    renderStyle: it.characterRenderStyle || 'stickman',
    thickness: it.stickmanBuild,
    wardrobe: it.stickmanWardrobe ? { ...it.stickmanWardrobe } : undefined,
    faceControls: it.faceControls ? { ...it.faceControls } : undefined,
    steps,
  };
}

/** Adapter converting a StudioFlowActor into a CanvasSceneItem so FaceExpressionControlPanel can live-edit it */
export function studioActorToSceneItem(
  actor: StudioFlowActor,
  activeStepId?: string
): CanvasSceneItem {
  const step =
    actor.steps.find((s) => s.id === activeStepId) || actor.steps[0];
  let cursor = 0;
  const cues: StickmanBodyCue[] = actor.steps.map((s) => {
    const cue: StickmanBodyCue = {
      id: s.id,
      time: Number(cursor.toFixed(2)),
      duration: s.duration,
      action: s.action,
      secondaryAction: s.secondaryAction,
      expression: s.expression,
      motionPreset: s.motionPreset,
      stepDistance: s.stepDistance,
    };
    cursor += s.duration;
    return cue;
  });

  return {
    instanceId: actor.id,
    objectId: actor.objectId,
    label: actor.name,
    urduLabel: actor.urduName,
    trackIndex: 0,
    x: actor.x,
    y: actor.y,
    scale: actor.scale,
    rotation: 0,
    flipX: actor.flipX,
    strokeColor: actor.strokeColor,
    accentColor: actor.accentColor,
    strokeWidth: 3.1,
    sketchStyle: actor.sketchStyle,
    faceExpression: step?.expression || 'smile',
    faceControls: actor.faceControls,
    stickmanBuild: actor.thickness,
    bodyAction: step?.action || 'standing',
    secondaryBodyAction: step?.secondaryAction,
    bodyActionCues: cues,
    characterRenderStyle: actor.renderStyle,
    stickmanWardrobe: actor.wardrobe,
    animSpeed: 1.25,
    motionPreset: step?.motionPreset || 'stationary',
    entryEffect: 'fade',
    startTime: 0,
    endTime: Math.max(1, cursor),
  };
}

function buildDriveTogetherPreset(sketchStyle: SketchStyleMode): StudioFlowActor[] {
  const carId = uid('veh');
  const driverId = uid('drv');
  const seat = getVehicleSeatProfile('sports-car');
  return [
    {
      id: carId,
      objectId: 'sports-car',
      name: 'Sports Car',
      urduName: 'اسپورٹس کار',
      x: 0.22,
      y: 0.64,
      scale: 1.45,
      flipX: false,
      strokeColor: '#F8FAFC',
      accentColor: '#F43F5E',
      sketchStyle,
      renderStyle: 'stickman',
      steps: [
        {
          id: uid('st'),
          action: 'standing',
          expression: 'smile',
          motionPreset: 'move-right',
          stepDistance: 0.54,
          duration: 3.5,
        },
        {
          id: uid('st'),
          action: 'standing',
          expression: 'happy',
          motionPreset: 'move-left',
          stepDistance: 0.54,
          duration: 3.5,
        },
      ],
    },
    {
      id: driverId,
      objectId: 'stickman-med-standing',
      name: 'Driver Stickman',
      urduName: 'ڈرائیور اسٹک مین',
      x: 0.22,
      y: 0.64,
      scale: 1.1,
      flipX: false,
      strokeColor: '#F8FAFC',
      accentColor: '#FFFFFF',
      sketchStyle,
      renderStyle: 'stickman',
      pairedVehicleActorId: carId,
      seatOffsetX: seat.offsetX,
      seatOffsetY: seat.offsetY,
      driverScale: seat.driverScale,
      steps: [
        {
          id: uid('st'),
          action: 'driving',
          secondaryAction: 'waving',
          expression: 'happy',
          motionPreset: 'move-right',
          duration: 3.5,
        },
        {
          id: uid('st'),
          action: 'driving',
          secondaryAction: 'talking',
          expression: 'wink',
          motionPreset: 'move-left',
          duration: 3.5,
        },
      ],
    },
  ];
}

function buildHelicopterPilotPreset(sketchStyle: SketchStyleMode): StudioFlowActor[] {
  const heliId = uid('veh');
  const pilotId = uid('drv');
  const seat = getVehicleSeatProfile('helicopter');
  return [
    {
      id: heliId,
      objectId: 'helicopter',
      name: 'Helicopter',
      urduName: 'ہیلی کاپٹر',
      x: 0.22,
      y: 0.62,
      scale: 1.45,
      flipX: false,
      strokeColor: '#F8FAFC',
      accentColor: '#22D3EE',
      sketchStyle,
      renderStyle: 'stickman',
      steps: [
        {
          id: uid('st'),
          action: 'standing',
          expression: 'smile',
          motionPreset: 'float-up',
          stepDistance: 0.26,
          duration: 2.5,
        },
        {
          id: uid('st'),
          action: 'standing',
          expression: 'happy',
          motionPreset: 'move-right',
          stepDistance: 0.52,
          duration: 4.0,
        },
      ],
    },
    {
      id: pilotId,
      objectId: 'stickman-med-standing',
      name: 'Pilot Stickman',
      urduName: 'پائلٹ اسٹک مین',
      x: 0.5,
      y: 0.44,
      scale: 1.0,
      flipX: false,
      strokeColor: '#F8FAFC',
      accentColor: '#FFFFFF',
      sketchStyle,
      renderStyle: 'stickman',
      pairedVehicleActorId: heliId,
      seatOffsetX: seat.offsetX,
      seatOffsetY: seat.offsetY,
      driverScale: seat.driverScale,
      steps: [
        {
          id: uid('st'),
          action: 'driving',
          expression: 'serious',
          motionPreset: 'float-up',
          duration: 2.5,
        },
        {
          id: uid('st'),
          action: 'driving',
          secondaryAction: 'waving',
          expression: 'happy',
          motionPreset: 'move-right',
          duration: 4.0,
        },
      ],
    },
  ];
}

function buildDuoRacePreset(sketchStyle: SketchStyleMode): StudioFlowActor[] {
  const carId = uid('veh');
  const carDriverId = uid('drv');
  const bikeId = uid('veh');
  const bikeRiderId = uid('drv');
  const carSeat = getVehicleSeatProfile('car-sedan');
  const bikeSeat = getVehicleSeatProfile('sport-bike');
  return [
    {
      id: carId,
      objectId: 'car-sedan',
      name: 'Sedan Car',
      urduName: 'سیڈان کار',
      x: 0.48,
      y: 0.45,
      scale: 1.25,
      flipX: false,
      strokeColor: '#F8FAFC',
      accentColor: '#38BDF8',
      sketchStyle,
      renderStyle: 'stickman',
      steps: [
        {
          id: uid('st'),
          action: 'standing',
          expression: 'smile',
          motionPreset: 'move-right',
          duration: 6.0,
        },
      ],
    },
    {
      id: carDriverId,
      objectId: 'stickman-med-standing',
      name: 'Car Driver',
      urduName: 'کار ڈرائیور',
      x: 0.48,
      y: 0.45,
      scale: 1.0,
      flipX: false,
      strokeColor: '#F8FAFC',
      accentColor: '#FFFFFF',
      sketchStyle,
      renderStyle: 'stickman',
      pairedVehicleActorId: carId,
      seatOffsetX: carSeat.offsetX,
      seatOffsetY: carSeat.offsetY,
      driverScale: carSeat.driverScale,
      steps: [
        {
          id: uid('st'),
          action: 'driving',
          expression: 'happy',
          motionPreset: 'move-right',
          duration: 3.0,
        },
        {
          id: uid('st'),
          action: 'driving',
          secondaryAction: 'waving',
          expression: 'wink',
          motionPreset: 'move-right',
          duration: 3.0,
        },
      ],
    },
    {
      id: bikeId,
      objectId: 'sport-bike',
      name: 'Sport Bike',
      urduName: 'اسپورٹس بائیک',
      x: 0.52,
      y: 0.75,
      scale: 1.25,
      flipX: false,
      strokeColor: '#F8FAFC',
      accentColor: '#F43F5E',
      sketchStyle,
      renderStyle: 'stickman',
      steps: [
        {
          id: uid('st'),
          action: 'standing',
          expression: 'smile',
          motionPreset: 'move-right',
          duration: 6.0,
        },
      ],
    },
    {
      id: bikeRiderId,
      objectId: 'stickman-med-standing',
      name: 'Bike Rider',
      urduName: 'بائیک رائیڈر',
      x: 0.52,
      y: 0.75,
      scale: 1.0,
      flipX: false,
      strokeColor: '#F8FAFC',
      accentColor: '#FDE047',
      sketchStyle,
      renderStyle: 'realistic',
      pairedVehicleActorId: bikeId,
      seatOffsetX: bikeSeat.offsetX,
      seatOffsetY: bikeSeat.offsetY,
      driverScale: bikeSeat.driverScale,
      steps: [
        {
          id: uid('st'),
          action: 'driving',
          expression: 'serious',
          motionPreset: 'move-right',
          duration: 3.0,
        },
        {
          id: uid('st'),
          action: 'driving',
          secondaryAction: 'celebrating',
          expression: 'happy',
          motionPreset: 'move-right',
          duration: 3.0,
        },
      ],
    },
  ];
}

function buildMultiActionStoryPreset(sketchStyle: SketchStyleMode): StudioFlowActor[] {
  return [
    {
      id: uid('act'),
      objectId: 'stickman-med-standing',
      name: 'Lead Stickman',
      urduName: 'مرکزی اسٹک مین',
      x: 0.38,
      y: 0.58,
      scale: 1.35,
      flipX: false,
      strokeColor: '#F8FAFC',
      accentColor: '#FFFFFF',
      sketchStyle,
      renderStyle: 'stickman',
      steps: [
        {
          id: uid('st'),
          action: 'reading',
          secondaryAction: 'thinking',
          expression: 'thinking',
          motionPreset: 'stationary',
          duration: 2.0,
        },
        {
          id: uid('st'),
          action: 'walking',
          secondaryAction: 'talking',
          expression: 'smile',
          motionPreset: 'move-right',
          duration: 2.5,
        },
        {
          id: uid('st'),
          action: 'running',
          expression: 'serious',
          motionPreset: 'move-right',
          duration: 2.0,
        },
        {
          id: uid('st'),
          action: 'jumping',
          secondaryAction: 'celebrating',
          expression: 'happy',
          motionPreset: 'bounce-in',
          duration: 1.5,
        },
      ],
    },
    {
      id: uid('act'),
      objectId: 'stickman-fin-counting',
      name: 'Partner Stickman',
      urduName: 'ساتھی اسٹک مین',
      x: 0.68,
      y: 0.58,
      scale: 1.35,
      flipX: true,
      strokeColor: '#F8FAFC',
      accentColor: '#38BDF8',
      sketchStyle,
      renderStyle: 'realistic',
      steps: [
        {
          id: uid('st'),
          action: 'working',
          secondaryAction: 'thinking',
          expression: 'serious',
          motionPreset: 'stationary',
          duration: 2.5,
        },
        {
          id: uid('st'),
          action: 'fin_counting',
          expression: 'rich',
          motionPreset: 'stationary',
          duration: 2.5,
        },
        {
          id: uid('st'),
          action: 'celebrating',
          expression: 'happy',
          motionPreset: 'bounce-in',
          duration: 3.0,
        },
      ],
    },
  ];
}

export const MultiActionFlowStudio: React.FC<MultiActionFlowStudioProps> = ({
  canvasItems,
  selectedCanvasItem,
  defaultSketchStyle,
  actors: controlledActors,
  onChangeActors,
  selectedActorId: controlledSelectedActorId,
  onSelectActorId,
  selectedStepId: controlledSelectedStepId,
  onSelectStepId,
  onOpenFaceBodyStudio,
  onImportSelectedFromFaceBody,
  stageBackgroundUrl,
  onCommitFlowToCanvas,
  onReturnToStage,
}) => {
  const { isUrdu, t } = useLanguage();

  const [internalActors, setInternalActors] = useState<StudioFlowActor[]>(() =>
    createInitialFlowActors(defaultSketchStyle)
  );
  const [internalSelectedActorId, setInternalSelectedActorId] = useState<string>('');
  const [internalSelectedStepId, setInternalSelectedStepId] = useState<string>('');

  const actors = controlledActors ?? internalActors;
  const setActors: React.Dispatch<React.SetStateAction<StudioFlowActor[]>> =
    onChangeActors ?? setInternalActors;
  const selectedActorId = controlledSelectedActorId ?? internalSelectedActorId;
  const setSelectedActorId = onSelectActorId ?? setInternalSelectedActorId;
  const selectedStepId = controlledSelectedStepId ?? internalSelectedStepId;
  const setSelectedStepId = onSelectStepId ?? setInternalSelectedStepId;

  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [displayTime, setDisplayTime] = useState<number>(0);
  const [isFullPreviewOpen, setIsFullPreviewOpen] = useState<boolean>(false);
  const [previewSpeed, setPreviewSpeed] = useState<number>(1);
  const [actionFilter, setActionFilter] = useState<
    'all' | 'basic' | 'exercise' | 'finance'
  >('all');
  const [quickVehicleChoice, setQuickVehicleChoice] = useState<string>('sports-car');
  const [quickHumanChoice, setQuickHumanChoice] = useState<string>('stickman-med-standing');

  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fullPreviewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const bgImgRef = useRef<HTMLImageElement | null>(null);
  const playTimeRef = useRef<number>(0);

  // Preload active stage background image if provided so Full Storyboard Preview shows it too
  useEffect(() => {
    if (!stageBackgroundUrl) {
      bgImgRef.current = null;
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      bgImgRef.current = img;
    };
    img.src = stageBackgroundUrl;
  }, [stageBackgroundUrl]);

  // Keep valid actor & step selected
  const activeActor = useMemo(
    () => actors.find((a) => a.id === selectedActorId) || actors[0] || null,
    [actors, selectedActorId]
  );

  useEffect(() => {
    if (activeActor && activeActor.id !== selectedActorId) {
      setSelectedActorId(activeActor.id);
    }
  }, [activeActor, selectedActorId, setSelectedActorId]);

  const activeStep = useMemo(() => {
    if (!activeActor) return null;
    return (
      activeActor.steps.find((s) => s.id === selectedStepId) ||
      activeActor.steps[0] ||
      null
    );
  }, [activeActor, selectedStepId]);

  useEffect(() => {
    if (activeStep && activeStep.id !== selectedStepId) {
      setSelectedStepId(activeStep.id);
    }
  }, [activeStep, selectedStepId, setSelectedStepId]);

  // Precompute per-actor step timelines & total flow duration
  const actorTimelines = useMemo(() => {
    return actors.map((actor) => {
      let cursor = 0;
      const timedSteps = actor.steps.map((step, index) => {
        const start = Number(cursor.toFixed(2));
        const end = Number((cursor + step.duration).toFixed(2));
        cursor = end;
        return { ...step, index, start, end };
      });
      return {
        actor,
        timedSteps,
        totalDuration: Math.max(0.5, cursor),
      };
    });
  }, [actors]);

  const totalFlowDuration = useMemo(() => {
    if (actorTimelines.length === 0) return 4.0;
    return Math.max(1.0, ...actorTimelines.map((a) => a.totalDuration));
  }, [actorTimelines]);

  // Ref snapshot so the persistent 60 FPS preview canvas NEVER tears down
  const studioStateRef = useRef({
    actors,
    actorTimelines,
    totalFlowDuration,
    isPlaying,
    previewSpeed,
    isFullPreviewOpen,
    selectedActorId: activeActor?.id || '',
  });
  studioStateRef.current = {
    actors,
    actorTimelines,
    totalFlowDuration,
    isPlaying,
    previewSpeed,
    isFullPreviewOpen,
    selectedActorId: activeActor?.id || '',
  };

  // Single persistent 60 FPS preview engine driving BOTH mini canvas & Full Storyboard Preview modal!
  useEffect(() => {
    let rafId = 0;
    let lastNow = performance.now();
    let lastUiSync = lastNow;

    type LiveTf = {
      drawX: number;
      drawY: number;
      scaleX: number;
      scaleY: number;
      rotDeg: number;
      flipX: boolean;
      stepAction: StickmanAction;
      stepSecondary?: StickmanAction;
      stepExpr: StickmanExpression;
      activeMountVehicleId?: string;
    };

    const drawFlowScene = (
      ctx: CanvasRenderingContext2D,
      W: number,
      H: number,
      t: number,
      s: typeof studioStateRef.current,
      useStageBg: boolean
    ) => {
      const hdScale = W / 720;

      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#090E1A';
      ctx.fillRect(0, 0, W, H);

      // Optional stage background image in Full Storyboard Preview
      const bgImg = bgImgRef.current;
      if (useStageBg && bgImg && bgImg.naturalWidth > 0) {
        const imgAspect = bgImg.naturalWidth / bgImg.naturalHeight;
        const canAspect = W / H;
        let dw = W;
        let dh = H;
        let dx = 0;
        let dy = 0;
        if (imgAspect > canAspect) {
          dw = H * imgAspect;
          dx = (W - dw) / 2;
        } else {
          dh = W / imgAspect;
          dy = (H - dh) / 2;
        }
        ctx.save();
        ctx.globalAlpha = 0.85;
        ctx.drawImage(bgImg, dx, dy, dw, dh);
        ctx.restore();
      } else {
        // Subtle drafting grid
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
        ctx.lineWidth = Math.max(1, hdScale);
        const gridStep = 48 * hdScale;
        for (let gx = gridStep; gx < W; gx += gridStep) {
          ctx.beginPath();
          ctx.moveTo(gx, 0);
          ctx.lineTo(gx, H);
          ctx.stroke();
        }
        for (let gy = gridStep; gy < H; gy += gridStep) {
          ctx.beginPath();
          ctx.moveTo(0, gy);
          ctx.lineTo(W, gy);
          ctx.stroke();
        }

        // Subtle studio horizon floor line
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
        ctx.lineWidth = 1.5 * hdScale;
        ctx.beginPath();
        ctx.moveTo(40 * hdScale, H * 0.78);
        ctx.lineTo(W - 40 * hdScale, H * 0.78);
        ctx.stroke();
      }

      const timelineById = new Map(s.actorTimelines.map((e) => [e.actor.id, e]));

      // Helper to compute an actor's unmounted transform at ANY time `tAt` (cumulative chained multi-step!)
      const computeActorTfAt = (
        entry: (typeof s.actorTimelines)[number],
        tAt: number,
        allowVehicleLookup: boolean
      ): LiveTf => {
        const { actor, timedSteps } = entry;
        const curStep =
          timedSteps.find((st) => tAt >= st.start && tAt < st.end) ||
          timedSteps[timedSteps.length - 1];

        const baseScale = actor.scale * 0.92 * hdScale;

        if (timedSteps.length > 1) {
          const descriptors: ChainedStepDescriptor[] = timedSteps.map((st) => ({
            start: st.start,
            end: st.end,
            action: st.action,
            motionPreset: st.motionPreset,
            stepDistance: st.stepDistance,
            mountVehicleId: st.mountVehicleActorId || actor.pairedVehicleActorId,
          }));

          const chained = evaluateChainedStepTransform({
            originX: actor.x * W,
            originY: actor.y * H,
            baseFlipX: actor.flipX,
            steps: descriptors,
            currentTime: tAt,
            intrinsicTime: tAt,
            stageWidth: W,
            stageHeight: H,
            hdScale,
            isVehicle: isVehicleObjectId(actor.objectId),
            resolveVehiclePosAtTime: allowVehicleLookup
              ? (vehId, timeAt) => {
                  const vehEntry = timelineById.get(vehId);
                  if (!vehEntry || vehEntry.actor.id === actor.id) return null;
                  const vtf = computeActorTfAt(vehEntry, timeAt, false);
                  return { x: vtf.drawX, y: vtf.drawY, flipX: vtf.flipX };
                }
              : undefined,
          });

          return {
            drawX: chained.drawX,
            drawY: chained.drawY,
            scaleX: baseScale * chained.extraScaleX,
            scaleY: baseScale * chained.extraScaleY,
            rotDeg: chained.extraRotationDeg,
            flipX: chained.flipX,
            stepAction: curStep?.action || 'standing',
            stepSecondary: curStep?.secondaryAction,
            stepExpr: curStep?.expression || 'smile',
            activeMountVehicleId:
              curStep?.mountVehicleActorId || actor.pairedVehicleActorId,
          };
        }

        // Single-step actor: centered cruise path around (actor.x, actor.y)
        const stepDur = Math.max(0.2, curStep ? curStep.end - curStep.start : 2);
        const stepProg = curStep
          ? Math.max(0, Math.min(1, (tAt - curStep.start) / stepDur))
          : 0;

        let drawX = actor.x * W;
        let drawY = actor.y * H;
        let scaleX = baseScale;
        let scaleY = baseScale;
        let rotDeg = 0;
        let flipX = actor.flipX;
        const mp = curStep?.motionPreset || 'stationary';
        const span =
          (curStep?.stepDistance ??
            getDefaultStepDistance(mp, curStep?.action, isVehicleObjectId(actor.objectId)) *
              2.2) * W;

        if (mp === 'move-right') {
          const { pos, vel } = smoothCruiseCurve(stepProg);
          drawX = actor.x * W + (pos - 0.5) * Math.max(W * 0.44, span);
          drawY = actor.y * H + Math.sin(tAt * 4.8) * 1.1 * hdScale * vel;
          rotDeg = 1.2 * vel;
          flipX = false;
        } else if (mp === 'move-left') {
          const { pos, vel } = smoothCruiseCurve(stepProg);
          drawX = actor.x * W + (0.5 - pos) * Math.max(W * 0.44, span);
          drawY = actor.y * H + Math.sin(tAt * 4.8) * 1.1 * hdScale * vel;
          rotDeg = -1.2 * vel;
          flipX = true;
        } else if (mp === 'float-up') {
          const { pos, vel } = smoothCruiseCurve(stepProg);
          drawY = actor.y * H + (0.5 - pos) * (H * 0.34);
          drawX = actor.x * W + Math.sin(tAt * 2.2) * 8 * hdScale * vel;
          rotDeg = Math.cos(tAt * 2.2) * 2.2 * vel;
        } else if (mp === 'bounce-in') {
          const rawSin = Math.abs(Math.sin(tAt * 3.4));
          drawY = actor.y * H - Math.pow(rawSin, 0.78) * 24 * hdScale;
          const squash = Math.max(0, 1 - rawSin * 4.5);
          scaleX *= 1 + squash * 0.08;
          scaleY *= 1 - squash * 0.08;
        } else if (mp === 'orbit-pulse') {
          drawX = actor.x * W + Math.cos(tAt * 2.2) * 26 * hdScale;
          drawY = actor.y * H + Math.sin(tAt * 2.2) * 14 * hdScale;
          rotDeg = -Math.sin(tAt * 2.2) * 2.8;
        }

        return {
          drawX,
          drawY,
          scaleX,
          scaleY,
          rotDeg,
          flipX,
          stepAction: curStep?.action || 'standing',
          stepSecondary: curStep?.secondaryAction,
          stepExpr: curStep?.expression || 'smile',
          activeMountVehicleId:
            curStep?.mountVehicleActorId || actor.pairedVehicleActorId,
        };
      };

      const baseTransforms = new Map<string, LiveTf>();
      for (const entry of s.actorTimelines) {
        baseTransforms.set(entry.actor.id, computeActorTfAt(entry, t, true));
      }

      // Determine active mounted riders per vehicle at time `t` (whole-flow OR step-level boarding!)
      const activeMountMap = new Map<string, string>();
      for (const entry of s.actorTimelines) {
        const tf = baseTransforms.get(entry.actor.id);
        const vehId = tf?.activeMountVehicleId;
        if (vehId && timelineById.has(vehId) && vehId !== entry.actor.id) {
          activeMountMap.set(entry.actor.id, vehId);
        }
      }

      const drawSingleActor = (
        actor: StudioFlowActor,
        tf: LiveTf,
        clipBottomY?: number
      ) => {
        ctx.save();
        ctx.translate(tf.drawX, tf.drawY);
        ctx.rotate((tf.rotDeg * Math.PI) / 180);
        ctx.scale(tf.flipX ? -tf.scaleX : tf.scaleX, tf.scaleY);

        if (clipBottomY !== undefined) {
          ctx.beginPath();
          ctx.rect(-140, -160, 280, 160 + clipBottomY);
          ctx.clip();
        }

        draw2DMotionObject({
          ctx,
          objectId: actor.objectId,
          t,
          strokeColor: actor.strokeColor,
          accentColor: actor.accentColor,
          strokeWidth: 3,
          sketchStyle: actor.sketchStyle,
          faceExpression: tf.stepExpr,
          faceControls: actor.faceControls,
          stickmanBuild: actor.thickness,
          bodyAction: tf.stepAction,
          secondaryBodyAction: tf.stepSecondary,
          characterRenderStyle: actor.renderStyle,
          stickmanWardrobe: actor.wardrobe,
        });
        ctx.restore();
      };

      // Render unmounted actors (vehicles + on-foot characters), then immediately render mounted drivers inside each vehicle
      for (const entry of s.actorTimelines) {
        const { actor } = entry;
        if (activeMountMap.has(actor.id)) continue;
        const tf = baseTransforms.get(actor.id);
        if (!tf) continue;
        drawSingleActor(actor, tf);

        const mountedDrivers = s.actorTimelines.filter(
          (d) => activeMountMap.get(d.actor.id) === actor.id
        );
        for (const drvEntry of mountedDrivers) {
          const drv = drvEntry.actor;
          const drvTf = baseTransforms.get(drv.id);
          const seat = getVehicleSeatProfile(actor.objectId);
          const synced = computeMountedDriverTransform(
            {
              instanceId: actor.id,
              objectId: actor.objectId,
            } as CanvasSceneItem,
            {
              drawX: tf.drawX,
              drawY: tf.drawY,
              scaleX: tf.scaleX,
              scaleY: tf.scaleY,
              totalRotationDeg: tf.rotDeg,
              flipX: tf.flipX,
              alpha: 1,
              intrinsicTime: t,
              isWithinTimestamp: true,
            },
            {
              vehicleInstanceId: actor.id,
              offsetX: drv.seatOffsetX ?? seat.offsetX,
              offsetY: drv.seatOffsetY ?? seat.offsetY,
              driverScale: drv.driverScale ?? seat.driverScale,
              clipLowerBody: seat.clipLowerBody,
            }
          );

          drawSingleActor(
            drv,
            {
              drawX: synced.drawX,
              drawY: synced.drawY,
              scaleX: synced.scaleX,
              scaleY: synced.scaleY,
              rotDeg: synced.totalRotationDeg,
              flipX: synced.flipX,
              stepAction: drvTf?.stepAction || 'driving',
              stepSecondary: drvTf?.stepSecondary,
              stepExpr: drvTf?.stepExpr || 'happy',
            },
            synced.clipLowerBody ? synced.clipBottomY : undefined
          );
        }
      }
    };

    const renderLoop = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastNow) / 1000));
      lastNow = now;

      const s = studioStateRef.current;
      if (s.isPlaying) {
        let next = playTimeRef.current + dt * s.previewSpeed;
        if (next >= s.totalFlowDuration) next = 0;
        playTimeRef.current = next;
        if (now - lastUiSync >= 50) {
          lastUiSync = now;
          setDisplayTime(next);
        }
      }

      const t = playTimeRef.current;

      const miniCanvas = previewCanvasRef.current;
      if (miniCanvas) {
        const ctx = miniCanvas.getContext('2d');
        if (ctx) {
          drawFlowScene(ctx, miniCanvas.width, miniCanvas.height, t, s, false);
        }
      }

      if (s.isFullPreviewOpen) {
        const fullCanvas = fullPreviewCanvasRef.current;
        if (fullCanvas) {
          const fctx = fullCanvas.getContext('2d');
          if (fctx) {
            drawFlowScene(fctx, fullCanvas.width, fullCanvas.height, t, s, true);
          }
        }
      }

      rafId = requestAnimationFrame(renderLoop);
    };

    rafId = requestAnimationFrame(renderLoop);
    return () => cancelAnimationFrame(rafId);
  }, []);

  // Import existing canvas items into the Multi-Action Flow Studio
  const handleLoadFromCanvas = () => {
    if (canvasItems.length === 0) return;

    const idMap = new Map<string, string>();
    canvasItems.forEach((it) => idMap.set(it.instanceId, uid('imp')));

    const imported: StudioFlowActor[] = canvasItems.map((it) => {
      const cues = it.bodyActionCues || [];
      const steps: StudioFlowStep[] =
        cues.length > 0
          ? [...cues]
              .sort((a, b) => a.time - b.time)
              .map((c, idx, arr) => {
                const nextT =
                  idx < arr.length - 1 ? arr[idx + 1].time : it.endTime;
                const dur =
                  c.duration ??
                  Math.max(0.5, Number((nextT - c.time).toFixed(1)));
                return {
                  id: uid('st'),
                  action: c.action,
                  secondaryAction: c.secondaryAction,
                  expression: c.expression || it.faceExpression || 'smile',
                  motionPreset: c.motionPreset || it.motionPreset,
                  stepDistance: c.stepDistance,
                  mountVehicleActorId: c.mountVehicleInstanceId
                    ? idMap.get(c.mountVehicleInstanceId)
                    : undefined,
                  duration: dur,
                };
              })
          : [
              {
                id: uid('st'),
                action: it.bodyAction || (it.vehicleMount ? 'driving' : 'standing'),
                secondaryAction: it.secondaryBodyAction,
                expression: it.faceExpression || 'smile',
                motionPreset: it.motionPreset,
                duration: Math.max(
                  1.5,
                  Number((it.endTime - it.startTime).toFixed(1))
                ),
              },
            ];

      return {
        id: idMap.get(it.instanceId)!,
        sourceInstanceId: it.instanceId,
        objectId: it.objectId,
        name: it.label,
        urduName: it.urduLabel,
        x: it.x,
        y: it.y,
        scale: it.scale,
        flipX: it.flipX,
        strokeColor: it.strokeColor,
        accentColor: it.accentColor,
        sketchStyle: it.sketchStyle,
        renderStyle: it.characterRenderStyle || 'stickman',
        thickness: it.stickmanBuild,
        wardrobe: it.stickmanWardrobe ? { ...it.stickmanWardrobe } : undefined,
        faceControls: it.faceControls ? { ...it.faceControls } : undefined,
        pairedVehicleActorId: it.vehicleMount
          ? idMap.get(it.vehicleMount.vehicleInstanceId)
          : undefined,
        seatOffsetX: it.vehicleMount?.offsetX,
        seatOffsetY: it.vehicleMount?.offsetY,
        driverScale: it.vehicleMount?.driverScale,
        steps,
      };
    });

    setActors(imported);
    setSelectedActorId(imported[0]?.id || '');
    setSelectedStepId(imported[0]?.steps[0]?.id || '');
    playTimeRef.current = 0;
    setDisplayTime(0);
    setIsPlaying(true);
  };

  // Add a paired Vehicle + Driver duo with 1 click
  const handleAddVehicleDriverPair = () => {
    const vehMeta =
      QUICK_VEHICLES.find((v) => v.id === quickVehicleChoice) || QUICK_VEHICLES[0];
    const humMeta =
      QUICK_HUMANS.find((h) => h.id === quickHumanChoice) || QUICK_HUMANS[0];
    const seat = getVehicleSeatProfile(vehMeta.id);

    const vehId = uid('veh');
    const drvId = uid('drv');
    const laneY = Math.min(0.76, 0.44 + (actors.length % 3) * 0.14);

    const vehActor: StudioFlowActor = {
      id: vehId,
      objectId: vehMeta.id,
      name: vehMeta.label,
      urduName: vehMeta.urdu,
      x: 0.5,
      y: laneY,
      scale: 1.35,
      flipX: false,
      strokeColor: '#F8FAFC',
      accentColor: vehMeta.accent,
      sketchStyle: defaultSketchStyle,
      renderStyle: 'stickman',
      steps: [
        {
          id: uid('st'),
          action: 'standing',
          expression: 'smile',
          motionPreset: 'move-right',
          duration: DEFAULT_STEP_DURATION,
        },
      ],
    };

    const drvActor: StudioFlowActor = {
      id: drvId,
      objectId: humMeta.id,
      name: `${humMeta.label} (Driver)`,
      urduName: `${humMeta.urdu} (ڈرائیور)`,
      x: 0.5,
      y: laneY,
      scale: 1.0,
      flipX: false,
      strokeColor: '#F8FAFC',
      accentColor: humMeta.accent,
      sketchStyle: defaultSketchStyle,
      renderStyle: 'stickman',
      pairedVehicleActorId: vehId,
      seatOffsetX: seat.offsetX,
      seatOffsetY: seat.offsetY,
      driverScale: seat.driverScale,
      steps: [
        {
          id: uid('st'),
          action: 'driving',
          secondaryAction: 'waving',
          expression: 'happy',
          motionPreset: 'move-right',
          duration: DEFAULT_STEP_DURATION,
        },
      ],
    };

    setActors((prev) => [...prev, vehActor, drvActor]);
    setSelectedActorId(drvId);
    setSelectedStepId(drvActor.steps[0].id);
  };

  const handleAddSingleActor = (kind: 'human' | 'vehicle') => {
    if (kind === 'vehicle') {
      const vehMeta =
        QUICK_VEHICLES.find((v) => v.id === quickVehicleChoice) || QUICK_VEHICLES[0];
      const newActor: StudioFlowActor = {
        id: uid('veh'),
        objectId: vehMeta.id,
        name: vehMeta.label,
        urduName: vehMeta.urdu,
        x: 0.5,
        y: 0.65,
        scale: 1.35,
        flipX: false,
        strokeColor: '#F8FAFC',
        accentColor: vehMeta.accent,
        sketchStyle: defaultSketchStyle,
        renderStyle: 'stickman',
        steps: [
          {
            id: uid('st'),
            action: 'standing',
            expression: 'smile',
            motionPreset: 'move-right',
            duration: DEFAULT_STEP_DURATION,
          },
        ],
      };
      setActors((prev) => [...prev, newActor]);
      setSelectedActorId(newActor.id);
      setSelectedStepId(newActor.steps[0].id);
      return;
    }

    const humMeta =
      QUICK_HUMANS.find((h) => h.id === quickHumanChoice) || QUICK_HUMANS[0];
    const newActor: StudioFlowActor = {
      id: uid('act'),
      objectId: humMeta.id,
      name: humMeta.label,
      urduName: humMeta.urdu,
      x: Math.min(0.78, 0.3 + actors.length * 0.16),
      y: 0.58,
      scale: 1.3,
      flipX: false,
      strokeColor: '#F8FAFC',
      accentColor: humMeta.accent,
      sketchStyle: defaultSketchStyle,
      renderStyle: 'stickman',
      steps: [
        {
          id: uid('st'),
          action: 'walking',
          secondaryAction: 'talking',
          expression: 'smile',
          motionPreset: 'move-right',
          duration: DEFAULT_STEP_DURATION,
        },
        {
          id: uid('st'),
          action: 'celebrating',
          expression: 'happy',
          motionPreset: 'bounce-in',
          duration: DEFAULT_STEP_DURATION,
        },
      ],
    };
    setActors((prev) => [...prev, newActor]);
    setSelectedActorId(newActor.id);
    setSelectedStepId(newActor.steps[0].id);
  };

  const updateActor = (actorId: string, patch: Partial<StudioFlowActor>) => {
    setActors((prev) =>
      prev.map((a) => (a.id === actorId ? { ...a, ...patch } : a))
    );
  };

  const handleDeleteActor = (actorId: string) => {
    if (actors.length <= 1) return;
    setActors((prev) =>
      prev
        .filter((a) => a.id !== actorId)
        .map((a) =>
          a.pairedVehicleActorId === actorId
            ? { ...a, pairedVehicleActorId: undefined }
            : a
        )
    );
  };

  const handlePairActorWithVehicle = (
    driverActorId: string,
    vehicleActorId: string | undefined
  ) => {
    if (!vehicleActorId) {
      updateActor(driverActorId, { pairedVehicleActorId: undefined });
      return;
    }
    const targetVehicle = actors.find((a) => a.id === vehicleActorId);
    if (!targetVehicle) return;
    const seat = getVehicleSeatProfile(targetVehicle.objectId);
    setActors((prev) =>
      prev.map((a) => {
        if (a.id === driverActorId) {
          return {
            ...a,
            pairedVehicleActorId: vehicleActorId,
            seatOffsetX: seat.offsetX,
            seatOffsetY: seat.offsetY,
            driverScale: seat.driverScale,
            steps: a.steps.map((st, idx) =>
              idx === 0 ? { ...st, action: 'driving' } : st
            ),
          };
        }
        if (
          a.id === vehicleActorId &&
          a.steps.every((st) => st.motionPreset === 'stationary')
        ) {
          return {
            ...a,
            steps: a.steps.map((st) => ({ ...st, motionPreset: 'move-right' })),
          };
        }
        return a;
      })
    );
  };

  const handleAddStepToActiveActor = () => {
    if (!activeActor) return;
    const last = activeActor.steps[activeActor.steps.length - 1];
    const nextAction: StickmanAction = activeActor.pairedVehicleActorId
      ? 'driving'
      : last?.action === 'thinking'
        ? 'standing'
        : last?.action === 'standing'
          ? 'walking'
          : last?.action === 'walking'
            ? 'running'
            : last?.action === 'running'
              ? 'jumping'
              : 'talking';

    const newStep: StudioFlowStep = {
      id: uid('st'),
      action: nextAction,
      secondaryAction:
        nextAction === 'walking'
          ? 'talking'
          : nextAction === 'driving'
            ? 'waving'
            : undefined,
      expression: 'happy',
      motionPreset: last?.motionPreset || 'stationary',
      duration: DEFAULT_STEP_DURATION,
    };
    updateActor(activeActor.id, { steps: [...activeActor.steps, newStep] });
    setSelectedStepId(newStep.id);
  };

  const handleUpdateStep = (
    stepId: string,
    patch: Partial<StudioFlowStep>
  ) => {
    if (!activeActor) return;
    const normalizedPatch: Partial<StudioFlowStep> =
      patch.duration !== undefined
        ? { ...patch, duration: clampStepDuration(patch.duration) }
        : patch;
    updateActor(activeActor.id, {
      steps: activeActor.steps.map((s) =>
        s.id === stepId ? { ...s, ...normalizedPatch } : s
      ),
    });
  };

  const handleDuplicateStep = (step: StudioFlowStep) => {
    if (!activeActor) return;
    const copy: StudioFlowStep = { ...step, id: uid('st') };
    updateActor(activeActor.id, { steps: [...activeActor.steps, copy] });
    setSelectedStepId(copy.id);
  };

  const handleMoveStep = (index: number, dir: -1 | 1) => {
    if (!activeActor) return;
    const target = index + dir;
    if (target < 0 || target >= activeActor.steps.length) return;
    const next = [...activeActor.steps];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    updateActor(activeActor.id, { steps: next });
  };

  const handleDeleteStep = (stepId: string) => {
    if (!activeActor || activeActor.steps.length <= 1) return;
    const filtered = activeActor.steps.filter((s) => s.id !== stepId);
    updateActor(activeActor.id, { steps: filtered });
    if (selectedStepId === stepId) {
      setSelectedStepId(filtered[0].id);
    }
  };

  const vehicleActors = actors.filter((a) => isVehicleObjectId(a.objectId));
  const activeIsVehicle = activeActor
    ? isVehicleObjectId(activeActor.objectId)
    : false;
  const activeIsDriverCapable = activeActor
    ? isDriverCharacterObjectId(activeActor.objectId)
    : false;
  const activeIsStickman = activeActor
    ? isStickmanObjectId(activeActor.objectId)
    : false;

  const filteredActions = STICKMAN_BODY_ACTIONS.filter(
    (a) => actionFilter === 'all' || a.group === actionFilter
  );

  // SVG multi-track graph metrics
  const graphW = 760;
  const rowH = 40;
  const graphPadX = 124;
  const graphUsableW = graphW - graphPadX - 18;
  const graphH = Math.max(84, actorTimelines.length * rowH + 28);
  const needleX = graphPadX + (displayTime / totalFlowDuration) * graphUsableW;

  const catalogById = useMemo(
    () => new Map(MOTION_OBJECTS_CATALOG.map((o) => [o.id, o])),
    []
  );

  return (
    <div className="flex-1 min-h-0 flex flex-col bg-[#080C14] overflow-hidden">
      {/* Top Studio Control Bar */}
      <div className="px-4 py-2.5 border-b border-slate-800 bg-[#0B101D] flex items-center justify-between gap-3 flex-wrap shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <GitBranch className="w-4 h-4 text-amber-400 shrink-0" />
          <div className="flex items-center gap-2 text-xs min-w-0">
            <span className="font-semibold text-white whitespace-nowrap">
              {t('Multi-Action Flow Studio', 'ملٹیپل ایکشن فلو اسٹوڈیو')}
            </span>
            <span className="text-slate-600" aria-hidden="true">·</span>
            <span className="text-slate-400 font-mono tabular-nums whitespace-nowrap">
              {t(
                `${actors.length} Actors · ${totalFlowDuration.toFixed(1)}s`,
                `${actors.length} کردار · ${totalFlowDuration.toFixed(1)}s`
              )}
            </span>
          </div>
        </div>

        {/* Ready Storyboard Presets + Full Preview + Apply CTA */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            onClick={() => {
              const p = buildWalkRunDriveStoryboardPreset(defaultSketchStyle);
              setActors(p);
              setSelectedActorId(p[1].id);
              setSelectedStepId(p[1].steps[0].id);
              playTimeRef.current = 0;
              setDisplayTime(0);
              setIsPlaying(true);
            }}
            className="px-2.5 py-1 rounded bg-sky-950/80 hover:bg-sky-900 border border-sky-500/50 text-sky-200 text-[11px] font-semibold cursor-pointer whitespace-nowrap"
          >
            {t('Walk → Run → Drive Car', 'چلنا ← دوڑنا ← کار چلانا')}
          </button>
          <button
            onClick={() => {
              const p = buildDriveTogetherPreset(defaultSketchStyle);
              setActors(p);
              setSelectedActorId(p[1].id);
              setSelectedStepId(p[1].steps[0].id);
              playTimeRef.current = 0;
              setDisplayTime(0);
              setIsPlaying(true);
            }}
            className="px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-[11px] font-medium cursor-pointer whitespace-nowrap"
          >
            {t('Car + Driver', 'کار + ڈرائیور')}
          </button>
          <button
            onClick={() => {
              const p = buildHelicopterPilotPreset(defaultSketchStyle);
              setActors(p);
              setSelectedActorId(p[1].id);
              setSelectedStepId(p[1].steps[0].id);
              playTimeRef.current = 0;
              setDisplayTime(0);
              setIsPlaying(true);
            }}
            className="px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-[11px] font-medium cursor-pointer whitespace-nowrap"
          >
            {t('Helicopter Pilot', 'ہیلی کاپٹر پائلٹ')}
          </button>
          <button
            onClick={() => {
              const p = buildDuoRacePreset(defaultSketchStyle);
              setActors(p);
              setSelectedActorId(p[1].id);
              setSelectedStepId(p[1].steps[0].id);
              playTimeRef.current = 0;
              setDisplayTime(0);
              setIsPlaying(true);
            }}
            className="px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-[11px] font-medium cursor-pointer whitespace-nowrap"
          >
            {t('Car vs Bike Race', 'کار اور بائیک ریس')}
          </button>
          <button
            onClick={() => {
              const p = buildMultiActionStoryPreset(defaultSketchStyle);
              setActors(p);
              setSelectedActorId(p[0].id);
              setSelectedStepId(p[0].steps[0].id);
              playTimeRef.current = 0;
              setDisplayTime(0);
              setIsPlaying(true);
            }}
            className="px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-[11px] font-medium cursor-pointer whitespace-nowrap"
          >
            {t('Multi-Action Duo', 'ملٹی ایکشن جوڑی')}
          </button>

          {canvasItems.length > 0 && (
            <button
              onClick={handleLoadFromCanvas}
              className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-sky-200 text-[11px] font-medium cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3 h-3" />
              <span>{t('Load All Stage', 'پورا اسٹیج لوڈ کریں')}</span>
            </button>
          )}

          <button
            onClick={() => {
              setIsFullPreviewOpen(true);
              setIsPlaying(true);
            }}
            className="flex items-center gap-1 px-2.5 py-1 rounded bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-semibold cursor-pointer whitespace-nowrap"
          >
            <Maximize2 className="w-3 h-3" />
            <span>{t('Full Preview', 'پورا سین پریویو')}</span>
          </button>

          <button
            onClick={() => onCommitFlowToCanvas(actors, 'append')}
            className="flex items-center gap-1 px-3 py-1 rounded bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-[11px] font-semibold cursor-pointer whitespace-nowrap"
          >
            <Check className="w-3.5 h-3.5" />
            <span>{t('Add Flow to Main Canvas', 'مین کینوس پر ایڈ کریں')}</span>
          </button>

          <button
            onClick={() => onCommitFlowToCanvas(actors, 'replace')}
            className="px-2.5 py-1 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 text-[11px] font-semibold cursor-pointer whitespace-nowrap"
            title={t(
              'Replace Main Canvas with this complete Multi-Action Studio Flow',
              'مین کینوس کو اس پورے اسٹوڈیو فلو سے تبدیل کریں'
            )}
          >
            {t('Replace Stage', 'اسٹیج ری پلیس کریں')}
          </button>
        </div>
      </div>

      {/* Main Split Workspace: Left Preview + Actor Roster | Right Flow Graph + Step Studio Editor */}
      <div className="flex-1 min-h-0 flex flex-col xl:flex-row overflow-hidden">
        {/* LEFT COLUMN: Live Multi-Actor 60fps Preview & Actor / Vehicle+Driver Roster */}
        <div className="w-full xl:w-[410px] border-b xl:border-b-0 xl:border-r border-slate-800 bg-[#090D17] p-3.5 flex flex-col gap-3 overflow-y-auto shrink-0">
          {/* Live 16:9 Studio Canvas */}
          <div className="rounded-lg border border-slate-800 bg-slate-950 overflow-hidden">
            <canvas
              ref={previewCanvasRef}
              width={720}
              height={405}
              className="w-full aspect-video block"
            />
            {/* Transport Bar */}
            <div className="px-3 py-2 bg-[#0C1220] border-t border-slate-800 flex items-center gap-2">
              <button
                onClick={() => setIsPlaying((p) => !p)}
                className="px-2.5 py-1 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 text-[11px] font-semibold flex items-center gap-1 cursor-pointer shrink-0"
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-3 h-3" />
                    <span>{t('Pause', 'روکیں')}</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3 h-3" />
                    <span>{t('Play', 'چلائیں')}</span>
                  </>
                )}
              </button>
              <button
                onClick={() => {
                  playTimeRef.current = 0;
                  setDisplayTime(0);
                  setIsPlaying(true);
                }}
                className="p-1.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 cursor-pointer shrink-0"
                title={t('Restart Preview', 'شروع سے چلائیں')}
              >
                <RotateCcw className="w-3 h-3" />
              </button>
              <input
                type="range"
                min={0}
                max={totalFlowDuration}
                step={0.05}
                value={Math.min(displayTime, totalFlowDuration)}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setIsPlaying(false);
                  playTimeRef.current = val;
                  setDisplayTime(val);
                }}
                className="flex-1 accent-amber-400 cursor-pointer"
              />
              <span className="font-mono text-[11px] text-amber-300 tabular-nums shrink-0">
                {displayTime.toFixed(1)}s / {totalFlowDuration.toFixed(1)}s
              </span>
              <button
                onClick={() => {
                  setIsFullPreviewOpen(true);
                  setIsPlaying(true);
                }}
                className="p-1.5 rounded bg-indigo-600/80 hover:bg-indigo-500 text-white cursor-pointer shrink-0"
                title={t('Open Full Storyboard Preview', 'پورا اسٹوری بورڈ پریویو کھولیں')}
              >
                <Maximize2 className="w-3 h-3" />
              </button>
            </div>
          </div>

          {/* Add Actor / Vehicle+Driver Pair Creator */}
          <div className="p-3 rounded-lg bg-[#0D1322] border border-slate-800 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-white flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-sky-400" />
                <span>{t('Studio Actors & Vehicles', 'اسٹوڈیو کردار اور گاڑیاں')}</span>
              </span>
              <button
                onClick={onReturnToStage}
                className="text-[11px] text-slate-400 hover:text-white cursor-pointer"
              >
                {t('Back to Main Stage', 'مین کینوس پر واپس')}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              <select
                value={quickHumanChoice}
                onChange={(e) => setQuickHumanChoice(e.target.value)}
                className="px-2 py-1.5 rounded bg-slate-950 border border-slate-700 text-[11px] text-white cursor-pointer"
              >
                {QUICK_HUMANS.map((h) => (
                  <option key={h.id} value={h.id}>
                    {isUrdu ? h.urdu : h.label}
                  </option>
                ))}
              </select>
              <select
                value={quickVehicleChoice}
                onChange={(e) => setQuickVehicleChoice(e.target.value)}
                className="px-2 py-1.5 rounded bg-slate-950 border border-slate-700 text-[11px] text-white cursor-pointer"
              >
                {QUICK_VEHICLES.map((v) => (
                  <option key={v.id} value={v.id}>
                    {isUrdu ? v.urdu : v.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              <button
                onClick={handleAddVehicleDriverPair}
                className="col-span-3 py-1.5 px-2.5 rounded bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-amber-200 text-[11px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Car className="w-3.5 h-3.5 text-amber-400" />
                <span>
                  {t(
                    '+ Add Paired Vehicle & Driver (Drive Together)',
                    '+ گاڑی اور ڈرائیور اکٹھے ایڈ کریں (ساتھ چلائیں)'
                  )}
                </span>
              </button>
              <button
                onClick={() => handleAddSingleActor('human')}
                className="col-span-2 py-1.5 px-2 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-[11px] font-medium flex items-center justify-center gap-1 cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5 text-sky-400" />
                <span>{t('+ Add Character', '+ کردار ایڈ کریں')}</span>
              </button>
              <button
                onClick={() => handleAddSingleActor('vehicle')}
                className="py-1.5 px-2 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-[11px] font-medium flex items-center justify-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-emerald-400" />
                <span>{t('Vehicle', 'گاڑی')}</span>
              </button>
              {onImportSelectedFromFaceBody &&
                (selectedCanvasItem ||
                  canvasItems.some((c) => isStickmanObjectId(c.objectId))) && (
                  <button
                    onClick={onImportSelectedFromFaceBody}
                    className="col-span-3 py-1.5 px-2.5 rounded bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/50 text-sky-200 text-[11px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Smile className="w-3.5 h-3.5 text-sky-400" />
                    <span>
                      {t(
                        'Import Character from Face & Body Studio',
                        'فیس اور باڈی اسٹوڈیو سے کردار امپورٹ کریں'
                      )}
                    </span>
                  </button>
                )}
            </div>

            {/* Active Actor Roster List */}
            <div className="space-y-1.5 max-h-48 overflow-y-auto pr-0.5">
              {actors.map((actor) => {
                const isSel = activeActor?.id === actor.id;
                const pairedVeh = actor.pairedVehicleActorId
                  ? actors.find((v) => v.id === actor.pairedVehicleActorId)
                  : null;
                const totalSec = actor.steps.reduce((acc, s) => acc + s.duration, 0);
                return (
                  <div
                    key={actor.id}
                    onClick={() => {
                      setSelectedActorId(actor.id);
                      setSelectedStepId(actor.steps[0]?.id || '');
                    }}
                    className={`px-2.5 py-2 rounded-md border flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                      isSel
                        ? 'bg-amber-500/12 border-amber-400/70'
                        : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-white truncate">
                        {isUrdu ? actor.urduName : actor.name}
                      </div>
                      <div className="text-[10px] text-slate-400 flex items-center gap-1.5 font-mono tabular-nums">
                        <span>
                          {actor.steps.length} {t('steps', 'اسٹیپس')} · {totalSec.toFixed(1)}s
                        </span>
                        {pairedVeh && (
                          <>
                            <span>·</span>
                            <span className="text-emerald-400 font-sans truncate">
                              {t('Driving', 'چلا رہا ہے')}:{' '}
                              {isUrdu ? pairedVeh.urduName : pairedVeh.name}
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    {actors.length > 1 && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteActor(actor.id);
                        }}
                        className="p-1 rounded hover:bg-rose-600/80 text-slate-400 hover:text-white cursor-pointer shrink-0"
                        title={t('Remove Actor', 'کردار ہٹائیں')}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Selected Actor Vehicle Pairing & Appearance Controls */}
          {activeActor && (
            <div className="p-3 rounded-lg bg-[#0D1322] border border-slate-800 space-y-2.5">
              <div className="text-xs font-semibold text-slate-200 flex items-center justify-between">
                <span className="truncate">
                  {t('Selected:', 'منتخب:')}{' '}
                  {isUrdu ? activeActor.urduName : activeActor.name}
                </span>
                <span className="text-[10px] font-mono text-slate-400">
                  {activeIsVehicle
                    ? t('Vehicle', 'گاڑی')
                    : t('Character', 'کردار')}
                </span>
              </div>

              {/* Driver ↔ Vehicle Pairing Control right inside Studio */}
              {activeIsDriverCapable && vehicleActors.length > 0 && (
                <div className="space-y-1.5 pt-1 border-t border-slate-800/80">
                  <label className="text-[11px] font-medium text-emerald-300 flex items-center gap-1.5">
                    <Link2 className="w-3.5 h-3.5" />
                    <span>{t('Drive Vehicle Together', 'گاڑی کے ساتھ جوڑیں')}</span>
                  </label>
                  <div className="flex items-center gap-1.5">
                    <select
                      value={activeActor.pairedVehicleActorId || ''}
                      onChange={(e) =>
                        handlePairActorWithVehicle(
                          activeActor.id,
                          e.target.value || undefined
                        )
                      }
                      className="flex-1 px-2 py-1.5 rounded bg-slate-950 border border-emerald-500/40 text-xs text-white cursor-pointer"
                    >
                      <option value="">
                        {t('On Foot (Not Driving)', 'پیدل (بغیر گاڑی)')}
                      </option>
                      {vehicleActors.map((v) => (
                        <option key={v.id} value={v.id}>
                          {t('Drive:', 'چلائیں:')} {isUrdu ? v.urduName : v.name}
                        </option>
                      ))}
                    </select>
                    {activeActor.pairedVehicleActorId && (
                      <button
                        onClick={() =>
                          handlePairActorWithVehicle(activeActor.id, undefined)
                        }
                        className="p-1.5 rounded bg-slate-900 hover:bg-rose-900 border border-slate-700 text-slate-300 hover:text-white cursor-pointer"
                        title={t('Dismount Vehicle', 'گاڑی سے اتاریں')}
                      >
                        <Unlink2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Stickman / Realistic & Quick Wardrobe */}
              {activeIsStickman && (
                <div className="space-y-2 pt-1 border-t border-slate-800/80">
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      onClick={() =>
                        updateActor(activeActor.id, { renderStyle: 'stickman' })
                      }
                      className={`py-1 rounded text-[11px] font-semibold border cursor-pointer ${
                        activeActor.renderStyle === 'stickman'
                          ? 'bg-white text-slate-950 border-white'
                          : 'bg-slate-950 text-slate-300 border-slate-700'
                      }`}
                    >
                      {t('Stickman', 'اسٹک مین')}
                    </button>
                    <button
                      onClick={() =>
                        updateActor(activeActor.id, { renderStyle: 'realistic' })
                      }
                      className={`py-1 rounded text-[11px] font-semibold border cursor-pointer ${
                        activeActor.renderStyle === 'realistic'
                          ? 'bg-amber-500 text-slate-950 border-amber-300'
                          : 'bg-slate-950 text-slate-300 border-slate-700'
                      }`}
                    >
                      {t('Realistic Human', 'ریئلسٹک انسان')}
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-1">
                    {WARDROBE_QUICK_LOOKS.slice(0, 6).map((ql) => (
                      <button
                        key={ql.id}
                        onClick={() =>
                          updateActor(activeActor.id, {
                            wardrobe: {
                              ...(activeActor.wardrobe || {}),
                              ...ql.wardrobe,
                            },
                          })
                        }
                        className="px-1.5 py-1 rounded bg-slate-950 hover:bg-slate-800 border border-slate-800 text-[10px] text-slate-200 truncate cursor-pointer text-left"
                      >
                        {isUrdu ? ql.urdu : ql.label}
                      </button>
                    ))}
                  </div>

                  {onOpenFaceBodyStudio && (
                    <button
                      onClick={onOpenFaceBodyStudio}
                      className="w-full py-1.5 px-2.5 rounded bg-sky-600/25 hover:bg-sky-600/40 border border-sky-400/50 text-sky-200 text-[11px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Smile className="w-3.5 h-3.5 text-sky-400" />
                      <span>
                        {t(
                          'Live Edit Body, Eyes, Lips & Face →',
                          'باڈی، آنکھیں، ہونٹ اور فیس لائیو ایڈٹ کریں →'
                        )}
                      </span>
                    </button>
                  )}
                </div>
              )}

              {/* Position & Size Sliders */}
              {!activeActor.pairedVehicleActorId && (
                <div className="grid grid-cols-3 gap-2 pt-1 border-t border-slate-800/80 text-[10px] text-slate-400">
                  <label className="block">
                    <span className="font-mono tabular-nums">
                      X: {Math.round(activeActor.x * 100)}%
                    </span>
                    <input
                      type="range"
                      min={0.12}
                      max={0.88}
                      step={0.02}
                      value={activeActor.x}
                      onChange={(e) =>
                        updateActor(activeActor.id, { x: Number(e.target.value) })
                      }
                      className="w-full accent-sky-400 cursor-pointer"
                    />
                  </label>
                  <label className="block">
                    <span className="font-mono tabular-nums">
                      Y: {Math.round(activeActor.y * 100)}%
                    </span>
                    <input
                      type="range"
                      min={0.18}
                      max={0.86}
                      step={0.02}
                      value={activeActor.y}
                      onChange={(e) =>
                        updateActor(activeActor.id, { y: Number(e.target.value) })
                      }
                      className="w-full accent-sky-400 cursor-pointer"
                    />
                  </label>
                  <label className="block">
                    <span className="font-mono tabular-nums">
                      {t('Size', 'سائز')}: {activeActor.scale.toFixed(1)}x
                    </span>
                    <input
                      type="range"
                      min={0.5}
                      max={2.4}
                      step={0.1}
                      value={activeActor.scale}
                      onChange={(e) =>
                        updateActor(activeActor.id, {
                          scale: Number(e.target.value),
                        })
                      }
                      className="w-full accent-amber-400 cursor-pointer"
                    />
                  </label>
                </div>
              )}
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Multi-Track Visual Flow Graph + Step Sequence Chain + Step Action Studio */}
        <div className="flex-1 min-w-0 p-3.5 flex flex-col gap-3 overflow-y-auto">
          {/* 1. Multi-Actor Visual Flow Graph (Interactive SVG Timeline) */}
          <div className="rounded-lg bg-[#0D1322] border border-slate-800 p-3 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-sky-300 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5" />
                <span>
                  {t(
                    'Multi-Action Flow Graph (click track or timeline to scrub)',
                    'ملٹیپل ایکشن فلو گراف (کسی بھی حصے پر کلک کریں)'
                  )}
                </span>
              </span>
              <span className="text-[11px] text-slate-400 font-mono tabular-nums">
                0.0s → {totalFlowDuration.toFixed(1)}s
              </span>
            </div>

            <div className="w-full overflow-x-auto">
              <svg
                viewBox={`0 0 ${graphW} ${graphH}`}
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const relX = ((e.clientX - rect.left) / rect.width) * graphW;
                  const norm = Math.max(
                    0,
                    Math.min(1, (relX - graphPadX) / graphUsableW)
                  );
                  const targetT = Number((norm * totalFlowDuration).toFixed(2));
                  setIsPlaying(false);
                  playTimeRef.current = targetT;
                  setDisplayTime(targetT);
                }}
                className="w-full rounded bg-slate-950 border border-slate-800 cursor-pointer select-none"
                style={{ minHeight: `${Math.min(190, graphH)}px` }}
              >
                {/* Time Ruler Ticks */}
                {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
                  const tx = graphPadX + frac * graphUsableW;
                  const sec = (frac * totalFlowDuration).toFixed(1);
                  return (
                    <g key={frac}>
                      <line
                        x1={tx}
                        y1={16}
                        x2={tx}
                        y2={graphH - 4}
                        stroke="rgba(148,163,184,0.12)"
                        strokeDasharray="3 3"
                      />
                      <text
                        x={tx}
                        y={12}
                        textAnchor="middle"
                        fill="#64748B"
                        fontSize="9"
                        fontFamily="monospace"
                      >
                        {sec}s
                      </text>
                    </g>
                  );
                })}

                {/* Per-Actor Horizontal Flow Lanes */}
                {actorTimelines.map((entry, rowIdx) => {
                  const yTop = 22 + rowIdx * rowH;
                  const isRowSel = activeActor?.id === entry.actor.id;
                  const objMeta = catalogById.get(entry.actor.objectId);
                  const labelText = isUrdu
                    ? entry.actor.urduName || objMeta?.urduName || entry.actor.name
                    : entry.actor.name;

                  return (
                    <g key={entry.actor.id}>
                      {/* Lane Row Background */}
                      <rect
                        x={4}
                        y={yTop}
                        width={graphW - 8}
                        height={rowH - 6}
                        rx={5}
                        fill={isRowSel ? 'rgba(245,158,11,0.08)' : 'rgba(15,23,42,0.75)'}
                        stroke={isRowSel ? 'rgba(245,158,11,0.4)' : 'rgba(30,41,59,0.9)'}
                        strokeWidth={1}
                      />

                      {/* Actor Label on Left */}
                      <text
                        x={12}
                        y={yTop + 16}
                        fill={isRowSel ? '#FCD34D' : '#CBD5E1'}
                        fontSize="10"
                        fontWeight="600"
                      >
                        {labelText.slice(0, 15)}
                      </text>
                      {entry.actor.pairedVehicleActorId && (
                        <text
                          x={12}
                          y={yTop + 28}
                          fill="#34D399"
                          fontSize="8.5"
                        >
                          {t('↳ Paired Driver', '↳ ڈرائیور لنکڈ')}
                        </text>
                      )}

                      {/* Action Step Blocks */}
                      {entry.timedSteps.map((st) => {
                        const bx =
                          graphPadX + (st.start / totalFlowDuration) * graphUsableW;
                        const bw = Math.max(
                          14,
                          ((st.end - st.start) / totalFlowDuration) * graphUsableW - 3
                        );
                        const isStepSel = isRowSel && activeStep?.id === st.id;
                        const actMeta = STICKMAN_BODY_ACTIONS.find(
                          (a) => a.id === st.action
                        );
                        const moveMeta = MOVEMENT_OPTIONS.find(
                          (m) => m.id === st.motionPreset
                        );
                        const blockLabel = isVehicleObjectId(entry.actor.objectId)
                          ? isUrdu
                            ? moveMeta?.urdu || st.motionPreset
                            : moveMeta?.label || st.motionPreset
                          : isUrdu
                            ? actMeta?.urdu || st.action
                            : actMeta?.label || st.action;

                        return (
                          <g
                            key={st.id}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedActorId(entry.actor.id);
                              setSelectedStepId(st.id);
                              playTimeRef.current = st.start + 0.05;
                              setDisplayTime(st.start + 0.05);
                            }}
                          >
                            <rect
                              x={bx}
                              y={yTop + 4}
                              width={bw}
                              height={rowH - 14}
                              rx={4}
                              fill={
                                isStepSel
                                  ? '#F59E0B'
                                  : st.secondaryAction
                                    ? '#065F46'
                                    : '#1E293B'
                              }
                              stroke={
                                isStepSel
                                  ? '#FEF08A'
                                  : st.secondaryAction
                                    ? '#34D399'
                                    : '#475569'
                              }
                              strokeWidth={1.1}
                            />
                            <text
                              x={bx + 6}
                              y={yTop + 20}
                              fill={isStepSel ? '#0F172A' : '#F1F5F9'}
                              fontSize="9.5"
                              fontWeight="600"
                            >
                              {bw > 56
                                ? `${blockLabel}${st.secondaryAction ? ' +' : ''}`
                                : `${st.index + 1}`}
                            </text>
                          </g>
                        );
                      })}
                    </g>
                  );
                })}

                {/* Live Red Playhead Needle */}
                <line
                  x1={needleX}
                  y1={14}
                  x2={needleX}
                  y2={graphH - 2}
                  stroke="#F43F5E"
                  strokeWidth="2"
                />
                <circle cx={needleX} cy={14} r={3.5} fill="#F43F5E" />
              </svg>
            </div>
          </div>

          {/* 2. Connected Step Sequence Chain for Active Actor */}
          {activeActor && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-200">
                  {t('Action Flow Sequence:', 'ایکشن فلو سیکوینس:')}{' '}
                  <span className="text-amber-300">
                    {isUrdu ? activeActor.urduName : activeActor.name}
                  </span>
                </span>
                <button
                  onClick={handleAddStepToActiveActor}
                  className="px-2.5 py-1 rounded bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-[11px] flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{t('Add Next Step', 'اگلا اسٹیپ شامل کریں')}</span>
                </button>
              </div>

              <div className="flex items-stretch gap-2 overflow-x-auto pb-1">
                {activeActor.steps.map((st, idx) => {
                  const isSel = activeStep?.id === st.id;
                  const pMeta = STICKMAN_BODY_ACTIONS.find((a) => a.id === st.action);
                  const sMeta = st.secondaryAction
                    ? STICKMAN_BODY_ACTIONS.find((a) => a.id === st.secondaryAction)
                    : null;
                  const mMeta = MOVEMENT_OPTIONS.find((m) => m.id === st.motionPreset);
                  return (
                    <React.Fragment key={st.id}>
                      <div
                        onClick={() => setSelectedStepId(st.id)}
                        className={`min-w-[168px] max-w-[195px] rounded-lg p-2.5 border cursor-pointer shrink-0 flex flex-col justify-between gap-1.5 transition-colors ${
                          isSel
                            ? 'bg-amber-500/12 border-amber-400'
                            : 'bg-[#0D1322] border-slate-800 hover:border-slate-600'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1 text-[10px] font-mono tabular-nums">
                          <span className="font-semibold text-amber-300 shrink-0">
                            {t(`Step ${idx + 1}`, `اسٹیپ ${idx + 1}`)}
                          </span>
                          {/* Direct Inline Step Duration Control on Every Step Card */}
                          <div
                            onClick={(e) => e.stopPropagation()}
                            className="flex items-center gap-0.5 bg-slate-950 border border-slate-700/80 rounded px-0.5 py-0.5"
                            title={t(
                              'Change step duration (default 2.0s)',
                              'اسٹیپ کا دورانیہ تبدیل کریں (بائی ڈیفالٹ 2.0s)'
                            )}
                          >
                            <button
                              type="button"
                              onClick={() =>
                                handleUpdateStep(st.id, {
                                  duration: st.duration - 0.5,
                                })
                              }
                              className="w-4 h-4 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white flex items-center justify-center leading-none cursor-pointer"
                            >
                              −
                            </button>
                            <input
                              type="number"
                              min={0.2}
                              max={60}
                              step={0.5}
                              value={st.duration}
                              onFocus={() => setSelectedStepId(st.id)}
                              onChange={(e) => {
                                const parsed = parseFloat(e.target.value);
                                if (!Number.isNaN(parsed)) {
                                  handleUpdateStep(st.id, { duration: parsed });
                                }
                              }}
                              className="w-9 bg-transparent text-center text-[10px] font-mono text-amber-200 focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                            />
                            <span className="text-[9px] text-slate-400 pr-0.5">s</span>
                            <button
                              type="button"
                              onClick={() =>
                                handleUpdateStep(st.id, {
                                  duration: st.duration + 0.5,
                                })
                              }
                              className="w-4 h-4 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white flex items-center justify-center leading-none cursor-pointer"
                            >
                              +
                            </button>
                          </div>
                        </div>

                        <div className="space-y-0.5">
                          <div className="text-xs font-semibold text-white truncate">
                            {activeIsVehicle
                              ? isUrdu
                                ? mMeta?.urdu
                                : mMeta?.label
                              : `${pMeta?.emoji || ''} ${isUrdu ? pMeta?.urdu : pMeta?.label}`}
                          </div>
                          {!activeIsVehicle && sMeta && (
                            <div className="text-[10px] text-emerald-300 truncate">
                              + {sMeta.emoji} {isUrdu ? sMeta.urdu : sMeta.label}
                            </div>
                          )}
                          {st.mountVehicleActorId ? (
                            <div className="text-[10px] text-amber-300 font-medium truncate">
                              🚗{' '}
                              {(() => {
                                const veh = actors.find(
                                  (v) => v.id === st.mountVehicleActorId
                                );
                                return veh
                                  ? `${t('In', 'گاڑی میں:')} ${isUrdu ? veh.urduName : veh.name}`
                                  : t('In Vehicle', 'گاڑی میں');
                              })()}
                            </div>
                          ) : (
                            <div className="text-[10px] text-sky-300 truncate">
                              {isUrdu ? mMeta?.urdu : mMeta?.label}
                            </div>
                          )}
                        </div>

                        <div className="flex items-center justify-between pt-1.5 border-t border-slate-800">
                          <div className="flex items-center gap-0.5">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleMoveStep(idx, -1);
                              }}
                              disabled={idx === 0}
                              className="p-1 rounded bg-slate-900 disabled:opacity-30 text-slate-300 hover:text-white cursor-pointer"
                            >
                              <ArrowLeft className="w-3 h-3" />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleMoveStep(idx, 1);
                              }}
                              disabled={idx === activeActor.steps.length - 1}
                              className="p-1 rounded bg-slate-900 disabled:opacity-30 text-slate-300 hover:text-white cursor-pointer"
                            >
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          </div>

                          <div className="flex items-center gap-0.5">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDuplicateStep(st);
                              }}
                              className="p-1 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white cursor-pointer"
                              title={t('Duplicate Step', 'اسٹیپ کاپی کریں')}
                            >
                              <Copy className="w-3 h-3" />
                            </button>
                            {activeActor.steps.length > 1 && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteStep(st.id);
                                }}
                                className="p-1 rounded bg-slate-900 hover:bg-rose-600 text-slate-300 hover:text-white cursor-pointer"
                                title={t('Delete Step', 'اسٹیپ حذف کریں')}
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>

                      {idx < activeActor.steps.length - 1 && (
                        <div className="flex items-center text-slate-600 shrink-0">
                          <ArrowRight className="w-4 h-4" />
                        </div>
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3. Selected Step Full Action Studio Controls */}
          {activeActor && activeStep && (
            <div className="rounded-lg bg-[#0D1322] border border-slate-800 p-3.5 space-y-3">
              {/* Row A: Duration + Movement Path + Face Expression */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <div className="text-[11px] font-medium text-slate-300 flex items-center justify-between gap-2">
                    <span>
                      {t('Step Duration (Default 2s)', 'اسٹیپ کا دورانیہ (ڈیفالٹ 2s)')}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          handleUpdateStep(activeStep.id, {
                            duration: activeStep.duration - 0.5,
                          })
                        }
                        className="w-5 h-5 rounded bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs flex items-center justify-center cursor-pointer"
                        title={t('Decrease 0.5s', '0.5 سیکنڈ کم کریں')}
                      >
                        −
                      </button>
                      <input
                        type="number"
                        min={0.2}
                        max={60}
                        step={0.5}
                        value={activeStep.duration}
                        onChange={(e) => {
                          const parsed = parseFloat(e.target.value);
                          if (!Number.isNaN(parsed)) {
                            handleUpdateStep(activeStep.id, {
                              duration: parsed,
                            });
                          }
                        }}
                        className="w-14 px-1.5 py-0.5 rounded bg-slate-950 border border-amber-500/50 text-center font-mono text-xs text-amber-300 tabular-nums focus:outline-none focus:border-amber-400"
                      />
                      <span className="text-[10px] text-slate-400 font-mono">s</span>
                      <button
                        type="button"
                        onClick={() =>
                          handleUpdateStep(activeStep.id, {
                            duration: activeStep.duration + 0.5,
                          })
                        }
                        className="w-5 h-5 rounded bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs flex items-center justify-center cursor-pointer"
                        title={t('Increase 0.5s', '0.5 سیکنڈ بڑھائیں')}
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <input
                    type="range"
                    min={0.5}
                    max={15.0}
                    step={0.5}
                    value={Math.min(15, activeStep.duration)}
                    onChange={(e) =>
                      handleUpdateStep(activeStep.id, {
                        duration: Number(e.target.value),
                      })
                    }
                    className="w-full accent-amber-400 cursor-pointer"
                  />
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 5, 8].map((sec) => {
                      const isActive = Math.abs(activeStep.duration - sec) < 0.05;
                      return (
                        <button
                          key={sec}
                          type="button"
                          onClick={() =>
                            handleUpdateStep(activeStep.id, { duration: sec })
                          }
                          className={`flex-1 py-0.5 rounded text-[10px] font-mono tabular-nums border cursor-pointer transition-colors ${
                            isActive
                              ? 'bg-amber-500 text-slate-950 border-amber-300 font-semibold'
                              : 'bg-slate-950 hover:bg-slate-800 text-slate-300 border-slate-800'
                          }`}
                        >
                          {sec}s
                        </button>
                      );
                    })}
                  </div>
                </div>

                <label className="block space-y-1">
                  <span className="text-[11px] font-medium text-emerald-300 block">
                    {t('Stage Movement Path', 'اسٹیج موومنٹ')}
                  </span>
                  <select
                    value={activeStep.motionPreset}
                    disabled={
                      Boolean(activeActor.pairedVehicleActorId) ||
                      Boolean(activeStep.mountVehicleActorId)
                    }
                    onChange={(e) =>
                      handleUpdateStep(activeStep.id, {
                        motionPreset: e.target.value as MotionPreset,
                      })
                    }
                    className="w-full px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700 text-xs text-white disabled:opacity-50 cursor-pointer"
                  >
                    {MOVEMENT_OPTIONS.map((m) => (
                      <option key={m.id} value={m.id}>
                        {isUrdu ? m.urdu : m.label}
                      </option>
                    ))}
                  </select>
                </label>

                {!activeIsVehicle && (
                  <label className="block space-y-1">
                    <span className="text-[11px] font-medium text-sky-300 block">
                      {t('Face Expression', 'چہرے کا ایکسپریشن')}
                    </span>
                    <select
                      value={activeStep.expression}
                      onChange={(e) =>
                        handleUpdateStep(activeStep.id, {
                          expression: e.target.value as StickmanExpression,
                        })
                      }
                      className="w-full px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700 text-xs text-white cursor-pointer"
                    >
                      {STEP_EXPRESSIONS.map((exp) => (
                        <option key={exp.id} value={exp.id}>
                          {exp.emoji} {isUrdu ? exp.urdu : exp.label}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </div>

              {/* Row A2: Travel Distance (for continuous chained movement) + Per-Step Board Vehicle */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-slate-800/80">
                {(activeStep.motionPreset === 'move-right' ||
                  activeStep.motionPreset === 'move-left' ||
                  activeStep.motionPreset === 'float-up') &&
                  !activeActor.pairedVehicleActorId &&
                  !activeStep.mountVehicleActorId && (
                    <label className="block space-y-1">
                      <span className="text-[11px] font-medium text-cyan-300 flex items-center justify-between">
                        <span>
                          {t(
                            'Step Travel Distance (Continues From Previous Stop)',
                            'اسٹیپ کا فاصلہ (پچھلی جگہ سے آگے)'
                          )}
                        </span>
                        <span className="font-mono text-cyan-200 tabular-nums">
                          {Math.round(
                            (activeStep.stepDistance ??
                              getDefaultStepDistance(
                                activeStep.motionPreset,
                                activeStep.action,
                                activeIsVehicle
                              )) * 100
                          )}
                          %
                        </span>
                      </span>
                      <input
                        type="range"
                        min={0.08}
                        max={0.6}
                        step={0.02}
                        value={
                          activeStep.stepDistance ??
                          getDefaultStepDistance(
                            activeStep.motionPreset,
                            activeStep.action,
                            activeIsVehicle
                          )
                        }
                        onChange={(e) =>
                          handleUpdateStep(activeStep.id, {
                            stepDistance: Number(e.target.value),
                          })
                        }
                        className="w-full accent-cyan-400 cursor-pointer"
                      />
                    </label>
                  )}

                {activeIsDriverCapable &&
                  !activeActor.pairedVehicleActorId &&
                  vehicleActors.length > 0 && (
                    <label className="block space-y-1">
                      <span className="text-[11px] font-medium text-amber-300 flex items-center gap-1.5">
                        <Car className="w-3.5 h-3.5" />
                        <span>
                          {t(
                            'Board Vehicle in This Step (Storyboard)',
                            'اس اسٹیپ میں گاڑی میں بیٹھیں (اسٹوری بورڈ)'
                          )}
                        </span>
                      </span>
                      <select
                        value={activeStep.mountVehicleActorId || ''}
                        onChange={(e) => {
                          const vehId = e.target.value || undefined;
                          handleUpdateStep(activeStep.id, {
                            mountVehicleActorId: vehId,
                            action: vehId ? 'driving' : activeStep.action,
                          });
                        }}
                        className="w-full px-2.5 py-1.5 rounded bg-slate-950 border border-amber-500/40 text-xs text-white cursor-pointer"
                      >
                        <option value="">
                          {t('On Foot (Walk / Run Free)', 'پیدل (بغیر گاڑی)')}
                        </option>
                        {vehicleActors.map((v) => (
                          <option key={v.id} value={v.id}>
                            {t('Sit in & Drive:', 'بیٹھ کر چلائیں:')}{' '}
                            {isUrdu ? v.urduName : v.name}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
              </div>

              {/* Row B: Primary Body Action + 2-in-1 Simultaneous Combo (for Characters/Stickmen) */}
              {!activeIsVehicle && (
                <>
                  <div className="space-y-1.5 pt-2 border-t border-slate-800">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-[11px] font-semibold text-white">
                        {t('Primary Body Action', 'بنیادی باڈی ایکشن')}
                      </span>
                      <div className="flex items-center gap-1">
                        {(
                          [
                            { id: 'all', en: 'All', ur: 'تمام' },
                            { id: 'basic', en: 'Basic & Drive', ur: 'عام و ڈرائیونگ' },
                            { id: 'exercise', en: 'Exercise', ur: 'ورزش' },
                            { id: 'finance', en: 'Finance', ur: 'فنانس' },
                          ] as const
                        ).map((tab) => (
                          <button
                            key={tab.id}
                            onClick={() => setActionFilter(tab.id)}
                            className={`px-2 py-0.5 rounded text-[10px] font-medium cursor-pointer ${
                              actionFilter === tab.id
                                ? 'bg-sky-500 text-slate-950 font-semibold'
                                : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                            }`}
                          >
                            {t(tab.en, tab.ur)}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-1 max-h-36 overflow-y-auto pr-0.5">
                      {filteredActions.map((act) => {
                        const isPicked = activeStep.action === act.id;
                        return (
                          <button
                            key={act.id}
                            onClick={() =>
                              handleUpdateStep(activeStep.id, { action: act.id })
                            }
                            className={`px-2 py-1.5 rounded text-left text-[11px] border truncate cursor-pointer transition-colors ${
                              isPicked
                                ? 'bg-amber-500 text-slate-950 border-amber-300 font-semibold'
                                : 'bg-slate-950 hover:bg-slate-800 text-slate-200 border-slate-800'
                            }`}
                          >
                            {act.emoji} {isUrdu ? act.urdu : act.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Simultaneous 2-in-1 Combo Action Selector */}
                  <div className="space-y-1.5 pt-2 border-t border-slate-800">
                    <span className="text-[11px] font-semibold text-emerald-300 block">
                      {t(
                        '2-in-1 Simultaneous Combo (e.g. Drive + Wave, Walk + Talk, Read + Think)',
                        '2-in-1 کمبو ایکشن (مثلاً گاڑی چلانا + ہاتھ ہلانا، چلنا + بات کرنا، پڑھنا + سوچنا)'
                      )}
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {COMBO_OVERLAYS.map((ov) => {
                        const isPicked =
                          (ov.id === 'none' && !activeStep.secondaryAction) ||
                          activeStep.secondaryAction === ov.id;
                        return (
                          <button
                            key={ov.id}
                            onClick={() =>
                              handleUpdateStep(activeStep.id, {
                                secondaryAction:
                                  ov.id === 'none' ? undefined : ov.id,
                              })
                            }
                            className={`px-2.5 py-1 rounded text-[11px] border cursor-pointer transition-colors ${
                              isPicked
                                ? 'bg-emerald-500 text-slate-950 border-emerald-300 font-semibold'
                                : 'bg-slate-950 hover:bg-slate-800 text-slate-300 border-slate-800'
                            }`}
                          >
                            {ov.emoji} {isUrdu ? ov.urdu : ov.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Full-Frame Storyboard Preview Modal */}
      {isFullPreviewOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setIsFullPreviewOpen(false)}
        >
          <div
            className="w-full max-w-5xl rounded-xl border border-slate-700 bg-[#0A0F1C] overflow-hidden shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="px-4 py-2.5 border-b border-slate-800 bg-[#0D1322] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <GitBranch className="w-4 h-4 text-amber-400 shrink-0" />
                <span className="text-sm font-semibold text-white truncate">
                  {t('Full Storyboard Preview', 'پورا اسٹوری بورڈ پریویو')}
                </span>
                <span className="text-xs font-mono text-amber-300 tabular-nums whitespace-nowrap">
                  {displayTime.toFixed(1)}s / {totalFlowDuration.toFixed(1)}s
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => {
                    onCommitFlowToCanvas(actors, 'append');
                    setIsFullPreviewOpen(false);
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{t('Add to Main Canvas', 'مین کینوس پر ایڈ کریں')}</span>
                </button>
                <button
                  onClick={() => setIsFullPreviewOpen(false)}
                  className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                  title={t('Close Preview', 'پریویو بند کریں')}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Crisp Full 1280x720 Storyboard Canvas */}
            <div className="bg-slate-950 flex items-center justify-center">
              <canvas
                ref={fullPreviewCanvasRef}
                width={1280}
                height={720}
                className="w-full max-h-[68vh] aspect-video block object-contain"
              />
            </div>

            {/* Full Transport Controls */}
            <div className="px-4 py-3 border-t border-slate-800 bg-[#0D1322] flex items-center gap-3 flex-wrap">
              <button
                onClick={() => setIsPlaying((p) => !p)}
                className="px-3.5 py-1.5 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-3.5 h-3.5" />
                    <span>{t('Pause', 'روکیں')}</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" />
                    <span>{t('Play', 'چلائیں')}</span>
                  </>
                )}
              </button>

              <button
                onClick={() => {
                  playTimeRef.current = 0;
                  setDisplayTime(0);
                  setIsPlaying(true);
                }}
                className="px-2.5 py-1.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-medium flex items-center gap-1 cursor-pointer shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t('Restart', 'شروع سے')}</span>
              </button>

              <input
                type="range"
                min={0}
                max={totalFlowDuration}
                step={0.05}
                value={Math.min(displayTime, totalFlowDuration)}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setIsPlaying(false);
                  playTimeRef.current = val;
                  setDisplayTime(val);
                }}
                className="flex-1 min-w-[160px] accent-amber-400 cursor-pointer"
              />

              <div className="flex items-center gap-1 shrink-0">
                {[0.5, 1, 1.5].map((spd) => (
                  <button
                    key={spd}
                    onClick={() => setPreviewSpeed(spd)}
                    className={`px-2 py-1 rounded text-[11px] font-mono tabular-nums border cursor-pointer ${
                      previewSpeed === spd
                        ? 'bg-sky-500 text-slate-950 border-sky-300 font-semibold'
                        : 'bg-slate-900 text-slate-300 border-slate-700 hover:text-white'
                    }`}
                  >
                    {spd}x
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/** Helper to convert StudioFlowActor list into synchronized CanvasSceneItems */
export function buildCanvasItemsFromStudioFlow(
  actors: StudioFlowActor[],
  startingTrackIndex: number,
  startingTimeOffset: number,
  preserveSourceIds: boolean = false,
  existingIds?: Set<string>
): CanvasSceneItem[] {
  const catalogById = new Map(MOTION_OBJECTS_CATALOG.map((o) => [o.id, o]));
  const instanceIdByActorId = new Map<string, string>();
  const usedIds = new Set<string>(existingIds ? Array.from(existingIds) : []);

  actors.forEach((a, idx) => {
    let candidate =
      preserveSourceIds && a.sourceInstanceId && !usedIds.has(a.sourceInstanceId)
        ? a.sourceInstanceId
        : `flow-${a.objectId}-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 7)}`;
    while (usedIds.has(candidate)) {
      candidate = `flow-${a.objectId}-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 8)}`;
    }
    usedIds.add(candidate);
    instanceIdByActorId.set(a.id, candidate);
  });

  // Compute total duration of each vehicle so paired drivers inherit exact duration
  const durationByActorId = new Map<string, number>();
  actors.forEach((a) => {
    const dur = Math.max(
      1,
      Number(a.steps.reduce((acc, s) => acc + s.duration, 0).toFixed(2))
    );
    durationByActorId.set(a.id, dur);
  });

  return actors.map((actor, idx) => {
    const def = catalogById.get(actor.objectId);
    const pairedVehId = actor.pairedVehicleActorId
      ? instanceIdByActorId.get(actor.pairedVehicleActorId)
      : undefined;
    const pairedVehActor = actor.pairedVehicleActorId
      ? actors.find((a) => a.id === actor.pairedVehicleActorId)
      : undefined;

    const actorDur =
      pairedVehActor && durationByActorId.has(pairedVehActor.id)
        ? Math.max(
            durationByActorId.get(actor.id) || 2,
            durationByActorId.get(pairedVehActor.id) || 2
          )
        : durationByActorId.get(actor.id) || 4;

    const startTime = Number(startingTimeOffset.toFixed(2));
    const endTime = Number((startingTimeOffset + actorDur).toFixed(2));

    let cursor = startTime;
    const cues: StickmanBodyCue[] = actor.steps.map((st) => {
      const cue: StickmanBodyCue = {
        id: `cue-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        time: Number(cursor.toFixed(2)),
        duration: st.duration,
        action: st.action,
        secondaryAction: st.secondaryAction,
        expression: st.expression,
        motionPreset: st.motionPreset,
        stepDistance: st.stepDistance,
        mountVehicleInstanceId: st.mountVehicleActorId
          ? instanceIdByActorId.get(st.mountVehicleActorId)
          : undefined,
      };
      cursor += st.duration;
      return cue;
    });

    const firstStep = actor.steps[0];
    const seatProfile = pairedVehActor
      ? getVehicleSeatProfile(pairedVehActor.objectId)
      : null;

    return {
      instanceId: instanceIdByActorId.get(actor.id)!,
      objectId: actor.objectId,
      label: actor.name || def?.name || actor.objectId,
      urduLabel: actor.urduName || def?.urduName || actor.name,
      trackIndex: startingTrackIndex + idx,
      x: actor.x,
      y: actor.y,
      scale: actor.scale,
      rotation: 0,
      flipX: actor.flipX,
      strokeColor: actor.strokeColor,
      accentColor: actor.accentColor,
      strokeWidth: 3.1,
      sketchStyle: actor.sketchStyle,
      faceExpression: firstStep?.expression || 'smile',
      faceControls: actor.faceControls ? { ...actor.faceControls } : undefined,
      stickmanBuild: actor.thickness,
      bodyAction: firstStep?.action || (pairedVehId ? 'driving' : undefined),
      secondaryBodyAction: firstStep?.secondaryAction,
      bodyActionCues: cues,
      characterRenderStyle: actor.renderStyle,
      stickmanWardrobe: actor.wardrobe ? { ...actor.wardrobe } : undefined,
      animSpeed: 1.25,
      motionPreset: firstStep?.motionPreset || 'stationary',
      entryEffect: 'pop',
      vehicleMount:
        pairedVehId && seatProfile
          ? {
              vehicleInstanceId: pairedVehId,
              offsetX: actor.seatOffsetX ?? seatProfile.offsetX,
              offsetY: actor.seatOffsetY ?? seatProfile.offsetY,
              driverScale: actor.driverScale ?? seatProfile.driverScale,
              clipLowerBody: seatProfile.clipLowerBody,
            }
          : undefined,
      startTime,
      endTime,
    };
  });
}
