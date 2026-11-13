import { SketchStyleMode } from '../types/studio';
import { RenderParams } from './renderers/helpers';
import { renderVehicleObject } from './renderers/renderVehicles';
import { renderNatureObject } from './renderers/renderNature';
import { renderCharacterObject } from './renderers/renderCharacters';
import { renderTechIconObject } from './renderers/renderTechIcons';
import { renderTimeScienceObject } from './renderers/renderTimeScience';
import { renderHouseholdObject } from './renderers/renderHousehold';
import { renderSportsGameObject } from './renderers/renderSportsGames';
import { renderAbstractShapeObject } from './renderers/renderAbstractShapes';
import { renderCharacterPoseObject } from './renderers/renderCharacterPoses';

export interface DrawObjectOptions {
  ctx: CanvasRenderingContext2D;
  objectId: string;
  t: number;
  strokeColor: string;
  accentColor: string;
  strokeWidth?: number;
  sketchStyle?: SketchStyleMode;
}

/**
 * Renders 655 100% unique 2D hand-drawn vector objects & character poses with transparent background
 * and intrinsic mechanical/organic animation (320 realistic character poses + 335 motion objects).
 * Zero duplicate shapes — every single objectId has its own bespoke renderer.
 */
export function draw2DMotionObject(opts: DrawObjectOptions): void {
  const {
    ctx,
    objectId,
    t: rawTime,
    strokeColor,
    accentColor,
    strokeWidth = 3,
    sketchStyle = 'color-filled',
  } = opts;

  const t = Number.isFinite(rawTime) ? Math.max(0, rawTime) : 0;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = strokeWidth;

  const isOutlineOnly = sketchStyle === 'outline-only';
  const isColorFilled = !isOutlineOnly;
  const isDuotone = sketchStyle === 'duotone-ink';

  const mainStroke = strokeColor;
  const subStroke = isOutlineOnly ? strokeColor : accentColor;
  const primaryFill = isOutlineOnly
    ? 'transparent'
    : isDuotone
      ? `${accentColor}44`
      : `${accentColor}CC`;
  const softFill = isOutlineOnly ? 'transparent' : `${accentColor}45`;
  const glassFill = isOutlineOnly ? 'transparent' : 'rgba(186, 230, 253, 0.55)';
  const warmHighlight = isOutlineOnly ? strokeColor : '#FACC15';

  const fillAndStroke = (fillStyle?: string, strokeStyle?: string) => {
    if (isColorFilled) {
      ctx.fillStyle = fillStyle || primaryFill;
      ctx.fill();
    }
    ctx.strokeStyle = strokeStyle || mainStroke;
    ctx.stroke();
  };

  const params: RenderParams = {
    ctx,
    t,
    mainStroke,
    subStroke,
    primaryFill,
    softFill,
    glassFill,
    warmHighlight,
    strokeWidth,
    isColorFilled,
    isOutlineOnly,
    sketchStyle,
    fillAndStroke,
  };

  // Delegate to the bespoke category renderers (320 character poses + 335 motion objects = 655 unique objects)
  const handled =
    renderCharacterPoseObject(objectId, params) ||
    renderVehicleObject(objectId, params) ||
    renderNatureObject(objectId, params) ||
    renderCharacterObject(objectId, params) ||
    renderTechIconObject(objectId, params) ||
    renderTimeScienceObject(objectId, params) ||
    renderHouseholdObject(objectId, params) ||
    renderSportsGameObject(objectId, params) ||
    renderAbstractShapeObject(objectId, params);

  if (!handled) {
    ctx.strokeStyle = mainStroke;
    ctx.lineWidth = strokeWidth;
    ctx.beginPath();
    ctx.arc(0, 0, 36, 0, Math.PI * 2);
    fillAndStroke();
  }

  ctx.restore();
}
