import { MotionPreset, StickmanAction } from '../types/studio';

/**
 * C²-continuous smooth cruise curve:
 * Gentle ease-in acceleration -> steady constant-speed cruise -> gentle ease-out stop.
 * Returns normalized position `pos` in [0, 1] and velocity envelope `vel` in [0, 1].
 */
export function smoothCruiseCurve(uRaw: number): { pos: number; vel: number } {
  const u = Math.max(0, Math.min(1, uRaw));
  const ramp = 0.14;
  const cruiseVel = 1 / (1 - ramp);

  if (u < ramp) {
    const r = u / ramp;
    const r2 = r * r;
    const pos = cruiseVel * ramp * (r2 * r - 0.5 * r2 * r2);
    const vel = 3 * r2 - 2 * r2 * r;
    return { pos: Math.max(0, Math.min(1, pos)), vel };
  }
  if (u > 1 - ramp) {
    const r = (1 - u) / ramp;
    const r2 = r * r;
    const pos = 1 - cruiseVel * ramp * (r2 * r - 0.5 * r2 * r2);
    const vel = 3 * r2 - 2 * r2 * r;
    return { pos: Math.max(0, Math.min(1, pos)), vel };
  }
  const pos = 0.5 * cruiseVel * ramp + (u - ramp) * cruiseVel;
  return { pos: Math.max(0, Math.min(1, pos)), vel: 1 };
}

/**
 * Smart default normalized travel distance per step when chaining multi-step storyboards.
 * Walking covers a moderate span, running covers more ground, vehicles cruise furthest.
 */
export function getDefaultStepDistance(
  motionPreset: MotionPreset,
  action?: StickmanAction,
  isVehicle: boolean = false
): number {
  if (motionPreset === 'move-right' || motionPreset === 'move-left') {
    if (isVehicle) return 0.28;
    if (action === 'running') return 0.24;
    if (action === 'walking') return 0.18;
    if (action === 'jumping') return 0.14;
    return 0.2;
  }
  if (motionPreset === 'float-up') {
    return 0.22;
  }
  return 0;
}

export interface ChainedStepDescriptor {
  start: number;
  end: number;
  action?: StickmanAction;
  motionPreset: MotionPreset;
  stepDistance?: number;
  mountVehicleId?: string;
}

export interface ChainedTransformResult {
  drawX: number;
  drawY: number;
  extraScaleX: number;
  extraScaleY: number;
  extraRotationDeg: number;
  flipX: boolean;
  activeStepIndex: number;
  activeMountVehicleId?: string;
  /** Accumulated anchor coordinate at the start of the active step */
  stepStartX: number;
  stepStartY: number;
}

export interface EvaluateChainedStepParams {
  originX: number;
  originY: number;
  baseFlipX: boolean;
  steps: ChainedStepDescriptor[];
  currentTime: number;
  intrinsicTime: number;
  stageWidth: number;
  stageHeight: number;
  hdScale: number;
  isVehicle?: boolean;
  /**
   * Optional lookup for where a mounted vehicle ends up at a given timestamp.
   * Ensures that when a character dismounts from a vehicle in a later step,
   * they continue seamlessly on foot from where the vehicle stopped!
   */
  resolveVehiclePosAtTime?: (
    vehicleId: string,
    time: number
  ) => { x: number; y: number; flipX: boolean } | null;
}

/**
 * Evaluates continuous, cumulative position across a multi-step storyboard sequence.
 * Step N+1 ALWAYS starts from the exact (x, y) where Step N ended — zero snap-back!
 */
export function evaluateChainedStepTransform(
  params: EvaluateChainedStepParams
): ChainedTransformResult {
  const {
    originX,
    originY,
    baseFlipX,
    steps,
    currentTime,
    intrinsicTime,
    stageWidth,
    stageHeight,
    hdScale,
    isVehicle = false,
    resolveVehiclePosAtTime,
  } = params;

  if (steps.length === 0) {
    return {
      drawX: originX,
      drawY: originY,
      extraScaleX: 1,
      extraScaleY: 1,
      extraRotationDeg: 0,
      flipX: baseFlipX,
      activeStepIndex: 0,
      stepStartX: originX,
      stepStartY: originY,
    };
  }

  // Locate active step index
  let activeIdx = 0;
  for (let i = 0; i < steps.length; i++) {
    if (currentTime >= steps[i].start - 0.001) {
      activeIdx = i;
    }
  }

  // Accumulate exact ending position of all completed prior steps [0 .. activeIdx - 1]
  let curX = originX;
  let curY = originY;
  let curFlipX = baseFlipX;

  for (let i = 0; i < activeIdx; i++) {
    const prev = steps[i];
    if (prev.mountVehicleId && resolveVehiclePosAtTime) {
      const vehEnd = resolveVehiclePosAtTime(prev.mountVehicleId, prev.end);
      if (vehEnd) {
        curX = vehEnd.x;
        curY = vehEnd.y;
        curFlipX = vehEnd.flipX;
        continue;
      }
    }

    const dist =
      prev.stepDistance ??
      getDefaultStepDistance(prev.motionPreset, prev.action, isVehicle);

    if (prev.motionPreset === 'move-right') {
      curX += dist * stageWidth;
      curFlipX = false;
    } else if (prev.motionPreset === 'move-left') {
      curX -= dist * stageWidth;
      curFlipX = true;
    } else if (prev.motionPreset === 'float-up') {
      curY -= dist * stageHeight;
    }
  }

  const activeStep = steps[activeIdx];
  const stepDur = Math.max(0.2, activeStep.end - activeStep.start);
  const progress = Math.max(
    0,
    Math.min(1, (currentTime - activeStep.start) / stepDur)
  );

  let drawX = curX;
  let drawY = curY;
  let extraScaleX = 1;
  let extraScaleY = 1;
  let extraRotationDeg = 0;
  let flipX = curFlipX;

  const mp = activeStep.motionPreset;
  const activeDist =
    activeStep.stepDistance ??
    getDefaultStepDistance(mp, activeStep.action, isVehicle);

  if (mp === 'move-right') {
    const { pos, vel } = smoothCruiseCurve(progress);
    drawX = curX + pos * activeDist * stageWidth;
    drawY = curY + Math.sin(intrinsicTime * 4.8) * 1.2 * hdScale * vel;
    extraRotationDeg = 1.2 * vel;
    flipX = false;
  } else if (mp === 'move-left') {
    const { pos, vel } = smoothCruiseCurve(progress);
    drawX = curX - pos * activeDist * stageWidth;
    drawY = curY + Math.sin(intrinsicTime * 4.8) * 1.2 * hdScale * vel;
    extraRotationDeg = -1.2 * vel;
    flipX = true;
  } else if (mp === 'float-up') {
    const { pos, vel } = smoothCruiseCurve(progress);
    drawY = curY - pos * activeDist * stageHeight;
    drawX = curX + Math.sin(intrinsicTime * 2.2) * 9 * hdScale * vel;
    extraRotationDeg = Math.cos(intrinsicTime * 2.2) * 2.2 * vel;
  } else if (mp === 'bounce-in') {
    const rawSin = Math.abs(Math.sin(intrinsicTime * 3.2));
    const arc = Math.pow(rawSin, 0.78);
    drawY = curY - arc * 24 * hdScale;
    const squash = Math.max(0, 1 - rawSin * 4.5);
    extraScaleX = 1 + squash * 0.08;
    extraScaleY = 1 - squash * 0.08;
  } else if (mp === 'orbit-pulse') {
    const orbitClock = intrinsicTime * 2.0;
    drawX = curX + Math.cos(orbitClock) * 24 * hdScale;
    drawY = curY + Math.sin(orbitClock) * 14 * hdScale;
    const breathe = 1 + Math.sin(orbitClock * 1.4) * 0.05;
    extraScaleX = breathe;
    extraScaleY = breathe;
    extraRotationDeg = -Math.sin(orbitClock) * 2.8;
  }

  return {
    drawX,
    drawY,
    extraScaleX,
    extraScaleY,
    extraRotationDeg,
    flipX,
    activeStepIndex: activeIdx,
    activeMountVehicleId: activeStep.mountVehicleId,
    stepStartX: curX,
    stepStartY: curY,
  };
}
