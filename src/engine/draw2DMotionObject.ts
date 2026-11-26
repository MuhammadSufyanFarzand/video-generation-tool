import {
  CharacterRenderStyle,
  SketchStyleMode,
  StickmanAction,
  StickmanExpression,
  StickmanFaceControls,
  StickmanThickness,
  StickmanWardrobe,
} from '../types/studio';
import { RenderParams, shadeHexColor } from './renderers/helpers';
import { renderVehicleObject } from './renderers/renderVehicles';
import { renderNatureObject } from './renderers/renderNature';
import { renderCharacterObject } from './renderers/renderCharacters';
import { renderTechIconObject } from './renderers/renderTechIcons';
import { renderTimeScienceObject } from './renderers/renderTimeScience';
import { renderHouseholdObject } from './renderers/renderHousehold';
import { renderSportsGameObject } from './renderers/renderSportsGames';
import { renderAbstractShapeObject } from './renderers/renderAbstractShapes';
import { renderCharacterPoseObject } from './renderers/renderCharacterPoses';
import { renderGeneticsExplainerObject } from './renderers/renderGeneticsExplainer';
import { renderVirologyAnatomyObject } from './renderers/renderVirologyAnatomy';
import { renderClinicalSymptomsObject } from './renderers/renderClinicalSymptoms';
import { renderPublicHealthWorldObject } from './renderers/renderPublicHealthWorld';
import { isStickmanObjectId, renderStickmanObject } from './renderers/renderStickmen';
import { renderFinanceBusinessObject } from './renderers/renderFinanceBusiness';
import { renderTechHistoryPeopleLocs } from './renderers/renderTechHistoryPeopleLocs';
import { renderTechHistoryHardwareProducts } from './renderers/renderTechHistoryHardwareProducts';
import { renderTechHistorySoftwareFinanceLogos } from './renderers/renderTechHistorySoftwareFinanceLogos';
import { renderTechHistoryMediaTimelinesConceptsBg } from './renderers/renderTechHistoryMediaTimelinesConceptsBg';
import { renderColaWarsPack1 } from './renderers/renderColaWarsPack1';
import { renderColaWarsPack2 } from './renderers/renderColaWarsPack2';
import { renderFurniturePack1 } from './renderers/renderFurniturePack1';
import { renderFurniturePack2 } from './renderers/renderFurniturePack2';

export interface DrawObjectOptions {
  ctx: CanvasRenderingContext2D;
  objectId: string;
  t: number;
  strokeColor: string;
  accentColor: string;
  strokeWidth?: number;
  sketchStyle?: SketchStyleMode;
  faceExpression?: StickmanExpression;
  faceControls?: StickmanFaceControls;
  stickmanBuild?: StickmanThickness;
  bodyAction?: StickmanAction;
  secondaryBodyAction?: StickmanAction;
  characterRenderStyle?: CharacterRenderStyle;
  stickmanWardrobe?: StickmanWardrobe;
}

/**
 * Renders 1,232 100% unique ultra-high-resolution 2D vector graphics, stickmen & character poses with transparent background
 * and intrinsic mechanical/organic animation.
 * In Colored mode, renders clean borderless multi-tone shaded vector graphics with studio lighting so adjacent or tiled
 * copies blend seamlessly without thick dark outer seam lines (while keeping Stickman outlines & No-Color outline mode crisp).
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
    faceExpression,
    faceControls,
    stickmanBuild,
    bodyAction,
    secondaryBodyAction,
    characterRenderStyle,
    stickmanWardrobe,
  } = opts;

  const t = Number.isFinite(rawTime) ? Math.max(0, rawTime) : 0;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const isOutlineOnly = sketchStyle === 'outline-only';
  const isColorFilled = !isOutlineOnly;
  const isDuotone = sketchStyle === 'duotone-ink';
  const isStickman = isStickmanObjectId(objectId);

  const effectiveLineWidth = isOutlineOnly ? strokeWidth : Math.max(1.6, strokeWidth * 0.65);
  ctx.lineWidth = effectiveLineWidth;

  const mainStroke = isOutlineOnly ? strokeColor : '#0F172A';
  const subStroke = isOutlineOnly ? strokeColor : shadeHexColor(accentColor, -32);
  const primaryFill = isOutlineOnly
    ? 'transparent'
    : isDuotone
      ? shadeHexColor(accentColor, -10)
      : accentColor;
  const softFill = isOutlineOnly
    ? 'transparent'
    : shadeHexColor(accentColor, -24);
  const glassFill = isOutlineOnly ? 'transparent' : '#7DD3FC';
  const warmHighlight = isOutlineOnly ? strokeColor : '#FACC15';

  // Studio 3D vertical sheen gradient for realistic depth on colored vector shapes
  const studioSheen = ctx.createLinearGradient(0, -52, 0, 52);
  studioSheen.addColorStop(0, 'rgba(255, 255, 255, 0.24)');
  studioSheen.addColorStop(0.45, 'rgba(255, 255, 255, 0.0)');
  studioSheen.addColorStop(1, 'rgba(15, 23, 42, 0.24)');

  const glassSheen = ctx.createLinearGradient(-30, -35, 30, 25);
  glassSheen.addColorStop(0, 'rgba(255, 255, 255, 0.55)');
  glassSheen.addColorStop(0.5, 'rgba(186, 230, 253, 0.15)');
  glassSheen.addColorStop(1, 'rgba(2, 132, 199, 0.25)');

  const fillAndStroke = (fillStyle?: string, strokeStyle?: string) => {
    const targetFill = fillStyle || primaryFill;

    if (isColorFilled) {
      ctx.fillStyle = targetFill;
      ctx.fill();

      if (targetFill !== 'transparent') {
        ctx.fillStyle = targetFill === glassFill ? glassSheen : studioSheen;
        ctx.fill();
      }

      // Skip outer dark border lines on filled colored elements so multiple copies join seamlessly with zero seam lines.
      // Only keep strokes for unfilled ring/frame shapes ('transparent') and Stickman characters.
      if (targetFill !== 'transparent' && !isStickman) {
        return;
      }
    }

    const resolvedStroke =
      !isOutlineOnly && (!strokeStyle || strokeStyle.toUpperCase() === '#F8FAFC')
        ? '#0F172A'
        : strokeStyle || mainStroke;
    ctx.strokeStyle = resolvedStroke;
    ctx.lineWidth = effectiveLineWidth;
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
    strokeWidth: effectiveLineWidth,
    isColorFilled,
    isOutlineOnly,
    sketchStyle,
    faceExpression,
    faceControls,
    stickmanBuild,
    bodyAction,
    secondaryBodyAction,
    characterRenderStyle,
    stickmanWardrobe,
    fillAndStroke,
  };

  // Delegate to the bespoke category renderers (1,232 unique ultra-high-res objects)
  const handled =
    renderFurniturePack1(objectId, params) ||
    renderFurniturePack2(objectId, params) ||
    renderColaWarsPack1(objectId, params) ||
    renderColaWarsPack2(objectId, params) ||
    renderTechHistoryPeopleLocs(objectId, params) ||
    renderTechHistoryHardwareProducts(objectId, params) ||
    renderTechHistorySoftwareFinanceLogos(objectId, params) ||
    renderTechHistoryMediaTimelinesConceptsBg(objectId, params) ||
    renderStickmanObject(objectId, params) ||
    renderFinanceBusinessObject(objectId, params) ||
    renderVirologyAnatomyObject(objectId, params) ||
    renderClinicalSymptomsObject(objectId, params) ||
    renderPublicHealthWorldObject(objectId, params) ||
    renderGeneticsExplainerObject(objectId, params) ||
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
    ctx.lineWidth = effectiveLineWidth;
    ctx.beginPath();
    ctx.arc(0, 0, 36, 0, Math.PI * 2);
    fillAndStroke();
  }

  ctx.restore();
}
