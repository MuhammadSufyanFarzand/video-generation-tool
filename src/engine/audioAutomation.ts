import { VolumeKeyframe } from '../types/studio';

/**
 * Evaluates a clip's effective volume (0..1) at a given global timeline timestamp,
 * smoothly interpolating between any user-placed volume keyframes (Up / Down automation).
 */
export function evaluateClipVolumeAtTime(
  clipStartTime: number,
  baseVolume: number,
  muted: boolean | undefined,
  keyframes: VolumeKeyframe[] | undefined,
  liveTime: number
): number {
  if (muted) return 0;
  const master = Math.max(0, Math.min(1, Number.isFinite(baseVolume) ? baseVolume : 1));
  if (!keyframes || keyframes.length === 0) {
    return master;
  }

  const sorted = [...keyframes].sort((a, b) => a.time - b.time);
  const localT = Math.max(0, liveTime - clipStartTime);

  if (localT <= sorted[0].time) {
    return Math.max(0, Math.min(1, sorted[0].volume * master));
  }
  const last = sorted[sorted.length - 1];
  if (localT >= last.time) {
    return Math.max(0, Math.min(1, last.volume * master));
  }

  for (let i = 0; i < sorted.length - 1; i++) {
    const a = sorted[i];
    const b = sorted[i + 1];
    if (localT >= a.time && localT <= b.time) {
      const span = b.time - a.time;
      const u = span > 0.0001 ? (localT - a.time) / span : 1;
      const interp = a.volume + (b.volume - a.volume) * u;
      return Math.max(0, Math.min(1, interp * master));
    }
  }

  return master;
}

/**
 * Evaluates raw envelope volume (0..1) ignoring master multiplier, for rendering the SVG curve.
 */
export function evaluateEnvelopeAtLocalTime(
  keyframes: VolumeKeyframe[] | undefined,
  localTime: number,
  fallbackVolume = 1
): number {
  if (!keyframes || keyframes.length === 0) {
    return Math.max(0, Math.min(1, fallbackVolume));
  }
  const sorted = [...keyframes].sort((a, b) => a.time - b.time);
  if (localTime <= sorted[0].time) return Math.max(0, Math.min(1, sorted[0].volume));
  const last = sorted[sorted.length - 1];
  if (localTime >= last.time) return Math.max(0, Math.min(1, last.volume));

  for (let i = 0; i < sorted.length - 1; i++) {
    const a = sorted[i];
    const b = sorted[i + 1];
    if (localTime >= a.time && localTime <= b.time) {
      const span = b.time - a.time;
      const u = span > 0.0001 ? (localTime - a.time) / span : 1;
      return Math.max(0, Math.min(1, a.volume + (b.volume - a.volume) * u));
    }
  }
  return Math.max(0, Math.min(1, fallbackVolume));
}

/**
 * Inserts or updates a volume keyframe at `localTime` (relative to clip startTime).
 * If `addTransitionRamp` is true, automatically places a smooth hold anchor slightly before
 * `localTime` so volume holds its previous level and ramps cleanly up or down right at the target time!
 */
export function upsertVolumeKeyframe(
  existing: VolumeKeyframe[] | undefined,
  localTime: number,
  targetVolume: number,
  clipDuration: number,
  addTransitionRamp = false
): VolumeKeyframe[] {
  const clampedTime = Number(
    Math.max(0, Math.min(Math.max(0.1, clipDuration), localTime)).toFixed(2)
  );
  const clampedVol = Number(Math.max(0, Math.min(1, targetVolume)).toFixed(2));
  const list = existing ? [...existing].sort((a, b) => a.time - b.time) : [];

  // Check if there is already a keyframe very close to clampedTime -> update it directly
  const nearIdx = list.findIndex((k) => Math.abs(k.time - clampedTime) <= 0.14);
  if (nearIdx >= 0) {
    list[nearIdx] = { ...list[nearIdx], time: clampedTime, volume: clampedVol };
    return list.sort((a, b) => a.time - b.time);
  }

  // Optional smooth ramp anchor right before clampedTime so Vol Down / Vol Up transitions smoothly
  if (addTransitionRamp && clampedTime > 0.35) {
    const rampStart = Number(Math.max(0, clampedTime - 0.35).toFixed(2));
    const hasPointInRamp = list.some(
      (k) => k.time >= rampStart - 0.1 && k.time < clampedTime
    );
    if (!hasPointInRamp) {
      const prevVol = evaluateEnvelopeAtLocalTime(list, rampStart, 1);
      if (Math.abs(prevVol - clampedVol) > 0.05) {
        list.push({
          id: `vkf-${Date.now()}-a-${Math.random().toString(36).slice(2, 5)}`,
          time: rampStart,
          volume: Number(prevVol.toFixed(2)),
        });
      }
    }
  }

  list.push({
    id: `vkf-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    time: clampedTime,
    volume: clampedVol,
  });

  return list.sort((a, b) => a.time - b.time);
}

/**
 * Splits a clip's volume keyframes cleanly when a video or audio clip is cut at `splitLocalTime`.
 */
export function splitVolumeKeyframes(
  keyframes: VolumeKeyframe[] | undefined,
  splitLocalTime: number
): {
  leftKeyframes?: VolumeKeyframe[];
  rightKeyframes?: VolumeKeyframe[];
} {
  if (!keyframes || keyframes.length === 0) {
    return { leftKeyframes: undefined, rightKeyframes: undefined };
  }

  const boundaryVol = Number(
    evaluateEnvelopeAtLocalTime(keyframes, splitLocalTime, 1).toFixed(2)
  );
  const sorted = [...keyframes].sort((a, b) => a.time - b.time);

  const leftRaw = sorted.filter((k) => k.time < splitLocalTime - 0.02);
  const rightRaw = sorted
    .filter((k) => k.time > splitLocalTime + 0.02)
    .map((k, idx) => ({
      ...k,
      id: `vkf-r-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
      time: Number((k.time - splitLocalTime).toFixed(2)),
    }));

  const leftKeyframes: VolumeKeyframe[] = [
    ...leftRaw,
    {
      id: `vkf-lb-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      time: Number(splitLocalTime.toFixed(2)),
      volume: boundaryVol,
    },
  ];

  const rightKeyframes: VolumeKeyframe[] = [
    {
      id: `vkf-rb-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      time: 0,
      volume: boundaryVol,
    },
    ...rightRaw,
  ];

  return { leftKeyframes, rightKeyframes };
}

/**
 * Removes a single volume keyframe by id and returns the remaining sorted keyframes.
 */
export function removeVolumeKeyframe(
  existing: VolumeKeyframe[] | undefined,
  keyframeId: string
): VolumeKeyframe[] {
  if (!existing || existing.length === 0) return [];
  return existing
    .filter((k) => k.id !== keyframeId)
    .sort((a, b) => a.time - b.time);
}
