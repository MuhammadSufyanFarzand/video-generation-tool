export type AspectRatioPreset = '16:9' | '9:16' | '1:1';

export type ObjectCategory =
  | 'all'
  | 'virology_anatomy'
  | 'clinical_symptoms'
  | 'public_health_world'
  | 'genetics_explainer'
  | 'character_poses'
  | 'vehicles'
  | 'nature'
  | 'characters'
  | 'tech_icons'
  | 'time_science'
  | 'household'
  | 'sports_games'
  | 'abstract_shapes';

export type MotionPreset =
  | 'stationary'
  | 'move-right'
  | 'move-left'
  | 'float-up'
  | 'bounce-in'
  | 'orbit-pulse';

export type SketchStyleMode = 'color-filled' | 'outline-only' | 'duotone-ink';

export type EntryExitEffect = 'pop' | 'slide' | 'fade' | 'draw-sketch';

export interface MotionObjectDefinition {
  id: string;
  name: string;
  urduName: string;
  category: Exclude<ObjectCategory, 'all'>;
  poseSubgroup?: string;
  motionDescription: string;
  defaultStrokeColor: string;
  defaultAccentColor: string;
  defaultMotionPreset: MotionPreset;
  defaultScale: number;
  defaultDuration: number;
}

export interface CanvasSceneItem {
  instanceId: string;
  objectId: string;
  label: string;
  urduLabel: string;
  /** Timeline track row index (0 = Track 1, 1 = Track 2, etc.) so user chooses same line vs new line */
  trackIndex: number;
  /** Normalized X coordinate (0.0 to 1.0 of stage width) */
  x: number;
  /** Normalized Y coordinate (0.0 to 1.0 of stage height) */
  y: number;
  scale: number;
  rotation: number;
  flipX: boolean;
  strokeColor: string;
  accentColor: string;
  strokeWidth: number;
  /** 'color-filled' (کلر والے) | 'outline-only' (بغیر کلر ڈرائنگ) | 'duotone-ink' */
  sketchStyle: SketchStyleMode;
  /** Intrinsic animation speed multiplier (e.g. tire spin, clock hands) */
  animSpeed: number;
  /** Stage translation path over clip duration */
  motionPreset: MotionPreset;
  entryEffect: EntryExitEffect;
  /** Clip start timestamp in seconds */
  startTime: number;
  /** Clip end timestamp in seconds */
  endTime: number;
}

export type BackgroundFitMode = 'cover' | 'contain' | 'stretch';

export interface BackgroundClipItem {
  id: string;
  name: string;
  imageUrl: string;
  startTime: number;
  endTime: number;
  fitMode: BackgroundFitMode;
  opacity: number;
}

export type CameraMovePreset =
  | 'zoom-in'
  | 'zoom-out'
  | 'pan-right'
  | 'pan-left'
  | 'pan-up'
  | 'pan-down'
  | 'focus-left'
  | 'focus-right'
  | 'focus-object'
  | 'dutch-tilt'
  | 'handheld-shake';

export interface CameraClipItem {
  id: string;
  name: string;
  urduName: string;
  preset: CameraMovePreset;
  startTime: number;
  endTime: number;
  /** Intensity multiplier (0.5 to 2.5, default 1.2) */
  intensity: number;
  /** Normalized focus target X (0.0 to 1.0) */
  targetX: number;
  /** Normalized focus target Y (0.0 to 1.0) */
  targetY: number;
  /** Optional object instanceId to automatically track/follow */
  targetInstanceId?: string;
}

export interface AudioTrackData {
  name: string;
  url: string;
  duration: number;
  waveformPeaks: number[];
  volume: number;
  isSynthesized?: boolean;
}

export interface CanvasBackgroundConfig {
  mode: 'transparent' | 'paper-white' | 'blueprint-dark' | 'warm-sketch' | 'grid-board';
  customColor: string;
  showSketchGrid: boolean;
}
