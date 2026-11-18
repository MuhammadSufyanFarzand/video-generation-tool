import {
  StickmanClothStyle,
  StickmanHairStyle,
  StickmanShoeStyle,
  StickmanWardrobe,
} from '../../types/studio';
import { shadeHexColor } from './helpers';

export interface ResolvedWardrobe {
  hairStyle: StickmanHairStyle;
  hairCol: string;
  clothStyle: StickmanClothStyle;
  clothCol: string;
  clothSubCol: string;
  shoeStyle: StickmanShoeStyle;
  shoeCol: string;
  sleevesColored: boolean;
  legsColored: boolean;
}

const DEFAULT_CLOTH_COLORS: Record<
  StickmanClothStyle,
  { main: string; sub: string }
> = {
  none: { main: '#2563EB', sub: '#1E293B' },
  'gents-tshirt': { main: '#2563EB', sub: '#1D4ED8' },
  'gents-suit': { main: '#1E293B', sub: '#0F172A' },
  'gents-kurta': { main: '#F1F5F9', sub: '#E2E8F0' },
  'gents-hoodie': { main: '#10B981', sub: '#334155' },
  'gents-gym': { main: '#EF4444', sub: '#0F172A' },
  'gents-jacket': { main: '#78350F', sub: '#1E3A8A' },
  'ladies-dress': { main: '#EC4899', sub: '#BE185D' },
  'ladies-gown': { main: '#8B5CF6', sub: '#6D28D9' },
  'ladies-kurti': { main: '#14B8A6', sub: '#F43F5E' },
  'ladies-abaya': { main: '#312E81', sub: '#1E1B4B' },
  'ladies-blazer': { main: '#0284C7', sub: '#1E293B' },
  'ladies-top-skirt': { main: '#F472B6', sub: '#334155' },
  'child-overalls': { main: '#2563EB', sub: '#FACC15' },
  'child-frock': { main: '#F472B6', sub: '#FBBF24' },
  'child-school': { main: '#E2E8F0', sub: '#1E3A8A' },
  'child-romper': { main: '#38BDF8', sub: '#FDE047' },
  'child-superhero': { main: '#DC2626', sub: '#2563EB' },
};

const DEFAULT_SHOE_COLORS: Record<StickmanShoeStyle, string> = {
  none: '#0F172A',
  'gents-sneakers': '#2563EB',
  'gents-formal': '#1E293B',
  'gents-boots': '#78350F',
  'gents-loafers': '#92400E',
  'ladies-heels': '#E11D48',
  'ladies-flats': '#EC4899',
  'ladies-sandals': '#D97706',
  'ladies-wedge-boots': '#6D28D9',
  'child-velcro': '#10B981',
  'child-maryjane': '#F43F5E',
  'child-rainboots': '#FACC15',
  'child-lightup': '#06B6D4',
};

export function resolveWardrobeConfig(
  wardrobe: StickmanWardrobe | undefined,
  isRealistic: boolean,
  isOutlineOnly: boolean,
  primaryFill: string
): ResolvedWardrobe {
  const hairStyle: StickmanHairStyle =
    wardrobe?.hairStyle || (isRealistic ? 'gents-short' : 'none');
  const clothStyle: StickmanClothStyle =
    wardrobe?.clothStyle || (isRealistic ? 'gents-tshirt' : 'none');
  const shoeStyle: StickmanShoeStyle =
    wardrobe?.shoeStyle || (isRealistic ? 'gents-sneakers' : 'none');

  const hairFallback =
    hairStyle === 'ladies-hijab'
      ? '#EC4899'
      : hairStyle === 'gents-cap'
        ? '#2563EB'
        : hairStyle === 'child-boy-cap'
          ? '#F59E0B'
          : '#1E293B';
  const hairCol = isOutlineOnly
    ? 'transparent'
    : wardrobe?.hairColor || hairFallback;

  const clothDefaults = DEFAULT_CLOTH_COLORS[clothStyle] || DEFAULT_CLOTH_COLORS.none;
  const useCustomShirtFallback =
    isRealistic &&
    !wardrobe?.clothColor &&
    primaryFill &&
    primaryFill.toUpperCase() !== '#FFFFFF' &&
    primaryFill.toUpperCase() !== '#F8FAFC' &&
    clothStyle === 'gents-tshirt';

  const clothCol = isOutlineOnly
    ? 'transparent'
    : wardrobe?.clothColor || (useCustomShirtFallback ? primaryFill : clothDefaults.main);

  const clothSubCol = isOutlineOnly
    ? 'transparent'
    : wardrobe?.clothSecondaryColor || clothDefaults.sub;

  const shoeCol = isOutlineOnly
    ? 'transparent'
    : wardrobe?.shoeColor || DEFAULT_SHOE_COLORS[shoeStyle] || '#0F172A';

  const sleevelessOrBareArm =
    clothStyle === 'none' ||
    clothStyle === 'gents-gym' ||
    clothStyle === 'ladies-dress' ||
    clothStyle === 'ladies-gown' ||
    clothStyle === 'child-frock';

  const bareLegs =
    clothStyle === 'none' ||
    clothStyle === 'gents-gym' ||
    clothStyle === 'ladies-dress' ||
    clothStyle === 'ladies-top-skirt' ||
    clothStyle === 'child-frock' ||
    clothStyle === 'child-romper';

  return {
    hairStyle,
    hairCol,
    clothStyle,
    clothCol,
    clothSubCol,
    shoeStyle,
    shoeCol,
    sleevesColored: isRealistic || !sleevelessOrBareArm,
    legsColored: isRealistic || !bareLegs,
  };
}

/**
 * Draws the back layer of hair (long flowing hair, ponytail, pigtails, braids, hijab drape)
 * BEFORE the head circle so the face always renders cleanly on top.
 */
export function drawHairBackLayer(
  ctx: CanvasRenderingContext2D,
  hairStyle: StickmanHairStyle,
  hairCol: string,
  outlineCol: string,
  headR: number,
  t: number,
  isOutlineOnly: boolean,
  fillAndStroke: (fillStyle?: string, strokeStyle?: string) => void
): void {
  if (hairStyle === 'none') return;
  ctx.save();

  switch (hairStyle) {
    case 'ladies-long': {
      const sway = Math.sin(t * 3.2) * 1.8;
      ctx.beginPath();
      ctx.moveTo(-headR * 1.05, -2);
      ctx.quadraticCurveTo(-headR * 1.35, 16, -headR * 1.15 + sway, 32);
      ctx.quadraticCurveTo(0, 36, headR * 1.15 + sway, 32);
      ctx.quadraticCurveTo(headR * 1.35, 16, headR * 1.05, -2);
      ctx.arc(0, -2, headR * 1.08, 0, Math.PI, true);
      ctx.closePath();
      fillAndStroke(hairCol, outlineCol);
      break;
    }

    case 'ladies-bob': {
      ctx.beginPath();
      ctx.moveTo(-headR * 1.06, -4);
      ctx.quadraticCurveTo(-headR * 1.25, 10, -headR * 0.95, 18);
      ctx.lineTo(headR * 0.95, 18);
      ctx.quadraticCurveTo(headR * 1.25, 10, headR * 1.06, -4);
      ctx.arc(0, -4, headR * 1.08, 0, Math.PI, true);
      ctx.closePath();
      fillAndStroke(hairCol, outlineCol);
      break;
    }

    case 'ladies-ponytail': {
      const sway = Math.sin(t * 4.5) * 3;
      // Side sweeping ponytail behind right shoulder
      ctx.beginPath();
      ctx.moveTo(headR * 0.5, -headR * 0.85);
      ctx.quadraticCurveTo(headR * 1.75, -headR * 0.3, headR * 1.5 + sway, 18);
      ctx.quadraticCurveTo(headR * 1.05 + sway, 24, headR * 0.9, 10);
      ctx.quadraticCurveTo(headR * 1.15, -2, headR * 0.35, -headR * 0.6);
      ctx.closePath();
      fillAndStroke(hairCol, outlineCol);
      // Hair tie
      ctx.beginPath();
      ctx.arc(headR * 0.72, -headR * 0.65, 3.2, 0, Math.PI * 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#EC4899', outlineCol);
      break;
    }

    case 'ladies-braids': {
      for (const side of [-1, 1]) {
        const bx = side * (headR * 0.95);
        for (let b = 0; b < 3; b++) {
          ctx.beginPath();
          ctx.ellipse(bx + side * 1.5, 8 + b * 7.5, 4.2, 4.6, 0, 0, Math.PI * 2);
          fillAndStroke(hairCol, outlineCol);
        }
        ctx.beginPath();
        ctx.arc(bx + side * 1.5, 29, 2.8, 0, Math.PI * 2);
        fillAndStroke(isOutlineOnly ? 'transparent' : '#F43F5E', outlineCol);
      }
      break;
    }

    case 'ladies-hijab': {
      // Modest hijab outer hood & neck/chest drape
      ctx.beginPath();
      ctx.arc(0, -1, headR * 1.24, Math.PI * 0.85, Math.PI * 2.15);
      ctx.quadraticCurveTo(headR * 1.32, 16, headR * 0.85, 25);
      ctx.quadraticCurveTo(0, 30, -headR * 0.85, 25);
      ctx.quadraticCurveTo(-headR * 1.32, 16, -headR * 1.24, -1);
      ctx.closePath();
      fillAndStroke(hairCol, outlineCol);
      break;
    }

    case 'child-girl-pigtails': {
      const bounce = Math.sin(t * 5) * 2;
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(
          side * (headR * 1.22),
          -2 + bounce * 0.4,
          7.2,
          9.5,
          side * -0.35,
          0,
          Math.PI * 2
        );
        fillAndStroke(hairCol, outlineCol);
        // Cute Ribbon Bow
        ctx.beginPath();
        ctx.arc(side * (headR * 0.94), -9, 3.2, 0, Math.PI * 2);
        fillAndStroke(isOutlineOnly ? 'transparent' : '#F43F5E', outlineCol);
      }
      break;
    }

    case 'child-girl-headband': {
      ctx.beginPath();
      ctx.moveTo(-headR * 1.05, 0);
      ctx.quadraticCurveTo(-headR * 1.2, 14, -headR * 0.85, 22);
      ctx.lineTo(headR * 0.85, 22);
      ctx.quadraticCurveTo(headR * 1.2, 14, headR * 1.05, 0);
      ctx.arc(0, 0, headR * 1.05, 0, Math.PI, true);
      ctx.closePath();
      fillAndStroke(hairCol, outlineCol);
      break;
    }

    default:
      break;
  }

  ctx.restore();
}

/**
 * Draws the front layer of hair, bangs, caps, headbands, or beard
 * AFTER the head circle while keeping the face & expression 100% visible!
 */
export function drawHairFrontLayer(
  ctx: CanvasRenderingContext2D,
  hairStyle: StickmanHairStyle,
  hairCol: string,
  outlineCol: string,
  headR: number,
  isOutlineOnly: boolean,
  fillAndStroke: (fillStyle?: string, strokeStyle?: string) => void
): void {
  if (hairStyle === 'none') return;
  ctx.save();

  switch (hairStyle) {
    case 'gents-short': {
      ctx.beginPath();
      ctx.arc(0, -3.5, headR * 0.99, Math.PI * 0.95, Math.PI * 2.05);
      ctx.quadraticCurveTo(6, -10.5, -2, -11.5);
      ctx.quadraticCurveTo(-11, -12.5, -headR * 0.99, -3.5);
      fillAndStroke(hairCol, outlineCol);
      break;
    }

    case 'gents-spiky': {
      ctx.beginPath();
      ctx.moveTo(-headR * 0.94, -5);
      ctx.lineTo(-13, -18);
      ctx.lineTo(-7, -14);
      ctx.lineTo(-3, -24);
      ctx.lineTo(2, -15);
      ctx.lineTo(8, -23);
      ctx.lineTo(11, -14);
      ctx.lineTo(16, -17);
      ctx.lineTo(headR * 0.94, -5);
      ctx.quadraticCurveTo(4, -11.5, -headR * 0.94, -5);
      ctx.closePath();
      fillAndStroke(hairCol, outlineCol);
      break;
    }

    case 'gents-pompadour': {
      ctx.beginPath();
      ctx.moveTo(-headR * 0.95, -5);
      ctx.quadraticCurveTo(-15, -22, 3, -24);
      ctx.quadraticCurveTo(18, -24, headR * 0.96, -7);
      ctx.quadraticCurveTo(7, -11.5, -4, -10.5);
      ctx.quadraticCurveTo(-12, -10.5, -headR * 0.95, -5);
      ctx.closePath();
      fillAndStroke(hairCol, outlineCol);
      break;
    }

    case 'gents-curly': {
      const puffs: [number, number, number][] = [
        [-12, -11, 5.5],
        [-5, -16, 6.2],
        [4, -16.5, 6.2],
        [12, -11.5, 5.5],
        [0, -13, 5.8],
      ];
      for (const [px, py, pr] of puffs) {
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        fillAndStroke(hairCol, outlineCol);
      }
      break;
    }

    case 'gents-cap':
    case 'child-boy-cap': {
      const visorCol = isOutlineOnly
        ? 'transparent'
        : shadeHexColor(hairCol, -25);
      // Cap dome
      ctx.beginPath();
      ctx.arc(0, -4, headR * 1.03, Math.PI * 0.98, Math.PI * 2.02);
      ctx.closePath();
      fillAndStroke(hairCol, outlineCol);
      // Center seam button
      ctx.beginPath();
      ctx.arc(0, -headR * 1.08, 2.2, 0, Math.PI * 2);
      fillAndStroke(visorCol, outlineCol);
      // Cap visor peak
      ctx.beginPath();
      ctx.moveTo(-headR * 0.98, -4.5);
      ctx.quadraticCurveTo(4, -8.5, headR * 1.48, -3.5);
      ctx.quadraticCurveTo(8, -1.5, -headR * 0.98, -4.5);
      ctx.closePath();
      fillAndStroke(visorCol, outlineCol);
      if (hairStyle === 'child-boy-cap') {
        // Fun little kid propeller on top!
        ctx.beginPath();
        ctx.ellipse(0, -headR * 1.24, 8, 2, 0, 0, Math.PI * 2);
        fillAndStroke(isOutlineOnly ? 'transparent' : '#EF4444', outlineCol);
      }
      break;
    }

    case 'gents-beard': {
      // Hair crown
      ctx.beginPath();
      ctx.arc(0, -3.5, headR * 0.99, Math.PI * 0.95, Math.PI * 2.05);
      ctx.quadraticCurveTo(5, -11, -5, -11);
      ctx.closePath();
      fillAndStroke(hairCol, outlineCol);
      // Clean chin beard framing the mouth without hiding expressions
      ctx.beginPath();
      ctx.arc(0, 1.5, headR * 0.96, 0.25, Math.PI - 0.25);
      ctx.quadraticCurveTo(-11, 12.5, -6, 11.5);
      ctx.quadraticCurveTo(0, 13.5, 6, 11.5);
      ctx.quadraticCurveTo(11, 12.5, headR * 0.91, 5.5);
      ctx.closePath();
      fillAndStroke(hairCol, outlineCol);
      break;
    }

    case 'ladies-long':
    case 'ladies-ponytail':
    case 'ladies-bob':
    case 'ladies-braids': {
      // Soft parted front bangs above eyebrows
      ctx.beginPath();
      ctx.arc(0, -3.5, headR * 1.02, Math.PI * 0.96, Math.PI * 2.04);
      ctx.quadraticCurveTo(6, -12, 0, -9.5);
      ctx.quadraticCurveTo(-7, -12, -headR * 1.02, -3.5);
      ctx.closePath();
      fillAndStroke(hairCol, outlineCol);
      break;
    }

    case 'ladies-bun': {
      // Top ballerina bun
      ctx.beginPath();
      ctx.arc(0, -headR * 1.15, 7.2, 0, Math.PI * 2);
      fillAndStroke(hairCol, outlineCol);
      ctx.beginPath();
      ctx.arc(0, -3.5, headR * 1.01, Math.PI * 0.95, Math.PI * 2.05);
      ctx.quadraticCurveTo(0, -11.5, -headR * 1.01, -3.5);
      ctx.closePath();
      fillAndStroke(hairCol, outlineCol);
      break;
    }

    case 'ladies-hijab': {
      // Inner hijab frame band around forehead & chin keeping face clear
      const accentFold = isOutlineOnly
        ? 'transparent'
        : shadeHexColor(hairCol, -22);
      ctx.beginPath();
      ctx.arc(0, -1.5, headR * 1.04, Math.PI * 0.96, Math.PI * 2.04);
      ctx.quadraticCurveTo(0, -12, -headR * 1.04, -1.5);
      ctx.closePath();
      fillAndStroke(accentFold, outlineCol);
      // Scarf wrap across neck/chin
      ctx.beginPath();
      ctx.arc(0, 2, headR * 1.05, 0.2, Math.PI - 0.2);
      ctx.quadraticCurveTo(0, headR * 1.28, -headR * 1.0, 5.5);
      ctx.closePath();
      fillAndStroke(hairCol, outlineCol);
      break;
    }

    case 'child-boy-messy': {
      ctx.beginPath();
      ctx.moveTo(-headR * 0.95, -5);
      ctx.quadraticCurveTo(-12, -19, -4, -14);
      ctx.quadraticCurveTo(0, -21, 5, -14);
      ctx.quadraticCurveTo(13, -19, headR * 0.95, -5);
      ctx.quadraticCurveTo(4, -10.5, -4, -10.5);
      ctx.closePath();
      fillAndStroke(hairCol, outlineCol);
      break;
    }

    case 'child-girl-pigtails': {
      ctx.beginPath();
      ctx.arc(0, -3.5, headR * 1.0, Math.PI * 0.95, Math.PI * 2.05);
      ctx.quadraticCurveTo(4, -10.5, 0, -9);
      ctx.quadraticCurveTo(-5, -10.5, -headR * 1.0, -3.5);
      ctx.closePath();
      fillAndStroke(hairCol, outlineCol);
      break;
    }

    case 'child-girl-headband': {
      ctx.beginPath();
      ctx.arc(0, -3.5, headR * 1.0, Math.PI * 0.95, Math.PI * 2.05);
      ctx.quadraticCurveTo(0, -10.5, -headR * 1.0, -3.5);
      ctx.closePath();
      fillAndStroke(hairCol, outlineCol);
      // Cute Pastel Headband + Top Bow
      ctx.strokeStyle = isOutlineOnly ? outlineCol : '#EC4899';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(0, -2, headR * 0.98, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(5, -headR * 0.95, 3.2, 0, Math.PI * 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#F472B6', outlineCol);
      break;
    }

    case 'child-curl': {
      // Signature baby curl loop on forehead
      ctx.strokeStyle = isOutlineOnly ? outlineCol : hairCol;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(0, -headR + 1);
      ctx.bezierCurveTo(-6, -headR - 10, 8, -headR - 9, 2, -headR + 2);
      ctx.stroke();
      break;
    }

    default:
      break;
  }

  ctx.restore();
}

/**
 * Draws outfit-specific torso silhouette & clothing details (Gents, Ladies, Child).
 * Called inside drawTorso centered at (0, 0) where torso bounds are [-w/2 .. w/2, -torsoH/2 .. torsoH/2].
 */
export function drawOutfitTorso(
  ctx: CanvasRenderingContext2D,
  clothStyle: StickmanClothStyle,
  clothCol: string,
  clothSubCol: string,
  fallbackBodyCol: string,
  w: number,
  torsoH: number,
  rad: number,
  outlineCol: string,
  isRealistic: boolean,
  isOutlineOnly: boolean,
  fillAndStroke: (fillStyle?: string, strokeStyle?: string) => void,
  t: number
): void {
  const halfH = torsoH / 2;

  // Optional superhero flowing cape BEHIND torso
  if (clothStyle === 'child-superhero') {
    const wave = Math.sin(t * 7) * 5;
    ctx.beginPath();
    ctx.moveTo(-w * 0.4, -halfH + 4);
    ctx.quadraticCurveTo(-w * 1.45, 4 + wave * 0.5, -w * 1.6, halfH + 14 + wave);
    ctx.lineTo(0, halfH + 8 + wave * 0.3);
    ctx.closePath();
    fillAndStroke(clothCol, outlineCol);
  }

  // Main base torso shape (or extended skirt/gown/kurta/abaya)
  if (clothStyle === 'ladies-dress' || clothStyle === 'child-frock') {
    const flare = clothStyle === 'child-frock' ? w * 0.98 : w * 0.88;
    const skirtBottom = clothStyle === 'child-frock' ? halfH + 14 : halfH + 18;
    ctx.beginPath();
    ctx.moveTo(-w * 0.48, -halfH);
    ctx.lineTo(w * 0.48, -halfH);
    ctx.quadraticCurveTo(w * 0.42, 0, flare, skirtBottom);
    ctx.quadraticCurveTo(0, skirtBottom + 4, -flare, skirtBottom);
    ctx.quadraticCurveTo(-w * 0.42, 0, -w * 0.48, -halfH);
    ctx.closePath();
    fillAndStroke(clothCol, outlineCol);

    if (!isOutlineOnly) {
      // Waist sash / belt
      ctx.fillStyle = clothSubCol;
      ctx.fillRect(-w * 0.52, 2, w * 1.04, 4.5);
      if (clothStyle === 'child-frock') {
        ctx.beginPath();
        ctx.arc(0, 4, 3.6, 0, Math.PI * 2);
        fillAndStroke('#FFFFFF', outlineCol);
      }
    }
    return;
  }

  if (clothStyle === 'ladies-gown') {
    const flare = w * 1.08;
    const gownBottom = halfH + 30;
    ctx.beginPath();
    ctx.moveTo(-w * 0.48, -halfH);
    ctx.lineTo(w * 0.48, -halfH);
    ctx.quadraticCurveTo(w * 0.45, -2, flare, gownBottom);
    ctx.quadraticCurveTo(0, gownBottom + 4, -flare, gownBottom);
    ctx.quadraticCurveTo(-w * 0.45, -2, -w * 0.48, -halfH);
    ctx.closePath();
    fillAndStroke(clothCol, outlineCol);
    if (!isOutlineOnly) {
      ctx.fillStyle = clothSubCol;
      ctx.fillRect(-w * 0.48, 0, w * 0.96, 4);
    }
    return;
  }

  if (clothStyle === 'ladies-abaya') {
    const abayaFlare = w * 0.92;
    const abayaBottom = halfH + 28;
    ctx.beginPath();
    ctx.roundRect(-w * 0.54, -halfH, w * 1.08, 18, 6);
    ctx.moveTo(-w * 0.54, -halfH + 8);
    ctx.lineTo(-abayaFlare, abayaBottom);
    ctx.lineTo(abayaFlare, abayaBottom);
    ctx.lineTo(w * 0.54, -halfH + 8);
    ctx.closePath();
    fillAndStroke(clothCol, outlineCol);
    if (!isOutlineOnly) {
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, -halfH + 2);
      ctx.lineTo(0, abayaBottom - 2);
      ctx.stroke();
    }
    return;
  }

  if (clothStyle === 'gents-kurta' || clothStyle === 'ladies-kurti') {
    const tunicBottom = halfH + 14;
    ctx.beginPath();
    ctx.roundRect(-w * 0.54, -halfH, w * 1.08, halfH + tunicBottom, [
      rad,
      rad,
      4,
      4,
    ]);
    fillAndStroke(clothCol, outlineCol);
    if (!isOutlineOnly) {
      // Mandarin collar & placket
      ctx.strokeStyle = outlineCol;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(0, -halfH + 2);
      ctx.lineTo(0, -halfH + 15);
      ctx.stroke();

      if (clothStyle === 'ladies-kurti') {
        // Draped Dupatta Scarf diagonally across shoulder
        ctx.fillStyle = clothSubCol;
        ctx.beginPath();
        ctx.moveTo(-w * 0.55, -halfH + 1);
        ctx.lineTo(-w * 0.2, -halfH + 1);
        ctx.lineTo(w * 0.6, halfH + 2);
        ctx.lineTo(w * 0.35, halfH + 6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }
    return;
  }

  // Standard torso shape for remaining styles
  const baseFill =
    clothStyle === 'none'
      ? isRealistic
        ? clothCol
        : fallbackBodyCol
      : clothCol;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -halfH, w, torsoH, rad);
  fillAndStroke(baseFill, outlineCol);

  if (isOutlineOnly) return;

  if (clothStyle === 'none') {
    if (isRealistic) {
      ctx.fillStyle = '#F8FAFC';
      ctx.beginPath();
      ctx.moveTo(-5.5, -halfH + 1);
      ctx.lineTo(0, -halfH + 7);
      ctx.lineTo(5.5, -halfH + 1);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(-w / 2 + 1, halfH - 6.5, w - 2, 4);
    }
    return;
  }

  switch (clothStyle) {
    case 'gents-tshirt': {
      ctx.fillStyle = '#F8FAFC';
      ctx.beginPath();
      ctx.arc(0, -halfH + 1.5, 4.5, 0, Math.PI);
      ctx.fill();
      ctx.fillStyle = clothSubCol;
      ctx.fillRect(-w / 2 + 1, halfH - 5, w - 2, 4.5);
      break;
    }

    case 'gents-suit':
    case 'ladies-blazer': {
      // White inner shirt V + Necktie (Gents) or Necklace/Blouse (Ladies)
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(-5.5, -halfH + 1);
      ctx.lineTo(5.5, -halfH + 1);
      ctx.lineTo(0, -halfH + 16);
      ctx.closePath();
      ctx.fill();

      if (clothStyle === 'gents-suit') {
        ctx.fillStyle = '#EF4444';
        ctx.beginPath();
        ctx.moveTo(-1.8, -halfH + 3);
        ctx.lineTo(1.8, -halfH + 3);
        ctx.lineTo(2.4, -halfH + 16);
        ctx.lineTo(0, -halfH + 20);
        ctx.lineTo(-2.4, -halfH + 16);
        ctx.closePath();
        ctx.fill();
      } else {
        // Ladies skirt hem below blazer
        ctx.beginPath();
        ctx.moveTo(-w * 0.5, halfH - 4);
        ctx.lineTo(w * 0.5, halfH - 4);
        ctx.lineTo(w * 0.72, halfH + 12);
        ctx.lineTo(-w * 0.72, halfH + 12);
        ctx.closePath();
        fillAndStroke(clothSubCol, outlineCol);
      }
      break;
    }

    case 'gents-hoodie': {
      // Hood rim + drawstrings + kangaroo pocket
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-3.5, -halfH + 3);
      ctx.lineTo(-3.5, -halfH + 12);
      ctx.moveTo(3.5, -halfH + 3);
      ctx.lineTo(3.5, -halfH + 12);
      ctx.stroke();
      ctx.fillStyle = shadeHexColor(clothCol, -18);
      ctx.beginPath();
      ctx.roundRect(-w * 0.34, 4, w * 0.68, 9, 3);
      ctx.fill();
      break;
    }

    case 'gents-gym': {
      // Tank scoop neck + athletic shorts hem
      ctx.fillStyle = '#F7C29B';
      ctx.beginPath();
      ctx.arc(0, -halfH + 1, 5.2, 0, Math.PI);
      ctx.fill();
      ctx.beginPath();
      ctx.roundRect(-w * 0.54, halfH - 5, w * 1.08, 12, 3);
      fillAndStroke(clothSubCol, outlineCol);
      break;
    }

    case 'gents-jacket': {
      // Open jacket over white tee + center zipper
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(-3.5, -halfH + 1, 7, torsoH - 4);
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, -halfH + 1);
      ctx.lineTo(0, halfH - 2);
      ctx.stroke();
      break;
    }

    case 'ladies-top-skirt': {
      // Pleated flared skirt over lower torso/hips
      ctx.beginPath();
      ctx.moveTo(-w * 0.5, 2);
      ctx.lineTo(w * 0.5, 2);
      ctx.lineTo(w * 0.9, halfH + 14);
      ctx.lineTo(-w * 0.9, halfH + 14);
      ctx.closePath();
      fillAndStroke(clothSubCol, outlineCol);
      break;
    }

    case 'child-overalls': {
      // Denim overalls straps & bib over bright colored tee
      ctx.fillStyle = clothSubCol;
      ctx.beginPath();
      ctx.roundRect(-w / 2, -halfH, w, 16, [rad, rad, 2, 2]);
      ctx.fill();
      ctx.fillStyle = clothCol;
      ctx.fillRect(-w * 0.35, -halfH + 1, 3.2, 12);
      ctx.fillRect(w * 0.35 - 3.2, -halfH + 1, 3.2, 12);
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(-w * 0.25, -4, 1.5, 0, Math.PI * 2);
      ctx.arc(w * 0.25, -4, 1.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'child-school': {
      // White shirt collar + striped school tie + navy vest
      ctx.fillStyle = clothSubCol;
      ctx.beginPath();
      ctx.roundRect(-w * 0.46, -halfH + 7, w * 0.92, torsoH - 8, 3);
      ctx.fill();
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.moveTo(-1.6, -halfH + 2);
      ctx.lineTo(1.6, -halfH + 2);
      ctx.lineTo(2, -halfH + 14);
      ctx.lineTo(0, -halfH + 17);
      ctx.lineTo(-2, -halfH + 14);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'child-romper': {
      ctx.fillStyle = clothSubCol;
      ctx.beginPath();
      ctx.arc(0, -2, 4.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'child-superhero': {
      // Superhero chest emblem
      ctx.fillStyle = clothSubCol;
      ctx.beginPath();
      ctx.roundRect(-w / 2, -halfH, w, torsoH, rad);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.moveTo(-4.5, -9);
      ctx.lineTo(4.5, -9);
      ctx.lineTo(6, -4);
      ctx.lineTo(0, 2);
      ctx.lineTo(-6, -4);
      ctx.closePath();
      ctx.fill();
      break;
    }

    default:
      break;
  }
}

/**
 * Draws detailed vector footwear right at foot joint (x, y) for Gents, Ladies, and Child varieties.
 */
export function drawShoeAtFoot(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  shoeStyle: StickmanShoeStyle,
  shoeCol: string,
  outlineCol: string,
  isOutlineOnly: boolean,
  fillAndStroke: (fillStyle?: string, strokeStyle?: string) => void,
  t: number
): void {
  if (shoeStyle === 'none') return;
  ctx.save();
  ctx.translate(x, y);

  switch (shoeStyle) {
    case 'gents-sneakers':
    case 'child-velcro':
    case 'child-lightup': {
      const len = shoeStyle === 'gents-sneakers' ? 7.2 : 6.4;
      ctx.beginPath();
      ctx.ellipse(2.5, 0.5, len, 3.8, 0, 0, Math.PI * 2);
      fillAndStroke(shoeCol, outlineCol);
      if (!isOutlineOnly) {
        // White rubber sole
        ctx.fillStyle = '#F8FAFC';
        ctx.fillRect(-len + 2.5, 2.2, len * 2 - 1, 2);
        if (shoeStyle === 'child-velcro') {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, -1.5, 4.5, 1.4);
        } else if (shoeStyle === 'child-lightup') {
          const glowOn = Math.sin(t * 14) > 0;
          ctx.fillStyle = glowOn ? '#FACC15' : '#F43F5E';
          ctx.beginPath();
          ctx.arc(-1, 3, 1.4, 0, Math.PI * 2);
          ctx.arc(3, 3, 1.4, 0, Math.PI * 2);
          ctx.arc(6.5, 3, 1.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      break;
    }

    case 'gents-formal': {
      ctx.beginPath();
      ctx.moveTo(-4.5, -2);
      ctx.lineTo(1.5, -2.5);
      ctx.quadraticCurveTo(9.5, -1, 9.5, 2.5);
      ctx.lineTo(-4.5, 2.5);
      ctx.closePath();
      fillAndStroke(shoeCol, outlineCol);
      break;
    }

    case 'gents-boots':
    case 'ladies-wedge-boots':
    case 'child-rainboots': {
      const bootH = shoeStyle === 'child-rainboots' ? 9.5 : 8;
      ctx.beginPath();
      ctx.roundRect(-3.8, -bootH, 7.6, bootH + 2, 2);
      ctx.ellipse(3, 1.5, 6.2, 3.2, 0, 0, Math.PI * 2);
      fillAndStroke(shoeCol, outlineCol);
      if (!isOutlineOnly && shoeStyle === 'child-rainboots') {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(-3.6, -bootH, 7.2, 2.2);
      }
      break;
    }

    case 'gents-loafers': {
      ctx.beginPath();
      ctx.ellipse(2.5, 1.2, 6.4, 3.0, 0, 0, Math.PI * 2);
      fillAndStroke(shoeCol, outlineCol);
      if (!isOutlineOnly) {
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(1.5, -1.2, 3, 1.6);
      }
      break;
    }

    case 'ladies-heels': {
      // High stiletto heel + sleek pump arch
      ctx.beginPath();
      ctx.moveTo(-4, -2);
      ctx.lineTo(-4, 4.5);
      ctx.lineTo(-2.2, 4.5);
      ctx.lineTo(-1, 1);
      ctx.quadraticCurveTo(4, 3.8, 8.5, 3.2);
      ctx.quadraticCurveTo(7.5, -1, 1, -1.5);
      ctx.closePath();
      fillAndStroke(shoeCol, outlineCol);
      break;
    }

    case 'ladies-flats':
    case 'child-maryjane': {
      ctx.beginPath();
      ctx.ellipse(2.5, 1.2, 6.0, 2.9, 0, 0, Math.PI * 2);
      fillAndStroke(shoeCol, outlineCol);
      if (!isOutlineOnly) {
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(4, -1.2, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'ladies-sandals': {
      // Flat sole + crisscross straps
      ctx.beginPath();
      ctx.roundRect(-3.5, 1.8, 12, 2.4, 1);
      fillAndStroke(shoeCol, outlineCol);
      ctx.strokeStyle = isOutlineOnly ? outlineCol : shoeCol;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-2, -3);
      ctx.lineTo(3, 2);
      ctx.moveTo(2, -1);
      ctx.lineTo(6.5, 2);
      ctx.stroke();
      break;
    }

    default:
      break;
  }

  ctx.restore();
}
