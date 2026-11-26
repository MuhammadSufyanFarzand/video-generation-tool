import { RenderParams, posMod, shadeHexColor } from './helpers';

/** Helper to draw a rounded rectangle path cleanly across all browsers */
function rr(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

/** Shared stylized soda can helper */
function drawSodaCan(
  p: RenderParams,
  bodyColor: string,
  bandType: 'coke-wave' | 'pepsi-globe' | 'coke-zero' | 'dr-pepper',
  opts?: {
    w?: number;
    h?: number;
    tabPop?: number;
    spinPhase?: number;
    labelText?: string;
  }
) {
  const { ctx, fillAndStroke, isColorFilled, mainStroke } = p;
  const w = opts?.w ?? 40;
  const h = opts?.h ?? 68;
  const hw = w / 2;
  const hh = h / 2;
  const tabPop = opts?.tabPop ?? 0;

  // Metallic bottom bevel
  ctx.beginPath();
  ctx.moveTo(-hw + 3, hh - 4);
  ctx.lineTo(hw - 3, hh - 4);
  ctx.lineTo(hw - 6, hh + 2);
  ctx.lineTo(-hw + 6, hh + 2);
  ctx.closePath();
  fillAndStroke('#94A3B8');

  // Main cylindrical can body
  rr(ctx, -hw, -hh + 6, w, h - 10, 6);
  fillAndStroke(bodyColor);

  // Subtle metallic highlight stripe on left side of cylinder
  if (isColorFilled) {
    ctx.save();
    ctx.beginPath();
    rr(ctx, -hw, -hh + 6, w, h - 10, 6);
    ctx.clip();

    const grad = ctx.createLinearGradient(-hw, 0, hw, 0);
    grad.addColorStop(0, 'rgba(0,0,0,0.22)');
    grad.addColorStop(0.24, 'rgba(255,255,255,0.34)');
    grad.addColorStop(0.42, 'rgba(255,255,255,0.06)');
    grad.addColorStop(0.78, 'rgba(0,0,0,0.14)');
    grad.addColorStop(1, 'rgba(0,0,0,0.34)');
    ctx.fillStyle = grad;
    ctx.fillRect(-hw, -hh + 6, w, h - 10);

    const spinX = opts?.spinPhase !== undefined ? Math.sin(opts.spinPhase) * (hw * 0.55) : 0;

    if (bandType === 'coke-wave') {
      // Iconic white dynamic ribbon wave
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(-hw - 2, 10);
      ctx.bezierCurveTo(-hw * 0.3, -4, hw * 0.35, 16, hw + 2, 2);
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = `italic 800 ${Math.round(w * 0.32)}px Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Cola', spinX, -7);
    } else if (bandType === 'pepsi-globe') {
      // Iconic red/white/blue Pepsi globe emblem
      const r = Math.min(w, h) * 0.3;
      ctx.save();
      ctx.translate(spinX, 0);
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.clip();

      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.arc(0, 0, r, Math.PI, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#1D4ED8';
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI);
      ctx.fill();

      // White wave divider
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-r - 2, 2);
      ctx.bezierCurveTo(-r * 0.3, -5, r * 0.3, 6, r + 2, -2);
      ctx.stroke();
      ctx.restore();

      ctx.beginPath();
      ctx.arc(spinX, 0, r, 0, Math.PI * 2);
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    } else if (bandType === 'coke-zero') {
      // Crimson top band & bold ZERO emblem sliding in 3D spin
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(-hw, -hh + 6, w, 12);

      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-hw - 2, 14);
      ctx.bezierCurveTo(-hw * 0.25, 3, hw * 0.3, 21, hw + 2, 9);
      ctx.stroke();

      ctx.fillStyle = '#F8FAFC';
      ctx.font = `900 ${Math.round(w * 0.28)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('ZERO', spinX, -2);
      ctx.fillStyle = '#EF4444';
      ctx.font = `700 ${Math.round(w * 0.16)}px sans-serif`;
      ctx.fillText('SUGAR', spinX, 9);
    } else if (bandType === 'dr-pepper') {
      // Diagonal oval badge + Dr P stylized lettering
      ctx.save();
      ctx.rotate(-0.24);
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.ellipse(0, 0, hw * 0.78, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#881337';
      ctx.font = `900 ${Math.round(w * 0.24)}px Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Dr P', 0, 1);
      ctx.restore();
    }
    ctx.restore();
  } else {
    // Outline-only wave cue
    ctx.strokeStyle = mainStroke;
    ctx.beginPath();
    ctx.moveTo(-hw + 3, 4);
    ctx.quadraticCurveTo(0, -5, hw - 3, 4);
    ctx.stroke();
  }

  // Tapered aluminum top rim
  ctx.beginPath();
  ctx.moveTo(-hw + 2, -hh + 7);
  ctx.lineTo(-hw + 5, -hh + 1);
  ctx.lineTo(hw - 5, -hh + 1);
  ctx.lineTo(hw - 2, -hh + 7);
  ctx.closePath();
  fillAndStroke('#E2E8F0');

  ctx.beginPath();
  ctx.ellipse(0, -hh + 1, hw - 5, 3.2, 0, 0, Math.PI * 2);
  fillAndStroke('#CBD5E1');

  // Pull-tab lid (lifts up when tabPop > 0)
  ctx.save();
  ctx.translate(2, -hh + 1);
  ctx.rotate(-tabPop * 1.15);
  rr(ctx, -5, -3.5, 10, 4, 2);
  fillAndStroke('#94A3B8');
  ctx.restore();
}

/** Shared classic contoured glass cola bottle helper */
function drawGlassBottle(
  p: RenderParams,
  scale = 1,
  liquidColor = '#3B180B',
  capColor = '#DC2626',
  labelColor = '#DC2626',
  labelText = 'Cola',
  glassTint = '#A7F3D0'
) {
  const { ctx, fillAndStroke, isColorFilled } = p;
  ctx.save();
  ctx.scale(scale, scale);

  // Bottle silhouette path (classic hobbleskirt contour)
  const traceBottle = () => {
    ctx.beginPath();
    ctx.moveTo(-5.5, -42);
    ctx.lineTo(5.5, -42);
    ctx.lineTo(6.5, -26);
    ctx.bezierCurveTo(14, -14, 16, -2, 13, 12);
    ctx.bezierCurveTo(10.5, 22, 14, 30, 12, 42);
    ctx.quadraticCurveTo(0, 46, -12, 42);
    ctx.bezierCurveTo(-14, 30, -10.5, 22, -13, 12);
    ctx.bezierCurveTo(-16, -2, -14, -14, -6.5, -26);
    ctx.closePath();
  };

  // Outer tinted glass
  traceBottle();
  fillAndStroke(glassTint);

  // Dark cola liquid inside
  if (isColorFilled) {
    ctx.save();
    traceBottle();
    ctx.clip();
    ctx.fillStyle = liquidColor;
    ctx.fillRect(-18, -22, 36, 70);

    // Subtle caramel inner highlight
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(-9, -38, 4.2, 76);

    // Bottle flutes
    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 1;
    for (const fx of [-6, 0, 6]) {
      ctx.beginPath();
      ctx.moveTo(fx, -12);
      ctx.lineTo(fx, 34);
      ctx.stroke();
    }

    // Center label band
    ctx.fillStyle = labelColor;
    ctx.fillRect(-16, -4, 32, 15);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'italic 800 8px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(labelText, 0, 4);
    ctx.restore();
  }

  // Re-stroke contour only in outline-only mode (subtle translucent glass rim in colored mode)
  traceBottle();
  if (isColorFilled) {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.lineWidth = 1;
  } else {
    ctx.strokeStyle = p.mainStroke;
    ctx.lineWidth = Math.max(1.4, p.strokeWidth * 0.85);
  }
  ctx.stroke();

  // Crimped crown cap
  rr(ctx, -6.5, -47, 13, 6, 2);
  fillAndStroke(capColor);

  ctx.restore();
}

export function renderColaWarsPack1(
  objectId: string,
  p: RenderParams
): boolean {
  const { ctx, t, fillAndStroke, isColorFilled, mainStroke, warmHighlight } = p;

  switch (objectId) {
    // 1 & 1b. کوکا کولا ریڈ کین / پیپسی بلیو کین (علیحدہ): floats up/down, lid pops with a jolt, then drops & rolls on ground
    case 'cw-coke-red-can':
    case 'cw-pepsi-can-motion': {
      const isPepsi = objectId === 'cw-pepsi-can-motion';
      const cycle = posMod(t * 0.42, 3); // 0..1 float, 1..2 pop jolt, 2..3 drop & roll
      let tx = 0;
      let ty = 0;
      let rot = 0;
      let tabPop = 0;
      let fizzAlpha = 0;

      if (cycle < 1) {
        // Gentle air floating
        ty = -8 + Math.sin(t * 4.5) * 6;
        rot = Math.sin(t * 2.4) * 0.06;
      } else if (cycle < 2) {
        // Lid opens with a quick pop jolt + fizz burst
        const u = cycle - 1;
        tabPop = Math.min(1, u * 4.5);
        const jolt = Math.exp(-u * 6) * Math.sin(u * 38);
        ty = -6 + jolt * 6;
        rot = jolt * 0.16;
        fizzAlpha = Math.max(0, 1 - u * 1.15);
      } else {
        // Falls to ground and rolls sideways
        const u = cycle - 2;
        const drop = Math.min(1, u * 3.2);
        const rollPhase = Math.max(0, (u - 0.25) / 0.75);
        ty = -6 + drop * 26 - Math.abs(Math.sin(rollPhase * Math.PI * 2)) * 2;
        tx = -16 + rollPhase * 34;
        rot = drop * (Math.PI / 2) + rollPhase * Math.PI * 1.6;
        tabPop = 0.8;
      }

      // Ground shadow line
      ctx.save();
      ctx.fillStyle = isColorFilled ? 'rgba(15,23,42,0.28)' : 'transparent';
      ctx.beginPath();
      ctx.ellipse(tx, 42, 24, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.translate(tx, ty);
      ctx.rotate(rot);
      drawSodaCan(
        p,
        isPepsi ? '#2563EB' : '#DC2626',
        isPepsi ? 'pepsi-globe' : 'coke-wave',
        { tabPop }
      );

      // Fizzy soda spray particles when lid pops
      if (fizzAlpha > 0.02) {
        ctx.save();
        ctx.globalAlpha = fizzAlpha;
        for (let i = 0; i < 7; i++) {
          const ang = -Math.PI / 2 + (i - 3) * 0.26;
          const dist = 10 + (1 - fizzAlpha) * 28 + (i % 2) * 5;
          const px = Math.cos(ang) * dist;
          const py = -34 + Math.sin(ang) * dist;
          ctx.beginPath();
          ctx.arc(px, py, 2.5 - (i % 2) * 0.7, 0, Math.PI * 2);
          ctx.fillStyle = isColorFilled
            ? isPepsi
              ? '#BAE6FD'
              : '#FEF08A'
            : mainStroke;
          ctx.fill();
        }
        ctx.restore();
      }
      ctx.restore();
      return true;
    }

    // 2. پیپسی بلیو کین: slides smoothly in front of red can and vibrates at clash
    case 'cw-pepsi-blue-can': {
      const cycle = posMod(t * 0.55, 2.2);
      const slideU = Math.min(1, cycle / 0.9);
      const easeOut = 1 - Math.pow(1 - slideU, 3);
      const isClashing = cycle >= 0.85 && cycle < 1.65;
      const vibX = isClashing ? Math.sin(t * 68) * 3.2 : 0;
      const vibY = isClashing ? Math.cos(t * 54) * 1.5 : 0;

      // Red rival can standing in background left
      ctx.save();
      ctx.translate(-22 + (isClashing ? -Math.abs(vibX) * 0.5 : 0), -2);
      ctx.scale(0.88, 0.88);
      drawSodaCan(p, '#DC2626', 'coke-wave');
      ctx.restore();

      // Pepsi Blue Can sliding smoothly from right into center-front
      const pepsiX = 42 - easeOut * 34 + vibX;
      ctx.save();
      ctx.translate(pepsiX, 4 + vibY);
      ctx.rotate(isClashing ? Math.sin(t * 62) * 0.07 : (1 - easeOut) * -0.08);
      drawSodaCan(p, '#2563EB', 'pepsi-globe');
      ctx.restore();

      // Vibration / clash shock lines
      if (isClashing) {
        ctx.save();
        ctx.strokeStyle = isColorFilled ? '#FACC15' : mainStroke;
        ctx.lineWidth = 2.2;
        for (let i = 0; i < 5; i++) {
          const a = -1.1 + i * 0.55;
          ctx.beginPath();
          ctx.moveTo(-4 + Math.cos(a) * 6, -6 + Math.sin(a) * 6);
          ctx.lineTo(-4 + Math.cos(a) * 18, -6 + Math.sin(a) * 18);
          ctx.stroke();
        }
        ctx.restore();
      }
      return true;
    }

    // 3. پرانی شیشے کی کولا بوتل: shimmering light wave passing over + subtle zoom-in
    case 'cw-vintage-glass-bottle': {
      const zoom = 1 + 0.14 * (0.5 - 0.5 * Math.cos(t * 1.8));
      ctx.save();
      ctx.scale(zoom, zoom);

      // Soft warm studio aura behind bottle
      if (isColorFilled) {
        const glow = ctx.createRadialGradient(0, 0, 6, 0, 0, 46);
        glow.addColorStop(0, 'rgba(250, 204, 21, 0.35)');
        glow.addColorStop(1, 'rgba(250, 204, 21, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, 0, 46, 0, Math.PI * 2);
        ctx.fill();
      }

      drawGlassBottle(p, 1.08, '#3B180B', '#DC2626', '#DC2626', 'Cola', '#6EE7B7');

      // Sweeping diagonal shimmer light wave over the bottle
      const sweep = posMod(t * 0.85, 1.4);
      if (sweep < 1 && isColorFilled) {
        const sy = -54 + sweep * 116;
        ctx.save();
        ctx.beginPath();
        ctx.rect(-18, -48, 36, 98);
        ctx.clip();
        ctx.translate(0, sy);
        ctx.rotate(-0.45);
        const sheen = ctx.createLinearGradient(0, -10, 0, 10);
        sheen.addColorStop(0, 'rgba(255,255,255,0)');
        sheen.addColorStop(0.5, 'rgba(255,255,255,0.85)');
        sheen.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = sheen;
        ctx.fillRect(-26, -10, 52, 20);
        ctx.restore();
      }

      // Twinkling sparkle stars near neck
      const sp = 0.5 + 0.5 * Math.sin(t * 5.2);
      ctx.save();
      ctx.translate(16, -24);
      ctx.scale(0.5 + sp * 0.7, 0.5 + sp * 0.7);
      ctx.strokeStyle = isColorFilled ? '#FEF08A' : mainStroke;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-6, 0);
      ctx.lineTo(6, 0);
      ctx.moveTo(0, -6);
      ctx.lineTo(0, 6);
      ctx.stroke();
      ctx.restore();

      ctx.restore();
      return true;
    }

    // 4. 12 اونس پیپسی اور 6.5 اونس کوک بوتل: rocking balance scale (tall 12oz Pepsi rising, small 6.5oz Coke dipping)
    case 'cw-12oz-vs-6oz-scale': {
      // Rocks gently around a tilted equilibrium where left (12oz Pepsi) lifts up & right (6.5oz Coke) presses down
      const tilt = 0.19 + Math.sin(t * 2.6) * 0.14; // positive = left up, right down

      // Base pedestal & vertical pillar
      rr(ctx, -20, 38, 40, 8, 3);
      fillAndStroke('#B45309');
      rr(ctx, -4, -14, 8, 54, 3);
      fillAndStroke('#F59E0B');

      // Pivot jewel
      ctx.beginPath();
      ctx.arc(0, -14, 6, 0, Math.PI * 2);
      fillAndStroke('#FACC15');

      // Rocking balance beam
      ctx.save();
      ctx.translate(0, -14);
      ctx.rotate(tilt);
      rr(ctx, -46, -3.5, 92, 7, 3);
      fillAndStroke('#F59E0B');
      ctx.restore();

      // Left pan coordinates (12oz Pepsi — rises higher)
      const lx = -Math.cos(tilt) * 40;
      const ly = -14 - Math.sin(tilt) * 40;
      // Right pan coordinates (6.5oz Coke — dips lower)
      const rx = Math.cos(tilt) * 40;
      const ry = -14 + Math.sin(tilt) * 40;

      // Left chains & pan + tall 12oz Pepsi bottle
      ctx.strokeStyle = isColorFilled ? '#CBD5E1' : mainStroke;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.lineTo(lx - 13, ly + 22);
      ctx.moveTo(lx, ly);
      ctx.lineTo(lx + 13, ly + 22);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(lx, ly + 22, 15, 0, Math.PI);
      ctx.closePath();
      fillAndStroke('#D97706');

      ctx.save();
      ctx.translate(lx, ly - 5);
      drawGlassBottle(p, 0.62, '#1E1B4B', '#2563EB', '#2563EB', '12oz', '#93C5FD');
      ctx.restore();

      // Right chains & pan + smaller 6.5oz Coke bottle
      ctx.strokeStyle = isColorFilled ? '#CBD5E1' : mainStroke;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 13, ry + 22);
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx + 13, ry + 22);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(rx, ry + 22, 15, 0, Math.PI);
      ctx.closePath();
      fillAndStroke('#D97706');

      ctx.save();
      ctx.translate(rx, ry + 3);
      drawGlassBottle(p, 0.44, '#3B180B', '#DC2626', '#DC2626', '6.5', '#6EE7B7');
      ctx.restore();

      return true;
    }

    // 5. کوکا کولا زیرو شوگر بلیک کین: rotating slowly under a bright spotlight
    case 'cw-coke-zero-black-can': {
      // Overhead spotlight beam cone
      if (isColorFilled) {
        const beam = ctx.createLinearGradient(0, -56, 0, 48);
        beam.addColorStop(0, 'rgba(254, 249, 195, 0.72)');
        beam.addColorStop(0.55, 'rgba(254, 240, 138, 0.22)');
        beam.addColorStop(1, 'rgba(254, 240, 138, 0.02)');
        ctx.fillStyle = beam;
        ctx.beginPath();
        ctx.moveTo(-10, -56);
        ctx.lineTo(10, -56);
        ctx.lineTo(44, 48);
        ctx.lineTo(-44, 48);
        ctx.closePath();
        ctx.fill();

        // Spotlight lamp head
        rr(ctx, -12, -58, 24, 7, 3);
        fillAndStroke('#334155');

        // Glowing floor spotlight ellipse
        ctx.fillStyle = 'rgba(254, 240, 138, 0.28)';
        ctx.beginPath();
        ctx.ellipse(0, 42, 32, 7, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Slowly rotating black can (3D horizontal spin phase + gentle turntable bob)
      ctx.save();
      ctx.translate(0, 4 + Math.sin(t * 2) * 2);
      drawSodaCan(p, '#111827', 'coke-zero', { spinPhase: t * 1.8 });
      ctx.restore();
      return true;
    }

    // 6. ڈاکٹر پیپر کین: rockets rapidly up from below and shoves Pepsi can backward
    case 'cw-dr-pepper-can': {
      const cycle = posMod(t * 0.65, 2.2);
      const surge = Math.min(1, cycle / 0.65);
      const ease = 1 - Math.pow(1 - surge, 3);
      const hit = cycle > 0.55;
      const pushDist = hit ? Math.min(26, (cycle - 0.55) * 42) : 0;

      // Pepsi Blue Can getting shoved backward to upper-right
      ctx.save();
      ctx.translate(10 + pushDist * 0.9, -4 - pushDist * 0.4);
      ctx.rotate(hit ? 0.28 + Math.sin(t * 24) * 0.05 : 0);
      ctx.scale(0.84, 0.84);
      drawSodaCan(p, '#2563EB', 'pepsi-globe');
      ctx.restore();

      // Dr Pepper Burgundy Can shooting up rapidly from below
      const dpY = 48 - ease * 44;
      ctx.save();
      ctx.translate(-12, dpY);
      ctx.rotate((1 - ease) * -0.18 + 0.06);
      drawSodaCan(p, '#881337', 'dr-pepper');
      ctx.restore();

      // Upward speed lines under Dr Pepper
      ctx.strokeStyle = isColorFilled ? '#FB7185' : mainStroke;
      ctx.lineWidth = 2;
      for (const sx of [-24, -12, 0]) {
        ctx.beginPath();
        ctx.moveTo(sx, dpY + 38);
        ctx.lineTo(sx, dpY + 50);
        ctx.stroke();
      }

      // Impact star burst
      if (hit && cycle < 1.35) {
        ctx.save();
        ctx.translate(6, -12);
        ctx.strokeStyle = isColorFilled ? '#FACC15' : mainStroke;
        ctx.lineWidth = 2.4;
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * 5, Math.sin(a) * 5);
          ctx.lineTo(Math.cos(a) * 15, Math.sin(a) * 15);
          ctx.stroke();
        }
        ctx.restore();
      }
      return true;
    }

    // 7. بجتا ہوا پرانا روٹری ٹیلی فون: shakes left-right, receiver hops, sound waves radiate
    case 'cw-ringing-rotary-phone': {
      const ringBurst = Math.sin(t * 3.5) > -0.35;
      const shakeX = ringBurst ? Math.sin(t * 58) * 3.8 : 0;
      const shakeRot = ringBurst ? Math.sin(t * 58) * 0.08 : 0;
      const hopY = ringBurst ? -Math.abs(Math.sin(t * 28)) * 9 - 2 : 0;

      ctx.save();
      ctx.translate(shakeX, 6);
      ctx.rotate(shakeRot);

      // Base body trapezoid
      ctx.beginPath();
      ctx.moveTo(-34, 30);
      ctx.lineTo(34, 30);
      ctx.lineTo(24, -6);
      ctx.lineTo(-24, -6);
      ctx.closePath();
      fillAndStroke('#DC2626');

      // Cradle prongs
      rr(ctx, -18, -14, 7, 10, 2);
      fillAndStroke('#1E293B');
      rr(ctx, 11, -14, 7, 10, 2);
      fillAndStroke('#1E293B');

      // Rotary dial wheel
      ctx.beginPath();
      ctx.arc(0, 14, 14, 0, Math.PI * 2);
      fillAndStroke('#F8FAFC');

      ctx.beginPath();
      ctx.arc(0, 14, 6, 0, Math.PI * 2);
      fillAndStroke('#1E293B');

      // Dial finger holes
      for (let i = 0; i < 8; i++) {
        const a = -0.3 + i * 0.56;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * 10, 14 + Math.sin(a) * 10, 2, 0, Math.PI * 2);
        ctx.fillStyle = isColorFilled ? '#334155' : mainStroke;
        ctx.fill();
      }

      // Hopping Handset Receiver
      ctx.save();
      ctx.translate(0, -18 + hopY);
      ctx.rotate(ringBurst ? Math.sin(t * 44) * 0.14 : 0);
      ctx.beginPath();
      ctx.moveTo(-28, 2);
      ctx.quadraticCurveTo(0, -12, 28, 2);
      ctx.lineTo(24, 9);
      ctx.quadraticCurveTo(0, -2, -24, 9);
      ctx.closePath();
      fillAndStroke('#B91C1C');

      // Earpiece & Mouthpiece bells
      ctx.beginPath();
      ctx.ellipse(-28, 7, 9, 6, 0.35, 0, Math.PI * 2);
      fillAndStroke('#991B1B');
      ctx.beginPath();
      ctx.ellipse(28, 7, 9, 6, -0.35, 0, Math.PI * 2);
      fillAndStroke('#991B1B');
      ctx.restore();

      ctx.restore();

      // Radiating ringing acoustic wave arcs on both sides
      if (ringBurst) {
        for (let side of [-1, 1]) {
          for (let w = 0; w < 3; w++) {
            const pWave = posMod(t * 2.8 + w * 0.33, 1);
            ctx.save();
            ctx.globalAlpha = 1 - pWave;
            ctx.strokeStyle = isColorFilled ? '#FACC15' : mainStroke;
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.arc(
              side * 34,
              -12,
              8 + pWave * 22,
              side === 1 ? -0.8 : Math.PI - 0.8,
              side === 1 ? 0.8 : Math.PI + 0.8
            );
            ctx.stroke();
            ctx.restore();
          }
        }
      }
      return true;
    }

    // 8. شکایتی خطوط اور ڈاک کے تھیلے: angry envelopes raining down & pile rising
    case 'cw-angry-letters-sacks': {
      const pileGrow = posMod(t * 0.25, 1);
      const pileH = 14 + pileGrow * 20;

      // Two burlap mail sacks at bottom
      for (const sx of [-24, 22]) {
        ctx.beginPath();
        ctx.moveTo(sx - 18, 42);
        ctx.quadraticCurveTo(sx - 20, 14, sx - 8, 6);
        ctx.lineTo(sx + 8, 6);
        ctx.quadraticCurveTo(sx + 20, 14, sx + 18, 42);
        ctx.closePath();
        fillAndStroke('#D97706');

        // Sack tie rope
        rr(ctx, sx - 9, 4, 18, 4, 2);
        fillAndStroke('#78350F');
      }

      // Growing pile of complaint letters in center
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-36, 42);
      ctx.quadraticCurveTo(0, 42 - pileH * 1.9, 36, 42);
      ctx.closePath();
      fillAndStroke('#FEF3C7');
      ctx.restore();

      // Stacked envelope edges visible inside growing pile
      for (let i = 0; i < 6; i++) {
        const px = -22 + (i % 3) * 20;
        const py = 36 - Math.floor(i / 3) * (pileH * 0.45);
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate((i - 2.5) * 0.16);
        rr(ctx, -9, -5, 18, 10, 1.5);
        fillAndStroke('#FFFFFF');
        ctx.restore();
      }

      // Continuously raining angry complaint letters from top
      for (let i = 0; i < 6; i++) {
        const fall = posMod(t * 0.85 + i * 0.17, 1);
        const lx = -34 + ((i * 23) % 68) + Math.sin(t * 4 + i) * 5;
        const ly = -52 + fall * 86;
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(Math.sin(t * 5 + i * 2) * 0.45);
        rr(ctx, -9, -6, 18, 12, 1.5);
        fillAndStroke('#FEF2F2');
        // Envelope flap V
        ctx.strokeStyle = isColorFilled ? '#DC2626' : mainStroke;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-9, -6);
        ctx.lineTo(0, 1);
        ctx.lineTo(9, -6);
        ctx.stroke();
        // Angry "!" stamp
        if (isColorFilled) {
          ctx.fillStyle = '#DC2626';
          ctx.font = 'bold 8px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('!', 0, 5);
        }
        ctx.restore();
      }
      return true;
    }

    // 9. پیتل کی دیگچی اور لکڑی کا چمچ: spoon stirring in circles + gentle steam rising
    case 'cw-brass-kettle-spoon': {
      // Rising curling wisps of warm steam
      for (let i = 0; i < 4; i++) {
        const u = posMod(t * 0.55 + i * 0.25, 1);
        const sx = -14 + i * 9 + Math.sin(u * Math.PI * 2 + i) * 5;
        const sy = -8 - u * 44;
        ctx.save();
        ctx.globalAlpha = Math.sin(u * Math.PI) * 0.7;
        ctx.strokeStyle = isColorFilled ? '#F1F5F9' : mainStroke;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(sx, sy + 10);
        ctx.quadraticCurveTo(sx + 5, sy + 5, sx, sy);
        ctx.stroke();
        ctx.restore();
      }

      // Wooden spoon orbiting smoothly inside the kettle
      const stirX = Math.cos(t * 3.4) * 16;
      const stirTilt = Math.cos(t * 3.4) * 0.24;
      ctx.save();
      ctx.translate(stirX, -6);
      ctx.rotate(stirTilt);
      rr(ctx, -3.5, -42, 7, 46, 3);
      fillAndStroke('#92400E');
      ctx.restore();

      // Three-legged brass kettle pot
      ctx.beginPath();
      ctx.moveTo(-34, -4);
      ctx.bezierCurveTo(-40, 28, -24, 42, 0, 42);
      ctx.bezierCurveTo(24, 42, 40, 28, 34, -4);
      ctx.closePath();
      fillAndStroke('#D97706');

      // Kettle feet
      rr(ctx, -22, 38, 6, 8, 2);
      fillAndStroke('#92400E');
      rr(ctx, 16, 38, 6, 8, 2);
      fillAndStroke('#92400E');

      // Rim ellipse & dark swirling caramel syrup surface
      ctx.beginPath();
      ctx.ellipse(0, -4, 34, 9, 0, 0, Math.PI * 2);
      fillAndStroke('#F59E0B');

      ctx.beginPath();
      ctx.ellipse(0, -4, 28, 6.5, 0, 0, Math.PI * 2);
      fillAndStroke('#451A03');

      // Animated swirl ripples on syrup
      ctx.strokeStyle = isColorFilled ? '#D97706' : mainStroke;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(stirX * 0.4, -4, 12, 2.8, 0, 0, Math.PI * 1.4);
      ctx.stroke();

      // Side handles
      ctx.strokeStyle = isColorFilled ? '#0F172A' : mainStroke;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(-36, 10, 7, Math.PI * 0.5, Math.PI * 1.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(36, 10, 7, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.stroke();

      return true;
    }

    // 10. پانچ سینٹ کا سکہ (5¢): tosses & spins in air, lands on counter & wobbles
    case 'cw-nickel-coin-5c': {
      // Wooden counter surface
      rr(ctx, -48, 26, 96, 14, 4);
      fillAndStroke('#92400E');

      const cycle = posMod(t * 0.65, 2.2);
      let cy = 6;
      let scaleX = 1;
      let rot = 0;

      if (cycle < 1.1) {
        // Parabolic toss up in air + fast 3D spin
        const u = cycle / 1.1;
        cy = 10 - Math.sin(u * Math.PI) * 52;
        scaleX = Math.max(0.14, Math.abs(Math.cos(u * Math.PI * 5)));
        rot = Math.sin(u * Math.PI * 2) * 0.18;
      } else {
        // Landed on counter with damped wobble
        const u = cycle - 1.1;
        const decay = Math.exp(-u * 3.8);
        cy = 10 - Math.abs(Math.sin(u * 14)) * 5 * decay;
        rot = Math.sin(u * 22) * 0.36 * decay;
        scaleX = 1 - Math.abs(Math.sin(u * 11)) * 0.15 * decay;
      }

      // Coin shadow on counter
      if (isColorFilled) {
        const sScale = Math.max(0.35, 1 - (10 - cy) / 70);
        ctx.fillStyle = 'rgba(15,23,42,0.35)';
        ctx.beginPath();
        ctx.ellipse(0, 27, 17 * sScale, 3.5 * sScale, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.save();
      ctx.translate(0, cy);
      ctx.rotate(rot);
      ctx.scale(scaleX, 1);

      // Metallic rim + face
      ctx.beginPath();
      ctx.arc(0, 0, 19, 0, Math.PI * 2);
      fillAndStroke('#CBD5E1');
      ctx.beginPath();
      ctx.arc(0, 0, 15, 0, Math.PI * 2);
      fillAndStroke('#E2E8F0');

      if (isColorFilled && scaleX > 0.3) {
        ctx.fillStyle = '#334155';
        ctx.font = '900 15px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('5¢', 0, 1);
      }
      ctx.restore();
      return true;
    }

    // 11. ایک ڈالر کا پرانا نوٹ: waves like paper in a light breeze
    case 'cw-vintage-dollar-bill': {
      const segs = 12;
      const bw = 88;
      const bh = 42;
      const x0 = -bw / 2;

      const waveY = (nx: number) =>
        Math.sin(nx * Math.PI * 2.2 - t * 4.2) * 6 +
        Math.cos(nx * Math.PI - t * 2.1) * 2.5;

      // Bill wavy body
      ctx.beginPath();
      for (let i = 0; i <= segs; i++) {
        const nx = i / segs;
        const x = x0 + nx * bw;
        const y = -bh / 2 + waveY(nx);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      for (let i = segs; i >= 0; i--) {
        const nx = i / segs;
        const x = x0 + nx * bw;
        const y = bh / 2 + waveY(nx);
        ctx.lineTo(x, y);
      }
      ctx.closePath();
      fillAndStroke('#4ADE80');

      // Inner engraved border
      ctx.beginPath();
      for (let i = 0; i <= segs; i++) {
        const nx = i / segs;
        const x = x0 + 5 + nx * (bw - 10);
        const y = -bh / 2 + 5 + waveY(nx);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      for (let i = segs; i >= 0; i--) {
        const nx = i / segs;
        const x = x0 + 5 + nx * (bw - 10);
        const y = bh / 2 - 5 + waveY(nx);
        ctx.lineTo(x, y);
      }
      ctx.closePath();
      fillAndStroke('#BBF7D0');

      // Center portrait oval + $1 numerals riding the wave
      const midY = waveY(0.5);
      ctx.beginPath();
      ctx.ellipse(0, midY, 12, 14, 0, 0, Math.PI * 2);
      fillAndStroke('#166534');

      if (isColorFilled) {
        ctx.fillStyle = '#FEF9C3';
        ctx.font = 'bold 14px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('$1', 0, midY + 1);

        ctx.fillStyle = '#14532D';
        ctx.font = 'bold 11px Georgia, serif';
        ctx.fillText('1', -32, waveY(0.12));
        ctx.fillText('1', 32, waveY(0.88));
      }
      return true;
    }

    // 12. پرانی جیبی گھڑیاں، کیلنڈر اور کوپن: fast-spinning watch hands + fluttering calendar pages
    case 'cw-pocket-watch-calendar': {
      // Left: Antique Gold Pocket Watch with fast-spinning hands
      ctx.save();
      ctx.translate(-22, 6);
      // Watch top ring & crown
      ctx.beginPath();
      ctx.arc(0, -29, 6, 0, Math.PI * 2);
      ctx.strokeStyle = isColorFilled ? '#F59E0B' : mainStroke;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      rr(ctx, -4, -25, 8, 5, 1.5);
      fillAndStroke('#D97706');

      // Gold casing & cream dial
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      fillAndStroke('#F59E0B');
      ctx.beginPath();
      ctx.arc(0, 0, 17, 0, Math.PI * 2);
      fillAndStroke('#FEF3C7');

      // Rapidly spinning minute & hour hands
      ctx.strokeStyle = isColorFilled ? '#0F172A' : mainStroke;
      ctx.lineWidth = 2.2;
      const minA = t * 9.5;
      const hrA = t * 1.8;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(minA) * 13, Math.sin(minA) * 13);
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(hrA) * 8.5, Math.sin(hrA) * 8.5);
      ctx.stroke();
      ctx.restore();

      // Right: Tear-off Calendar with pages flipping in wind
      ctx.save();
      ctx.translate(22, -4);
      rr(ctx, -18, -22, 36, 40, 4);
      fillAndStroke('#FFFFFF');
      rr(ctx, -18, -22, 36, 11, 3);
      fillAndStroke('#DC2626');

      if (isColorFilled) {
        ctx.fillStyle = '#1E293B';
        ctx.font = '900 13px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(String(1 + (Math.floor(t * 3) % 30)), 0, 8);
      }

      // Fluttering page flipping upward in breeze
      const flip = posMod(t * 2.2, 1);
      ctx.save();
      ctx.translate(0, -11);
      ctx.scale(1, Math.cos(flip * Math.PI));
      ctx.globalAlpha = 0.92;
      rr(ctx, -17, 0, 34, 28, 2);
      fillAndStroke('#FEF9C3');
      ctx.restore();
      ctx.restore();

      // Bottom-right vintage 5¢ Coupon floating gently
      ctx.save();
      ctx.translate(18, 30 + Math.sin(t * 3.5) * 2.5);
      ctx.rotate(-0.1 + Math.sin(t * 2.5) * 0.06);
      rr(ctx, -20, -9, 40, 18, 3);
      fillAndStroke('#FDE047');
      if (isColorFilled) {
        ctx.fillStyle = '#991B1B';
        ctx.font = 'bold 8px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('FREE 5¢', 0, 3);
      }
      ctx.restore();
      return true;
    }

    // 13. چینی کی سفید بوریاں: dropping one atop another with white sugar dust puffs
    case 'cw-white-sugar-sacks': {
      const cycle = posMod(t * 0.7, 1.5);
      const dropU = Math.min(1, cycle / 0.45);
      const dropEase = dropU * dropU;
      const landed = cycle >= 0.45;
      const bounce = landed ? Math.exp(-(cycle - 0.45) * 8) * Math.sin((cycle - 0.45) * 26) * 4 : 0;

      const drawSack = (x: number, y: number, scaleY = 1) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(1 / Math.sqrt(scaleY), scaleY);
        ctx.beginPath();
        ctx.moveTo(-26, 12);
        ctx.quadraticCurveTo(-30, -2, -22, -12);
        ctx.lineTo(22, -12);
        ctx.quadraticCurveTo(30, -2, 26, 12);
        ctx.closePath();
        fillAndStroke('#F8FAFC');
        if (isColorFilled) {
          ctx.fillStyle = '#334155';
          ctx.font = '800 8px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('SUGAR', 0, 3);
        }
        ctx.restore();
      };

      // Bottom two base sacks
      drawSack(-14, 30, landed ? 1 - Math.abs(bounce) * 0.02 : 1);
      drawSack(16, 30, landed ? 1 - Math.abs(bounce) * 0.02 : 1);
      drawSack(0, 10, landed ? 1 - Math.abs(bounce) * 0.03 : 1);

      // Top sack slamming down onto the stack
      const topY = -56 + dropEase * 46 - Math.abs(bounce);
      drawSack(0, topY, landed ? 1 - Math.abs(bounce) * 0.04 : 1.06);

      // White sugar dust puffs bursting outward on impact
      if (landed && cycle < 1.2) {
        const du = (cycle - 0.45) / 0.75;
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - du);
        for (let i = 0; i < 8; i++) {
          const side = i < 4 ? -1 : 1;
          const k = i % 4;
          const px = side * (16 + du * (26 + k * 7));
          const py = 2 - du * (8 + k * 4) + k * 3;
          ctx.beginPath();
          ctx.arc(px, py, 3.5 + du * 4.5, 0, Math.PI * 2);
          ctx.fillStyle = isColorFilled ? '#FFFFFF' : mainStroke;
          ctx.fill();
        }
        ctx.restore();
      }
      return true;
    }

    // 14. اسٹاک ٹکر ٹیپ اور "BANKRUPT" مہر: curling tape falling + red stamp slamming onto paper
    case 'cw-ticker-tape-bankrupt': {
      // Curling ticker paper ribbon falling on left side
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i <= 20; i++) {
        const ny = i / 20;
        const x = -34 + Math.sin(ny * 8 - t * 5) * 9;
        const y = -48 + ny * 92;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = isColorFilled ? '#FEF9C3' : mainStroke;
      ctx.lineWidth = 7;
      ctx.stroke();
      ctx.strokeStyle = isColorFilled ? '#0F172A' : mainStroke;
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.restore();

      // Financial document paper on right
      rr(ctx, -14, -18, 56, 62, 4);
      fillAndStroke('#F8FAFC');
      if (isColorFilled) {
        ctx.fillStyle = '#CBD5E1';
        for (let l = 0; l < 4; l++) {
          ctx.fillRect(-6, -8 + l * 9, 40, 3);
        }
      }

      // Red "BANKRUPT" stamp slamming cycle
      const cycle = posMod(t * 0.75, 2.0);
      const isDown = cycle >= 0.45 && cycle < 1.1;
      const stamped = cycle >= 0.55;
      const stampY =
        cycle < 0.45
          ? -44 + (cycle / 0.45) * 44
          : isDown
            ? 0
            : -Math.min(44, (cycle - 1.1) * 70);

      // Ink imprint on paper after slam
      if (stamped) {
        ctx.save();
        ctx.translate(14, 18);
        ctx.rotate(-0.18);
        rr(ctx, -26, -10, 52, 20, 3);
        ctx.strokeStyle = '#DC2626';
        ctx.lineWidth = 2.6;
        ctx.stroke();
        if (isColorFilled) {
          ctx.fillStyle = '#DC2626';
          ctx.font = '900 9px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('BANKRUPT', 0, 1);
        }
        ctx.restore();
      }

      // Wooden rubber stamp handle
      ctx.save();
      ctx.translate(14, stampY);
      rr(ctx, -22, -4, 44, 10, 3);
      fillAndStroke('#DC2626');
      rr(ctx, -8, -22, 16, 18, 5);
      fillAndStroke('#92400E');
      ctx.beginPath();
      ctx.arc(0, -24, 9, 0, Math.PI * 2);
      fillAndStroke('#78350F');
      ctx.restore();
      return true;
    }

    // 15. خفیہ فائل "Project Kansas" اور لیب بیکرز: folder opens + bubbling soda beakers
    case 'cw-project-kansas-lab': {
      // Left: Secret Manila Folder "PROJECT KANSAS" opening smoothly
      const openAngle = 0.25 + 0.55 * (0.5 - 0.5 * Math.cos(t * 2.2));
      ctx.save();
      ctx.translate(-18, 6);

      // Back folder tab & cover
      rr(ctx, -26, -34, 18, 8, 2);
      fillAndStroke('#D97706');
      rr(ctx, -26, -28, 42, 56, 3);
      fillAndStroke('#F59E0B');

      // White secret formula document peeking inside
      rr(ctx, -22, -24, 34, 48, 2);
      fillAndStroke('#FFFFFF');
      if (isColorFilled) {
        ctx.fillStyle = '#94A3B8';
        ctx.fillRect(-17, -14, 24, 2.5);
        ctx.fillRect(-17, -7, 20, 2.5);
        ctx.fillRect(-17, 0, 22, 2.5);
      }

      // Opening front cover flap
      ctx.save();
      ctx.translate(-26, 0);
      ctx.scale(Math.max(0.22, 1 - openAngle * 0.72), 1);
      rr(ctx, 0, -28, 42, 56, 3);
      fillAndStroke('#FBBF24');
      if (isColorFilled && openAngle < 0.65) {
        ctx.fillStyle = '#991B1B';
        ctx.font = '900 6.5px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('TOP SECRET', 21, -12);
        ctx.fillStyle = '#0F172A';
        ctx.font = '800 6px sans-serif';
        ctx.fillText('PROJECT', 21, 2);
        ctx.fillText('KANSAS', 21, 11);
      }
      ctx.restore();
      ctx.restore();

      // Right: Glass Erlenmeyer Flask with rapid rising fizzy bubbles
      ctx.save();
      ctx.translate(25, 10);
      ctx.beginPath();
      ctx.moveTo(-6, -30);
      ctx.lineTo(6, -30);
      ctx.lineTo(6, -12);
      ctx.lineTo(20, 22);
      ctx.quadraticCurveTo(22, 28, 14, 28);
      ctx.lineTo(-14, 28);
      ctx.quadraticCurveTo(-22, 28, -20, 22);
      ctx.lineTo(-6, -12);
      ctx.closePath();
      fillAndStroke('#E0F2FE');

      // Dark amber soda liquid inside flask
      if (isColorFilled) {
        ctx.beginPath();
        ctx.moveTo(-11, 2);
        ctx.lineTo(11, 2);
        ctx.lineTo(19, 23);
        ctx.quadraticCurveTo(20, 27, 13, 27);
        ctx.lineTo(-13, 27);
        ctx.quadraticCurveTo(-20, 27, -19, 23);
        ctx.closePath();
        ctx.fillStyle = '#7C2D12';
        ctx.fill();
      }

      // Fast rising bubbles inside beaker
      for (let i = 0; i < 6; i++) {
        const bu = posMod(t * 1.9 + i * 0.17, 1);
        const bx = -8 + ((i * 7) % 17);
        const by = 24 - bu * 46;
        ctx.beginPath();
        ctx.arc(bx, by, 2 + (i % 2) * 1.1, 0, Math.PI * 2);
        ctx.fillStyle = isColorFilled ? '#FEF08A' : mainStroke;
        ctx.fill();
      }
      ctx.restore();
      return true;
    }

    // 16. پریشان کارپوریٹ ایگزیکٹو: sweating forehead, both hands clutching head shaking, wide panicked eyes
    case 'cw-stressed-executive': {
      const headShake = Math.sin(t * 18) * 3.5;
      const headTilt = Math.sin(t * 18) * 0.09;
      const eyeWiden = 1 + 0.28 * (0.5 + 0.5 * Math.sin(t * 7));

      // Suit torso + tie
      ctx.beginPath();
      ctx.moveTo(-28, 44);
      ctx.lineTo(-22, 8);
      ctx.lineTo(22, 8);
      ctx.lineTo(28, 44);
      ctx.closePath();
      fillAndStroke('#1E293B');

      // White collar + red tie
      ctx.beginPath();
      ctx.moveTo(-9, 8);
      ctx.lineTo(0, 24);
      ctx.lineTo(9, 8);
      ctx.closePath();
      fillAndStroke('#F8FAFC');

      ctx.beginPath();
      ctx.moveTo(-3, 14);
      ctx.lineTo(3, 14);
      ctx.lineTo(5, 36);
      ctx.lineTo(0, 42);
      ctx.lineTo(-5, 36);
      ctx.closePath();
      fillAndStroke('#DC2626');

      // Shaking head + both hands gripping temples
      ctx.save();
      ctx.translate(headShake, -14);
      ctx.rotate(headTilt);

      // Head circle
      ctx.beginPath();
      ctx.arc(0, 0, 19, 0, Math.PI * 2);
      fillAndStroke('#FDBA74');

      // Hair
      ctx.beginPath();
      ctx.arc(0, -4, 19, Math.PI * 1.08, Math.PI * 1.92);
      fillAndStroke('#334155');

      // Wide panicked eyes
      for (const ex of [-6.5, 6.5]) {
        ctx.beginPath();
        ctx.arc(ex, -1, 4.2 * eyeWiden, 0, Math.PI * 2);
        fillAndStroke('#FFFFFF');
        ctx.beginPath();
        ctx.arc(ex, -1, 1.5, 0, Math.PI * 2);
        ctx.fillStyle = '#0F172A';
        ctx.fill();
      }

      // Worried eyebrows + open stressed mouth
      ctx.strokeStyle = isColorFilled ? '#0F172A' : mainStroke;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-11, -8);
      ctx.lineTo(-3, -10);
      ctx.moveTo(11, -8);
      ctx.lineTo(3, -10);
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(0, 9, 6, 4 + Math.sin(t * 14) * 1.2, 0, 0, Math.PI * 2);
      fillAndStroke('#991B1B');

      // Both arms raised clutching sides of head
      ctx.strokeStyle = isColorFilled ? '#1E293B' : mainStroke;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(-22, 24);
      ctx.quadraticCurveTo(-34, 8, -20, -4);
      ctx.moveTo(22, 24);
      ctx.quadraticCurveTo(34, 8, 20, -4);
      ctx.stroke();

      // Hands grabbing head
      ctx.beginPath();
      ctx.arc(-19, -4, 5.5, 0, Math.PI * 2);
      fillAndStroke('#FDBA74');
      ctx.beginPath();
      ctx.arc(19, -4, 5.5, 0, Math.PI * 2);
      fillAndStroke('#FDBA74');

      // Dripping sweat drops off forehead
      for (let i = 0; i < 3; i++) {
        const drop = posMod(t * 1.8 + i * 0.33, 1);
        const sx = (i === 0 ? -13 : i === 1 ? 14 : 10);
        const sy = -14 + drop * 26;
        ctx.save();
        ctx.globalAlpha = 1 - drop;
        ctx.beginPath();
        ctx.moveTo(sx, sy - 4);
        ctx.quadraticCurveTo(sx + 3.5, sy + 2, sx, sy + 4);
        ctx.quadraticCurveTo(sx - 3.5, sy + 2, sx, sy - 4);
        fillAndStroke('#38BDF8');
        ctx.restore();
      }
      ctx.restore();

      // Stress lightning squiggles around head
      ctx.strokeStyle = isColorFilled ? warmHighlight : mainStroke;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-28, -32);
      ctx.lineTo(-22, -26);
      ctx.moveTo(28, -32);
      ctx.lineTo(22, -26);
      ctx.stroke();

      return true;
    }

    default:
      return false;
  }
}

export { shadeHexColor };
