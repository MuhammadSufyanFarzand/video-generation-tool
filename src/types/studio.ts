export type AspectRatioPreset = '16:9' | '9:16' | '1:1';

export type ObjectCategory =
  | 'all'
  | 'furniture_pack'
  | 'cola_wars_pack'
  | 'stickman_studio'
  | 'tech_history_pack'
  | 'finance_business'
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

export type StickmanThickness = 'thin' | 'med' | 'thick';

export type CharacterRenderStyle = 'stickman' | 'realistic';

export type StickmanAction =
  | 'standing'
  | 'walking'
  | 'running'
  | 'driving'
  | 'waving'
  | 'sitting'
  | 'thinking'
  | 'pointing'
  | 'jumping'
  | 'sad'
  | 'celebrating'
  | 'speaking'
  | 'talking'
  | 'working'
  | 'fighting'
  | 'dancing'
  | 'sleeping'
  | 'carrying'
  | 'presenting'
  | 'reading'
  | 'laughing'
  | 'strong'
  | 'ex_pushups'
  | 'ex_squats'
  | 'ex_situps'
  | 'ex_jumpingjacks'
  | 'ex_plank'
  | 'ex_pullups'
  | 'ex_dumbbells'
  | 'ex_barbell'
  | 'ex_treadmill'
  | 'ex_jumprope'
  | 'ex_yoga'
  | 'ex_lunges'
  | 'ex_boxing'
  | 'ex_cycling'
  | 'fin_saving'
  | 'fin_counting'
  | 'fin_thinking'
  | 'fin_earning'
  | 'fin_investing'
  | 'fin_paying'
  | 'fin_moneybag'
  | 'fin_broke'
  | 'fin_rich'
  | 'fin_budgeting'
  | 'fin_vault'
  | 'fin_deal'
  | 'fin_bills'
  | 'fin_trading'
  | 'fin_debt'
  | 'fin_goal';

export interface StickmanBodyCue {
  id: string;
  time: number;
  duration?: number;
  action: StickmanAction;
  secondaryAction?: StickmanAction;
  expression?: StickmanExpression;
  motionPreset?: MotionPreset;
  /** Optional vehicle instanceId to board & drive during this specific storyboard step */
  mountVehicleInstanceId?: string;
  /** Optional normalized stage travel distance for moving steps (0.08 - 0.55) */
  stepDistance?: number;
}

export type StickmanExpression =
  | 'smile'
  | 'happy'
  | 'serious'
  | 'thinking'
  | 'sad'
  | 'angry'
  | 'surprised'
  | 'tired'
  | 'rich'
  | 'wink';

export interface StickmanExpressionCue {
  id: string;
  time: number;
  expression: StickmanExpression;
}

export interface StickmanCustomFaceConfig {
  /** Runtime blob: or data: URL of the active attached face image */
  imageUrl: string;
  /** Optional un-cutout original image URL so user can toggle Remove BG <-> Original */
  originalImageUrl?: string;
  /** Display filename of the attached face */
  name?: string;
  /** Whether smart background removal is currently active on this face */
  bgRemoved?: boolean;
  /** Scale multiplier relative to stickman head diameter (0.5 - 2.6, default 1.25) */
  scale: number;
  /** Horizontal alignment offset in local head coordinates (-24 to +24, default 0) */
  offsetX: number;
  /** Vertical alignment offset in local head coordinates (-24 to +24, default -1) */
  offsetY: number;
  /** Optional rotation alignment in degrees (-35 to +35, default 0) */
  rotationDeg?: number;
  /** Keep transparent PNG silhouette ('original') or crop cleanly to head oval ('oval') */
  maskShape?: 'original' | 'oval';
  /** Hide default stickman round circle so custom face sits naturally on neck (default true) */
  hideDefaultHead?: boolean;
  /** Render live animated eyes, lips, speaking mouth & expressions on top of custom face (default true) */
  showExpressionsOnFace?: boolean;
}

export type StickmanFaceView = 'front' | 'left' | 'right';

export interface StickmanFaceControls {
  /** Face viewing angle: 'front' (Two-Side full front face), 'left' (One-Side left profile), 'right' (One-Side right profile) */
  faceView?: StickmanFaceView;
  eyeScale?: number;
  mouthScale?: number;
  /** Horizontal shift for eyes/eyebrows (-18 to +18) for exact placement on any face */
  eyeOffsetX?: number;
  /** Vertical shift for eyes/eyebrows (-18 to +18) to align cleanly on custom attached faces */
  eyeOffsetY?: number;
  /** Horizontal eye spacing multiplier (0.65 to 1.6) to match narrow or wide custom faces */
  eyeSpacing?: number;
  /** Horizontal shift for mouth/lips (-18 to +18) for exact placement on any face */
  mouthOffsetX?: number;
  /** Vertical shift for mouth/lips (-18 to +18) to align cleanly on custom attached faces */
  mouthOffsetY?: number;
  headTiltDeg?: number;
  autoBlink?: boolean;
  cheekBlush?: boolean;
  sweatDrop?: boolean;
  cues?: StickmanExpressionCue[];
  /** Optional attached custom face image that moves & tilts natively with the stickman head */
  customFace?: StickmanCustomFaceConfig;
}

export type StickmanVarietyGroup = 'none' | 'gents' | 'ladies' | 'child' | 'old';

export type StickmanHairStyle =
  | 'none'
  // Gents
  | 'gents-short'
  | 'gents-spiky'
  | 'gents-pompadour'
  | 'gents-curly'
  | 'gents-cap'
  | 'gents-beard'
  | 'gents-uk-flatcap'
  | 'gents-us-cowboy-hat'
  // Ladies
  | 'ladies-long'
  | 'ladies-ponytail'
  | 'ladies-bob'
  | 'ladies-bun'
  | 'ladies-braids'
  | 'ladies-hijab'
  | 'ladies-paris-beret'
  // Child
  | 'child-boy-messy'
  | 'child-boy-cap'
  | 'child-girl-pigtails'
  | 'child-girl-headband'
  | 'child-curl'
  // Old Age
  | 'old-gents-silver'
  | 'old-gents-fedora'
  | 'old-ladies-bun'
  | 'old-ladies-curls';

export type StickmanClothStyle =
  | 'none'
  // Gents (Classic + European / UK / US)
  | 'gents-tshirt'
  | 'gents-suit'
  | 'gents-kurta'
  | 'gents-hoodie'
  | 'gents-gym'
  | 'gents-jacket'
  | 'gents-uk-trench'
  | 'gents-uk-tweed'
  | 'gents-euro-turtleneck'
  | 'gents-us-varsity'
  | 'gents-us-flannel'
  | 'gents-us-cowboy'
  | 'gents-euro-polo'
  // Ladies (Classic + European / UK / US)
  | 'ladies-dress'
  | 'ladies-gown'
  | 'ladies-kurti'
  | 'ladies-abaya'
  | 'ladies-blazer'
  | 'ladies-top-skirt'
  | 'ladies-euro-trench'
  | 'ladies-uk-tartan'
  | 'ladies-euro-sundress'
  | 'ladies-euro-chic'
  | 'ladies-us-denim'
  | 'ladies-us-athleisure'
  | 'ladies-euro-winter'
  // Child (Classic + European / UK / US)
  | 'child-overalls'
  | 'child-frock'
  | 'child-school'
  | 'child-romper'
  | 'child-superhero'
  | 'child-uk-prep'
  | 'child-us-hoodie'
  | 'child-euro-sailor'
  | 'child-euro-pinafore'
  | 'child-us-varsity'
  | 'child-winter-puffer'
  // Old Age (European / UK / US)
  | 'old-gents-cardigan'
  | 'old-gents-tweed'
  | 'old-gents-suspenders'
  | 'old-ladies-floral'
  | 'old-ladies-cardigan'
  | 'old-ladies-shawl';

export type StickmanShoeStyle =
  | 'none'
  // Gents
  | 'gents-sneakers'
  | 'gents-formal'
  | 'gents-boots'
  | 'gents-loafers'
  | 'gents-chelsea'
  | 'gents-cowboy-boots'
  // Ladies
  | 'ladies-heels'
  | 'ladies-flats'
  | 'ladies-sandals'
  | 'ladies-wedge-boots'
  | 'ladies-ankle-boots'
  // Child
  | 'child-velcro'
  | 'child-maryjane'
  | 'child-rainboots'
  | 'child-lightup'
  // Old Age
  | 'old-brogues'
  | 'old-comfort-shoes';

export type StickmanBodyType =
  | 'default'
  | 'thin'
  | 'bodybuilder'
  | 'fatty'
  | 'girl'
  | 'old'
  | 'child';

export type StickmanEyeStyle =
  | 'default'
  | 'round'
  | 'almond'
  | 'lashes'
  | 'sharp'
  | 'sleepy'
  | 'anime'
  | 'elder'
  | 'glasses'
  | 'sunglasses';

export type StickmanLipStyle =
  | 'default'
  | 'natural'
  | 'full'
  | 'lipstick'
  | 'soft-pink'
  | 'thin'
  | 'bold'
  | 'cute'
  | 'mustache'
  | 'beard-lips';

export interface StickmanWardrobe {
  hairStyle?: StickmanHairStyle;
  hairColor?: string;
  clothStyle?: StickmanClothStyle;
  clothColor?: string;
  clothSecondaryColor?: string;
  shoeStyle?: StickmanShoeStyle;
  shoeColor?: string;
  /** Distinct body silhouette / anatomy (Thin, Bodybuilder, Fatty, Girl, Old Age, Child) */
  bodyType?: StickmanBodyType;
  /** Distinct eye shape / style */
  eyeStyle?: StickmanEyeStyle;
  eyeColor?: string;
  /** Distinct lip / mouth style */
  lipStyle?: StickmanLipStyle;
  lipColor?: string;
}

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
  /** Optional custom face expression for Stickmen */
  faceExpression?: StickmanExpression;
  /** Fine facial controls & timed expression cues for Stickmen */
  faceControls?: StickmanFaceControls;
  /** Optional body thickness override for Stickmen */
  stickmanBuild?: StickmanThickness;
  /** Dynamic body motion / pose override for any Stickman (Run, Walk, Sit, Jump, etc.) */
  bodyAction?: StickmanAction;
  /** Simultaneous 2nd body action combined with primary (e.g. Read+Think, Walk+Talk) */
  secondaryBodyAction?: StickmanAction;
  /** Timeline keyframes to switch Stickman body motions at specific timestamps */
  bodyActionCues?: StickmanBodyCue[];
  /** Switch any Stickman between classic Stickman look and Realistic Human figure */
  characterRenderStyle?: CharacterRenderStyle;
  /** Independent per-stickman Hairstyle, Clothes, and Shoes (Gents, Ladies, Child varieties) */
  stickmanWardrobe?: StickmanWardrobe;
  /** Intrinsic animation speed multiplier (e.g. tire spin, clock hands) */
  animSpeed: number;
  /** Stage translation path over clip duration */
  motionPreset: MotionPreset;
  entryEffect: EntryExitEffect;
  /** Optional vehicle pairing link so this character sits in/on and drives a vehicle in locked sync */
  vehicleMount?: VehicleMountLink;
  /** Optional custom imported stock image element (PNG/WebP/SVG/JPG from linked local folder) */
  customImageUrl?: string;
  /** Natural aspect ratio (width / height) of customImageUrl so canvas never distorts it */
  customImageAspect?: number;
  /** Original filename from the user's linked element folder */
  customImageFileName?: string;
  /** Whether background removal was applied to this imported element */
  customImageBgRemoved?: boolean;
  /** Clip start timestamp in seconds */
  startTime: number;
  /** Clip end timestamp in seconds */
  endTime: number;
}

export interface VehicleMountLink {
  /** Instance ID of the target vehicle item on the stage */
  vehicleInstanceId: string;
  /** Local horizontal seat offset inside the vehicle coordinate system */
  offsetX?: number;
  /** Local vertical seat offset inside the vehicle coordinate system */
  offsetY?: number;
  /** Relative scale multiplier for the driver seated in the vehicle */
  driverScale?: number;
  /** Whether to clip the driver's lower body inside an enclosed cabin window */
  clipLowerBody?: boolean;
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

export interface VolumeKeyframe {
  id: string;
  /** Offset in seconds from the clip's startTime (0 = start of clip) */
  time: number;
  /** Volume level from 0.0 (0%) to 1.0 (100%) */
  volume: number;
}

export interface AudioClipItem {
  id: string;
  name: string;
  url: string;
  /** Timeline start timestamp in seconds */
  startTime: number;
  /** Timeline end timestamp in seconds */
  endTime: number;
  /** Offset inside the source audio file where this segment begins (seconds) */
  mediaOffset: number;
  /** Full natural duration of the source audio file (seconds) */
  sourceDuration: number;
  /** Waveform peak samples across the entire source audio file */
  waveformPeaks: number[];
  volume: number;
  muted?: boolean;
  isSynthesized?: boolean;
  /** Optional volume envelope automation keyframes (relative to startTime) */
  volumeKeyframes?: VolumeKeyframe[];
  /** Optional built-in SFX preset id for background voice / sound effects */
  sfxPresetId?: string;
}

export interface VideoClipItem {
  id: string;
  name: string;
  videoUrl: string;
  /** Timeline start timestamp in seconds */
  startTime: number;
  /** Timeline end timestamp in seconds */
  endTime: number;
  /** Offset inside the source video file where this segment begins (seconds) */
  mediaOffset: number;
  /** Full natural duration of the source video file (seconds) */
  sourceDuration: number;
  fitMode: BackgroundFitMode;
  opacity: number;
  volume: number;
  muted: boolean;
  /** Optional thumbnail preview data URL extracted from the video */
  thumbnailUrl?: string;
  /** Optional natural video dimensions */
  width?: number;
  height?: number;
  /** Optional decoded audio waveform peaks for the Video Audio timeline */
  audioWaveformPeaks?: number[];
  /** Time-based volume automation keyframes (relative to startTime) to duck/boost video voice */
  volumeKeyframes?: VolumeKeyframe[];
}

export interface CanvasBackgroundConfig {
  mode: 'transparent' | 'paper-white' | 'blueprint-dark' | 'warm-sketch' | 'grid-board';
  customColor: string;
  showSketchGrid: boolean;
}
