import {
  StickmanBodyType,
  StickmanClothStyle,
  StickmanExpression,
  StickmanEyeStyle,
  StickmanFaceView,
  StickmanHairStyle,
  StickmanLipStyle,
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
  bodyType: StickmanBodyType;
  eyeStyle: StickmanEyeStyle;
  eyeCol: string;
  lipStyle: StickmanLipStyle;
  lipCol: string;
}

const DEFAULT_CLOTH_COLORS: Record<
  StickmanClothStyle,
  { main: string; sub: string }
> = {
  none: { main: '#2563EB', sub: '#1E293B' },
  // Gents
  'gents-tshirt': { main: '#2563EB', sub: '#1D4ED8' },
  'gents-suit': { main: '#1E293B', sub: '#0F172A' },
  'gents-kurta': { main: '#F1F5F9', sub: '#E2E8F0' },
  'gents-hoodie': { main: '#10B981', sub: '#334155' },
  'gents-gym': { main: '#EF4444', sub: '#0F172A' },
  'gents-jacket': { main: '#78350F', sub: '#1E3A8A' },
  'gents-uk-trench': { main: '#C29B61', sub: '#1E293B' },
  'gents-uk-tweed': { main: '#6B4F3B', sub: '#3F4E3A' },
  'gents-euro-turtleneck': { main: '#334155', sub: '#0F172A' },
  'gents-us-varsity': { main: '#B91C1C', sub: '#1E3A8A' },
  'gents-us-flannel': { main: '#DC2626', sub: '#1D4ED8' },
  'gents-us-cowboy': { main: '#92400E', sub: '#1E3A8A' },
  'gents-euro-polo': { main: '#1D4ED8', sub: '#D6B88D' },
  // Ladies
  'ladies-dress': { main: '#EC4899', sub: '#BE185D' },
  'ladies-gown': { main: '#8B5CF6', sub: '#6D28D9' },
  'ladies-kurti': { main: '#14B8A6', sub: '#F43F5E' },
  'ladies-abaya': { main: '#312E81', sub: '#1E1B4B' },
  'ladies-blazer': { main: '#0284C7', sub: '#1E293B' },
  'ladies-top-skirt': { main: '#F472B6', sub: '#334155' },
  'ladies-euro-trench': { main: '#D4B07A', sub: '#BE123C' },
  'ladies-uk-tartan': { main: '#F8FAFC', sub: '#991B1B' },
  'ladies-euro-sundress': { main: '#FDE047', sub: '#F43F5E' },
  'ladies-euro-chic': { main: '#F8FAFC', sub: '#1E293B' },
  'ladies-us-denim': { main: '#2563EB', sub: '#1E3A8A' },
  'ladies-us-athleisure': { main: '#A855F7', sub: '#1E293B' },
  'ladies-euro-winter': { main: '#881337', sub: '#F1F5F9' },
  // Child
  'child-overalls': { main: '#2563EB', sub: '#FACC15' },
  'child-frock': { main: '#F472B6', sub: '#FBBF24' },
  'child-school': { main: '#E2E8F0', sub: '#1E3A8A' },
  'child-romper': { main: '#38BDF8', sub: '#FDE047' },
  'child-superhero': { main: '#DC2626', sub: '#2563EB' },
  'child-uk-prep': { main: '#1E3A8A', sub: '#475569' },
  'child-us-hoodie': { main: '#2563EB', sub: '#1D4ED8' },
  'child-euro-sailor': { main: '#F8FAFC', sub: '#1E3A8A' },
  'child-euro-pinafore': { main: '#B91C1C', sub: '#F8FAFC' },
  'child-us-varsity': { main: '#15803D', sub: '#1E293B' },
  'child-winter-puffer': { main: '#0284C7', sub: '#EF4444' },
  // Old Age
  'old-gents-cardigan': { main: '#4D5D3B', sub: '#475569' },
  'old-gents-tweed': { main: '#785A40', sub: '#334155' },
  'old-gents-suspenders': { main: '#E0F2FE', sub: '#57534E' },
  'old-ladies-floral': { main: '#A78BFA', sub: '#F8FAFC' },
  'old-ladies-cardigan': { main: '#F472B6', sub: '#475569' },
  'old-ladies-shawl': { main: '#3F6212', sub: '#991B1B' },
};

const DEFAULT_SHOE_COLORS: Record<StickmanShoeStyle, string> = {
  none: '#0F172A',
  'gents-sneakers': '#2563EB',
  'gents-formal': '#1E293B',
  'gents-boots': '#78350F',
  'gents-loafers': '#92400E',
  'gents-chelsea': '#451A03',
  'gents-cowboy-boots': '#92400E',
  'ladies-heels': '#E11D48',
  'ladies-flats': '#EC4899',
  'ladies-sandals': '#D97706',
  'ladies-wedge-boots': '#6D28D9',
  'ladies-ankle-boots': '#78350F',
  'child-velcro': '#10B981',
  'child-maryjane': '#F43F5E',
  'child-rainboots': '#FACC15',
  'child-lightup': '#06B6D4',
  'old-brogues': '#5C3A21',
  'old-comfort-shoes': '#475569',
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
      : hairStyle === 'ladies-paris-beret'
        ? '#BE123C'
        : hairStyle === 'gents-cap'
          ? '#2563EB'
          : hairStyle === 'gents-uk-flatcap'
            ? '#57534E'
            : hairStyle === 'gents-us-cowboy-hat'
              ? '#92400E'
              : hairStyle === 'child-boy-cap'
                ? '#F59E0B'
                : hairStyle === 'old-gents-silver' ||
                    hairStyle === 'old-ladies-bun' ||
                    hairStyle === 'old-ladies-curls'
                  ? '#CBD5E1'
                  : hairStyle === 'old-gents-fedora'
                    ? '#475569'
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
    clothStyle === 'ladies-euro-sundress' ||
    clothStyle === 'child-frock';

  const bareLegs =
    clothStyle === 'none' ||
    clothStyle === 'gents-gym' ||
    clothStyle === 'ladies-dress' ||
    clothStyle === 'ladies-top-skirt' ||
    clothStyle === 'ladies-uk-tartan' ||
    clothStyle === 'ladies-euro-sundress' ||
    clothStyle === 'ladies-euro-chic' ||
    clothStyle === 'child-frock' ||
    clothStyle === 'child-euro-pinafore' ||
    clothStyle === 'child-romper' ||
    clothStyle === 'old-ladies-floral' ||
    clothStyle === 'old-ladies-cardigan';

  const bodyType: StickmanBodyType = wardrobe?.bodyType || 'default';
  const eyeStyle: StickmanEyeStyle = wardrobe?.eyeStyle || 'default';
  const lipStyle: StickmanLipStyle = wardrobe?.lipStyle || 'default';

  const defaultEyeCol =
    eyeStyle === 'round'
      ? '#2563EB'
      : eyeStyle === 'almond'
        ? '#451A03'
        : eyeStyle === 'sharp'
          ? '#0F766E'
          : eyeStyle === 'anime'
            ? '#0284C7'
            : '#0F172A';
  const eyeCol = isOutlineOnly ? outlineFallback(outlineColPlaceholder()) : wardrobe?.eyeColor || defaultEyeCol;

  const defaultLipCol =
    lipStyle === 'lipstick'
      ? '#E11D48'
      : lipStyle === 'soft-pink'
        ? '#F472B6'
        : lipStyle === 'bold'
          ? '#BE123C'
          : lipStyle === 'cute'
            ? '#FB7185'
            : lipStyle === 'full'
              ? '#C9646A'
              : lipStyle === 'thin'
                ? '#B4534B'
                : lipStyle === 'mustache' || lipStyle === 'beard-lips'
                  ? '#1E293B'
                  : '#D9776C';
  const lipCol = isOutlineOnly ? 'transparent' : wardrobe?.lipColor || defaultLipCol;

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
    bodyType,
    eyeStyle,
    eyeCol,
    lipStyle,
    lipCol,
  };
}

function outlineColPlaceholder(): string {
  return '#0F172A';
}

function outlineFallback(c: string): string {
  return c;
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

    case 'ladies-paris-beret': {
      // Soft shoulder-length Parisian hair wave behind head (beret drawn on front layer)
      const hairBase = isOutlineOnly ? 'transparent' : '#451A03';
      ctx.beginPath();
      ctx.moveTo(-headR * 1.04, -2);
      ctx.quadraticCurveTo(-headR * 1.28, 13, -headR * 0.96, 22);
      ctx.lineTo(headR * 0.96, 22);
      ctx.quadraticCurveTo(headR * 1.28, 13, headR * 1.04, -2);
      ctx.arc(0, -2, headR * 1.04, 0, Math.PI, true);
      ctx.closePath();
      fillAndStroke(hairBase, outlineCol);
      break;
    }

    case 'old-ladies-bun': {
      // Classic grandma back bun tucked cleanly behind upper crown
      ctx.beginPath();
      ctx.arc(0, -headR * 1.12, 7.6, 0, Math.PI * 2);
      fillAndStroke(hairCol, outlineCol);
      ctx.beginPath();
      ctx.arc(0, 0, headR * 1.08, Math.PI * 0.88, Math.PI * 2.12);
      ctx.closePath();
      fillAndStroke(hairCol, outlineCol);
      break;
    }

    case 'old-ladies-curls': {
      // Soft fluffy silver grandma ear curls framing face
      const backPuffs: [number, number, number][] = [
        [-headR * 1.05, 2, 5.8],
        [headR * 1.05, 2, 5.8],
        [-headR * 1.0, 9, 5.0],
        [headR * 1.0, 9, 5.0],
      ];
      for (const [px, py, pr] of backPuffs) {
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        fillAndStroke(hairCol, outlineCol);
      }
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

    case 'gents-uk-flatcap': {
      // Classic British tweed flat cap / Peaky cap
      const brimCol = isOutlineOnly ? 'transparent' : shadeHexColor(hairCol, -24);
      ctx.beginPath();
      ctx.moveTo(-headR * 1.06, -5);
      ctx.quadraticCurveTo(-headR * 1.0, -headR * 1.22, 2, -headR * 1.15);
      ctx.quadraticCurveTo(headR * 1.2, -headR * 1.05, headR * 1.12, -5.5);
      ctx.closePath();
      fillAndStroke(hairCol, outlineCol);
      // Flat peak brim
      ctx.beginPath();
      ctx.moveTo(-headR * 0.9, -5.5);
      ctx.quadraticCurveTo(5, -8.5, headR * 1.38, -4.5);
      ctx.quadraticCurveTo(6, -2.5, -headR * 0.9, -5.5);
      ctx.closePath();
      fillAndStroke(brimCol, outlineCol);
      break;
    }

    case 'gents-us-cowboy-hat': {
      // Wide-brimmed American Stetson cowboy hat with pinched crown & leather band
      const bandCol = isOutlineOnly ? 'transparent' : '#1E293B';
      // Pinched crown
      ctx.beginPath();
      ctx.moveTo(-headR * 0.84, -7);
      ctx.lineTo(-headR * 0.62, -headR * 1.48);
      ctx.quadraticCurveTo(0, -headR * 1.22, headR * 0.62, -headR * 1.48);
      ctx.lineTo(headR * 0.84, -7);
      ctx.closePath();
      fillAndStroke(hairCol, outlineCol);
      // Hatband
      ctx.fillStyle = bandCol;
      if (!isOutlineOnly) {
        ctx.fillRect(-headR * 0.8, -10.5, headR * 1.6, 3.2);
      }
      // Upturned wide cowboy brim
      ctx.beginPath();
      ctx.moveTo(-headR * 1.62, -9);
      ctx.quadraticCurveTo(-headR * 1.1, -3.5, 0, -4.5);
      ctx.quadraticCurveTo(headR * 1.1, -3.5, headR * 1.62, -9);
      ctx.quadraticCurveTo(headR * 1.05, -6.5, 0, -7.2);
      ctx.quadraticCurveTo(-headR * 1.05, -6.5, -headR * 1.62, -9);
      ctx.closePath();
      fillAndStroke(hairCol, outlineCol);
      break;
    }

    case 'ladies-paris-beret': {
      // Soft dark Parisian bangs under tilted wool beret
      const bangCol = isOutlineOnly ? 'transparent' : '#451A03';
      ctx.beginPath();
      ctx.arc(0, -3.5, headR * 1.0, Math.PI * 0.96, Math.PI * 2.04);
      ctx.quadraticCurveTo(5, -10.5, 0, -9);
      ctx.quadraticCurveTo(-6, -10.5, -headR * 1.0, -3.5);
      ctx.closePath();
      fillAndStroke(bangCol, outlineCol);
      // Tilted French beret
      ctx.save();
      ctx.translate(-2, -headR * 0.85);
      ctx.rotate(-0.22);
      ctx.beginPath();
      ctx.ellipse(0, 0, headR * 1.18, 6.4, 0, 0, Math.PI * 2);
      fillAndStroke(hairCol, outlineCol);
      // Beret top stem
      ctx.strokeStyle = outlineCol;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -6.2);
      ctx.lineTo(1.2, -9.5);
      ctx.stroke();
      ctx.restore();
      break;
    }

    case 'old-gents-silver': {
      // Distinguished silver side-combed elder hair with gentle temple wings
      ctx.beginPath();
      ctx.arc(0, -3.5, headR * 1.0, Math.PI * 0.96, Math.PI * 2.04);
      ctx.quadraticCurveTo(7, -12, 2, -13);
      ctx.quadraticCurveTo(-6, -12, -headR * 1.0, -3.5);
      ctx.closePath();
      fillAndStroke(hairCol, outlineCol);
      // Side temple hair tufts
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(side * (headR * 0.94), -2, 2.8, 4.8, 0, 0, Math.PI * 2);
        fillAndStroke(hairCol, outlineCol);
      }
      break;
    }

    case 'old-gents-fedora': {
      // Classic UK/US senior felt fedora hat + silver side hair
      const bandCol = isOutlineOnly ? 'transparent' : '#0F172A';
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(side * (headR * 0.92), -1.5, 2.6, 4.2, 0, 0, Math.PI * 2);
        fillAndStroke(isOutlineOnly ? 'transparent' : '#CBD5E1', outlineCol);
      }
      // Crown
      ctx.beginPath();
      ctx.moveTo(-headR * 0.86, -6.5);
      ctx.lineTo(-headR * 0.66, -headR * 1.38);
      ctx.quadraticCurveTo(0, -headR * 1.24, headR * 0.66, -headR * 1.38);
      ctx.lineTo(headR * 0.86, -6.5);
      ctx.closePath();
      fillAndStroke(hairCol, outlineCol);
      // Ribbon band
      if (!isOutlineOnly) {
        ctx.fillStyle = bandCol;
        ctx.fillRect(-headR * 0.82, -10, headR * 1.64, 3.2);
      }
      // Classic fedora brim
      ctx.beginPath();
      ctx.ellipse(0, -6.4, headR * 1.36, 3.0, 0, 0, Math.PI * 2);
      fillAndStroke(hairCol, outlineCol);
      break;
    }

    case 'old-ladies-bun': {
      // Soft silver center-parted waves across forehead
      ctx.beginPath();
      ctx.arc(0, -3.2, headR * 1.03, Math.PI * 0.95, Math.PI * 2.05);
      ctx.quadraticCurveTo(6, -10.5, 0, -8.5);
      ctx.quadraticCurveTo(-6, -10.5, -headR * 1.03, -3.2);
      ctx.closePath();
      fillAndStroke(hairCol, outlineCol);
      break;
    }

    case 'old-ladies-curls': {
      // Iconic British/American grandma silver-grey curled coiffure
      const curls: [number, number, number][] = [
        [-12, -10, 5.2],
        [-5, -14.8, 5.6],
        [4, -14.8, 5.6],
        [12, -10, 5.2],
        [0, -12.5, 5.4],
      ];
      for (const [px, py, pr] of curls) {
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        fillAndStroke(hairCol, outlineCol);
      }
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
  t: number,
  bodyType: StickmanBodyType = 'default'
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

  // Helper: trace anatomically shaped base torso path according to bodyType
  const traceBodyTorsoPath = () => {
    ctx.beginPath();
    if (bodyType === 'bodybuilder') {
      // Sculpted V-taper muscular chest + narrow athletic waist
      const topHalf = Math.max(w * 0.68, 17);
      const midHalf = Math.max(w * 0.52, 13);
      const waistHalf = Math.max(w * 0.38, 9.5);
      ctx.moveTo(-topHalf * 0.85, -halfH);
      ctx.quadraticCurveTo(0, -halfH - 3.5, topHalf * 0.85, -halfH);
      ctx.quadraticCurveTo(topHalf * 1.15, -halfH + 6, topHalf, -halfH + 13);
      ctx.quadraticCurveTo(midHalf, 3, waistHalf, halfH - 2);
      ctx.quadraticCurveTo(0, halfH + 2.5, -waistHalf, halfH - 2);
      ctx.quadraticCurveTo(-midHalf, 3, -topHalf, -halfH + 13);
      ctx.quadraticCurveTo(-topHalf * 1.15, -halfH + 6, -topHalf * 0.85, -halfH);
      ctx.closePath();
    } else if (bodyType === 'fatty') {
      // Full round pear/chubby torso & prominent belly silhouette
      const shoulderHalf = Math.max(w * 0.48, 12);
      const bellyHalf = Math.max(w * 0.72, 20.5);
      ctx.moveTo(-shoulderHalf, -halfH + 2);
      ctx.quadraticCurveTo(0, -halfH - 2, shoulderHalf, -halfH + 2);
      ctx.bezierCurveTo(
        bellyHalf * 1.12,
        -halfH + 10,
        bellyHalf * 1.15,
        halfH + 4,
        bellyHalf * 0.52,
        halfH + 5
      );
      ctx.quadraticCurveTo(0, halfH + 9, -bellyHalf * 0.52, halfH + 5);
      ctx.bezierCurveTo(
        -bellyHalf * 1.15,
        halfH + 4,
        -bellyHalf * 1.12,
        -halfH + 10,
        -shoulderHalf,
        -halfH + 2
      );
      ctx.closePath();
    } else if (bodyType === 'girl') {
      // Graceful hourglass silhouette: refined shoulders, cinched waist, curved hips
      const shoulderHalf = Math.max(w * 0.44, 8.2);
      const waistHalf = Math.max(w * 0.28, 5.4);
      const hipHalf = Math.max(w * 0.58, 11.4);
      ctx.moveTo(-shoulderHalf, -halfH + 1);
      ctx.quadraticCurveTo(0, -halfH - 1.5, shoulderHalf, -halfH + 1);
      ctx.bezierCurveTo(
        shoulderHalf * 1.06,
        -halfH * 0.25,
        waistHalf,
        -2,
        waistHalf,
        2
      );
      ctx.bezierCurveTo(
        waistHalf,
        7,
        hipHalf * 1.08,
        halfH - 5,
        hipHalf * 0.88,
        halfH + 1
      );
      ctx.quadraticCurveTo(0, halfH + 4, -hipHalf * 0.88, halfH + 1);
      ctx.bezierCurveTo(
        -hipHalf * 1.08,
        halfH - 5,
        -waistHalf,
        7,
        -waistHalf,
        2
      );
      ctx.bezierCurveTo(
        -waistHalf,
        -2,
        -shoulderHalf * 1.06,
        -halfH * 0.25,
        -shoulderHalf,
        -halfH + 1
      );
      ctx.closePath();
    } else if (bodyType === 'old') {
      // Slightly stooped / rounded upper back elderly torso
      const halfW = w * 0.48;
      ctx.moveTo(-halfW - 2.5, -halfH + 3);
      ctx.quadraticCurveTo(-halfW - 5, -halfH + 12, -halfW - 1, halfH);
      ctx.quadraticCurveTo(0, halfH + 3, halfW, halfH);
      ctx.quadraticCurveTo(halfW + 2, 0, halfW - 1, -halfH + 2);
      ctx.quadraticCurveTo(0, -halfH - 2, -halfW - 2.5, -halfH + 3);
      ctx.closePath();
    } else if (bodyType === 'thin') {
      // Sleek slender slim torso
      const topHalf = Math.max(w * 0.44, 5.8);
      const waistHalf = Math.max(w * 0.36, 4.8);
      ctx.moveTo(-topHalf, -halfH + 1);
      ctx.quadraticCurveTo(0, -halfH - 1, topHalf, -halfH + 1);
      ctx.lineTo(waistHalf, halfH - 1);
      ctx.quadraticCurveTo(0, halfH + 1.5, -waistHalf, halfH - 1);
      ctx.closePath();
    } else if (bodyType === 'child') {
      // Compact cute rounded kid torso
      ctx.roundRect(-w * 0.46, -halfH, w * 0.92, torsoH, Math.min(rad, 8));
    } else {
      ctx.roundRect(-w / 2, -halfH, w, torsoH, rad);
    }
  };

  // Main base torso shape (or extended skirt/gown/kurta/abaya)
  if (clothStyle === 'ladies-dress' || clothStyle === 'child-frock') {
    const topMult = bodyType === 'fatty' ? 0.62 : bodyType === 'girl' ? 0.42 : 0.48;
    const flare =
      (clothStyle === 'child-frock' ? w * 0.98 : w * 0.88) *
      (bodyType === 'fatty' ? 1.15 : bodyType === 'girl' ? 1.05 : 1);
    const skirtBottom = clothStyle === 'child-frock' ? halfH + 14 : halfH + 18;
    ctx.beginPath();
    ctx.moveTo(-w * topMult, -halfH);
    ctx.lineTo(w * topMult, -halfH);
    ctx.quadraticCurveTo(w * (bodyType === 'girl' ? 0.28 : 0.42), 0, flare, skirtBottom);
    ctx.quadraticCurveTo(0, skirtBottom + 4, -flare, skirtBottom);
    ctx.quadraticCurveTo(-w * (bodyType === 'girl' ? 0.28 : 0.42), 0, -w * topMult, -halfH);
    ctx.closePath();
    fillAndStroke(clothCol, outlineCol);

    if (!isOutlineOnly) {
      // Waist sash / belt
      ctx.fillStyle = clothSubCol;
      const sashW = bodyType === 'girl' ? w * 0.86 : w * 1.04;
      ctx.fillRect(-sashW / 2, 2, sashW, 4.5);
      if (clothStyle === 'child-frock') {
        ctx.beginPath();
        ctx.arc(0, 4, 3.6, 0, Math.PI * 2);
        fillAndStroke('#FFFFFF', outlineCol);
      }
    }
    return;
  }

  if (clothStyle === 'ladies-gown') {
    const flare = w * 1.08 * (bodyType === 'fatty' ? 1.12 : 1);
    const gownBottom = halfH + 30;
    ctx.beginPath();
    ctx.moveTo(-w * 0.48, -halfH);
    ctx.lineTo(w * 0.48, -halfH);
    ctx.quadraticCurveTo(w * (bodyType === 'girl' ? 0.3 : 0.45), -2, flare, gownBottom);
    ctx.quadraticCurveTo(0, gownBottom + 4, -flare, gownBottom);
    ctx.quadraticCurveTo(-w * (bodyType === 'girl' ? 0.3 : 0.45), -2, -w * 0.48, -halfH);
    ctx.closePath();
    fillAndStroke(clothCol, outlineCol);
    if (!isOutlineOnly) {
      ctx.fillStyle = clothSubCol;
      ctx.fillRect(-w * 0.48, 0, w * 0.96, 4);
    }
    return;
  }

  if (clothStyle === 'ladies-abaya') {
    const abayaFlare = w * 0.92 * (bodyType === 'fatty' ? 1.12 : 1);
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
    const widthMult = bodyType === 'fatty' ? 1.24 : bodyType === 'bodybuilder' ? 1.16 : 1.08;
    ctx.beginPath();
    ctx.roundRect(-w * (widthMult / 2), -halfH, w * widthMult, halfH + tunicBottom, [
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

  // European / UK Trench Coats (London Gents Trench & Parisian Ladies Trench)
  if (clothStyle === 'gents-uk-trench' || clothStyle === 'ladies-euro-trench') {
    const isLadiesTrench = clothStyle === 'ladies-euro-trench';
    const topHalf = w * (bodyType === 'fatty' ? 0.62 : bodyType === 'bodybuilder' ? 0.62 : 0.52);
    const hemHalf =
      w * (isLadiesTrench ? 0.92 : 0.72) * (bodyType === 'fatty' ? 1.14 : 1);
    const coatBottom = halfH + (isLadiesTrench ? 19 : 17);
    ctx.beginPath();
    ctx.moveTo(-topHalf, -halfH);
    ctx.lineTo(topHalf, -halfH);
    ctx.quadraticCurveTo(
      w * (isLadiesTrench ? 0.34 : 0.52),
      0,
      hemHalf,
      coatBottom
    );
    ctx.lineTo(-hemHalf, coatBottom);
    ctx.quadraticCurveTo(
      -w * (isLadiesTrench ? 0.34 : 0.52),
      0,
      -topHalf,
      -halfH
    );
    ctx.closePath();
    fillAndStroke(clothCol, outlineCol);

    if (!isOutlineOnly) {
      // Inner shirt V + lapels
      ctx.fillStyle = '#F8FAFC';
      ctx.beginPath();
      ctx.moveTo(-5, -halfH + 1);
      ctx.lineTo(5, -halfH + 1);
      ctx.lineTo(0, -halfH + 13);
      ctx.closePath();
      ctx.fill();

      // Notched trench lapels
      const lapelCol = shadeHexColor(clothCol, -18);
      ctx.fillStyle = lapelCol;
      ctx.beginPath();
      ctx.moveTo(-topHalf * 0.85, -halfH + 1);
      ctx.lineTo(-4, -halfH + 1);
      ctx.lineTo(0, -halfH + 13);
      ctx.lineTo(-topHalf * 0.65, -halfH + 11);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(topHalf * 0.85, -halfH + 1);
      ctx.lineTo(4, -halfH + 1);
      ctx.lineTo(0, -halfH + 13);
      ctx.lineTo(topHalf * 0.65, -halfH + 11);
      ctx.closePath();
      ctx.fill();

      if (isLadiesTrench) {
        // Chic Parisian knotted silk neck scarf
        ctx.fillStyle = clothSubCol;
        ctx.beginPath();
        ctx.ellipse(0, -halfH + 3, 6.2, 3.0, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(1.5, -halfH + 4);
        ctx.lineTo(6, -halfH + 14);
        ctx.lineTo(2.5, -halfH + 15);
        ctx.lineTo(-1, -halfH + 5);
        ctx.closePath();
        ctx.fill();
      } else {
        // Classic British necktie inside trench
        ctx.fillStyle = '#991B1B';
        ctx.beginPath();
        ctx.moveTo(-1.5, -halfH + 2);
        ctx.lineTo(1.5, -halfH + 2);
        ctx.lineTo(1.8, -halfH + 11);
        ctx.lineTo(0, -halfH + 13);
        ctx.lineTo(-1.8, -halfH + 11);
        ctx.closePath();
        ctx.fill();
      }

      // Double-breasted buttons
      ctx.fillStyle = shadeHexColor(clothCol, -48);
      for (const bx of [-3.6, 3.6]) {
        for (const by of [-2, 6, 14]) {
          ctx.beginPath();
          ctx.arc(bx, by, 1.35, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Belted trench waist + metallic buckle
      ctx.fillStyle = shadeHexColor(clothCol, -28);
      ctx.fillRect(-topHalf * 0.96, 1, topHalf * 1.92, 4.2);
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 1.3;
      ctx.strokeRect(-2.6, 1.4, 5.2, 3.4);
    }
    return;
  }

  // European Fur-Trim Winter Coat (Ladies)
  if (clothStyle === 'ladies-euro-winter') {
    const topHalf = w * (bodyType === 'fatty' ? 0.6 : 0.5);
    const hemHalf = w * 0.95 * (bodyType === 'fatty' ? 1.12 : 1);
    const coatBottom = halfH + 20;
    ctx.beginPath();
    ctx.moveTo(-topHalf, -halfH);
    ctx.lineTo(topHalf, -halfH);
    ctx.quadraticCurveTo(w * 0.34, 0, hemHalf, coatBottom);
    ctx.quadraticCurveTo(0, coatBottom + 3, -hemHalf, coatBottom);
    ctx.quadraticCurveTo(-w * 0.34, 0, -topHalf, -halfH);
    ctx.closePath();
    fillAndStroke(clothCol, outlineCol);

    if (!isOutlineOnly) {
      // Plush winter fur collar & bottom hem trim
      ctx.fillStyle = clothSubCol;
      ctx.beginPath();
      ctx.ellipse(-4.5, -halfH + 3, 6.2, 3.6, 0.25, 0, Math.PI * 2);
      ctx.ellipse(4.5, -halfH + 3, 6.2, 3.6, -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = outlineCol;
      ctx.lineWidth = 1.0;
      ctx.stroke();

      // Plush bottom fur trim
      ctx.fillStyle = clothSubCol;
      ctx.beginPath();
      ctx.roundRect(-hemHalf, coatBottom - 4.2, hemHalf * 2, 4.8, 2);
      ctx.fill();
      ctx.stroke();

      // Waist belt + gold buttons
      ctx.fillStyle = shadeHexColor(clothCol, -30);
      ctx.fillRect(-topHalf * 0.88, 1, topHalf * 1.76, 3.6);
      ctx.fillStyle = '#FACC15';
      for (const by of [-5, 7, 15]) {
        ctx.beginPath();
        ctx.arc(0, by, 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    return;
  }

  // European Summer Floral Sundress (Ladies)
  if (clothStyle === 'ladies-euro-sundress') {
    const topHalf = w * (bodyType === 'fatty' ? 0.58 : bodyType === 'girl' ? 0.42 : 0.48);
    const flare = w * 0.96 * (bodyType === 'fatty' ? 1.12 : 1);
    const skirtBottom = halfH + 19;
    ctx.beginPath();
    ctx.moveTo(-topHalf, -halfH + 3);
    ctx.quadraticCurveTo(-topHalf * 0.45, -halfH - 1, 0, -halfH + 4);
    ctx.quadraticCurveTo(topHalf * 0.45, -halfH - 1, topHalf, -halfH + 3);
    ctx.quadraticCurveTo(w * 0.3, 0, flare, skirtBottom);
    ctx.quadraticCurveTo(0, skirtBottom + 4, -flare, skirtBottom);
    ctx.quadraticCurveTo(-w * 0.3, 0, -topHalf, -halfH + 3);
    ctx.closePath();
    fillAndStroke(clothCol, outlineCol);

    if (!isOutlineOnly) {
      // Waist ribbon sash
      ctx.fillStyle = clothSubCol;
      ctx.fillRect(-w * 0.46, 0, w * 0.92, 4.0);
      // Mediterranean summer floral accents on skirt
      const petals: [number, number][] = [
        [-6, 10],
        [4, 14],
        [-2, 22],
        [9, 24],
        [-10, 25],
      ];
      for (const [fx, fy] of petals) {
        ctx.fillStyle = clothSubCol;
        ctx.beginPath();
        ctx.arc(fx, fy, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(fx, fy, 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    return;
  }

  // European Pinafore Jumper Dress (Child)
  if (clothStyle === 'child-euro-pinafore') {
    const flare = w * 0.92;
    const skirtBottom = halfH + 14;
    // White collared inner blouse at shoulders
    ctx.beginPath();
    ctx.roundRect(-w * 0.48, -halfH, w * 0.96, 14, [rad, rad, 2, 2]);
    fillAndStroke(clothSubCol, outlineCol);
    // Pinafore dress body + flared skirt
    ctx.beginPath();
    ctx.moveTo(-w * 0.42, -halfH + 6);
    ctx.lineTo(w * 0.42, -halfH + 6);
    ctx.quadraticCurveTo(w * 0.46, 3, flare, skirtBottom);
    ctx.quadraticCurveTo(0, skirtBottom + 3, -flare, skirtBottom);
    ctx.quadraticCurveTo(-w * 0.46, 3, -w * 0.42, -halfH + 6);
    ctx.closePath();
    fillAndStroke(clothCol, outlineCol);

    if (!isOutlineOnly) {
      // Shoulder pinafore straps + cute white buttons
      ctx.fillStyle = clothCol;
      ctx.fillRect(-w * 0.36, -halfH, 3.6, 8);
      ctx.fillRect(w * 0.36 - 3.6, -halfH, 3.6, 8);
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(-w * 0.24, -halfH + 8, 1.5, 0, Math.PI * 2);
      ctx.arc(w * 0.24, -halfH + 8, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  // European Grandma Floral Dress (Old Age)
  if (clothStyle === 'old-ladies-floral') {
    const topHalf = w * (bodyType === 'fatty' ? 0.6 : 0.5);
    const flare = w * 0.94 * (bodyType === 'fatty' ? 1.1 : 1);
    const dressBottom = halfH + 23;
    ctx.beginPath();
    ctx.moveTo(-topHalf, -halfH);
    ctx.lineTo(topHalf, -halfH);
    ctx.quadraticCurveTo(w * 0.48, 2, flare, dressBottom);
    ctx.quadraticCurveTo(0, dressBottom + 3, -flare, dressBottom);
    ctx.quadraticCurveTo(-w * 0.48, 2, -topHalf, -halfH);
    ctx.closePath();
    fillAndStroke(clothCol, outlineCol);

    if (!isOutlineOnly) {
      // Vintage white lace Peter Pan collar
      ctx.fillStyle = clothSubCol;
      ctx.beginPath();
      ctx.ellipse(-4.2, -halfH + 3.2, 4.8, 2.8, 0.2, 0, Math.PI * 2);
      ctx.ellipse(4.2, -halfH + 3.2, 4.8, 2.8, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = outlineCol;
      ctx.lineWidth = 0.9;
      ctx.stroke();

      // Subtle classic floral buds across skirt & bodice
      const blossoms: [number, number][] = [
        [-5, -3],
        [6, -1],
        [-7, 10],
        [3, 13],
        [-2, 22],
        [8, 25],
        [-10, 26],
      ];
      for (const [fx, fy] of blossoms) {
        ctx.fillStyle = clothSubCol;
        ctx.beginPath();
        ctx.arc(fx, fy, 2.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FACC15';
        ctx.beginPath();
        ctx.arc(fx, fy, 0.85, 0, Math.PI * 2);
        ctx.fill();
      }
      // Waist ribbon
      ctx.fillStyle = shadeHexColor(clothCol, -25);
      ctx.fillRect(-topHalf * 0.95, 2, topHalf * 1.9, 3.2);
    }
    return;
  }

  // European Elder Coat & Draped Plaid Shawl (Old Age)
  if (clothStyle === 'old-ladies-shawl') {
    const topHalf = w * (bodyType === 'fatty' ? 0.62 : 0.52);
    const hemHalf = w * 0.9 * (bodyType === 'fatty' ? 1.1 : 1);
    const coatBottom = halfH + 22;
    ctx.beginPath();
    ctx.moveTo(-topHalf, -halfH);
    ctx.lineTo(topHalf, -halfH);
    ctx.lineTo(hemHalf, coatBottom);
    ctx.quadraticCurveTo(0, coatBottom + 3, -hemHalf, coatBottom);
    ctx.closePath();
    fillAndStroke(clothCol, outlineCol);

    if (!isOutlineOnly) {
      // Cozy triangular draped wool shawl across shoulders & chest
      ctx.beginPath();
      ctx.moveTo(-topHalf * 1.12, -halfH + 2);
      ctx.lineTo(topHalf * 1.12, -halfH + 2);
      ctx.lineTo(topHalf * 0.72, 6);
      ctx.lineTo(0, 12);
      ctx.lineTo(-topHalf * 0.72, 6);
      ctx.closePath();
      fillAndStroke(clothSubCol, outlineCol);

      // Subtle tartan plaid cross lines on shawl
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.32)';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.moveTo(-topHalf * 0.75, -halfH + 7);
      ctx.lineTo(topHalf * 0.75, -halfH + 7);
      ctx.moveTo(-4, -halfH + 2);
      ctx.lineTo(-4, 9);
      ctx.moveTo(4, -halfH + 2);
      ctx.lineTo(4, 9);
      ctx.stroke();

      // Vintage gold brooch pin at collar
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(0, -halfH + 7, 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = outlineCol;
      ctx.lineWidth = 0.9;
      ctx.stroke();
    }
    return;
  }

  // Standard torso shape for remaining styles (now anatomically sculpted by bodyType!)
  const baseFill =
    clothStyle === 'none'
      ? isRealistic
        ? clothCol
        : fallbackBodyCol
      : clothCol;
  traceBodyTorsoPath();
  fillAndStroke(baseFill, outlineCol);

  // Subtle anatomical detail lines for Bodybuilder / Fatty so silhouette reads unmistakably
  if (!isOutlineOnly && bodyType === 'bodybuilder') {
    ctx.save();
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.28)';
    ctx.lineWidth = 1.5;
    ctx.lineCap = 'round';
    // Pectoral muscle definition
    ctx.beginPath();
    ctx.moveTo(-w * 0.45, -halfH + 11);
    ctx.quadraticCurveTo(-w * 0.2, -halfH + 15, -1, -halfH + 12);
    ctx.moveTo(w * 0.45, -halfH + 11);
    ctx.quadraticCurveTo(w * 0.2, -halfH + 15, 1, -halfH + 12);
    ctx.stroke();
    // Defined core / abs lines when bare or gym tank
    if (clothStyle === 'none' || clothStyle === 'gents-gym') {
      ctx.beginPath();
      ctx.moveTo(0, -halfH + 14);
      ctx.lineTo(0, halfH - 7);
      ctx.moveTo(-4.5, -halfH + 20);
      ctx.lineTo(4.5, -halfH + 20);
      ctx.moveTo(-4, -halfH + 26);
      ctx.lineTo(4, -halfH + 26);
      ctx.stroke();
    }
    ctx.restore();
  } else if (!isOutlineOnly && bodyType === 'fatty') {
    ctx.save();
    // Soft shaded belly curvature line
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.2)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 4, Math.max(w * 0.42, 11), 0.3, Math.PI - 0.3);
    ctx.stroke();
    ctx.restore();
  }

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
      const beltW = bodyType === 'girl' ? w * 0.85 : bodyType === 'fatty' ? w * 1.2 : w - 2;
      ctx.fillRect(-beltW / 2, halfH - 6.5, beltW, 4);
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

    // === NEW EUROPEAN / UK / US GENTS OUTFITS ===
    case 'gents-uk-tweed':
    case 'old-gents-tweed': {
      // Woven tweed speckle/crosshatch texture
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.22)';
      ctx.lineWidth = 0.9;
      for (let ty = -halfH + 6; ty < halfH - 4; ty += 5) {
        ctx.beginPath();
        ctx.moveTo(-w * 0.42, ty);
        ctx.lineTo(w * 0.42, ty);
        ctx.stroke();
      }
      // Contrasting British waistcoat vest inside open jacket
      ctx.fillStyle = clothSubCol;
      ctx.beginPath();
      ctx.moveTo(-5.8, -halfH + 3);
      ctx.lineTo(5.8, -halfH + 3);
      ctx.lineTo(4.6, halfH - 2);
      ctx.lineTo(-4.6, halfH - 2);
      ctx.closePath();
      ctx.fill();
      // Crisp white collared shirt V
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(-4.8, -halfH + 1);
      ctx.lineTo(4.8, -halfH + 1);
      ctx.lineTo(0, -halfH + 11);
      ctx.closePath();
      ctx.fill();
      // Burgundy heritage tie or bowtie
      ctx.fillStyle = '#991B1B';
      ctx.beginPath();
      ctx.moveTo(-1.5, -halfH + 2.5);
      ctx.lineTo(1.5, -halfH + 2.5);
      ctx.lineTo(1.9, -halfH + 10);
      ctx.lineTo(0, -halfH + 12.5);
      ctx.lineTo(-1.9, -halfH + 10);
      ctx.closePath();
      ctx.fill();
      // Gold pocket-watch chain draped across waistcoat!
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(0, 1);
      ctx.quadraticCurveTo(3.5, 6.5, 6.5, 2.5);
      ctx.stroke();
      break;
    }

    case 'gents-euro-turtleneck': {
      // Open European wool coat with sleek inner turtleneck sweater
      ctx.fillStyle = clothSubCol;
      ctx.fillRect(-5.2, -halfH - 2.5, 10.4, torsoH + 1.5);
      // High ribbed turtleneck collar
      ctx.fillStyle = shadeHexColor(clothSubCol, 15);
      ctx.beginPath();
      ctx.roundRect(-5.4, -halfH - 3.5, 10.8, 6.2, 2);
      ctx.fill();
      ctx.strokeStyle = outlineCol;
      ctx.lineWidth = 1.0;
      ctx.stroke();
      // Tailored overcoat lapels
      ctx.strokeStyle = shadeHexColor(clothCol, -28);
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-5.2, -halfH + 2);
      ctx.lineTo(-8.5, -halfH + 10);
      ctx.lineTo(-5.2, -halfH + 16);
      ctx.moveTo(5.2, -halfH + 2);
      ctx.lineTo(8.5, -halfH + 10);
      ctx.lineTo(5.2, -halfH + 16);
      ctx.stroke();
      break;
    }

    case 'gents-us-varsity':
    case 'child-us-varsity': {
      // White contrast raglan shoulder trim + center snap placket
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(-1.5, -halfH + 2, 3.0, torsoH - 4);
      // Striped varsity knit collar & waist cuff
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(-w * 0.48, halfH - 5, w * 0.96, 4.2);
      ctx.fillStyle = clothCol;
      ctx.fillRect(-w * 0.48, halfH - 3.5, w * 0.96, 1.4);
      // Varsity snap buttons
      ctx.fillStyle = '#0F172A';
      for (const by of [-10, -3, 4, 11]) {
        ctx.beginPath();
        ctx.arc(0, by, 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
      // Classic chest varsity letter patch ('V' / 'A')
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.roundRect(2.6, -10, 6.2, 7.2, 1.5);
      ctx.fill();
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(4.0, -8.5);
      ctx.lineTo(5.7, -4.5);
      ctx.lineTo(7.4, -8.5);
      ctx.stroke();
      break;
    }

    case 'gents-us-flannel': {
      // Classic American plaid checkered flannel grid
      ctx.save();
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.45)';
      ctx.lineWidth = 2.0;
      for (let gx = -w * 0.36; gx <= w * 0.36; gx += 6.5) {
        ctx.beginPath();
        ctx.moveTo(gx, -halfH + 2);
        ctx.lineTo(gx, halfH - 5);
        ctx.stroke();
      }
      for (let gy = -halfH + 6; gy <= halfH - 6; gy += 6.5) {
        ctx.beginPath();
        ctx.moveTo(-w * 0.46, gy);
        ctx.lineTo(w * 0.46, gy);
        ctx.stroke();
      }
      // White shirt collar + twin buttoned chest pockets
      ctx.fillStyle = shadeHexColor(clothCol, -18);
      ctx.fillRect(-w * 0.38, -8, 5.2, 5.2);
      ctx.fillRect(w * 0.38 - 5.2, -8, 5.2, 5.2);
      // Brown leather belt + brass buckle
      ctx.fillStyle = '#78350F';
      ctx.fillRect(-w * 0.48, halfH - 5.2, w * 0.96, 4.4);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(-2.4, halfH - 4.8, 4.8, 3.6);
      ctx.restore();
      break;
    }

    case 'gents-us-cowboy': {
      // Western light shirt inside open brown suede vest
      ctx.fillStyle = '#FEF3C7';
      ctx.fillRect(-5.0, -halfH + 1, 10.0, torsoH - 5);
      // Red cowboy triangular neck bandana
      ctx.fillStyle = '#DC2626';
      ctx.beginPath();
      ctx.moveTo(-6.5, -halfH + 1);
      ctx.lineTo(6.5, -halfH + 1);
      ctx.lineTo(0, -halfH + 11.5);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = outlineCol;
      ctx.lineWidth = 1.0;
      ctx.stroke();
      // Fringed vest hem ticks
      ctx.strokeStyle = shadeHexColor(clothCol, -35);
      ctx.lineWidth = 1.2;
      for (let fx = -w * 0.42; fx <= w * 0.42; fx += 3.2) {
        if (Math.abs(fx) < 3.5) continue;
        ctx.beginPath();
        ctx.moveTo(fx, halfH - 8);
        ctx.lineTo(fx, halfH - 4);
        ctx.stroke();
      }
      // Leather rodeo belt + big gold Western buckle
      ctx.fillStyle = '#451A03';
      ctx.fillRect(-w * 0.48, halfH - 5, w * 0.96, 4.5);
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.ellipse(0, halfH - 2.8, 4.2, 2.8, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'gents-euro-polo': {
      // Crisp preppy European polo collar + 2-button placket
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(-6.2, -halfH + 1);
      ctx.lineTo(-1, -halfH + 6.5);
      ctx.lineTo(-1, -halfH + 1);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(6.2, -halfH + 1);
      ctx.lineTo(1, -halfH + 6.5);
      ctx.lineTo(1, -halfH + 1);
      ctx.closePath();
      ctx.fill();
      // Placket + buttons
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(0, -halfH + 4);
      ctx.lineTo(0, -halfH + 12);
      ctx.stroke();
      // Small preppy chest crest
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(4.8, -6, 2.0, 0, Math.PI * 2);
      ctx.fill();
      // Smart tan leather belt over chinos
      ctx.fillStyle = '#78350F';
      ctx.fillRect(-w * 0.48, halfH - 5.2, w * 0.96, 4.2);
      ctx.fillStyle = '#E2E8F0';
      ctx.fillRect(-2.0, halfH - 4.8, 4.0, 3.4);
      break;
    }

    // === NEW EUROPEAN / UK / US LADIES OUTFITS ===
    case 'ladies-uk-tartan': {
      // White Peter Pan collar at sweater neckline
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.ellipse(-4, -halfH + 2.5, 4.5, 2.5, 0.2, 0, Math.PI * 2);
      ctx.ellipse(4, -halfH + 2.5, 4.5, 2.5, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = outlineCol;
      ctx.lineWidth = 0.9;
      ctx.stroke();
      // Flared British/Scottish Tartan plaid skirt
      const skTop = 1;
      const skBot = halfH + 15;
      ctx.beginPath();
      ctx.moveTo(-w * 0.5, skTop);
      ctx.lineTo(w * 0.5, skTop);
      ctx.lineTo(w * 0.94, skBot);
      ctx.lineTo(-w * 0.94, skBot);
      ctx.closePath();
      fillAndStroke(clothSubCol, outlineCol);
      // Tartan cross plaid stripes on skirt
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-w * 0.65, skTop + 6);
      ctx.lineTo(w * 0.65, skTop + 6);
      ctx.moveTo(-w * 0.82, skTop + 13);
      ctx.lineTo(w * 0.82, skTop + 13);
      ctx.moveTo(-4, skTop + 1);
      ctx.lineTo(-7, skBot - 1);
      ctx.moveTo(4, skTop + 1);
      ctx.lineTo(7, skBot - 1);
      ctx.stroke();
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(0, skTop + 1);
      ctx.lineTo(0, skBot - 1);
      ctx.stroke();
      break;
    }

    case 'ladies-euro-chic': {
      // French Breton horizontal navy stripes on top
      ctx.fillStyle = '#1E3A8A';
      for (let sy = -halfH + 5; sy <= 0; sy += 4.5) {
        ctx.fillRect(-w * 0.46, sy, w * 0.92, 1.8);
      }
      // Iconic knotted Parisian red neckerchief
      ctx.fillStyle = '#DC2626';
      ctx.beginPath();
      ctx.ellipse(0, -halfH + 2.5, 5.4, 2.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(2, -halfH + 3.5);
      ctx.lineTo(6.5, -halfH + 11);
      ctx.lineTo(3.2, -halfH + 12);
      ctx.closePath();
      ctx.fill();
      // High-waisted flared Parisian skirt
      ctx.beginPath();
      ctx.moveTo(-w * 0.48, 2);
      ctx.lineTo(w * 0.48, 2);
      ctx.lineTo(w * 0.9, halfH + 15);
      ctx.lineTo(-w * 0.9, halfH + 15);
      ctx.closePath();
      fillAndStroke(clothSubCol, outlineCol);
      break;
    }

    case 'ladies-us-denim': {
      // White inner tee visible down center of open American denim jacket
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-3.8, -halfH + 1, 7.6, torsoH - 3);
      // Gold topstitch seams + chest flap pockets
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(-4.6, -halfH + 2);
      ctx.lineTo(-4.6, halfH - 2);
      ctx.moveTo(4.6, -halfH + 2);
      ctx.lineTo(4.6, halfH - 2);
      ctx.stroke();
      ctx.strokeRect(-w * 0.42, -9, 4.4, 4.4);
      ctx.strokeRect(w * 0.42 - 4.4, -9, 4.4, 4.4);
      // Denim silver buttons
      ctx.fillStyle = '#E2E8F0';
      for (const by of [-6, 1, 8]) {
        ctx.beginPath();
        ctx.arc(-4.6, by, 1.0, 0, Math.PI * 2);
        ctx.arc(4.6, by, 1.0, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'ladies-us-athleisure': {
      // Center athletic half-zipper + crisp white racing side stripes
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, -halfH + 1);
      ctx.lineTo(0, -halfH + 13);
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-w * 0.46, -halfH + 4, 2.0, torsoH - 10);
      ctx.fillRect(w * 0.46 - 2.0, -halfH + 4, 2.0, torsoH - 10);
      // Sleek high-waisted dark active legging band
      ctx.fillStyle = clothSubCol;
      ctx.fillRect(-w * 0.48, halfH - 7, w * 0.96, 7);
      break;
    }

    // === NEW EUROPEAN / UK / US CHILD OUTFITS ===
    case 'child-uk-prep': {
      // Crisp white shirt V + British diagonal-striped school tie
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(-5.0, -halfH + 1);
      ctx.lineTo(5.0, -halfH + 1);
      ctx.lineTo(0, -halfH + 13);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#DC2626';
      ctx.beginPath();
      ctx.moveTo(-1.5, -halfH + 2);
      ctx.lineTo(1.5, -halfH + 2);
      ctx.lineTo(1.8, -halfH + 13);
      ctx.lineTo(0, -halfH + 16);
      ctx.lineTo(-1.8, -halfH + 13);
      ctx.closePath();
      ctx.fill();
      // Gold school blazer trim & crest badge
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-w * 0.46, -halfH + 2);
      ctx.lineTo(-w * 0.46, halfH - 2);
      ctx.moveTo(w * 0.46, -halfH + 2);
      ctx.lineTo(w * 0.46, halfH - 2);
      ctx.stroke();
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(5.0, -6, 2.2, 0, Math.PI * 2);
      ctx.fill();
      // Tailored shorts/skirt hem
      ctx.beginPath();
      ctx.roundRect(-w * 0.5, halfH - 4, w, 10, 2);
      fillAndStroke(clothSubCol, outlineCol);
      break;
    }

    case 'child-us-hoodie': {
      // Color-block upper chest stripe + white drawstrings + star patch
      ctx.fillStyle = shadeHexColor(clothCol, -22);
      ctx.fillRect(-w * 0.46, -halfH + 10, w * 0.92, 6);
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-3.2, -halfH + 2);
      ctx.lineTo(-3.2, -halfH + 10);
      ctx.moveTo(3.2, -halfH + 2);
      ctx.lineTo(3.2, -halfH + 10);
      ctx.stroke();
      // Bright yellow US kid star graphic
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(0, -3, 3.2, 0, Math.PI * 2);
      ctx.fill();
      // Kangaroo front pocket
      ctx.fillStyle = shadeHexColor(clothCol, -18);
      ctx.beginPath();
      ctx.roundRect(-w * 0.34, 4, w * 0.68, 8, 3);
      ctx.fill();
      break;
    }

    case 'child-euro-sailor': {
      // Iconic European navy sailor flap collar with white double trim
      ctx.fillStyle = clothSubCol;
      ctx.beginPath();
      ctx.moveTo(-w * 0.5, -halfH + 1);
      ctx.lineTo(w * 0.5, -halfH + 1);
      ctx.lineTo(w * 0.4, -halfH + 13);
      ctx.lineTo(0, -halfH + 8);
      ctx.lineTo(-w * 0.4, -halfH + 13);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-w * 0.42, -halfH + 10.5);
      ctx.lineTo(0, -halfH + 6);
      ctx.lineTo(w * 0.42, -halfH + 10.5);
      ctx.stroke();
      // Red sailor neckerchief bow
      ctx.fillStyle = '#DC2626';
      ctx.beginPath();
      ctx.moveTo(-3.5, -halfH + 7);
      ctx.lineTo(3.5, -halfH + 7);
      ctx.lineTo(0, -halfH + 13);
      ctx.closePath();
      ctx.fill();
      // Navy sailor shorts hem
      ctx.beginPath();
      ctx.roundRect(-w * 0.5, halfH - 5, w, 10, 2);
      fillAndStroke(clothSubCol, outlineCol);
      break;
    }

    case 'child-winter-puffer': {
      // Quilted horizontal puffer baffle seams
      ctx.strokeStyle = shadeHexColor(clothCol, -28);
      ctx.lineWidth = 1.4;
      for (let py = -halfH + 8; py < halfH - 2; py += 6.5) {
        ctx.beginPath();
        ctx.moveTo(-w * 0.47, py);
        ctx.lineTo(w * 0.47, py);
        ctx.stroke();
      }
      // Center zipper
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(0, -halfH + 3);
      ctx.lineTo(0, halfH - 2);
      ctx.stroke();
      // Cozy striped winter wool scarf around neck + hanging end
      ctx.fillStyle = clothSubCol;
      ctx.beginPath();
      ctx.roundRect(-w * 0.5, -halfH - 1, w, 5.5, 2.5);
      ctx.fill();
      ctx.strokeStyle = outlineCol;
      ctx.lineWidth = 1.0;
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(2.2, -halfH + 3.5, 4.6, 12.5, 1.5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(2.6, -halfH + 8, 3.8, 1.8);
      ctx.fillRect(2.6, -halfH + 12, 3.8, 1.8);
      break;
    }

    // === NEW EUROPEAN / UK / US OLD AGE OUTFITS ===
    case 'old-gents-cardigan': {
      // White collared shirt V + muted knit tie inside grandpa cardigan
      ctx.fillStyle = '#F8FAFC';
      ctx.beginPath();
      ctx.moveTo(-5.6, -halfH + 1);
      ctx.lineTo(5.6, -halfH + 1);
      ctx.lineTo(0, -halfH + 15);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#991B1B';
      ctx.beginPath();
      ctx.moveTo(-1.6, -halfH + 3);
      ctx.lineTo(1.6, -halfH + 3);
      ctx.lineTo(2.0, -halfH + 13);
      ctx.lineTo(0, -halfH + 15.5);
      ctx.lineTo(-2.0, -halfH + 13);
      ctx.closePath();
      ctx.fill();
      // Center button placket & wooden cardigan buttons
      ctx.strokeStyle = shadeHexColor(clothCol, -30);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(0, -halfH + 14);
      ctx.lineTo(0, halfH - 1);
      ctx.stroke();
      ctx.fillStyle = '#451A03';
      for (const by of [1, 7, 13]) {
        ctx.beginPath();
        ctx.arc(0, by, 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
      // Twin cozy knit side pockets
      ctx.fillStyle = shadeHexColor(clothCol, -16);
      ctx.fillRect(-w * 0.42, 4, 5.4, 6.2);
      ctx.fillRect(w * 0.42 - 5.4, 4, 5.4, 6.2);
      break;
    }

    case 'old-gents-suspenders': {
      // Crisp shirt center button line + bow tie
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.25)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(0, -halfH + 4);
      ctx.lineTo(0, halfH - 8);
      ctx.stroke();
      // Classic grandpa red/burgundy bow tie
      ctx.fillStyle = '#991B1B';
      ctx.beginPath();
      ctx.moveTo(0, -halfH + 3.5);
      ctx.lineTo(-4.8, -halfH + 1.2);
      ctx.lineTo(-4.8, -halfH + 6.0);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0, -halfH + 3.5);
      ctx.lineTo(4.8, -halfH + 1.2);
      ctx.lineTo(4.8, -halfH + 6.0);
      ctx.closePath();
      ctx.fill();
      // High-waisted trousers band
      ctx.fillStyle = clothSubCol;
      ctx.fillRect(-w * 0.5, halfH - 10, w, 10.5);
      // Twin vertical suspenders/braces + metal clips!
      ctx.fillStyle = '#7C2D12';
      ctx.fillRect(-w * 0.3, -halfH + 1, 2.8, torsoH - 9);
      ctx.fillRect(w * 0.3 - 2.8, -halfH + 1, 2.8, torsoH - 9);
      ctx.fillStyle = '#E2E8F0';
      ctx.fillRect(-w * 0.3 - 0.5, halfH - 11.2, 3.8, 2.4);
      ctx.fillRect(w * 0.3 - 3.3, halfH - 11.2, 3.8, 2.4);
      break;
    }

    case 'old-ladies-cardigan': {
      // Soft blouse collar + pearl necklace beads!
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(0, -halfH + 1.5, 5.2, 0, Math.PI);
      ctx.fill();
      ctx.fillStyle = '#FEFCE8';
      for (const px of [-4.2, -2.1, 0, 2.1, 4.2]) {
        const py = -halfH + 5.8 - Math.abs(px) * 0.45;
        ctx.beginPath();
        ctx.arc(px, py, 1.35, 0, Math.PI * 2);
        ctx.fill();
      }
      // Cardigan buttons down front
      ctx.fillStyle = '#FFFFFF';
      for (const by of [-4, 0]) {
        ctx.beginPath();
        ctx.arc(0, by, 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
      // Modest British grandmother pleated calf-length skirt
      ctx.beginPath();
      ctx.moveTo(-w * 0.52, 2);
      ctx.lineTo(w * 0.52, 2);
      ctx.lineTo(w * 0.88, halfH + 20);
      ctx.lineTo(-w * 0.88, halfH + 20);
      ctx.closePath();
      fillAndStroke(clothSubCol, outlineCol);
      // Vertical skirt pleats
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.32)';
      ctx.lineWidth = 1.0;
      for (const px of [-4.5, 0, 4.5]) {
        ctx.beginPath();
        ctx.moveTo(px, 3);
        ctx.lineTo(px * 1.45, halfH + 19);
        ctx.stroke();
      }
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

    case 'gents-chelsea':
    case 'ladies-ankle-boots': {
      // Sleek European / UK Chelsea or ankle boot with elastic side panel
      ctx.beginPath();
      ctx.roundRect(-3.8, -6.5, 7.6, 8.2, 2);
      ctx.ellipse(3.0, 1.4, 6.2, 3.0, 0, 0, Math.PI * 2);
      fillAndStroke(shoeCol, outlineCol);
      if (!isOutlineOnly) {
        ctx.fillStyle = '#0F172A';
        ctx.fillRect(-1.4, -5.0, 2.8, 4.4);
      }
      break;
    }

    case 'gents-cowboy-boots': {
      // Pointed US Western cowboy boot with stacked heel & decorative shaft stitch
      ctx.beginPath();
      ctx.roundRect(-4.0, -9.5, 7.8, 11.2, 1.5);
      ctx.moveTo(-4.0, 1.5);
      ctx.lineTo(10.5, 2.2);
      ctx.quadraticCurveTo(8.5, -1.8, 3.4, -1.5);
      ctx.closePath();
      fillAndStroke(shoeCol, outlineCol);
      if (!isOutlineOnly) {
        ctx.strokeStyle = '#FACC15';
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.moveTo(-2.2, -7.2);
        ctx.lineTo(0, -4.5);
        ctx.lineTo(2.2, -7.2);
        ctx.stroke();
      }
      break;
    }

    case 'old-brogues': {
      // Classic UK Elder Oxford brogue with wingtip detailing
      ctx.beginPath();
      ctx.moveTo(-4.6, -2.0);
      ctx.lineTo(1.6, -2.5);
      ctx.quadraticCurveTo(9.4, -1.0, 9.4, 2.5);
      ctx.lineTo(-4.6, 2.5);
      ctx.closePath();
      fillAndStroke(shoeCol, outlineCol);
      if (!isOutlineOnly) {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.arc(5.5, 1.2, 2.4, Math.PI, Math.PI * 1.85);
        ctx.stroke();
      }
      break;
    }

    case 'old-comfort-shoes': {
      // Soft rounded elder comfort walking shoe / slipper with cushioned sole
      ctx.beginPath();
      ctx.ellipse(2.2, 0.8, 6.6, 3.4, 0, 0, Math.PI * 2);
      fillAndStroke(shoeCol, outlineCol);
      if (!isOutlineOnly) {
        ctx.fillStyle = '#E2E8F0';
        ctx.fillRect(-3.8, 2.4, 12.0, 1.8);
      }
      break;
    }

    default:
      break;
  }

  ctx.restore();
}

/**
 * Draws custom Eye Styles (Big Round, Almond, Long Lashes, Sharp, Half-Lidded,
 * Bright Sparkle, Elder Wise, Glasses, Sunglasses) while respecting expressions & auto-blink.
 * Returns true if it handled rendering the eyes (false falls back to classic expression eyes).
 */
export function drawCustomEyePair(
  ctx: CanvasRenderingContext2D,
  eyeStyle: StickmanEyeStyle,
  eyeCol: string,
  activeExpr: StickmanExpression,
  blinkScale: number,
  outlineCol: string,
  isOutlineOnly: boolean,
  isElderBody: boolean,
  faceView: StickmanFaceView = 'front'
): boolean {
  if (eyeStyle === 'default') return false;

  const isSideProfile = faceView === 'left' || faceView === 'right';
  const sideDir: -1 | 1 = faceView === 'left' ? -1 : 1;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = isElderBody && !isOutlineOnly ? '#64748B' : outlineCol;

  // 1. Expression-driven Eyebrows (two brows in Front view, single angled brow in One-Side profile)
  ctx.lineWidth = isElderBody ? 2.1 : 1.7;
  if (isSideProfile) {
    if (activeExpr === 'serious') {
      ctx.beginPath();
      ctx.moveTo(-sideDir * 3.6, -6.8);
      ctx.lineTo(sideDir * 3.2, -5.6);
      ctx.stroke();
    } else if (activeExpr === 'angry') {
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-sideDir * 3.8, -8.1);
      ctx.lineTo(sideDir * 3.2, -4.8);
      ctx.stroke();
    } else if (activeExpr === 'sad') {
      ctx.beginPath();
      ctx.moveTo(-sideDir * 3.8, -5.2);
      ctx.lineTo(sideDir * 3.2, -7.6);
      ctx.stroke();
    } else if (activeExpr === 'thinking') {
      ctx.beginPath();
      ctx.moveTo(-sideDir * 3.6, -7.4);
      ctx.quadraticCurveTo(0, -9.6, sideDir * 3.2, -7.2);
      ctx.stroke();
    } else if (activeExpr === 'surprised') {
      ctx.beginPath();
      ctx.arc(0, -7.2, 3.1, Math.PI + 0.3, -0.3);
      ctx.stroke();
    } else if (eyeStyle === 'lashes' || eyeStyle === 'almond' || eyeStyle === 'elder') {
      ctx.lineWidth = eyeStyle === 'elder' ? 2.0 : 1.3;
      ctx.beginPath();
      ctx.arc(0, -5.8, 3.2, Math.PI + 0.45, -0.45);
      ctx.stroke();
    }
  } else {
    if (activeExpr === 'serious') {
      ctx.beginPath();
      ctx.moveTo(-8.6, -6.8);
      ctx.lineTo(-2.2, -5.8);
      ctx.moveTo(2.2, -5.8);
      ctx.lineTo(8.6, -6.8);
      ctx.stroke();
    } else if (activeExpr === 'angry') {
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-8.8, -8.0);
      ctx.lineTo(-2.0, -4.8);
      ctx.moveTo(8.8, -8.0);
      ctx.lineTo(2.0, -4.8);
      ctx.stroke();
    } else if (activeExpr === 'sad') {
      ctx.beginPath();
      ctx.moveTo(-8.8, -5.2);
      ctx.lineTo(-2.4, -7.6);
      ctx.moveTo(2.4, -7.6);
      ctx.lineTo(8.8, -5.2);
      ctx.stroke();
    } else if (activeExpr === 'thinking') {
      ctx.beginPath();
      ctx.moveTo(-8.6, -7.8);
      ctx.quadraticCurveTo(-5.4, -9.8, -2.2, -7.5);
      ctx.moveTo(2.2, -6.2);
      ctx.lineTo(8.6, -6.2);
      ctx.stroke();
    } else if (activeExpr === 'surprised') {
      ctx.beginPath();
      ctx.arc(-5.4, -7.2, 3.2, Math.PI + 0.3, -0.3);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(5.4, -7.2, 3.2, Math.PI + 0.3, -0.3);
      ctx.stroke();
    } else if (eyeStyle === 'lashes' || eyeStyle === 'almond' || eyeStyle === 'elder') {
      // Soft neutral arched brows
      ctx.lineWidth = eyeStyle === 'elder' ? 2.0 : 1.3;
      ctx.beginPath();
      ctx.arc(-5.4, -5.8, 3.4, Math.PI + 0.45, -0.45);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(5.4, -5.8, 3.4, Math.PI + 0.45, -0.45);
      ctx.stroke();
    }
  }

  // Sunglasses renders sleek tinted shades directly over the eye area
  if (eyeStyle === 'sunglasses') {
    ctx.strokeStyle = outlineCol;
    ctx.lineWidth = 1.6;
    if (isSideProfile) {
      // Single side-profile tinted lens + temple arm extending back to ear
      const lx = sideDir === 1 ? -3.6 : -4.8;
      ctx.beginPath();
      ctx.roundRect(lx, -5.6, 8.4, 6.6, 2.2);
      if (!isOutlineOnly) {
        ctx.fillStyle = eyeCol || '#0F172A';
        ctx.fill();
      }
      ctx.stroke();
      if (!isOutlineOnly) {
        ctx.strokeStyle = 'rgba(255,255,255,0.45)';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(lx + 1.8, -4.4);
        ctx.lineTo(lx + 4.4, -0.5);
        ctx.stroke();
        ctx.strokeStyle = outlineCol;
        ctx.lineWidth = 1.6;
      }
      // Side temple bar toward ear
      ctx.beginPath();
      ctx.moveTo(-sideDir * 3.8, -3.2);
      ctx.lineTo(-sideDir * 12.6, -2.0);
      ctx.stroke();
      ctx.restore();
      return true;
    }

    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.roundRect(side === -1 ? -11.2 : 1.0, -5.6, 10.2, 6.8, 2.2);
      if (!isOutlineOnly) {
        ctx.fillStyle = eyeCol || '#0F172A';
        ctx.fill();
      }
      ctx.stroke();
      // Diagonal glossy sheen
      if (!isOutlineOnly) {
        ctx.strokeStyle = 'rgba(255,255,255,0.45)';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(side === -1 ? -9.0 : 3.2, -4.4);
        ctx.lineTo(side === -1 ? -6.2 : 6.0, -0.4);
        ctx.stroke();
        ctx.strokeStyle = outlineCol;
        ctx.lineWidth = 1.6;
      }
    }
    // Nose bridge & side temples
    ctx.beginPath();
    ctx.moveTo(-1.0, -2.6);
    ctx.lineTo(1.0, -2.6);
    ctx.moveTo(-11.2, -3.2);
    ctx.lineTo(-14.6, -2.2);
    ctx.moveTo(11.2, -3.2);
    ctx.lineTo(14.6, -2.2);
    ctx.stroke();
    ctx.restore();
    return true;
  }

  // Draw individual eyes (left & right in Front view, single side-profile eye in Left/Right view)
  const drawSingleEye = (ex: number, side: -1 | 1) => {
    // Handle wink right eye (or single visible profile eye) or happy closed arc eyes cleanly
    if (activeExpr === 'wink' && (isSideProfile || side === 1)) {
      ctx.strokeStyle = outlineCol;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.arc(ex, -1.6, 3.1, Math.PI + 0.25, -0.25);
      ctx.stroke();
      return;
    }
    if (activeExpr === 'happy' && eyeStyle !== 'glasses') {
      ctx.strokeStyle = outlineCol;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.arc(ex, -1.4, 3.2, Math.PI + 0.22, -0.22);
      ctx.stroke();
      if (eyeStyle === 'lashes') {
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(ex + side * 3.1, -2.2);
        ctx.lineTo(ex + side * 5.0, -3.8);
        ctx.stroke();
      }
      return;
    }

    ctx.save();
    ctx.translate(ex, -2.0);
    ctx.scale(1, activeExpr === 'surprised' ? 1.15 : blinkScale);

    const irisCol = isOutlineOnly ? outlineCol : eyeCol || '#2563EB';

    if (eyeStyle === 'round' || eyeStyle === 'glasses') {
      // Crisp white sclera + colored iris + pupil + specular catchlight
      ctx.beginPath();
      ctx.arc(0, 0, 3.4, 0, Math.PI * 2);
      if (!isOutlineOnly) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
      }
      ctx.strokeStyle = outlineCol;
      ctx.lineWidth = 1.4;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, 2.0, 0, Math.PI * 2);
      ctx.fillStyle = irisCol;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(0, 0, 1.0, 0, Math.PI * 2);
      ctx.fillStyle = '#020617';
      ctx.fill();

      if (!isOutlineOnly) {
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(-0.8, -0.9, 0.7, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (eyeStyle === 'almond' || eyeStyle === 'lashes') {
      // Realistic almond sclera
      ctx.beginPath();
      ctx.moveTo(-3.9, 0.3);
      ctx.quadraticCurveTo(0, -3.4, 3.9, 0.3);
      ctx.quadraticCurveTo(0, 3.2, -3.9, 0.3);
      ctx.closePath();
      if (!isOutlineOnly) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
      }
      ctx.strokeStyle = outlineCol;
      ctx.lineWidth = 1.3;
      ctx.stroke();

      // Iris & pupil
      ctx.beginPath();
      ctx.arc(0, 0.1, 1.85, 0, Math.PI * 2);
      ctx.fillStyle = irisCol;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, 0.1, 0.95, 0, Math.PI * 2);
      ctx.fillStyle = '#020617';
      ctx.fill();
      if (!isOutlineOnly) {
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(-0.7, -0.6, 0.65, 0, Math.PI * 2);
        ctx.fill();
      }

      // Upper liner + feminine lashes
      ctx.strokeStyle = outlineCol;
      ctx.lineWidth = eyeStyle === 'lashes' ? 1.8 : 1.5;
      ctx.beginPath();
      ctx.moveTo(-4.0, 0.1);
      ctx.quadraticCurveTo(0, -3.5, 4.0, 0.1);
      ctx.stroke();

      if (eyeStyle === 'lashes') {
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(side * 3.5, -0.4);
        ctx.lineTo(side * 5.7, -2.2);
        ctx.moveTo(side * 2.6, -1.6);
        ctx.lineTo(side * 4.5, -3.5);
        ctx.moveTo(side * 1.4, -2.3);
        ctx.lineTo(side * 2.5, -4.1);
        ctx.stroke();
      }
    } else if (eyeStyle === 'sharp') {
      // Intense sharp angled eye
      ctx.beginPath();
      ctx.moveTo(-4.0, side === -1 ? -1.4 : 0.8);
      ctx.lineTo(0, -2.4);
      ctx.lineTo(4.0, side === -1 ? 0.8 : -1.4);
      ctx.quadraticCurveTo(0, 2.5, -4.0, side === -1 ? -1.4 : 0.8);
      ctx.closePath();
      if (!isOutlineOnly) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
      }
      ctx.strokeStyle = outlineCol;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, -0.2, 1.55, 0, Math.PI * 2);
      ctx.fillStyle = irisCol;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, -0.2, 0.75, 0, Math.PI * 2);
      ctx.fillStyle = '#020617';
      ctx.fill();
    } else if (eyeStyle === 'sleepy') {
      // Half-lidded relaxed chill eyes
      ctx.beginPath();
      ctx.arc(0, 0, 3.2, 0, Math.PI);
      ctx.closePath();
      if (!isOutlineOnly) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
      }
      ctx.strokeStyle = outlineCol;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0.7, 1.5, 0, Math.PI);
      ctx.fillStyle = irisCol;
      ctx.fill();

      // Heavy top eyelid crease
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(-3.6, 0);
      ctx.lineTo(3.6, 0);
      ctx.stroke();
    } else if (eyeStyle === 'anime') {
      // Big sparkling expressive glossy eyes
      ctx.beginPath();
      ctx.ellipse(0, 0, 3.3, 4.0, 0, 0, Math.PI * 2);
      if (!isOutlineOnly) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
      }
      ctx.strokeStyle = outlineCol;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(0, 0.3, 2.3, 2.9, 0, 0, Math.PI * 2);
      ctx.fillStyle = irisCol;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(0, 0.3, 1.25, 0, Math.PI * 2);
      ctx.fillStyle = '#020617';
      ctx.fill();

      if (!isOutlineOnly) {
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(-1.0, -1.1, 1.05, 0, Math.PI * 2);
        ctx.arc(0.9, 1.2, 0.55, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (eyeStyle === 'elder') {
      // Wise gentle elderly eyes with subtle under-eye bag & crow's feet
      ctx.beginPath();
      ctx.ellipse(0, 0, 3.0, 2.2, 0, 0, Math.PI * 2);
      if (!isOutlineOnly) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
      }
      ctx.strokeStyle = outlineCol;
      ctx.lineWidth = 1.35;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, 1.4, 0, Math.PI * 2);
      ctx.fillStyle = irisCol;
      ctx.fill();

      // Under-eye crease & side crow's feet
      ctx.strokeStyle = isOutlineOnly ? outlineCol : 'rgba(15,23,42,0.45)';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.arc(0, 1.4, 2.8, 0.25, Math.PI - 0.25);
      ctx.moveTo(side * 3.3, -0.6);
      ctx.lineTo(side * 5.0, -1.4);
      ctx.moveTo(side * 3.3, 0.6);
      ctx.lineTo(side * 5.0, 1.5);
      ctx.stroke();
    }

    ctx.restore();
  };

  if (isSideProfile) {
    ctx.save();
    ctx.scale(0.86, 1);
    drawSingleEye(0, sideDir);
    ctx.restore();

    if (eyeStyle === 'glasses') {
      ctx.strokeStyle = isOutlineOnly ? outlineCol : '#1E293B';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(0, -2.0, 4.2, 4.8, 0, 0, Math.PI * 2);
      if (!isOutlineOnly) {
        ctx.fillStyle = 'rgba(186, 230, 253, 0.22)';
        ctx.fill();
      }
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-sideDir * 4.2, -2.2);
      ctx.lineTo(-sideDir * 12.6, -1.4);
      ctx.stroke();
    }
  } else {
    drawSingleEye(-5.6, -1);
    drawSingleEye(5.6, 1);

    // Round eyeglasses frame overlay
    if (eyeStyle === 'glasses') {
      ctx.strokeStyle = isOutlineOnly ? outlineCol : '#1E293B';
      ctx.lineWidth = 1.6;
      for (const ex of [-5.6, 5.6]) {
        ctx.beginPath();
        ctx.arc(ex, -2.0, 4.9, 0, Math.PI * 2);
        if (!isOutlineOnly) {
          ctx.fillStyle = 'rgba(186, 230, 253, 0.22)';
          ctx.fill();
        }
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(-0.7, -2.0);
      ctx.lineTo(0.7, -2.0);
      ctx.moveTo(-10.5, -2.2);
      ctx.lineTo(-14.2, -1.4);
      ctx.moveTo(10.5, -2.2);
      ctx.lineTo(14.2, -1.4);
      ctx.stroke();
    }
  }

  ctx.restore();
  return true;
}

/**
 * Draws custom Lip Styles (Natural, Full, Red Lipstick, Soft Pink, Thin, Bold,
 * Cute, Mustache + Lips, Beard + Lips) AND realistic animated lip-sync mouth movement
 * whenever the character is speaking!
 * Returns true if it rendered the mouth (false falls back to classic expression mouth).
 */
export function drawCustomLipsAndMouth(
  ctx: CanvasRenderingContext2D,
  lipStyle: StickmanLipStyle,
  lipCol: string,
  activeExpr: StickmanExpression,
  isSpeaking: boolean,
  t: number,
  outlineCol: string,
  isOutlineOnly: boolean,
  fillAndStroke: (fillStyle?: string, strokeStyle?: string) => void,
  faceView: StickmanFaceView = 'front'
): boolean {
  if (lipStyle === 'default' && !isSpeaking) return false;

  const isSideProfile = faceView === 'left' || faceView === 'right';

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const effectiveLipFill =
    lipStyle === 'default'
      ? isOutlineOnly
        ? 'transparent'
        : '#E11D48'
      : lipStyle === 'mustache' || lipStyle === 'beard-lips'
        ? isOutlineOnly
          ? 'transparent'
          : '#D9776C'
        : isOutlineOnly
          ? 'transparent'
          : lipCol || '#D9776C';

  const facialHairCol = isOutlineOnly ? 'transparent' : lipCol || '#1E293B';

  // --- ONE-SIDE PROFILE MOUTH & LIPS (canonical +x = front lip edge, -x = inner cheek corner) ---
  if (isSideProfile) {
    const jawDrop = isSpeaking
      ? Math.max(0, Math.sin(t * 15) * 1.1 + 0.8)
      : 0;

    // Optional Side-Profile Beard along lower jaw & chin
    if (lipStyle === 'beard-lips') {
      ctx.beginPath();
      ctx.moveTo(-5.2, 3.8);
      ctx.quadraticCurveTo(-4.8, 13.4 + jawDrop, 0.8, 14.8 + jawDrop);
      ctx.quadraticCurveTo(4.6, 14.2 + jawDrop, 5.2, 9.6 + jawDrop * 0.6);
      ctx.quadraticCurveTo(1.2, 10.2 + jawDrop * 0.4, -2.6, 7.6);
      ctx.closePath();
      fillAndStroke(facialHairCol, outlineCol);
    }

    if (isSpeaking) {
      const wave =
        Math.sin(t * 14.5) * 0.55 +
        Math.sin(t * 23.0 + 1.1) * 0.28 +
        Math.sin(t * 7.4 + 0.4) * 0.17;
      const openAmt = Math.max(0.08, Math.min(1, 0.52 + wave * 0.52));
      const mh = 1.0 + openAmt * (lipStyle === 'bold' ? 4.5 : 3.9);
      const my = 6.2 + openAmt * 0.4;
      const lipThick =
        lipStyle === 'full' || lipStyle === 'lipstick' || lipStyle === 'bold'
          ? 1.7
          : lipStyle === 'thin' || lipStyle === 'default'
            ? 1.0
            : 1.35;

      // Side-view hinged talking mouth cavity (opens forward at front lip edge +4.2)
      ctx.beginPath();
      ctx.moveTo(-3.4, my);
      ctx.quadraticCurveTo(0.8, my - mh * 0.95, 4.2, my - mh * 0.72);
      ctx.quadraticCurveTo(5.0, my, 3.8, my + mh * 0.82);
      ctx.quadraticCurveTo(0.2, my + mh * 1.05, -3.4, my);
      ctx.closePath();
      if (!isOutlineOnly) {
        ctx.fillStyle = '#6B1324';
        ctx.fill();
      }
      ctx.strokeStyle = outlineCol;
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Visible front teeth & tongue inside speaking profile mouth
      if (!isOutlineOnly && openAmt > 0.28) {
        ctx.save();
        ctx.clip();
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0.6, my - mh, 4.0, Math.min(2.0, mh * 0.52));
        if (openAmt > 0.45) {
          ctx.fillStyle = '#FB7185';
          ctx.beginPath();
          ctx.ellipse(1.4, my + mh * 0.75, 2.8, mh * 0.52, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      if (lipStyle !== 'default') {
        // Side upper lip
        ctx.beginPath();
        ctx.moveTo(-3.4, my);
        ctx.quadraticCurveTo(1.2, my - mh - lipThick, 4.6, my - mh * 0.65);
        ctx.quadraticCurveTo(1.0, my - mh * 0.55, -3.4, my);
        ctx.closePath();
        fillAndStroke(effectiveLipFill, outlineCol);

        // Side lower lip
        ctx.beginPath();
        ctx.moveTo(-3.2, my);
        ctx.quadraticCurveTo(0.8, my + mh + lipThick * 1.05, 4.2, my + mh * 0.72);
        ctx.quadraticCurveTo(0.6, my + mh * 0.55, -3.2, my);
        ctx.closePath();
        fillAndStroke(effectiveLipFill, outlineCol);
      }

      if (lipStyle === 'mustache' || lipStyle === 'beard-lips') {
        const stacheLift = openAmt * 0.75;
        ctx.beginPath();
        ctx.moveTo(4.6, 3.4 - stacheLift);
        ctx.quadraticCurveTo(0.6, 1.8 - stacheLift, -3.6, 4.8 - stacheLift * 0.4);
        ctx.quadraticCurveTo(0.6, 5.2 - stacheLift * 0.4, 4.6, 4.2 - stacheLift);
        ctx.closePath();
        fillAndStroke(facialHairCol, outlineCol);
      }

      ctx.restore();
      return true;
    }

    // Non-speaking side-profile custom lips
    const isFrown = activeExpr === 'sad' || activeExpr === 'angry';
    const isSerious =
      activeExpr === 'serious' || activeExpr === 'thinking' || activeExpr === 'tired';
    const isWideHappy = activeExpr === 'happy';
    const isSurprised = activeExpr === 'surprised';
    const lipH =
      lipStyle === 'thin'
        ? 1.05
        : lipStyle === 'full' || lipStyle === 'lipstick' || lipStyle === 'bold'
          ? 2.2
          : 1.65;

    if (isSurprised) {
      ctx.beginPath();
      ctx.ellipse(2.2, 6.8, 2.5, 3.9, 0, 0, Math.PI * 2);
      fillAndStroke(effectiveLipFill, outlineCol);
      if (!isOutlineOnly) {
        ctx.beginPath();
        ctx.ellipse(2.4, 6.8, 1.3, 2.2, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#6B1324';
        ctx.fill();
      }
    } else if (isWideHappy) {
      ctx.beginPath();
      ctx.moveTo(-3.4, 4.2);
      ctx.quadraticCurveTo(1.2, 2.8, 4.4, 3.8);
      ctx.quadraticCurveTo(4.2, 11.0, 0.4, 11.0);
      ctx.quadraticCurveTo(-2.6, 10.6, -3.4, 4.2);
      ctx.closePath();
      fillAndStroke(effectiveLipFill, outlineCol);
      if (!isOutlineOnly) {
        ctx.beginPath();
        ctx.moveTo(-2.2, 5.0);
        ctx.lineTo(3.4, 4.8);
        ctx.quadraticCurveTo(3.0, 9.4, 0.2, 9.4);
        ctx.quadraticCurveTo(-1.8, 9.0, -2.2, 5.0);
        ctx.closePath();
        ctx.fillStyle = '#7F1D1D';
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0.2, 4.8, 3.0, 1.4);
      }
    } else {
      const yBase = isFrown ? 7.0 : 6.0;
      const cornerY = isFrown ? yBase + 1.4 : isSerious ? yBase : yBase - 1.3;
      const frontY = isFrown ? yBase - 0.3 : yBase + 0.2;

      // Sculpted side-profile upper lip
      ctx.beginPath();
      ctx.moveTo(-3.4, cornerY);
      ctx.quadraticCurveTo(1.0, frontY - lipH * 1.15, 4.3, frontY - 0.3);
      ctx.quadraticCurveTo(1.0, frontY + 0.5, -3.4, cornerY);
      ctx.closePath();
      fillAndStroke(effectiveLipFill, outlineCol);

      // Sculpted side-profile lower lip
      ctx.beginPath();
      ctx.moveTo(-3.2, cornerY);
      ctx.quadraticCurveTo(0.8, frontY + lipH * 1.3, 4.0, frontY + 0.2);
      ctx.quadraticCurveTo(0.8, frontY + 0.3, -3.2, cornerY);
      ctx.closePath();
      fillAndStroke(effectiveLipFill, outlineCol);

      if (
        !isOutlineOnly &&
        (lipStyle === 'lipstick' || lipStyle === 'soft-pink' || lipStyle === 'cute')
      ) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
        ctx.beginPath();
        ctx.ellipse(2.0, frontY + lipH * 0.45, 1.1, 0.5, -0.1, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (lipStyle === 'mustache' || lipStyle === 'beard-lips') {
      ctx.beginPath();
      ctx.moveTo(4.6, 3.2);
      ctx.quadraticCurveTo(0.6, 1.6, -3.8, 4.8);
      ctx.quadraticCurveTo(0.6, 5.2, 4.6, 4.1);
      ctx.closePath();
      fillAndStroke(facialHairCol, outlineCol);
    }

    ctx.restore();
    return true;
  }

  // Optional Beard framing the chin beneath the mouth
  if (lipStyle === 'beard-lips') {
    const jawDrop = isSpeaking
      ? Math.max(0, Math.sin(t * 15) * 1.1 + 0.8)
      : 0;
    ctx.beginPath();
    ctx.moveTo(-9.2, 4.2);
    ctx.quadraticCurveTo(-8.5, 14.2 + jawDrop, 0, 15.8 + jawDrop);
    ctx.quadraticCurveTo(8.5, 14.2 + jawDrop, 9.2, 4.2);
    ctx.quadraticCurveTo(5.8, 10.6 + jawDrop * 0.5, 0, 11.2 + jawDrop * 0.5);
    ctx.quadraticCurveTo(-5.8, 10.6 + jawDrop * 0.5, -9.2, 4.2);
    ctx.closePath();
    fillAndStroke(facialHairCol, outlineCol);
  }

  // --- ANIMATED SPEAKING LIP-SYNC MOUTH (visibly moving lips, jaw, teeth & tongue!) ---
  if (isSpeaking) {
    // Natural multi-harmonic syllable rhythm: alternates wide 'A/E', round 'O', and brief 'M' closures
    const wave =
      Math.sin(t * 14.5) * 0.55 +
      Math.sin(t * 23.0 + 1.1) * 0.28 +
      Math.sin(t * 7.4 + 0.4) * 0.17;
    const openAmt = Math.max(0.08, Math.min(1, 0.52 + wave * 0.52));
    const vowelWidth = 0.72 + Math.cos(t * 10.8) * 0.28;

    const baseHalfW =
      lipStyle === 'cute'
        ? 4.0
        : lipStyle === 'bold' || lipStyle === 'full'
          ? 6.2
          : lipStyle === 'thin'
            ? 5.0
            : 5.5;
    const mw = baseHalfW * vowelWidth;
    const mh = 1.0 + openAmt * (lipStyle === 'bold' ? 4.8 : 4.2);
    const my = 6.2 + openAmt * 0.6;
    const lipThick =
      lipStyle === 'full' || lipStyle === 'lipstick' || lipStyle === 'bold'
        ? 1.9
        : lipStyle === 'thin' || lipStyle === 'default'
          ? 1.0
          : 1.45;

    // 1. Dark animated inner mouth cavity
    ctx.beginPath();
    ctx.ellipse(0, my, mw, mh, 0, 0, Math.PI * 2);
    if (!isOutlineOnly) {
      ctx.fillStyle = '#6B1324';
      ctx.fill();
    }
    ctx.strokeStyle = outlineCol;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // 2. Subtle white upper teeth & warm tongue when mouth opens
    if (!isOutlineOnly && openAmt > 0.28) {
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(0, my, Math.max(0.5, mw - 0.5), Math.max(0.5, mh - 0.4), 0, 0, Math.PI * 2);
      ctx.clip();

      // Upper teeth
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-mw, my - mh, mw * 2, Math.min(2.1, mh * 0.55));

      // Tongue curve at bottom
      if (openAmt > 0.45) {
        ctx.fillStyle = '#FB7185';
        ctx.beginPath();
        ctx.ellipse(0, my + mh * 0.82, mw * 0.68, mh * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 3. Animated Upper & Lower Lip Contours around the moving mouth!
    if (lipStyle !== 'default') {
      // Upper lip (with Cupid's bow for lipstick/full/soft-pink)
      ctx.beginPath();
      ctx.moveTo(-mw - 0.7, my);
      ctx.quadraticCurveTo(-mw * 0.45, my - mh - lipThick, 0, my - mh - lipThick * 0.45);
      ctx.quadraticCurveTo(mw * 0.45, my - mh - lipThick, mw + 0.7, my);
      ctx.quadraticCurveTo(0, my - mh + 0.6, -mw - 0.7, my);
      ctx.closePath();
      fillAndStroke(effectiveLipFill, outlineCol);

      // Lower lip
      ctx.beginPath();
      ctx.moveTo(-mw - 0.4, my);
      ctx.quadraticCurveTo(0, my + mh + lipThick * 1.15, mw + 0.4, my);
      ctx.quadraticCurveTo(0, my + mh - 0.3, -mw - 0.4, my);
      ctx.closePath();
      fillAndStroke(effectiveLipFill, outlineCol);
    }

    // Optional Mustache bobbing slightly above speaking mouth
    if (lipStyle === 'mustache' || lipStyle === 'beard-lips') {
      const stacheLift = openAmt * 0.8;
      ctx.beginPath();
      ctx.moveTo(0, 3.3 - stacheLift);
      ctx.quadraticCurveTo(-4.2, 1.4 - stacheLift, -8.2, 4.6 - stacheLift * 0.5);
      ctx.quadraticCurveTo(-4.2, 5.2 - stacheLift * 0.5, 0, 4.3 - stacheLift);
      ctx.quadraticCurveTo(4.2, 5.2 - stacheLift * 0.5, 8.2, 4.6 - stacheLift * 0.5);
      ctx.quadraticCurveTo(4.2, 1.4 - stacheLift, 0, 3.3 - stacheLift);
      ctx.closePath();
      fillAndStroke(facialHairCol, outlineCol);
    }

    ctx.restore();
    return true;
  }

  // --- NON-SPEAKING CUSTOM LIP STYLES (shaped to match activeExpr!) ---
  const isFrown = activeExpr === 'sad' || activeExpr === 'angry';
  const isSerious = activeExpr === 'serious' || activeExpr === 'thinking' || activeExpr === 'tired';
  const isWideHappy = activeExpr === 'happy';
  const isSurprised = activeExpr === 'surprised';

  const curveDir = isFrown ? -1 : isSerious ? 0 : 1;
  const lipW =
    lipStyle === 'cute'
      ? 4.0
      : lipStyle === 'bold'
        ? 6.6
        : lipStyle === 'full' || lipStyle === 'lipstick'
          ? 6.0
          : 5.4;
  const lipH =
    lipStyle === 'thin'
      ? 1.1
      : lipStyle === 'full' || lipStyle === 'lipstick' || lipStyle === 'bold'
        ? 2.4
        : 1.8;

  if (isSurprised) {
    // 'O' shaped lips
    ctx.beginPath();
    ctx.ellipse(0, 6.8, 3.5, 4.2, 0, 0, Math.PI * 2);
    fillAndStroke(effectiveLipFill, outlineCol);
    if (!isOutlineOnly) {
      ctx.beginPath();
      ctx.ellipse(0, 6.8, 2.0, 2.5, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#6B1324';
      ctx.fill();
    }
  } else if (isWideHappy) {
    // Open laughing mouth framed with colored lips
    ctx.beginPath();
    ctx.moveTo(-lipW, 4.0);
    ctx.quadraticCurveTo(-lipW * 0.4, 2.5, 0, 3.5);
    ctx.quadraticCurveTo(lipW * 0.4, 2.5, lipW, 4.0);
    ctx.quadraticCurveTo(lipW * 0.8, 11.4, 0, 11.4);
    ctx.quadraticCurveTo(-lipW * 0.8, 11.4, -lipW, 4.0);
    ctx.closePath();
    fillAndStroke(effectiveLipFill, outlineCol);
    if (!isOutlineOnly) {
      ctx.beginPath();
      ctx.moveTo(-lipW * 0.72, 4.8);
      ctx.lineTo(lipW * 0.72, 4.8);
      ctx.quadraticCurveTo(lipW * 0.55, 9.6, 0, 9.6);
      ctx.quadraticCurveTo(-lipW * 0.55, 9.6, -lipW * 0.72, 4.8);
      ctx.closePath();
      ctx.fillStyle = '#7F1D1D';
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-lipW * 0.55, 4.8, lipW * 1.1, 1.5);
    }
  } else {
    // Sculpted closed/smiling/frowning upper + lower lip pair
    const yCenter = isFrown ? 7.2 : 6.0;
    const cornerY = yCenter - curveDir * 1.4;
    const cupidDip = lipStyle === 'lipstick' || lipStyle === 'full' || lipStyle === 'soft-pink' ? 0.9 : 0.3;

    // Upper lip
    ctx.beginPath();
    ctx.moveTo(-lipW, cornerY);
    ctx.quadraticCurveTo(-lipW * 0.42, yCenter - lipH - cupidDip, 0, yCenter - lipH * 0.55);
    ctx.quadraticCurveTo(lipW * 0.42, yCenter - lipH - cupidDip, lipW, cornerY);
    ctx.quadraticCurveTo(0, yCenter + curveDir * 0.9, -lipW, cornerY);
    ctx.closePath();
    fillAndStroke(effectiveLipFill, outlineCol);

    // Lower lip
    ctx.beginPath();
    ctx.moveTo(-lipW * 0.92, cornerY);
    ctx.quadraticCurveTo(0, yCenter + lipH * 1.25 + curveDir * 0.9, lipW * 0.92, cornerY);
    ctx.quadraticCurveTo(0, yCenter + curveDir * 0.9, -lipW * 0.92, cornerY);
    ctx.closePath();
    fillAndStroke(effectiveLipFill, outlineCol);

    // Subtle glossy shine on lipstick / soft-pink / cute lips
    if (
      !isOutlineOnly &&
      (lipStyle === 'lipstick' || lipStyle === 'soft-pink' || lipStyle === 'cute')
    ) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.beginPath();
      ctx.ellipse(-1.2, yCenter + lipH * 0.45, 1.4, 0.55, -0.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Mustache above lips
  if (lipStyle === 'mustache' || lipStyle === 'beard-lips') {
    ctx.beginPath();
    ctx.moveTo(0, 3.0);
    ctx.quadraticCurveTo(-4.2, 1.2, -8.4, 4.8);
    ctx.quadraticCurveTo(-4.2, 5.4, 0, 4.1);
    ctx.quadraticCurveTo(4.2, 5.4, 8.4, 4.8);
    ctx.quadraticCurveTo(4.2, 1.2, 0, 3.0);
    ctx.closePath();
    fillAndStroke(facialHairCol, outlineCol);
  }

  ctx.restore();
  return true;
}
