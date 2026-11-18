import {
  CharacterRenderStyle,
  SketchStyleMode,
  StickmanAction,
  StickmanExpression,
  StickmanFaceControls,
  StickmanThickness,
  StickmanWardrobe,
} from '../../types/studio';

export interface RenderParams {
  ctx: CanvasRenderingContext2D;
  t: number;
  mainStroke: string;
  subStroke: string;
  primaryFill: string;
  softFill: string;
  glassFill: string;
  warmHighlight: string;
  strokeWidth: number;
  isColorFilled: boolean;
  isOutlineOnly: boolean;
  sketchStyle: SketchStyleMode;
  faceExpression?: StickmanExpression;
  faceControls?: StickmanFaceControls;
  stickmanBuild?: StickmanThickness;
  bodyAction?: StickmanAction;
  secondaryBodyAction?: StickmanAction;
  characterRenderStyle?: CharacterRenderStyle;
  stickmanWardrobe?: StickmanWardrobe;
  fillAndStroke: (fillStyle?: string, strokeStyle?: string) => void;
}

export const posMod = (val: number, mod = 1) => ((val % mod) + mod) % mod;

/**
 * Lightens or darkens a 6-digit hex color (#RRGGBB) by `amount` (-100 to +100)
 * and always returns a clean 6-digit #RRGGBB string.
 */
export function shadeHexColor(hex: string, amount: number): string {
  const clean = hex.replace('#', '').slice(0, 6);
  if (clean.length !== 6) return '#334155';
  const num = parseInt(clean, 16);
  if (!Number.isFinite(num)) return '#334155';
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  const r = clamp(((num >> 16) & 0xff) + amount * 2.55);
  const g = clamp(((num >> 8) & 0xff) + amount * 2.55);
  const b = clamp((num & 0xff) + amount * 2.55);
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1).toUpperCase()}`;
}

export function drawSpokedWheel(
  ctx: CanvasRenderingContext2D,
  wx: number,
  wy: number,
  r: number,
  angle: number,
  mainStroke: string,
  subStroke: string,
  isColorFilled: boolean,
  spokeCount = 6
) {
  const rad = Math.max(2, r);
  ctx.save();
  ctx.translate(wx, wy);
  ctx.rotate(angle);

  if (isColorFilled) {
    // 1. Realistic Black Rubber Tire Outer Ring & Sidewall
    ctx.beginPath();
    ctx.arc(0, 0, rad, 0, Math.PI * 2);
    ctx.fillStyle = '#0F172A';
    ctx.fill();
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Rubber tire sidewall highlight ring
    ctx.beginPath();
    ctx.arc(0, 0, rad * 0.84, 0, Math.PI * 2);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // 2. Brushed Metallic Silver Alloy Rim Lip
    ctx.beginPath();
    ctx.arc(0, 0, rad * 0.68, 0, Math.PI * 2);
    ctx.fillStyle = '#1E293B';
    ctx.fill();
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = Math.max(1.5, rad * 0.11);
    ctx.stroke();

    // 3. Inner Brake Rotor Disc & Red Caliper
    ctx.beginPath();
    ctx.arc(0, 0, rad * 0.44, 0, Math.PI * 2);
    ctx.fillStyle = '#475569';
    ctx.fill();

    // 4. Metallic Alloy Spokes
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = Math.max(1.6, rad * 0.12);
    for (let i = 0; i < spokeCount; i++) {
      const a = (i * Math.PI * 2) / spokeCount;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * rad * 0.64, Math.sin(a) * rad * 0.64);
      ctx.stroke();
    }

    // 5. Center Hubcap & Lug Nut Ring
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(2, rad * 0.24), 0, Math.PI * 2);
    ctx.fillStyle = subStroke || '#F59E0B';
    ctx.fill();
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  } else {
    // Outline-Only / No-Color Mode
    ctx.beginPath();
    ctx.arc(0, 0, rad, 0, Math.PI * 2);
    ctx.strokeStyle = mainStroke;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, rad * 0.65, 0, Math.PI * 2);
    ctx.strokeStyle = subStroke;
    ctx.stroke();

    ctx.strokeStyle = mainStroke;
    for (let i = 0; i < spokeCount; i++) {
      const a = (i * Math.PI * 2) / spokeCount;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * rad * 0.65, Math.sin(a) * rad * 0.65);
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(0, 0, Math.max(1.5, rad * 0.22), 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

export function drawGearCog(
  ctx: CanvasRenderingContext2D,
  gx: number,
  gy: number,
  r: number,
  teeth: number,
  angle: number,
  mainStroke: string,
  subStroke: string,
  fillHex: string,
  isColorFilled: boolean
) {
  ctx.save();
  ctx.translate(gx, gy);
  ctx.rotate(angle);

  ctx.strokeStyle = isColorFilled ? '#0F172A' : mainStroke;
  ctx.lineWidth = isColorFilled ? 1.8 : 2.4;
  ctx.beginPath();
  const outerR = r + 6;
  const innerR = r - 2;
  for (let i = 0; i < teeth * 2; i++) {
    const a = (i * Math.PI) / teeth;
    const rad = i % 2 === 0 ? outerR : innerR;
    const x = Math.cos(a) * rad;
    const y = Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  if (isColorFilled) {
    ctx.fillStyle = fillHex;
    ctx.fill();
  }
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, Math.max(2, r * 0.54), 0, Math.PI * 2);
  if (isColorFilled) {
    ctx.fillStyle = '#1E293B';
    ctx.fill();
  }
  ctx.strokeStyle = isColorFilled ? '#0F172A' : subStroke;
  ctx.stroke();

  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * r * 0.54, Math.sin(a) * r * 0.54);
    ctx.stroke();
  }

  ctx.restore();
}
