import { SketchStyleMode } from '../../types/studio';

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
  fillAndStroke: (fillStyle?: string, strokeStyle?: string) => void;
}

export const posMod = (val: number, mod = 1) => ((val % mod) + mod) % mod;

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

  ctx.beginPath();
  ctx.arc(0, 0, rad, 0, Math.PI * 2);
  if (isColorFilled) {
    ctx.fillStyle = '#1E293B';
    ctx.fill();
  }
  ctx.strokeStyle = mainStroke;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, rad * 0.65, 0, Math.PI * 2);
  if (isColorFilled) {
    ctx.fillStyle = '#0F172A';
    ctx.fill();
  }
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

  ctx.strokeStyle = subStroke;
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI * 2) / 8;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * rad * 0.85, Math.sin(a) * rad * 0.85);
    ctx.lineTo(Math.cos(a) * (rad + 2.2), Math.sin(a) * (rad + 2.2));
    ctx.stroke();
  }

  ctx.beginPath();
  ctx.arc(0, 0, Math.max(1.5, rad * 0.22), 0, Math.PI * 2);
  if (isColorFilled) {
    ctx.fillStyle = subStroke;
    ctx.fill();
  } else {
    ctx.strokeStyle = mainStroke;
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

  ctx.strokeStyle = mainStroke;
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
  ctx.strokeStyle = subStroke;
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
