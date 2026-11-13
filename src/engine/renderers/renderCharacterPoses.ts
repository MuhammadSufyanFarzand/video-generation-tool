import { RenderParams, posMod, drawSpokedWheel } from './helpers';

type GazeDir = 'forward' | 'left' | 'right' | 'up' | 'down' | 'closed';
type FaceExpr =
  | 'neutral'
  | 'smile'
  | 'laugh'
  | 'sad'
  | 'angry'
  | 'shock'
  | 'cry'
  | 'snore'
  | 'talk'
  | 'shy'
  | 'tired'
  | 'confident';
type HandGesture =
  | 'open'
  | 'fist'
  | 'point'
  | 'thumb-up'
  | 'thumb-down'
  | 'wave';

interface HumanPoseRig {
  hipX: number;
  hipY: number;
  bodyRot?: number;
  torsoLean: number;
  headTilt: number;
  gaze: GazeDir;
  expr: FaceExpr;
  lShoulder: number;
  lElbow: number;
  rShoulder: number;
  rElbow: number;
  lHip: number;
  lKnee: number;
  rHip: number;
  rKnee: number;
  lHand?: HandGesture;
  rHand?: HandGesture;
  shrugY?: number;
  cape?: boolean;
  blush?: boolean;
  sweat?: boolean;
  tears?: boolean;
  zzz?: boolean;
}

function drawContinuousOutlineLimb(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  w1: number,
  w2: number,
  strokeColor: string
) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const ang = Math.atan2(dy, dx);

  ctx.beginPath();
  ctx.arc(x1, y1, w1, ang + Math.PI * 0.5, ang - Math.PI * 0.5, false);
  ctx.arc(x2, y2, w2, ang - Math.PI * 0.5, ang + Math.PI * 0.5, false);
  ctx.closePath();
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 2.2;
  ctx.stroke();
}

function drawSeamlessArm(
  ctx: CanvasRenderingContext2D,
  shX: number,
  shY: number,
  elbX: number,
  elbY: number,
  handX: number,
  handY: number,
  shirtFill: string,
  skinFill: string,
  contourColor: string,
  isOutline: boolean
) {
  if (isOutline) {
    drawContinuousOutlineLimb(ctx, shX, shY, elbX, elbY, 4.4, 3.7, contourColor);
    drawContinuousOutlineLimb(ctx, elbX, elbY, handX, handY, 3.5, 2.8, contourColor);
    return;
  }

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // 1. Continuous outer dark contour for entire arm (zero internal seam at elbow!)
  ctx.beginPath();
  ctx.moveTo(shX, shY);
  ctx.lineTo(elbX, elbY);
  ctx.lineTo(handX, handY);
  ctx.strokeStyle = contourColor;
  ctx.lineWidth = 9.8;
  ctx.stroke();

  // 2. Continuous warm skin fill for entire arm
  ctx.beginPath();
  ctx.moveTo(shX, shY);
  ctx.lineTo(elbX, elbY);
  ctx.lineTo(handX, handY);
  ctx.strokeStyle = skinFill;
  ctx.lineWidth = 7.4;
  ctx.stroke();

  // 3. Fitted upper-arm sleeve seamlessly over shoulder -> upper arm
  const slvX = shX + (elbX - shX) * 0.78;
  const slvY = shY + (elbY - shY) * 0.78;
  ctx.beginPath();
  ctx.moveTo(shX, shY);
  ctx.lineTo(slvX, slvY);
  ctx.strokeStyle = contourColor;
  ctx.lineWidth = 11.2;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(shX, shY);
  ctx.lineTo(slvX, slvY);
  ctx.strokeStyle = shirtFill;
  ctx.lineWidth = 8.8;
  ctx.stroke();

  ctx.restore();
}

function drawSeamlessLeg(
  ctx: CanvasRenderingContext2D,
  hipX: number,
  hipY: number,
  kneeX: number,
  kneeY: number,
  footX: number,
  footY: number,
  pantsFill: string,
  skinFill: string,
  contourColor: string,
  isOutline: boolean
) {
  if (isOutline) {
    drawContinuousOutlineLimb(ctx, hipX, hipY, kneeX, kneeY, 5.5, 4.4, contourColor);
    drawContinuousOutlineLimb(ctx, kneeX, kneeY, footX, footY, 4.2, 3.3, contourColor);
    return;
  }

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Subtle ankle skin cuff before shoe
  ctx.beginPath();
  ctx.moveTo(kneeX, kneeY);
  ctx.lineTo(footX, footY);
  ctx.strokeStyle = contourColor;
  ctx.lineWidth = 10.6;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(kneeX, kneeY);
  ctx.lineTo(footX, footY);
  ctx.strokeStyle = skinFill;
  ctx.lineWidth = 8.0;
  ctx.stroke();

  // Continuous tailored trouser leg from hip -> knee -> ankle cuff (zero knee scratch lines!)
  const cuffX = kneeX + (footX - kneeX) * 0.86;
  const cuffY = kneeY + (footY - kneeY) * 0.86;

  ctx.beginPath();
  ctx.moveTo(hipX, hipY);
  ctx.lineTo(kneeX, kneeY);
  ctx.lineTo(cuffX, cuffY);
  ctx.strokeStyle = contourColor;
  ctx.lineWidth = 12.8;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(hipX, hipY);
  ctx.lineTo(kneeX, kneeY);
  ctx.lineTo(cuffX, cuffY);
  ctx.strokeStyle = pantsFill;
  ctx.lineWidth = 10.2;
  ctx.stroke();

  ctx.restore();
}

function drawHandShape(
  ctx: CanvasRenderingContext2D,
  hx: number,
  hy: number,
  angle: number,
  gesture: HandGesture,
  skinFill: string,
  contourColor: string,
  isOutline: boolean
) {
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(angle);
  ctx.fillStyle = skinFill;
  ctx.strokeStyle = contourColor;
  ctx.lineWidth = isOutline ? 2 : 1.3;
  ctx.lineCap = 'round';

  // Sculpted palm
  ctx.beginPath();
  ctx.arc(0, 2, 3.8, 0, Math.PI * 2);
  if (!isOutline) ctx.fill();
  ctx.stroke();

  // Articulated fingers filled with skin tone (no white scratches)
  if (gesture === 'point') {
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.lineTo(0, 10.5);
    ctx.strokeStyle = isOutline ? contourColor : skinFill;
    ctx.lineWidth = isOutline ? 2 : 2.8;
    ctx.stroke();
  } else if (gesture === 'thumb-up') {
    ctx.beginPath();
    ctx.moveTo(0, -1);
    ctx.lineTo(0, -8.5);
    ctx.strokeStyle = isOutline ? contourColor : skinFill;
    ctx.lineWidth = isOutline ? 2 : 2.8;
    ctx.stroke();
  } else if (gesture === 'thumb-down') {
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.lineTo(0, 11);
    ctx.strokeStyle = isOutline ? contourColor : skinFill;
    ctx.lineWidth = isOutline ? 2 : 2.8;
    ctx.stroke();
  } else if (gesture === 'wave' || gesture === 'open') {
    ctx.beginPath();
    ctx.moveTo(-2, 4);
    ctx.lineTo(-3, 8.2);
    ctx.moveTo(0, 4);
    ctx.lineTo(0, 9.2);
    ctx.moveTo(2, 4);
    ctx.lineTo(3, 8.2);
    ctx.strokeStyle = isOutline ? contourColor : skinFill;
    ctx.lineWidth = isOutline ? 1.8 : 2.2;
    ctx.stroke();
  }
  ctx.restore();
}

function drawShoeShape(
  ctx: CanvasRenderingContext2D,
  fx: number,
  fy: number,
  legAngle: number,
  shoeFill: string,
  contourColor: string,
  isOutline: boolean
) {
  ctx.save();
  ctx.translate(fx, fy);
  ctx.rotate(legAngle * 0.35);
  ctx.fillStyle = shoeFill;
  ctx.strokeStyle = contourColor;
  ctx.lineWidth = isOutline ? 2.2 : 1.4;

  // Realistic sneaker silhouette
  ctx.beginPath();
  ctx.roundRect(-4.5, -2, 14, 6.8, [2.5, 5.5, 2, 2]);
  if (!isOutline) ctx.fill();
  ctx.stroke();

  // Dark sneaker sole in colored mode
  if (!isOutline) {
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.roundRect(-4.5, 3, 14, 2.2, 1);
    ctx.fill();
  }
  ctx.restore();
}

function drawRealisticHuman(
  ctx: CanvasRenderingContext2D,
  rig: HumanPoseRig,
  p: RenderParams,
  customShirt?: string
) {
  const { mainStroke, subStroke, primaryFill, isOutlineOnly, t } = p;

  // In Colored Mode, NEVER use white (#F8FAFC) on the character body — use rich dark ink contour (#0F172A)
  const contourColor = isOutlineOnly ? mainStroke : '#0F172A';
  const skinFront = isOutlineOnly ? 'transparent' : '#F6B88A';
  const skinBack = isOutlineOnly ? 'transparent' : '#E09A6C';
  const shirtFront = isOutlineOnly
    ? 'transparent'
    : customShirt || primaryFill || '#38BDF8';
  const pantsFront = isOutlineOnly ? 'transparent' : '#334155';
  const pantsBack = isOutlineOnly ? 'transparent' : '#1E293B';
  const shoeFill = isOutlineOnly ? 'transparent' : subStroke || '#F59E0B';
  const hairFill = isOutlineOnly ? 'transparent' : '#1E293B';

  ctx.save();
  ctx.translate(rig.hipX, rig.hipY);
  if (rig.bodyRot) {
    ctx.rotate(rig.bodyRot);
  }

  const torsoLen = 34;
  const shoulderCenterX = Math.sin(rig.torsoLean) * torsoLen;
  const shoulderCenterY =
    -Math.cos(rig.torsoLean) * torsoLen - (rig.shrugY || 0);

  if (rig.cape) {
    const wave = Math.sin(t * 7) * 8;
    ctx.fillStyle = isOutlineOnly ? 'transparent' : '#EF4444';
    ctx.strokeStyle = contourColor;
    ctx.lineWidth = isOutlineOnly ? 2.4 : 1.5;
    ctx.beginPath();
    ctx.moveTo(shoulderCenterX - 10, shoulderCenterY + 2);
    ctx.quadraticCurveTo(
      shoulderCenterX - 38,
      shoulderCenterY + 26 + wave,
      shoulderCenterX - 44,
      shoulderCenterY + 58 - wave
    );
    ctx.lineTo(shoulderCenterX - 14, shoulderCenterY + 52 + wave * 0.5);
    ctx.closePath();
    if (!isOutlineOnly) ctx.fill();
    ctx.stroke();
  }

  const thighLen = 23;
  const calfLen = 22;

  const lHipX = -5.5;
  const lHipY = 2;
  const lKneeX = lHipX + Math.sin(rig.lHip) * thighLen;
  const lKneeY = lHipY + Math.cos(rig.lHip) * thighLen;
  const lFootX = lKneeX + Math.sin(rig.lHip + rig.lKnee) * calfLen;
  const lFootY = lKneeY + Math.cos(rig.lHip + rig.lKnee) * calfLen;

  const rHipX = 5.5;
  const rHipY = 2;
  const rKneeX = rHipX + Math.sin(rig.rHip) * thighLen;
  const rKneeY = rHipY + Math.cos(rig.rHip) * thighLen;
  const rFootX = rKneeX + Math.sin(rig.rHip + rig.rKnee) * calfLen;
  const rFootY = rKneeY + Math.cos(rig.rHip + rig.rKnee) * calfLen;

  const uArmLen = 19;
  const fArmLen = 18;
  const perpX = Math.cos(rig.torsoLean);
  const perpY = Math.sin(rig.torsoLean);

  const lShX = shoulderCenterX - perpX * 11;
  const lShY = shoulderCenterY - perpY * 11 + 3;
  const lElbX = lShX + Math.sin(rig.lShoulder) * uArmLen;
  const lElbY = lShY + Math.cos(rig.lShoulder) * uArmLen;
  const lHandX = lElbX + Math.sin(rig.lShoulder + rig.lElbow) * fArmLen;
  const lHandY = lElbY + Math.cos(rig.lShoulder + rig.lElbow) * fArmLen;

  const rShX = shoulderCenterX + perpX * 11;
  const rShY = shoulderCenterY + perpY * 11 + 3;
  const rElbX = rShX + Math.sin(rig.rShoulder) * uArmLen;
  const rElbY = rShY + Math.cos(rig.rShoulder) * uArmLen;
  const rHandX = rElbX + Math.sin(rig.rShoulder + rig.rElbow) * fArmLen;
  const rHandY = rElbY + Math.cos(rig.rShoulder + rig.rElbow) * fArmLen;

  // 1. Back (Left) Arm — Seamless continuous limb (zero white scratch lines)
  drawSeamlessArm(
    ctx,
    lShX,
    lShY,
    lElbX,
    lElbY,
    lHandX,
    lHandY,
    shirtFront,
    skinBack,
    contourColor,
    isOutlineOnly
  );
  drawHandShape(
    ctx,
    lHandX,
    lHandY,
    rig.lShoulder + rig.lElbow,
    rig.lHand || 'open',
    skinBack,
    contourColor,
    isOutlineOnly
  );

  // 2. Back (Left) Leg — Seamless continuous leg
  drawSeamlessLeg(
    ctx,
    lHipX,
    lHipY,
    lKneeX,
    lKneeY,
    lFootX,
    lFootY,
    pantsBack,
    skinBack,
    contourColor,
    isOutlineOnly
  );
  drawShoeShape(
    ctx,
    lFootX,
    lFootY,
    rig.lHip + rig.lKnee,
    shoeFill,
    contourColor,
    isOutlineOnly
  );

  // 3. Sculpted Torso & Pelvis (Smooth shaded fabric, zero white lines)
  ctx.save();
  ctx.rotate(rig.torsoLean);
  ctx.fillStyle = pantsFront;
  ctx.strokeStyle = contourColor;
  ctx.lineWidth = isOutlineOnly ? 2.2 : 1.5;
  ctx.beginPath();
  ctx.roundRect(-10.5, -5, 21, 11.5, 5.5);
  if (!isOutlineOnly) ctx.fill();
  ctx.stroke();

  const topY = -33.5 - (rig.shrugY || 0);
  ctx.fillStyle = shirtFront;
  ctx.beginPath();
  ctx.roundRect(-13, topY, 26, 32, [7, 7, 4, 4]);
  if (!isOutlineOnly) ctx.fill();
  ctx.stroke();

  if (!isOutlineOnly) {
    // Subtle natural fabric side-shading & crew-neck collar shadow (never white!)
    ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
    ctx.beginPath();
    ctx.roundRect(-13, topY, 6.5, 32, [7, 0, 0, 4]);
    ctx.fill();

    ctx.fillStyle = skinBack;
    ctx.beginPath();
    ctx.arc(0, topY + 1, 5.2, 0, Math.PI);
    ctx.fill();
  }
  ctx.restore();

  // 4. Front (Right) Leg — Seamless continuous leg
  drawSeamlessLeg(
    ctx,
    rHipX,
    rHipY,
    rKneeX,
    rKneeY,
    rFootX,
    rFootY,
    pantsFront,
    skinFront,
    contourColor,
    isOutlineOnly
  );
  drawShoeShape(
    ctx,
    rFootX,
    rFootY,
    rig.rHip + rig.rKnee,
    shoeFill,
    contourColor,
    isOutlineOnly
  );

  // 5. Neck & Sculpted Realistic Head
  const headAngle = rig.torsoLean + rig.headTilt;
  const headX = shoulderCenterX + Math.sin(headAngle) * 16;
  const headY = shoulderCenterY - Math.cos(headAngle) * 16;

  if (isOutlineOnly) {
    drawContinuousOutlineLimb(
      ctx,
      shoulderCenterX,
      shoulderCenterY + 2,
      headX,
      headY + 5,
      3.8,
      3.4,
      contourColor
    );
  } else {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(shoulderCenterX, shoulderCenterY + 2);
    ctx.lineTo(headX, headY + 5);
    ctx.strokeStyle = contourColor;
    ctx.lineWidth = 9.4;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(shoulderCenterX, shoulderCenterY + 2);
    ctx.lineTo(headX, headY + 5);
    ctx.strokeStyle = skinBack;
    ctx.lineWidth = 7.0;
    ctx.stroke();
    ctx.restore();
  }

  ctx.save();
  ctx.translate(headX, headY);
  ctx.rotate(headAngle);

  // Side Ears
  ctx.fillStyle = skinBack;
  ctx.strokeStyle = contourColor;
  ctx.lineWidth = isOutlineOnly ? 2 : 1.4;
  ctx.beginPath();
  ctx.arc(-12.2, 1, 2.9, Math.PI * 0.4, Math.PI * 1.6);
  if (!isOutlineOnly) ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(12.2, 1, 2.9, -Math.PI * 0.6, Math.PI * 0.6);
  if (!isOutlineOnly) ctx.fill();
  ctx.stroke();

  // Sculpted Realistic Head Oval
  ctx.fillStyle = skinFront;
  ctx.strokeStyle = contourColor;
  ctx.lineWidth = isOutlineOnly ? 2.4 : 1.6;
  ctx.beginPath();
  ctx.ellipse(0, 0, 12.5, 14.5, 0, 0, Math.PI * 2);
  if (!isOutlineOnly) ctx.fill();
  ctx.stroke();

  // Volumetric Hair (Dark charcoal/espresso with clean contour, zero white lines!)
  ctx.fillStyle = hairFill;
  ctx.strokeStyle = contourColor;
  ctx.lineWidth = isOutlineOnly ? 2.2 : 1.4;
  ctx.beginPath();
  ctx.arc(0, -2.2, 13.3, Math.PI * 0.9, Math.PI * 2.1);
  ctx.quadraticCurveTo(6, -9.5, -3.5, -8.8);
  ctx.quadraticCurveTo(-10, -9.5, -12.8, -2.2);
  ctx.closePath();
  if (!isOutlineOnly) ctx.fill();
  ctx.stroke();

  const gx = rig.gaze === 'left' ? -2.8 : rig.gaze === 'right' ? 2.8 : 0;
  const gy = rig.gaze === 'up' ? -2.5 : rig.gaze === 'down' ? 2.5 : 0;

  // Expressive Eyebrows (Dark charcoal in colored mode, never white!)
  ctx.strokeStyle = isOutlineOnly ? mainStroke : '#1E293B';
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  if (rig.expr === 'angry') {
    ctx.moveTo(-7.2 + gx * 0.4, -5.2);
    ctx.lineTo(-2 + gx * 0.4, -2.6);
    ctx.moveTo(7.2 + gx * 0.4, -5.2);
    ctx.lineTo(2 + gx * 0.4, -2.6);
  } else if (rig.expr === 'sad' || rig.expr === 'cry' || rig.expr === 'shy') {
    ctx.moveTo(-7.2 + gx * 0.4, -2.6);
    ctx.lineTo(-2 + gx * 0.4, -5);
    ctx.moveTo(7.2 + gx * 0.4, -2.6);
    ctx.lineTo(2 + gx * 0.4, -5);
  } else if (rig.expr === 'shock') {
    ctx.arc(-4.5 + gx * 0.4, -5.5, 2.8, Math.PI, 0);
    ctx.moveTo(1.7 + gx * 0.4, -5.5);
    ctx.arc(4.5 + gx * 0.4, -5.5, 2.8, Math.PI, 0);
  } else {
    ctx.moveTo(-7 + gx * 0.4, -4.4);
    ctx.lineTo(-2.2 + gx * 0.4, -4.4);
    ctx.moveTo(2.2 + gx * 0.4, -4.4);
    ctx.lineTo(7 + gx * 0.4, -4.4);
  }
  ctx.stroke();

  // Realistic Eyes (White sclera + dark iris/pupil in colored mode!)
  if (
    rig.gaze === 'closed' ||
    rig.expr === 'snore' ||
    rig.expr === 'tired'
  ) {
    ctx.strokeStyle = isOutlineOnly ? mainStroke : '#1E293B';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(-4.5, -1, 2.4, 0.1, Math.PI - 0.1);
    ctx.moveTo(2.1, -1);
    ctx.arc(4.5, -1, 2.4, 0.1, Math.PI - 0.1);
    ctx.stroke();
  } else {
    const eyeR = rig.expr === 'shock' ? 2.5 : 2.1;
    if (!isOutlineOnly) {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(-4.6 + gx * 0.5, -1 + gy * 0.5, eyeR + 0.7, 0, Math.PI * 2);
      ctx.arc(4.6 + gx * 0.5, -1 + gy * 0.5, eyeR + 0.7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = isOutlineOnly ? mainStroke : '#0F172A';
    ctx.beginPath();
    ctx.arc(-4.5 + gx, -1 + gy, eyeR * 0.78, 0, Math.PI * 2);
    ctx.arc(4.5 + gx, -1 + gy, eyeR * 0.78, 0, Math.PI * 2);
    ctx.fill();
  }

  // Soft Warm Shaded Nose (Terracotta skin shadow in colored mode, never white!)
  ctx.strokeStyle = isOutlineOnly ? mainStroke : '#C2784E';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(gx * 0.4, -0.5);
  ctx.lineTo(gx * 0.7 + 1.1, 3.0);
  ctx.lineTo(gx * 0.3, 3.5);
  ctx.stroke();

  // Expressive Mouth & Lips (Warm dark lip tone, never white!)
  ctx.strokeStyle = isOutlineOnly ? mainStroke : '#7C2D12';
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  if (rig.expr === 'smile' || rig.expr === 'confident') {
    ctx.arc(gx * 0.4, 5.4, 4.0, 0.15, Math.PI - 0.15);
    ctx.stroke();
  } else if (rig.expr === 'laugh') {
    ctx.fillStyle = isOutlineOnly ? 'transparent' : '#991B1B';
    ctx.arc(gx * 0.4, 5.4, 4.6, 0, Math.PI);
    ctx.closePath();
    if (!isOutlineOnly) ctx.fill();
    ctx.stroke();
  } else if (rig.expr === 'sad' || rig.expr === 'cry' || rig.expr === 'angry') {
    ctx.arc(gx * 0.4, 9.0, 3.8, Math.PI + 0.2, -0.2);
    ctx.stroke();
  } else if (rig.expr === 'shock' || rig.expr === 'snore') {
    ctx.fillStyle = isOutlineOnly ? 'transparent' : '#7C2D12';
    ctx.arc(gx * 0.4, 7.0, 2.9, 0, Math.PI * 2);
    if (!isOutlineOnly) ctx.fill();
    ctx.stroke();
  } else if (rig.expr === 'talk') {
    const open = 1.4 + Math.abs(Math.sin(t * 9)) * 2.4;
    ctx.fillStyle = isOutlineOnly ? 'transparent' : '#991B1B';
    ctx.ellipse(gx * 0.4, 6.8, 3.3, open, 0, 0, Math.PI * 2);
    if (!isOutlineOnly) ctx.fill();
    ctx.stroke();
  } else {
    ctx.moveTo(-3.0 + gx * 0.4, 6.8);
    ctx.lineTo(3.0 + gx * 0.4, 6.8);
    ctx.stroke();
  }

  if (rig.blush && !isOutlineOnly) {
    ctx.fillStyle = '#F43F5E66';
    ctx.beginPath();
    ctx.arc(-7.5, 3.5, 2.6, 0, Math.PI * 2);
    ctx.arc(7.5, 3.5, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  if (rig.tears || rig.expr === 'cry') {
    const drop = posMod(t * 14, 9);
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-5.5, 2 + drop);
    ctx.lineTo(-5.5, 5 + drop);
    ctx.moveTo(5.5, 2 + drop);
    ctx.lineTo(5.5, 5 + drop);
    ctx.stroke();
  }
  if (rig.sweat) {
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(14, -6 + posMod(t * 10, 6), 2.2, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (rig.zzz || rig.expr === 'snore') {
    const floatZ = posMod(t * 12, 16);
    ctx.strokeStyle = subStroke;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(14 + floatZ * 0.5, -14 - floatZ);
    ctx.lineTo(20 + floatZ * 0.5, -14 - floatZ);
    ctx.lineTo(14 + floatZ * 0.5, -8 - floatZ);
    ctx.lineTo(20 + floatZ * 0.5, -8 - floatZ);
    ctx.stroke();
  }
  ctx.restore();

  // 6. Front (Right) Arm — Seamless continuous limb (zero white scratch lines)
  drawSeamlessArm(
    ctx,
    rShX,
    rShY,
    rElbX,
    rElbY,
    rHandX,
    rHandY,
    shirtFront,
    skinFront,
    contourColor,
    isOutlineOnly
  );
  drawHandShape(
    ctx,
    rHandX,
    rHandY,
    rig.rShoulder + rig.rElbow,
    rig.rHand || 'open',
    skinFront,
    contourColor,
    isOutlineOnly
  );

  ctx.restore();

  return {
    headX: rig.hipX + headX,
    headY: rig.hipY + headY,
    lHandX: rig.hipX + lHandX,
    lHandY: rig.hipY + lHandY,
    rHandX: rig.hipX + rHandX,
    rHandY: rig.hipY + rHandY,
    lFootX: rig.hipX + lFootX,
    lFootY: rig.hipY + lFootY,
    rFootX: rig.hipX + rFootX,
    rFootY: rig.hipY + rFootY,
  };
}

export function renderCharacterPoseObject(
  objectId: string,
  p: RenderParams
): boolean {
  if (!objectId.startsWith('pose-')) return false;
  const num = parseInt(objectId.slice(5), 10);
  if (!Number.isFinite(num) || num < 1 || num > 320) return false;

  const { ctx, t, mainStroke: rawMainStroke, subStroke, primaryFill, isOutlineOnly } = p;
  // In Colored mode, props/furniture use slate (#475569) so they never draw white scratches across characters
  const mainStroke = isOutlineOnly ? rawMainStroke : '#475569';
  const br = Math.sin(t * 2.6) * 0.04;

  const rig: HumanPoseRig = {
    hipX: 0,
    hipY: 8,
    torsoLean: br,
    headTilt: 0,
    gaze: 'forward',
    expr: 'neutral',
    lShoulder: 0.12,
    lElbow: 0.1,
    rShoulder: -0.12,
    rElbow: -0.1,
    lHip: 0.06,
    lKnee: 0,
    rHip: -0.06,
    rKnee: 0,
  };

  // ============================================================================
  // 1. STANDING POSES (1–20)
  // ============================================================================
  if (num >= 1 && num <= 20) {
    switch (num) {
      case 1: // Standing Straight
        rig.lShoulder = 0.06 + br;
        rig.rShoulder = -0.06 - br;
        rig.lHip = 0.04;
        rig.rHip = -0.04;
        rig.expr = 'confident';
        break;
      case 2: // Standing Casually
        rig.torsoLean = 0.08 + br;
        rig.headTilt = -0.06;
        rig.lHip = 0.14;
        rig.rHip = -0.05;
        rig.rKnee = 0.22;
        rig.lShoulder = 0.25;
        rig.lElbow = -0.35;
        rig.expr = 'smile';
        break;
      case 3: // Standing with Hands on Hips
        rig.lShoulder = 0.72;
        rig.lElbow = -1.35;
        rig.rShoulder = -0.72;
        rig.rElbow = 1.35;
        rig.lHip = 0.14;
        rig.rHip = -0.14;
        rig.expr = 'confident';
        break;
      case 4: // Standing with Arms Crossed
        rig.lShoulder = 0.45;
        rig.lElbow = -1.65;
        rig.rShoulder = -0.45;
        rig.rElbow = 1.65;
        rig.lHip = 0.1;
        rig.rHip = -0.1;
        rig.expr = 'confident';
        break;
      case 5: // Standing with Hands Behind Back
        rig.torsoLean = -0.05 + br;
        rig.lShoulder = 0.32;
        rig.lElbow = -0.9;
        rig.rShoulder = -0.32;
        rig.rElbow = 0.9;
        rig.lHip = 0.08;
        rig.rHip = -0.08;
        break;
      case 6: // Standing with Hands in Pockets
        rig.torsoLean = 0.06 + br;
        rig.lShoulder = 0.35;
        rig.lElbow = -0.65;
        rig.rShoulder = -0.35;
        rig.rElbow = 0.65;
        rig.lHip = 0.12;
        rig.rHip = -0.08;
        rig.expr = 'smile';
        break;
      case 7: // Standing on One Leg
        rig.hipY = 6 + Math.sin(t * 3) * 1.5;
        rig.lHip = 0.02;
        rig.rHip = -0.85;
        rig.rKnee = 1.45;
        rig.lShoulder = 0.55 + Math.sin(t * 3) * 0.1;
        rig.rShoulder = -0.55 - Math.sin(t * 3) * 0.1;
        break;
      case 8: // Standing on Tiptoes
        rig.hipY = 2 - Math.abs(Math.sin(t * 3)) * 5;
        rig.lHip = 0.03;
        rig.rHip = -0.03;
        rig.lShoulder = 0.3;
        rig.rShoulder = -0.3;
        rig.expr = 'smile';
        break;
      case 9: // Standing with Legs Crossed
        rig.lHip = -0.18;
        rig.rHip = 0.22;
        rig.rKnee = 0.18;
        rig.lShoulder = 0.2;
        rig.rShoulder = -0.45;
        rig.rElbow = 0.9;
        break;
      case 10: // Standing Leaning Forward
        rig.torsoLean = 0.45 + br;
        rig.headTilt = -0.25;
        rig.gaze = 'right';
        rig.lHip = -0.15;
        rig.rHip = 0.2;
        rig.rKnee = 0.2;
        rig.lShoulder = 0.3;
        rig.rShoulder = -0.4;
        break;
      case 11: // Standing Leaning Backward
        rig.torsoLean = -0.38 + br;
        rig.headTilt = 0.22;
        rig.lHip = 0.2;
        rig.rHip = -0.15;
        rig.lShoulder = 0.45;
        rig.rShoulder = -0.2;
        break;
      case 12: {
        // Standing Against Wall
        ctx.strokeStyle = mainStroke;
        ctx.lineWidth = 3;
        ctx.fillStyle = isOutlineOnly ? 'transparent' : '#334155';
        ctx.fillRect(-46, -54, 16, 112);
        ctx.strokeRect(-46, -54, 16, 112);
        rig.hipX = -12;
        rig.torsoLean = -0.18;
        rig.lHip = 0.04;
        rig.rHip = -0.55;
        rig.rKnee = 1.15;
        rig.lShoulder = 0.35;
        rig.lElbow = -1.2;
        rig.rShoulder = -0.35;
        rig.rElbow = 1.2;
        break;
      }
      case 13: // Standing with Head Tilted
        rig.headTilt = 0.38 + Math.sin(t * 2.5) * 0.08;
        rig.lShoulder = 0.18;
        rig.rShoulder = -0.35;
        rig.rElbow = -0.8;
        rig.expr = 'smile';
        break;
      case 14: // Standing with One Hand Raised
        rig.rShoulder = -2.65 + Math.sin(t * 3) * 0.08;
        rig.rElbow = -0.2;
        rig.rHand = 'open';
        rig.expr = 'smile';
        break;
      case 15: // Standing with Both Hands Raised
        rig.lShoulder = 2.6 - Math.sin(t * 3) * 0.08;
        rig.lElbow = 0.2;
        rig.rShoulder = -2.6 + Math.sin(t * 3) * 0.08;
        rig.rElbow = -0.2;
        rig.expr = 'smile';
        break;
      case 16: // Standing Looking Up
        rig.headTilt = -0.45;
        rig.gaze = 'up';
        rig.rShoulder = -0.9;
        rig.rElbow = -1.2;
        rig.expr = 'shock';
        break;
      case 17: // Standing Looking Down
        rig.torsoLean = 0.16;
        rig.headTilt = 0.48;
        rig.gaze = 'down';
        rig.lShoulder = 0.15;
        rig.rShoulder = -0.15;
        break;
      case 18: // Standing in Confident Pose
        rig.torsoLean = -0.08;
        rig.lShoulder = 0.75;
        rig.lElbow = -1.4;
        rig.rShoulder = -0.75;
        rig.rElbow = 1.4;
        rig.lHip = 0.2;
        rig.rHip = -0.2;
        rig.expr = 'confident';
        break;
      case 19: // Standing in Shy Pose
        rig.torsoLean = 0.1;
        rig.headTilt = 0.28;
        rig.gaze = 'down';
        rig.lShoulder = 0.35;
        rig.lElbow = -1.1;
        rig.rShoulder = -0.35;
        rig.rElbow = 1.1;
        rig.lHip = -0.12;
        rig.rHip = 0.12;
        rig.expr = 'shy';
        rig.blush = true;
        break;
      case 20: // Standing in Nervous Pose
        rig.hipX = Math.sin(t * 18) * 1.5;
        rig.shrugY = 3;
        rig.lShoulder = 0.5;
        rig.lElbow = -1.8;
        rig.rShoulder = -0.5;
        rig.rElbow = 1.8;
        rig.lHip = -0.08;
        rig.rHip = 0.08;
        rig.expr = 'sad';
        rig.sweat = true;
        break;
    }
    drawRealisticHuman(ctx, rig, p);
    return true;
  }

  // ============================================================================
  // 2. WALKING POSES (21–38) — All 18 Distinct
  // ============================================================================
  if (num >= 21 && num <= 38) {
    const speed =
      num === 25 ? 2.5 : num === 26 ? 8.0 : num === 38 ? 3.2 : 5.2;
    const dir = num === 22 || num === 23 ? -1 : 1;
    const w = t * speed * dir;
    const legAmp = num === 25 ? 0.28 : num === 26 ? 0.66 : 0.48;
    const armAmp = num === 28 ? 0.92 : num === 25 ? 0.22 : 0.45;

    ctx.save();
    if (num === 23) ctx.scale(-1, 1);

    rig.hipY = 7 + Math.abs(Math.sin(w)) * 2.5;
    rig.torsoLean = num === 21 ? 0.02 : num === 26 ? 0.2 : 0.09;
    rig.gaze = num === 21 ? 'forward' : 'right';
    rig.lHip = Math.sin(w) * legAmp;
    rig.lKnee = Math.max(0, -Math.cos(w) * 0.48);
    rig.rHip = -Math.sin(w) * legAmp;
    rig.rKnee = Math.max(0, Math.cos(w) * 0.48);
    rig.lShoulder = -Math.sin(w) * armAmp;
    rig.lElbow = -0.35;
    rig.rShoulder = Math.sin(w) * armAmp;
    rig.rElbow = -0.35;

    if (num === 22) {
      // Walking Backward
      rig.torsoLean = -0.14;
      rig.gaze = 'right';
    } else if (num === 25) {
      // Walking Slowly
      rig.headTilt = 0.16;
      rig.gaze = 'down';
    } else if (num === 27) {
      // Walking with Hands in Pockets
      rig.lShoulder = 0.34;
      rig.lElbow = -0.68;
      rig.rShoulder = -0.26;
      rig.rElbow = 0.58;
    } else if (num === 29) {
      // Walking on Tiptoes
      rig.hipY = 1 - Math.abs(Math.sin(w)) * 4;
      rig.torsoLean = 0.2;
      rig.lShoulder = 0.72;
      rig.lElbow = -1.15;
      rig.rShoulder = -0.72;
      rig.rElbow = -1.15;
    } else if (num === 30) {
      // Walking with a Limp (with walking cane!)
      rig.hipY = 8 + (Math.sin(w) > 0 ? 6 : 0);
      rig.torsoLean = 0.26 + Math.sin(w) * 0.15;
      rig.rKnee = 0.6;
      rig.sweat = true;
    } else if (num === 31) {
      // Walking While Looking Back
      rig.headTilt = -0.22;
      rig.gaze = 'left';
    } else if (num === 32) {
      // Walking While Talking
      rig.expr = 'talk';
      rig.rShoulder = -0.85;
      rig.rElbow = -0.9 + Math.sin(t * 7) * 0.25;
      rig.rHand = 'wave';
    } else if (num === 33) {
      // Walking While Using Phone
      rig.headTilt = 0.32;
      rig.gaze = 'down';
      rig.rShoulder = -0.75;
      rig.rElbow = -1.1;
    } else if (num === 35 || num === 36) {
      // Walking Upstairs / Downstairs
      const down = num === 36;
      ctx.strokeStyle = mainStroke;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const sx = -48 + i * 22;
        const sy = down ? 22 + i * 10 : 58 - i * 10;
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + 22, sy);
        ctx.lineTo(sx + 22, down ? sy + 10 : sy - 10);
      }
      ctx.stroke();
      rig.hipY = 2;
      rig.rHip = -0.65 + Math.sin(w) * 0.35;
      rig.rKnee = 0.85;
    } else if (num === 37) {
      // Walking in Place (high knee march)
      rig.torsoLean = 0;
      rig.lHip = Math.min(0, Math.sin(w) * 1.1);
      rig.lKnee = Math.max(0, -Math.sin(w) * 1.3);
      rig.rHip = Math.min(0, -Math.sin(w) * 1.1);
      rig.rKnee = Math.max(0, Math.sin(w) * 1.3);
    } else if (num === 38) {
      // Walking with Heavy Steps
      rig.torsoLean = 0.32;
      rig.hipY = 10 + Math.abs(Math.sin(w)) * 5;
      rig.sweat = true;
    }

    const pts = drawRealisticHuman(ctx, rig, p);

    if (num === 30) {
      // Walking Cane for Limp pose
      ctx.strokeStyle = subStroke;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(pts.rHandX, pts.rHandY);
      ctx.lineTo(pts.rHandX + 6, 54);
      ctx.stroke();
    } else if (num === 33) {
      ctx.fillStyle = isOutlineOnly ? 'transparent' : subStroke;
      ctx.strokeStyle = mainStroke;
      ctx.lineWidth = 2;
      ctx.fillRect(pts.rHandX + 2, pts.rHandY - 8, 7, 12);
      ctx.strokeRect(pts.rHandX + 2, pts.rHandY - 8, 7, 12);
    } else if (num === 34) {
      ctx.fillStyle = isOutlineOnly ? 'transparent' : subStroke;
      ctx.strokeStyle = mainStroke;
      ctx.lineWidth = 2.4;
      ctx.fillRect(pts.rHandX - 9, pts.rHandY + 2, 18, 15);
      ctx.strokeRect(pts.rHandX - 9, pts.rHandY + 2, 18, 15);
    }

    ctx.restore();
    return true;
  }

  // ============================================================================
  // 3. RUNNING POSES (39–54) — All 16 Distinct
  // ============================================================================
  if (num >= 39 && num <= 54) {
    const speed = num === 43 ? 13 : num === 44 ? 6.0 : num === 53 ? 4.2 : 9.5;
    const dir = num === 40 ? -1 : 1;
    const r = t * speed * dir;

    ctx.save();
    if (num === 41 || num === 47) ctx.scale(-1, 1);

    rig.hipY = 4 - Math.abs(Math.sin(r)) * 6;
    rig.torsoLean =
      num === 39
        ? 0.16
        : num === 43
          ? 0.46
          : num === 44
            ? 0.1
            : num === 45
              ? 0.04
              : 0.28;
    rig.gaze = num === 39 ? 'forward' : 'right';
    rig.lHip = Math.sin(r) * 0.85;
    rig.lKnee = 0.35 + Math.max(0, -Math.cos(r) * 0.85);
    rig.rHip = -Math.sin(r) * 0.85;
    rig.rKnee = 0.35 + Math.max(0, Math.cos(r) * 0.85);
    rig.lShoulder = -Math.sin(r) * 0.9;
    rig.lElbow = -1.25;
    rig.rShoulder = Math.sin(r) * 0.9;
    rig.rElbow = -1.25;

    if (num === 43) {
      // Sprinting — speed wind lines behind
      ctx.strokeStyle = subStroke;
      ctx.lineWidth = 2.2;
      for (const y of [-24, -4, 18]) {
        ctx.beginPath();
        ctx.moveTo(-54, y);
        ctx.lineTo(-26, y);
        ctx.stroke();
      }
    } else if (num === 46) {
      // Running with Arms Raised
      rig.lShoulder = 2.6 + Math.sin(r) * 0.2;
      rig.lElbow = -0.15;
      rig.rShoulder = -2.6 - Math.sin(r) * 0.2;
      rig.rElbow = -0.15;
      rig.expr = 'smile';
    } else if (num === 47) {
      // Running Away
      rig.gaze = 'left';
      rig.expr = 'shock';
    } else if (num === 48) {
      // Running Towards Camera
      rig.torsoLean = 0.02;
      rig.gaze = 'forward';
      rig.lHip = Math.sin(r) * 0.38;
      rig.rHip = -Math.sin(r) * 0.38;
      rig.expr = 'confident';
    } else if (num === 49) {
      // Running While Looking Back
      rig.gaze = 'left';
      rig.headTilt = -0.28;
    } else if (num === 51) {
      // Running with Fear
      rig.expr = 'shock';
      rig.sweat = true;
      rig.lShoulder = -1.9 + Math.sin(r) * 0.3;
      rig.rShoulder = -2.1 - Math.sin(r) * 0.3;
    } else if (num === 52) {
      // Running with Excitement
      rig.lShoulder = 2.2 + Math.sin(r) * 0.4;
      rig.rShoulder = -2.2 - Math.sin(r) * 0.4;
      rig.expr = 'laugh';
    } else if (num === 53) {
      // Running Exhausted
      rig.torsoLean = 0.5;
      rig.headTilt = 0.38;
      rig.expr = 'tired';
      rig.sweat = true;
    } else if (num === 54) {
      // Running and Stumbling (with rock on ground)
      ctx.fillStyle = subStroke;
      ctx.beginPath();
      ctx.arc(8, 50, 6, Math.PI, 0);
      ctx.fill();
      rig.torsoLean = 0.68 + Math.sin(t * 10) * 0.15;
      rig.rShoulder = -1.6;
      rig.rElbow = -0.2;
      rig.expr = 'shock';
    }

    const pts = drawRealisticHuman(ctx, rig, p);
    if (num === 50) {
      ctx.fillStyle = isOutlineOnly ? 'transparent' : subStroke;
      ctx.strokeStyle = mainStroke;
      ctx.lineWidth = 2.5;
      ctx.fillRect(pts.rHandX - 4, pts.rHandY - 12, 20, 18);
      ctx.strokeRect(pts.rHandX - 4, pts.rHandY - 12, 20, 18);
    }
    ctx.restore();
    return true;
  }

  // ============================================================================
  // 4. SITTING POSES (55–77) — All 23 Distinct
  // ============================================================================
  if (num >= 55 && num <= 77) {
    ctx.strokeStyle = mainStroke;
    ctx.lineWidth = 2.8;
    ctx.fillStyle = isOutlineOnly ? 'transparent' : '#334155';

    if (
      num === 55 ||
      (num >= 66 && num <= 77 && num !== 57 && num !== 58)
    ) {
      // Chair
      ctx.beginPath();
      ctx.moveTo(-20, -24);
      ctx.lineTo(-20, 20);
      ctx.lineTo(14, 20);
      ctx.moveTo(-18, 20);
      ctx.lineTo(-18, 54);
      ctx.moveTo(10, 20);
      ctx.lineTo(10, 54);
      ctx.stroke();
    } else if (num === 56) {
      // Sofa
      ctx.beginPath();
      ctx.roundRect(-38, -8, 76, 34, 8);
      ctx.roundRect(-44, 6, 88, 26, 6);
      if (!isOutlineOnly) ctx.fill();
      ctx.stroke();
    } else if (num === 59 || num === 60) {
      // Bed
      ctx.beginPath();
      ctx.roundRect(-52, 16, 104, 24, 5);
      if (!isOutlineOnly) ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-52, -16);
      ctx.lineTo(-52, 54);
      ctx.moveTo(52, 16);
      ctx.lineTo(52, 54);
      ctx.stroke();
    } else if (num === 61) {
      // Bench
      ctx.strokeRect(-44, 18, 88, 7);
      ctx.strokeRect(-42, -6, 84, 14);
      ctx.beginPath();
      ctx.moveTo(-34, 25);
      ctx.lineTo(-34, 54);
      ctx.moveTo(34, 25);
      ctx.lineTo(34, 54);
      ctx.stroke();
    } else if (num === 62) {
      // Stool
      ctx.strokeRect(-16, 16, 32, 6);
      ctx.beginPath();
      ctx.moveTo(-12, 22);
      ctx.lineTo(-18, 56);
      ctx.moveTo(12, 22);
      ctx.lineTo(18, 56);
      ctx.moveTo(-15, 40);
      ctx.lineTo(15, 40);
      ctx.stroke();
    } else if (num === 63) {
      // Stairs
      ctx.beginPath();
      ctx.moveTo(-44, 10);
      ctx.lineTo(-10, 10);
      ctx.lineTo(-10, 32);
      ctx.lineTo(24, 32);
      ctx.lineTo(24, 54);
      ctx.lineTo(52, 54);
      ctx.stroke();
    }

    rig.hipX = num === 59 ? -22 : num === 60 ? 22 : -4;
    rig.hipY = 16;
    rig.lHip = num === 59 ? -1.52 : -1.45;
    rig.lKnee = num === 59 ? 0.1 : 1.45;
    rig.rHip = num === 59 ? -1.52 : -1.45;
    rig.rKnee = num === 59 ? 0.1 : 1.45;
    rig.lShoulder = 0.25;
    rig.lElbow = -0.8;
    rig.rShoulder = -0.25;
    rig.rElbow = -0.8;

    if (num === 57) {
      // Sitting on Floor (knees slightly bent)
      rig.hipY = 38;
      rig.lHip = -1.75;
      rig.lKnee = 0.9;
      rig.rHip = -1.75;
      rig.rKnee = 0.9;
    } else if (num === 64) {
      // Sitting with Legs Stretched flat
      rig.hipY = 38;
      rig.lHip = -1.55;
      rig.lKnee = 0.02;
      rig.rHip = -1.55;
      rig.rKnee = 0.02;
    } else if (num === 58) {
      // Sitting Cross-Legged
      rig.hipY = 36;
      rig.lHip = -1.3;
      rig.lKnee = 2.2;
      rig.rHip = 1.3;
      rig.rKnee = -2.2;
    } else if (num === 65) {
      // Sitting with Knees Bent
      rig.hipY = 38;
      rig.lHip = -2.25;
      rig.lKnee = 2.35;
      rig.rHip = -2.25;
      rig.rKnee = 2.35;
      rig.lShoulder = -0.9;
      rig.rShoulder = -0.9;
    } else if (num === 66) {
      rig.rHip = -1.8;
      rig.rKnee = 1.4;
    } else if (num === 67) {
      rig.torsoLean = 0.45;
    } else if (num === 68) {
      rig.torsoLean = -0.35;
    } else if (num === 69) {
      // Head Resting on Hand
      rig.torsoLean = 0.26;
      rig.rShoulder = -1.1;
      rig.rElbow = -1.5;
      rig.headTilt = 0.25;
      rig.expr = 'tired';
    } else if (num === 70) {
      rig.lShoulder = 0.45;
      rig.lElbow = -1.6;
      rig.rShoulder = -0.45;
      rig.rElbow = 1.6;
    } else if (num === 72) {
      // Sitting While Thinking (looking up with finger on chin + thought bubble)
      rig.rShoulder = -1.15;
      rig.rElbow = -1.45;
      rig.gaze = 'up';
      ctx.strokeStyle = subStroke;
      ctx.beginPath();
      ctx.arc(24, -46, 9, 0, Math.PI * 2);
      ctx.stroke();
    } else if (num === 73) {
      rig.torsoLean = 0.35;
      rig.headTilt = 0.35;
      rig.rShoulder = -1.3;
      rig.rElbow = -1.4;
      rig.expr = 'cry';
      rig.tears = true;
    } else if (num === 74) {
      rig.torsoLean = -0.15 + Math.sin(t * 10) * 0.08;
      rig.expr = 'laugh';
    }

    const pts = drawRealisticHuman(ctx, rig, p);

    if (num === 71) {
      ctx.fillStyle = isOutlineOnly ? 'transparent' : subStroke;
      ctx.strokeStyle = mainStroke;
      ctx.lineWidth = 2;
      ctx.fillRect(pts.rHandX - 4, pts.rHandY - 8, 16, 12);
      ctx.strokeRect(pts.rHandX - 4, pts.rHandY - 8, 16, 12);
    } else if (num === 75) {
      ctx.strokeStyle = mainStroke;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(14, 12);
      ctx.lineTo(46, 12);
      ctx.moveTo(38, 12);
      ctx.lineTo(38, 54);
      ctx.moveTo(20, 12);
      ctx.lineTo(32, 12);
      ctx.lineTo(36, -2);
      ctx.stroke();
    } else if (num === 76) {
      ctx.fillStyle = subStroke;
      ctx.fillRect(pts.rHandX + 1, pts.rHandY - 7, 6, 11);
    } else if (num === 77) {
      ctx.strokeStyle = mainStroke;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(14, 14);
      ctx.lineTo(48, 14);
      ctx.arc(28, 10, 7, 0, Math.PI);
      ctx.stroke();
    }

    return true;
  }

  // ============================================================================
  // 5. SLEEPING & LYING POSES (78–102) — All 25 Distinct
  // ============================================================================
  if (num >= 78 && num <= 102) {
    ctx.strokeStyle = mainStroke;
    ctx.lineWidth = 2.8;

    if (num === 88) {
      // Sleeping on Desk
      ctx.strokeRect(-20, 14, 64, 6);
      rig.hipX = -16;
      rig.hipY = 18;
      rig.torsoLean = 1.15;
      rig.headTilt = 0.3;
      rig.gaze = 'closed';
      rig.zzz = true;
      rig.lHip = -1.4;
      rig.lKnee = 1.4;
      rig.rHip = -1.4;
      rig.rKnee = 1.4;
      drawRealisticHuman(ctx, rig, p);
      return true;
    }
    if (num === 89) {
      // Sleeping While Sitting
      rig.hipY = 16;
      rig.torsoLean = 0.25;
      rig.headTilt = 0.55 + Math.sin(t * 2) * 0.1;
      rig.gaze = 'closed';
      rig.zzz = true;
      rig.lHip = -1.45;
      rig.lKnee = 1.45;
      rig.rHip = -1.45;
      rig.rKnee = 1.45;
      drawRealisticHuman(ctx, rig, p);
      return true;
    }

    // Surface: Bed vs Sofa (86, 98) vs Floor (87, 99)
    if (num === 86 || num === 98) {
      // Sofa backrest
      ctx.strokeRect(-56, -6, 112, 24);
    }
    if (num !== 87 && num !== 99) {
      ctx.fillStyle = isOutlineOnly ? 'transparent' : '#1E293B';
      ctx.beginPath();
      ctx.roundRect(-58, 18, 116, 18, 5);
      if (!isOutlineOnly) ctx.fill();
      ctx.stroke();
    } else {
      // Floor mat line
      ctx.beginPath();
      ctx.moveTo(-58, 22);
      ctx.lineTo(58, 22);
      ctx.stroke();
    }

    // Pillow
    ctx.fillStyle = isOutlineOnly ? 'transparent' : subStroke;
    ctx.beginPath();
    ctx.roundRect(-52, 8, 24, 10, 5);
    if (!isOutlineOnly) ctx.fill();
    ctx.stroke();

    rig.hipX = 4;
    rig.hipY = 12;
    rig.bodyRot = -Math.PI / 2;
    rig.gaze = num <= 91 ? 'closed' : 'up';
    rig.zzz = num <= 91;
    rig.expr = num === 91 ? 'snore' : num <= 91 ? 'neutral' : 'smile';

    // Distinct limb configurations per sleeping/lying pose
    const idxOffset = (num - 78) * 0.08;
    rig.lHip = 0.05 + (num % 3) * 0.12;
    rig.lKnee = (num % 4) * 0.25;
    rig.rHip = -0.05 - (num % 2) * 0.15;
    rig.rKnee = ((num + 1) % 3) * 0.25;
    rig.lShoulder = 0.25 + Math.sin(idxOffset) * 0.4;
    rig.rShoulder = -0.25 - Math.cos(idxOffset) * 0.4;

    if (num === 81 || num === 93) {
      // On Stomach
      rig.headTilt = 0.35;
      rig.rShoulder = -2.2;
      rig.rElbow = 1.4;
    } else if (num === 82) {
      // Fetal Position
      rig.lHip = -1.25;
      rig.lKnee = 1.85;
      rig.rHip = -1.25;
      rig.rKnee = 1.85;
      rig.lShoulder = -1.1;
      rig.lElbow = -1.2;
    } else if (num === 83) {
      // Hugging Pillow
      rig.rShoulder = -1.35;
      rig.rElbow = -1.1;
    } else if (num === 85 || num === 96 || num === 102) {
      // Hands Under Head
      rig.rShoulder = -2.4;
      rig.rElbow = 1.8;
    } else if (num === 90) {
      // Legs Outside Bed
      rig.lHip = 0.55;
      rig.lKnee = 1.15;
      rig.rHip = 0.65;
      rig.rKnee = 1.15;
    }

    drawRealisticHuman(ctx, rig, p);

    if (num === 84) {
      ctx.fillStyle = isOutlineOnly ? 'transparent' : primaryFill;
      ctx.strokeStyle = mainStroke;
      ctx.beginPath();
      ctx.roundRect(-24, 2, 64, 20, 8);
      if (!isOutlineOnly) ctx.fill();
      ctx.stroke();
    } else if (num === 100 || num === 101) {
      ctx.fillStyle = subStroke;
      ctx.fillRect(-18, -14, num === 100 ? 14 : 8, 12);
    }

    return true;
  }

  // ============================================================================
  // 6. JUMPING & FALLING POSES (103–125) — All 23 Distinct
  // ============================================================================
  if (num >= 103 && num <= 125) {
    const hop = Math.abs(Math.sin(t * 5.5)) * 18;
    rig.hipY = 2 - hop;
    rig.expr = num <= 115 ? 'laugh' : 'shock';

    if (num >= 103 && num <= 115) {
      rig.lHip = -0.65 + (num - 103) * 0.04;
      rig.lKnee = 1.15;
      rig.rHip = 0.45 - (num - 103) * 0.03;
      rig.rKnee = 0.95;
      rig.lShoulder = 2.4;
      rig.rShoulder = -2.4;

      if (num === 103) {
        // Jumping Straight Up
        rig.lHip = 0.04;
        rig.lKnee = 0.1;
        rig.rHip = -0.04;
        rig.rKnee = 0.1;
      } else if (num === 104 || num === 113) {
        // Jumping Forward / Long Jump
        rig.torsoLean = 0.38;
        rig.lHip = -1.1;
        rig.rHip = -0.8;
      } else if (num === 105) {
        // Jumping Backward
        rig.torsoLean = -0.35;
      } else if (num === 109) {
        // Star Jump with Excitement
        rig.lHip = 0.75;
        rig.lKnee = 0;
        rig.rHip = -0.75;
        rig.rKnee = 0;
      } else if (num === 110) {
        ctx.strokeStyle = subStroke;
        ctx.lineWidth = 3.5;
        ctx.strokeRect(-12, 34, 24, 22);
      } else if (num === 111 || num === 112) {
        ctx.strokeStyle = mainStroke;
        ctx.strokeRect(num === 111 ? 16 : -52, 28, 36, 26);
      } else if (num === 114) {
        // High Jump over bar
        ctx.strokeStyle = subStroke;
        ctx.beginPath();
        ctx.moveTo(-40, 20);
        ctx.lineTo(40, 20);
        ctx.stroke();
        rig.bodyRot = -1.1;
      } else if (num === 115) {
        rig.lHip = 0.05;
        rig.lKnee = 0.1;
        rig.rHip = -1.1;
        rig.rKnee = 1.7;
      }
    } else {
      // Falling Poses (116–125)
      rig.hipY = 14;
      if (num === 116) {
        rig.bodyRot = 0.85;
        rig.lShoulder = -1.6;
        rig.rShoulder = -1.9;
      } else if (num === 117) {
        rig.bodyRot = -0.85;
        rig.lShoulder = 1.8;
        rig.rShoulder = -1.8;
      } else if (num === 118) {
        rig.bodyRot = 0.55;
        rig.lHip = 0.6;
        rig.rHip = -0.6;
      } else if (num === 119) {
        rig.hipY = 26;
        rig.lHip = 0.4;
        rig.lKnee = 1.8;
        rig.rHip = 0.3;
        rig.rKnee = 1.8;
      } else if (num === 120) {
        // Falling on Bed
        ctx.strokeStyle = mainStroke;
        ctx.strokeRect(-48, 28, 96, 18);
        rig.bodyRot = 0.95;
      } else if (num === 121) {
        // Slipping and Falling (banana peel on floor)
        ctx.strokeStyle = '#FACC15';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(18, 48, 8, Math.PI, 0);
        ctx.stroke();
        rig.bodyRot = -0.95;
        rig.rHip = -1.1;
      } else if (num === 122) {
        rig.torsoLean = 0.65;
        rig.rHip = -0.8;
        rig.rKnee = 1.1;
      } else if (num === 123) {
        rig.torsoLean = Math.sin(t * 9) * 0.48;
        rig.lShoulder = 1.9;
        rig.rShoulder = -1.9;
      } else if (num === 124) {
        rig.hipY = 24;
        rig.torsoLean = 0.5;
        rig.lHip = -1.2;
        rig.lKnee = 1.6;
        rig.rHip = -1.0;
        rig.rKnee = 1.5;
      } else if (num === 125) {
        rig.hipY = 26;
        rig.torsoLean = 0.35;
        rig.lHip = 0.2;
        rig.lKnee = 1.6;
        rig.rHip = -1.2;
        rig.rKnee = 1.3;
      }
    }

    drawRealisticHuman(ctx, rig, p);
    return true;
  }

  // ============================================================================
  // 7. HAND & ARM POSES (126–155) — All 30 Distinct
  // ============================================================================
  if (num >= 126 && num <= 155) {
    const wave = Math.sin(t * 8) * 0.35;
    rig.expr = 'smile';

    switch (num) {
      case 126: // Waving One Hand
        rig.rShoulder = -2.35;
        rig.rElbow = -0.35 + wave;
        rig.rHand = 'wave';
        break;
      case 127: // Waving Both Hands
        rig.lShoulder = 2.35;
        rig.lElbow = 0.35 - wave;
        rig.lHand = 'wave';
        rig.rShoulder = -2.35;
        rig.rElbow = -0.35 + wave;
        rig.rHand = 'wave';
        break;
      case 128: // Pointing Forward
        rig.rShoulder = -1.55;
        rig.rElbow = 0;
        rig.rHand = 'point';
        rig.gaze = 'right';
        break;
      case 129: // Pointing Up
        rig.rShoulder = -2.95;
        rig.rElbow = 0;
        rig.rHand = 'point';
        rig.gaze = 'up';
        break;
      case 130: // Pointing Down
        rig.rShoulder = -0.45;
        rig.rElbow = 0;
        rig.rHand = 'point';
        rig.gaze = 'down';
        break;
      case 131: // Pointing Left
        rig.lShoulder = 1.55;
        rig.lElbow = 0;
        rig.lHand = 'point';
        rig.gaze = 'left';
        break;
      case 132: // Pointing Right
        rig.rShoulder = -1.45;
        rig.rElbow = -0.1;
        rig.rHand = 'point';
        rig.gaze = 'right';
        rig.torsoLean = 0.1;
        break;
      case 133: // Thumbs Up
        rig.rShoulder = -1.25;
        rig.rElbow = -0.5;
        rig.rHand = 'thumb-up';
        break;
      case 134: // Thumbs Down
        rig.rShoulder = -1.25;
        rig.rElbow = -0.3;
        rig.rHand = 'thumb-down';
        rig.expr = 'sad';
        break;
      case 135: // Clapping Hands
        rig.lShoulder = -0.75 + Math.abs(wave) * 0.3;
        rig.lElbow = -1.1;
        rig.rShoulder = -0.85 - Math.abs(wave) * 0.3;
        rig.rElbow = -1.1;
        rig.expr = 'laugh';
        break;
      case 136: // Hands Together
        rig.lShoulder = 0.45;
        rig.lElbow = -1.85;
        rig.rShoulder = -0.45;
        rig.rElbow = 1.85;
        break;
      case 137: // Hands on Hips
        rig.lShoulder = 0.75;
        rig.lElbow = -1.4;
        rig.rShoulder = -0.75;
        rig.rElbow = 1.4;
        break;
      case 138: // Hands Behind Head
        rig.lShoulder = 2.3;
        rig.lElbow = 1.75;
        rig.rShoulder = -2.3;
        rig.rElbow = -1.75;
        break;
      case 139: // Hands on Cheeks
        rig.lShoulder = 1.1;
        rig.lElbow = -2.1;
        rig.rShoulder = -1.1;
        rig.rElbow = 2.1;
        rig.expr = 'shock';
        break;
      case 140: // Covering Face (both hands)
        rig.lShoulder = 1.25;
        rig.lElbow = -2.15;
        rig.rShoulder = -1.25;
        rig.rElbow = 2.15;
        rig.expr = 'shy';
        break;
      case 141: // Covering Mouth (one hand over mouth)
        rig.rShoulder = -1.15;
        rig.rElbow = -1.75;
        rig.expr = 'shock';
        break;
      case 142: // Shrugging Shoulders
        rig.shrugY = 5 + Math.sin(t * 4) * 2;
        rig.lShoulder = 0.65;
        rig.lElbow = 1.1;
        rig.rShoulder = -0.65;
        rig.rElbow = -1.1;
        break;
      case 143: // Facepalm (hand on forehead, tilted head)
        rig.rShoulder = -1.55;
        rig.rElbow = -1.65;
        rig.headTilt = 0.28;
        rig.expr = 'sad';
        break;
      case 144: // Raising One Hand
        rig.rShoulder = -2.8;
        rig.rElbow = -0.15;
        break;
      case 145: // Raising Both Hands
        rig.lShoulder = 2.75;
        rig.rShoulder = -2.75;
        break;
      case 146: // Arms Crossed
        rig.lShoulder = 0.45;
        rig.lElbow = -1.65;
        rig.rShoulder = -0.45;
        rig.rElbow = 1.65;
        break;
      case 147: // Arms Open Wide
        rig.lShoulder = 1.45;
        rig.lElbow = 0.1;
        rig.rShoulder = -1.45;
        rig.rElbow = -0.1;
        break;
      case 148: // Reaching Forward
        rig.torsoLean = 0.25;
        rig.lShoulder = -1.45;
        rig.rShoulder = -1.55;
        break;
      case 149: // Reaching Upward
        rig.headTilt = -0.35;
        rig.gaze = 'up';
        rig.lShoulder = 2.95;
        rig.rShoulder = -2.95;
        break;
      case 150: // Pushing Pose
        rig.torsoLean = 0.38;
        rig.lHip = 0.45;
        rig.rHip = -0.55;
        rig.rKnee = 0.6;
        rig.lShoulder = -1.45;
        rig.rShoulder = -1.5;
        break;
      case 151: // Pulling Pose
        rig.torsoLean = -0.38;
        rig.lHip = -0.45;
        rig.rHip = 0.35;
        rig.lShoulder = -1.1;
        rig.lElbow = -0.8;
        rig.rShoulder = -1.2;
        rig.rElbow = -0.8;
        break;
      case 152: // Throwing Pose
        rig.torsoLean = 0.25;
        rig.rShoulder = -2.1 + Math.sin(t * 7) * 0.8;
        rig.rElbow = -0.4;
        break;
      case 153: // Catching Pose
        rig.torsoLean = -0.15;
        rig.lShoulder = -1.3;
        rig.lElbow = -0.5;
        rig.rShoulder = -1.5;
        rig.rElbow = -0.5;
        break;
      case 154: // Fist Raised
        rig.rShoulder = -2.85;
        rig.rElbow = -0.25;
        rig.rHand = 'fist';
        rig.expr = 'confident';
        break;
      case 155: // Waving Goodbye (leaning slightly with warm smile)
        rig.torsoLean = 0.12;
        rig.headTilt = 0.15;
        rig.rShoulder = -2.45;
        rig.rElbow = -0.2 + wave;
        rig.rHand = 'wave';
        break;
    }

    drawRealisticHuman(ctx, rig, p);
    return true;
  }

  // ============================================================================
  // 8. KNEELING & GROUND POSES (156–174) — All 19 Distinct
  // ============================================================================
  if (num >= 156 && num <= 174) {
    rig.hipY = 26;
    switch (num) {
      case 156: // Kneeling on One Knee
        rig.lHip = 0.2;
        rig.lKnee = 1.65;
        rig.rHip = -1.35;
        rig.rKnee = 1.45;
        break;
      case 157: // Kneeling on Both Knees
        rig.lHip = 0.12;
        rig.lKnee = 1.9;
        rig.rHip = 0.04;
        rig.rKnee = 1.9;
        break;
      case 158: // Sitting on Heels
        rig.hipY = 30;
        rig.lHip = -0.2;
        rig.lKnee = 2.35;
        rig.rHip = -0.2;
        rig.rKnee = 2.35;
        break;
      case 159: // Squatting
        rig.hipY = 22;
        rig.torsoLean = 0.2;
        rig.lHip = -1.45;
        rig.lKnee = 1.9;
        rig.rHip = -1.45;
        rig.rKnee = 1.9;
        rig.lShoulder = -1.2;
        rig.rShoulder = -1.2;
        break;
      case 160: // Deep Squatting
        rig.hipY = 32;
        rig.torsoLean = 0.35;
        rig.lHip = -1.85;
        rig.lKnee = 2.4;
        rig.rHip = -1.85;
        rig.rKnee = 2.4;
        break;
      case 161: // Crouching
        rig.hipY = 26;
        rig.torsoLean = 0.55;
        rig.lHip = -1.5;
        rig.lKnee = 2.0;
        rig.rHip = -1.5;
        rig.rKnee = 2.0;
        break;
      case 162: // Ducking
        rig.hipY = 28;
        rig.torsoLean = 0.75;
        rig.headTilt = 0.35;
        rig.lShoulder = -2.1;
        rig.rShoulder = -2.1;
        rig.lHip = -1.6;
        rig.lKnee = 2.1;
        rig.rHip = -1.6;
        rig.rKnee = 2.1;
        break;
      case 163:
      case 164:
      case 165: {
        // Crawling Forward / Backward / Hands and Knees
        const c = Math.sin(t * (num === 164 ? -5 : 5)) * 0.4;
        rig.hipY = 30;
        rig.torsoLean = 1.38;
        rig.headTilt = num === 165 ? -0.4 : -0.8;
        rig.lHip = 0.3 + c;
        rig.lKnee = 1.55;
        rig.rHip = 0.3 - c;
        rig.rKnee = 1.55;
        rig.lShoulder = -0.2 - c;
        rig.rShoulder = -0.2 + c;
        break;
      }
      case 166: {
        // Crawling on Stomach
        const c = Math.sin(t * 5) * 0.3;
        rig.hipY = 40;
        rig.bodyRot = 1.52;
        rig.headTilt = -0.9;
        rig.rShoulder = -1.8 + c;
        rig.lHip = 0.2 + c;
        break;
      }
      case 167: {
        // Hiding Behind Object
        rig.hipX = -14;
        rig.hipY = 24;
        rig.lHip = -1.5;
        rig.lKnee = 1.9;
        rig.rHip = -1.5;
        rig.rKnee = 1.9;
        drawRealisticHuman(ctx, rig, p);
        ctx.fillStyle = isOutlineOnly ? 'transparent' : '#334155';
        ctx.strokeStyle = mainStroke;
        ctx.lineWidth = 3;
        ctx.fillRect(-4, 0, 34, 52);
        ctx.strokeRect(-4, 0, 34, 52);
        return true;
      }
      case 168: // Sitting on Ground
        rig.hipY = 36;
        rig.lHip = -1.5;
        rig.lKnee = 0.6;
        rig.rHip = -1.5;
        rig.rKnee = 0.6;
        rig.lShoulder = 0.4;
        break;
      case 169: // Lying Flat on Ground
        rig.hipY = 42;
        rig.bodyRot = -Math.PI / 2;
        break;
      case 170: // Resting on Elbows
        rig.hipY = 38;
        rig.bodyRot = -1.15;
        rig.headTilt = 0.5;
        rig.rShoulder = 0.6;
        rig.rElbow = -1.5;
        break;
      case 171: // Getting Up from Ground
        rig.hipY = 28;
        rig.torsoLean = 0.6;
        rig.rHip = -1.3;
        rig.rKnee = 1.5;
        rig.lHip = 0.3;
        rig.lKnee = 1.4;
        rig.rShoulder = -0.3;
        break;
      case 172: // Rolling on Ground
        rig.hipY = 28;
        rig.bodyRot = t * 5;
        rig.lHip = -1.4;
        rig.lKnee = 2.0;
        rig.rHip = -1.4;
        rig.rKnee = 2.0;
        break;
      case 173: // Stretching on Ground
        rig.hipY = 36;
        rig.torsoLean = 0.68 + Math.sin(t * 3) * 0.15;
        rig.lHip = -1.52;
        rig.rHip = -1.52;
        rig.rShoulder = -1.55;
        break;
      case 174: // Praying on Knees
        rig.hipY = 28;
        rig.lHip = 0.1;
        rig.lKnee = 2.1;
        rig.rHip = 0.1;
        rig.rKnee = 2.1;
        rig.headTilt = 0.25;
        rig.gaze = 'closed';
        rig.rShoulder = -0.9;
        rig.rElbow = -1.5;
        break;
    }

    drawRealisticHuman(ctx, rig, p);
    return true;
  }

  // ============================================================================
  // 9. DANCING POSES (175–189) — All 15 Distinct
  // ============================================================================
  if (num >= 175 && num <= 189) {
    const beat = Math.sin(t * 7);
    rig.hipX = beat * 4;
    rig.hipY = 6 + Math.abs(beat) * 3;
    rig.expr = 'laugh';

    switch (num) {
      case 175: // Freestyle Dance
        rig.torsoLean = beat * 0.25;
        rig.lShoulder = 2.2 + beat * 0.5;
        rig.rShoulder = -1.6 - beat * 0.5;
        rig.lHip = 0.3;
        rig.rHip = -0.4;
        break;
      case 176: // Hip-Hop Dance
        rig.hipY = 14;
        rig.torsoLean = 0.18;
        rig.lShoulder = 0.5;
        rig.lElbow = -1.6;
        rig.rShoulder = -0.5;
        rig.rElbow = 1.6;
        rig.lHip = 0.45;
        rig.lKnee = 0.6;
        rig.rHip = -0.45;
        rig.rKnee = 0.6;
        break;
      case 177: // Ballet Dance
        rig.lHip = 0.02;
        rig.rHip = -1.45;
        rig.rKnee = 0.1;
        rig.lShoulder = 2.75;
        rig.rShoulder = -2.75;
        rig.expr = 'smile';
        break;
      case 178: // Breakdance Handstand
        rig.hipY = -6;
        rig.bodyRot = Math.PI + beat * 0.18;
        rig.lHip = 0.55;
        rig.rHip = -0.65;
        rig.lShoulder = 2.9;
        rig.rShoulder = -2.9;
        break;
      case 179: // Salsa Dance
        rig.torsoLean = -0.18;
        rig.lShoulder = 1.8;
        rig.lElbow = -1.1;
        rig.rShoulder = -0.9;
        rig.rElbow = -1.2;
        rig.lHip = -0.25;
        rig.rHip = 0.45;
        rig.rKnee = 0.5;
        break;
      case 180: // Disco Dance
        rig.lShoulder = 0.75;
        rig.lElbow = -1.4;
        rig.rShoulder = -2.55;
        rig.rElbow = 0;
        rig.rHand = 'point';
        rig.lHip = 0.25;
        rig.rHip = -0.25;
        break;
      case 181: {
        // Robot Dance
        const step = Math.round(Math.sin(t * 5));
        rig.lShoulder = 1.57;
        rig.lElbow = step * 1.57;
        rig.rShoulder = -1.57;
        rig.rElbow = -step * 1.57;
        rig.expr = 'neutral';
        break;
      }
      case 182: // Spinning Dance
        ctx.save();
        ctx.scale(Math.cos(t * 5), 1);
        rig.lShoulder = 1.6;
        rig.rShoulder = -2.5;
        rig.rHip = -0.6;
        rig.rKnee = 1.2;
        drawRealisticHuman(ctx, rig, p);
        ctx.restore();
        return true;
      case 183: // Moonwalk Pose
        rig.torsoLean = -0.15;
        rig.headTilt = 0.3;
        rig.lHip = 0.45 * beat;
        rig.rHip = -0.45 * beat;
        rig.rKnee = 0.6;
        break;
      case 184: // One-Leg Dance Pose
        rig.lHip = 0.04;
        rig.rHip = -1.05;
        rig.rKnee = 1.4;
        rig.lShoulder = 1.9;
        rig.rShoulder = -1.9;
        break;
      case 185: // Hands-Up Dance Pose
        rig.lShoulder = 2.7 + beat * 0.2;
        rig.rShoulder = -2.7 + beat * 0.2;
        rig.lHip = 0.2;
        rig.rHip = -0.2;
        break;
      case 186: // Side-to-Side Dance Pose
        rig.hipX = beat * 12;
        rig.torsoLean = -beat * 0.25;
        rig.lShoulder = 1.2;
        rig.rShoulder = -1.2;
        break;
      case 187: // Celebration Dance Pose
        rig.hipY = 2 - Math.abs(beat) * 10;
        rig.lShoulder = 2.5;
        rig.rShoulder = -2.5;
        rig.lHip = 0.5;
        rig.rHip = -0.5;
        break;
      case 188: // Slow Dance Pose
        rig.hipX = Math.sin(t * 2) * 4;
        rig.torsoLean = Math.sin(t * 2) * 0.1;
        rig.lShoulder = 0.8;
        rig.lElbow = -1.3;
        rig.rShoulder = -1.1;
        rig.rElbow = -0.6;
        rig.expr = 'smile';
        break;
      case 189: // Head-Bobbing Pose
        rig.headTilt = Math.sin(t * 10) * 0.35;
        rig.lShoulder = 0.35;
        rig.lElbow = -1.1;
        rig.rShoulder = -0.35;
        rig.rElbow = 1.1;
        break;
    }

    drawRealisticHuman(ctx, rig, p);
    return true;
  }

  // ============================================================================
  // 10. FIGHTING & ACTION POSES (190–206) — All 17 Distinct
  // ============================================================================
  if (num >= 190 && num <= 206) {
    const strike = Math.abs(Math.sin(t * 7));
    rig.expr = 'angry';
    rig.gaze = 'right';
    rig.torsoLean = 0.18;
    rig.lHip = 0.38;
    rig.lKnee = 0.25;
    rig.rHip = -0.42;
    rig.rKnee = 0.35;
    rig.lHand = 'fist';
    rig.rHand = 'fist';
    rig.lShoulder = -0.95;
    rig.lElbow = -1.45;
    rig.rShoulder = -1.15;
    rig.rElbow = -1.35;

    if (num === 192) {
      // Punching Forward
      rig.rShoulder = -1.55;
      rig.rElbow = -0.05 * (1 - strike);
    } else if (num === 193) {
      // Punching Upward
      rig.rShoulder = -2.45;
      rig.rElbow = -0.6;
    } else if (num === 194) {
      // Punching Sideways (wide hook)
      rig.torsoLean = 0.32;
      rig.rShoulder = -1.35;
      rig.rElbow = -0.45;
    } else if (num === 195) {
      // Kicking Forward
      rig.torsoLean = -0.2;
      rig.rHip = -1.55;
      rig.rKnee = 0.05;
    } else if (num === 196) {
      // Kicking Backward
      rig.torsoLean = 0.45;
      rig.lHip = 1.65;
      rig.lKnee = 0.05;
    } else if (num === 197) {
      // High Kick
      rig.torsoLean = -0.35;
      rig.rHip = -2.15;
      rig.rKnee = 0.02;
    } else if (num === 198) {
      // Low Kick
      rig.rHip = -0.95;
      rig.rKnee = 0.1;
    } else if (num === 199) {
      // Blocking Attack (X-block)
      rig.lShoulder = -1.35;
      rig.lElbow = -1.35;
      rig.rShoulder = -1.55;
      rig.rElbow = -1.35;
    } else if (num === 200) {
      // Dodging Attack (leaning way back)
      rig.torsoLean = -0.48;
      rig.lHip = -0.3;
      rig.rHip = 0.4;
    } else if (num === 201) {
      // Jumping Kick
      rig.hipY = -8;
      rig.bodyRot = -0.35;
      rig.rHip = -1.55;
      rig.lHip = 0.65;
      rig.lKnee = 1.2;
    } else if (num === 202) {
      // Ducking Attack
      rig.hipY = 22;
      rig.torsoLean = 0.55;
      rig.lHip = -1.1;
      rig.lKnee = 1.4;
      rig.rHip = -0.9;
      rig.rKnee = 1.4;
    } else if (num === 203) {
      // Defensive Pose (crouched low guard)
      rig.hipY = 15;
      rig.torsoLean = -0.15;
      rig.lHip = 0.5;
      rig.rHip = -0.5;
    } else if (num === 204) {
      // Martial Arts Crane Stance
      rig.lHip = 0.04;
      rig.rHip = -1.25;
      rig.rKnee = 1.6;
      rig.lShoulder = 2.1;
      rig.rShoulder = -2.1;
    } else if (num === 205) {
      // Victory Fighting Pose
      rig.lShoulder = 2.65;
      rig.rShoulder = -2.65;
      rig.expr = 'confident';
    } else if (num === 206) {
      // Shielding Face Pose
      rig.torsoLean = -0.25;
      rig.headTilt = 0.25;
      rig.lShoulder = -1.55;
      rig.lElbow = -1.5;
      rig.rShoulder = -1.65;
      rig.rElbow = -1.5;
      rig.expr = 'shock';
    }

    const pts = drawRealisticHuman(ctx, rig, p);
    if (num === 191) {
      // Red Boxing Gloves for Boxing Stance
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.arc(pts.lHandX, pts.lHandY, 5.5, 0, Math.PI * 2);
      ctx.arc(pts.rHandX, pts.rHandY, 5.5, 0, Math.PI * 2);
      ctx.fill();
    }
    return true;
  }

  // ============================================================================
  // 11. WORKING & DAILY ACTIVITY POSES (207–235) — All 29 Distinct
  // ============================================================================
  if (num >= 207 && num <= 235) {
    const act = Math.sin(t * 6) * 0.2;
    rig.gaze = 'right';
    rig.rShoulder = -1.1 + act;
    rig.rElbow = -0.9;
    rig.lShoulder = -0.8;
    rig.lElbow = -0.9;

    if (num === 212) {
      // Studying at Desk (Seated)
      rig.hipX = -10;
      rig.hipY = 16;
      rig.lHip = -1.45;
      rig.lKnee = 1.45;
      rig.rHip = -1.45;
      rig.rKnee = 1.45;
    } else if (num === 217) {
      // Taking Selfie (arm extended high)
      rig.rShoulder = -2.05;
      rig.rElbow = -0.2;
      rig.expr = 'laugh';
    } else if (num === 223) {
      // Cleaning Floor on knees
      rig.hipY = 28;
      rig.torsoLean = 0.9;
      rig.lHip = 0.2;
      rig.lKnee = 1.8;
      rig.rHip = 0.2;
      rig.rKnee = 1.8;
    } else if (num === 226 || num === 227 || num === 228) {
      // Brushing Teeth / Washing Face / Combing Hair (hand near head)
      rig.rShoulder = -1.45;
      rig.rElbow = -1.55 + act;
    } else if (num === 230) {
      // Lifting Heavy Box (squat lift)
      rig.hipY = 16;
      rig.torsoLean = 0.35;
      rig.lHip = -0.8;
      rig.lKnee = 1.1;
      rig.rHip = -0.8;
      rig.rKnee = 1.1;
      rig.sweat = true;
    }

    const pts = drawRealisticHuman(ctx, rig, p);
    ctx.strokeStyle = mainStroke;
    ctx.fillStyle = isOutlineOnly ? 'transparent' : subStroke;
    ctx.lineWidth = 2.4;

    switch (num) {
      case 207: // Typing on Laptop
        ctx.beginPath();
        ctx.moveTo(12, 8);
        ctx.lineTo(46, 8);
        ctx.moveTo(20, 8);
        ctx.lineTo(32, 8);
        ctx.lineTo(36, -6);
        ctx.stroke();
        break;
      case 208: // Using Desktop Computer (Monitor on stand)
        ctx.strokeRect(22, -16, 22, 16);
        ctx.beginPath();
        ctx.moveTo(33, 0);
        ctx.lineTo(33, 8);
        ctx.moveTo(12, 8);
        ctx.lineTo(48, 8);
        ctx.stroke();
        break;
      case 209: // Writing in Notebook
        ctx.strokeRect(18, 2, 18, 12);
        ctx.beginPath();
        ctx.moveTo(pts.rHandX, pts.rHandY);
        ctx.lineTo(24, 6);
        ctx.stroke();
        break;
      case 210: // Reading a Book (open V-book)
        ctx.beginPath();
        ctx.moveTo(pts.rHandX, pts.rHandY);
        ctx.lineTo(pts.rHandX + 10, pts.rHandY - 8);
        ctx.moveTo(pts.rHandX, pts.rHandY);
        ctx.lineTo(pts.rHandX - 8, pts.rHandY - 8);
        ctx.stroke();
        break;
      case 211: // Holding a Book (closed book at side)
        ctx.fillRect(pts.rHandX - 4, pts.rHandY - 6, 12, 16);
        ctx.strokeRect(pts.rHandX - 4, pts.rHandY - 6, 12, 16);
        break;
      case 212: // Studying at Desk (desk + stack of books + lamp)
        ctx.beginPath();
        ctx.moveTo(10, 12);
        ctx.lineTo(48, 12);
        ctx.moveTo(40, 12);
        ctx.lineTo(40, 54);
        ctx.strokeRect(22, 2, 16, 10);
        ctx.stroke();
        break;
      case 213: // Drawing on Paper
        ctx.strokeRect(18, -4, 22, 16);
        break;
      case 214: // Painting on Easel
        ctx.beginPath();
        ctx.moveTo(22, 48);
        ctx.lineTo(32, -28);
        ctx.lineTo(44, 48);
        ctx.strokeRect(22, -20, 20, 26);
        ctx.stroke();
        break;
      case 215: // Talking on Phone (phone at ear)
        ctx.fillRect(pts.headX + 6, pts.headY - 4, 6, 11);
        break;
      case 216: // Texting on Phone
        ctx.fillRect(pts.rHandX, pts.rHandY - 9, 7, 12);
        ctx.strokeRect(pts.rHandX, pts.rHandY - 9, 7, 12);
        break;
      case 217: // Taking Selfie
        ctx.fillRect(pts.rHandX + 2, pts.rHandY - 10, 8, 13);
        ctx.strokeRect(pts.rHandX + 2, pts.rHandY - 10, 8, 13);
        break;
      case 218: // Drinking Water
        ctx.strokeRect(pts.rHandX, pts.rHandY - 9, 8, 12);
        break;
      case 219: // Drinking Coffee (mug + handle)
        ctx.fillRect(pts.rHandX, pts.rHandY - 8, 10, 10);
        ctx.strokeRect(pts.rHandX, pts.rHandY - 8, 10, 10);
        break;
      case 220: // Eating Food (bowl + spoon)
        ctx.beginPath();
        ctx.arc(pts.lHandX + 6, pts.lHandY, 8, 0, Math.PI);
        ctx.stroke();
        break;
      case 221: // Cooking Pose (frying pan + stove)
        ctx.strokeRect(18, 10, 30, 42);
        ctx.beginPath();
        ctx.moveTo(pts.rHandX, pts.rHandY);
        ctx.lineTo(34, 6);
        ctx.stroke();
        break;
      case 222: // Washing Dishes
        ctx.strokeRect(16, 10, 32, 42);
        ctx.beginPath();
        ctx.arc(28, 4, 6, 0, Math.PI * 2);
        ctx.stroke();
        break;
      case 223: // Cleaning Floor
        ctx.fillRect(pts.rHandX, 46, 16, 5);
        break;
      case 224: // Sweeping Pose (broom)
        ctx.beginPath();
        ctx.moveTo(pts.rHandX, pts.rHandY);
        ctx.lineTo(28 + act * 25, 48);
        ctx.stroke();
        ctx.fillRect(20 + act * 25, 46, 16, 7);
        break;
      case 225: // Mopping Pose (mop + bucket)
        ctx.beginPath();
        ctx.moveTo(pts.rHandX, pts.rHandY);
        ctx.lineTo(24 + act * 25, 50);
        ctx.stroke();
        ctx.strokeRect(36, 36, 14, 16);
        break;
      case 226: // Brushing Teeth
        ctx.beginPath();
        ctx.moveTo(pts.rHandX, pts.rHandY);
        ctx.lineTo(pts.headX + 4, pts.headY + 6);
        ctx.stroke();
        break;
      case 227: // Washing Face (water droplets)
        ctx.strokeStyle = '#38BDF8';
        ctx.beginPath();
        ctx.arc(pts.headX + 12, pts.headY + 4, 3, 0, Math.PI * 2);
        ctx.stroke();
        break;
      case 228: // Combing Hair
        ctx.fillRect(pts.headX + 4, pts.headY - 18, 12, 5);
        break;
      case 229: // Carrying Bag
        ctx.fillRect(pts.rHandX - 6, pts.rHandY + 2, 16, 18);
        ctx.strokeRect(pts.rHandX - 6, pts.rHandY + 2, 16, 18);
        break;
      case 230: // Lifting Box
        ctx.fillRect(pts.rHandX - 2, pts.rHandY - 10, 24, 22);
        ctx.strokeRect(pts.rHandX - 2, pts.rHandY - 10, 24, 22);
        break;
      case 231: // Opening Door
        ctx.strokeRect(18, -48, 28, 102);
        ctx.beginPath();
        ctx.arc(24, 4, 2.5, 0, Math.PI * 2);
        ctx.stroke();
        break;
      case 232: // Closing Door
        ctx.fillRect(16, -48, 28, 102);
        ctx.strokeRect(16, -48, 28, 102);
        break;
      case 233: // Holding Umbrella
        ctx.beginPath();
        ctx.moveTo(pts.rHandX, pts.rHandY);
        ctx.lineTo(pts.rHandX, -52);
        ctx.arc(pts.rHandX, -36, 28, Math.PI, 0);
        ctx.closePath();
        if (!isOutlineOnly) ctx.fill();
        ctx.stroke();
        break;
      case 234: // Holding Microphone
        ctx.beginPath();
        ctx.moveTo(pts.rHandX + 4, pts.rHandY - 8);
        ctx.lineTo(pts.rHandX + 4, pts.rHandY + 4);
        ctx.arc(pts.rHandX + 4, pts.rHandY - 10, 4, 0, Math.PI * 2);
        ctx.stroke();
        break;
      case 235: // Holding Camera
        ctx.fillRect(pts.rHandX - 2, pts.rHandY - 10, 15, 11);
        ctx.strokeRect(pts.rHandX - 2, pts.rHandY - 10, 15, 11);
        break;
    }
    return true;
  }

  // ============================================================================
  // 12. EMOTIONAL BODY POSES (236–260) — All 25 Distinct
  // ============================================================================
  if (num >= 236 && num <= 260) {
    switch (num) {
      case 236: // Happy Pose
        rig.lShoulder = 1.9;
        rig.rShoulder = -1.9;
        rig.expr = 'smile';
        break;
      case 237: // Sad Pose
        rig.torsoLean = 0.25;
        rig.headTilt = 0.35;
        rig.gaze = 'down';
        rig.expr = 'sad';
        break;
      case 238: // Angry Pose
        rig.lShoulder = 0.85;
        rig.lElbow = -1.3;
        rig.rShoulder = -0.85;
        rig.rElbow = 1.3;
        rig.lHand = 'fist';
        rig.rHand = 'fist';
        rig.expr = 'angry';
        break;
      case 239: // Excited Pose
        rig.hipY = 4 - Math.abs(Math.sin(t * 7)) * 8;
        rig.lShoulder = 2.6;
        rig.rShoulder = -2.6;
        rig.expr = 'laugh';
        break;
      case 240: // Surprised Pose
        rig.torsoLean = -0.15;
        rig.lShoulder = 1.4;
        rig.rShoulder = -1.4;
        rig.expr = 'shock';
        break;
      case 241: // Shocked Pose
        rig.torsoLean = -0.28;
        rig.lShoulder = 1.9;
        rig.lElbow = -1.6;
        rig.rShoulder = -1.9;
        rig.rElbow = 1.6;
        rig.expr = 'shock';
        rig.sweat = true;
        break;
      case 242: // Scared Pose
        rig.hipY = 14;
        rig.torsoLean = -0.32;
        rig.lHip = -0.4;
        rig.lKnee = 0.8;
        rig.rHip = -0.3;
        rig.rKnee = 0.8;
        rig.lShoulder = -1.4;
        rig.rShoulder = -1.5;
        rig.expr = 'shock';
        rig.sweat = true;
        break;
      case 243: // Nervous Pose
        rig.shrugY = 4;
        rig.lShoulder = 0.55;
        rig.lElbow = -1.75;
        rig.rShoulder = -0.55;
        rig.rElbow = 1.75;
        rig.expr = 'sad';
        rig.sweat = true;
        break;
      case 244: // Confused Pose
        rig.headTilt = 0.32;
        rig.rShoulder = -2.1;
        rig.rElbow = 1.5;
        rig.gaze = 'up';
        break;
      case 245: // Thinking Pose
        rig.rShoulder = -1.25;
        rig.rElbow = -1.55;
        rig.lShoulder = 0.45;
        rig.lElbow = -1.5;
        rig.gaze = 'up';
        break;
      case 246: // Bored Pose
        rig.torsoLean = -0.14;
        rig.headTilt = -0.25;
        rig.lShoulder = 0.15;
        rig.rShoulder = -0.15;
        rig.expr = 'tired';
        break;
      case 247: // Tired Pose
        rig.torsoLean = 0.32;
        rig.rShoulder = -0.7;
        rig.rElbow = 1.2;
        rig.expr = 'tired';
        rig.sweat = true;
        break;
      case 248: // Exhausted Pose
        rig.hipY = 16;
        rig.torsoLean = 0.65;
        rig.headTilt = 0.35;
        rig.lHip = -0.6;
        rig.lKnee = 0.8;
        rig.rHip = -0.6;
        rig.rKnee = 0.8;
        rig.expr = 'tired';
        rig.sweat = true;
        break;
      case 249: // Confident Pose
        rig.torsoLean = -0.08;
        rig.lShoulder = 0.75;
        rig.lElbow = -1.4;
        rig.rShoulder = -0.75;
        rig.rElbow = 1.4;
        rig.expr = 'confident';
        break;
      case 250: // Shy Pose
        rig.headTilt = 0.28;
        rig.gaze = 'down';
        rig.blush = true;
        rig.lShoulder = 0.4;
        rig.lElbow = -1.2;
        rig.rShoulder = -0.4;
        rig.rElbow = 1.2;
        rig.expr = 'shy';
        break;
      case 251: // Embarrassed Pose
        rig.headTilt = 0.22;
        rig.blush = true;
        rig.sweat = true;
        rig.rShoulder = -2.1;
        rig.rElbow = 1.65;
        rig.expr = 'shy';
        break;
      case 252: // Proud Pose
        rig.torsoLean = -0.16;
        rig.headTilt = -0.15;
        rig.lShoulder = 0.45;
        rig.lElbow = -1.65;
        rig.rShoulder = -0.45;
        rig.rElbow = 1.65;
        rig.expr = 'confident';
        break;
      case 253: // Frustrated Pose
        rig.lShoulder = 2.25;
        rig.lElbow = 1.6;
        rig.rShoulder = -2.25;
        rig.rElbow = -1.6;
        rig.expr = 'angry';
        break;
      case 254: // Worried Pose
        rig.torsoLean = 0.14;
        rig.rShoulder = -1.2;
        rig.rElbow = -1.65;
        rig.expr = 'sad';
        rig.sweat = true;
        break;
      case 255: // Guilty Pose
        rig.shrugY = 5;
        rig.headTilt = 0.35;
        rig.gaze = 'left';
        rig.expr = 'sad';
        break;
      case 256: // Suspicious Pose
        rig.torsoLean = 0.18;
        rig.gaze = 'right';
        rig.rShoulder = -1.25;
        rig.rElbow = -1.5;
        break;
      case 257: // Crying Pose
        rig.torsoLean = 0.22;
        rig.lShoulder = 1.25;
        rig.lElbow = -1.7;
        rig.rShoulder = -1.25;
        rig.rElbow = 1.7;
        rig.expr = 'cry';
        rig.tears = true;
        break;
      case 258: // Laughing Pose
        rig.torsoLean = -0.22 + Math.sin(t * 12) * 0.1;
        rig.lShoulder = 0.65;
        rig.lElbow = -1.4;
        rig.rShoulder = -0.65;
        rig.rElbow = 1.4;
        rig.expr = 'laugh';
        break;
      case 259: // Celebrating Pose
        rig.hipY = 4 - Math.abs(Math.sin(t * 6)) * 6;
        rig.lShoulder = 2.65;
        rig.rShoulder = -2.65;
        rig.lHand = 'fist';
        rig.rHand = 'fist';
        rig.expr = 'laugh';
        break;
      case 260: // Defeated Pose
        rig.hipY = 26;
        rig.torsoLean = 0.48;
        rig.headTilt = 0.4;
        rig.lHip = 0.2;
        rig.lKnee = 1.9;
        rig.rHip = 0.1;
        rig.rKnee = 1.9;
        rig.expr = 'sad';
        break;
    }

    drawRealisticHuman(ctx, rig, p);
    return true;
  }

  // ============================================================================
  // 13. SPORTS & FITNESS POSES (261–280) — All 20 Distinct
  // ============================================================================
  if (num >= 261 && num <= 280) {
    const rep = Math.sin(t * 5);

    switch (num) {
      case 261: // Push-Up Position
        rig.hipX = -6;
        rig.hipY = 26 + rep * 5;
        rig.bodyRot = 1.35;
        rig.lShoulder = -1.3;
        rig.rShoulder = -1.3;
        drawRealisticHuman(ctx, rig, p);
        return true;
      case 262: // Sit-Up Position
        rig.hipY = 36;
        rig.torsoLean = -0.6 + rep * 0.5;
        rig.lHip = -1.8;
        rig.lKnee = 1.9;
        rig.rHip = -1.8;
        rig.rKnee = 1.9;
        rig.rShoulder = -2.2;
        rig.rElbow = 1.6;
        drawRealisticHuman(ctx, rig, p);
        return true;
      case 263: // Squat Exercise
        rig.hipY = 16 + rep * 8;
        rig.torsoLean = 0.25;
        rig.lHip = -1.1 - rep * 0.4;
        rig.lKnee = 1.3 + rep * 0.5;
        rig.rHip = -1.1 - rep * 0.4;
        rig.rKnee = 1.3 + rep * 0.5;
        rig.lShoulder = -1.5;
        rig.rShoulder = -1.5;
        drawRealisticHuman(ctx, rig, p);
        return true;
      case 264: // Plank Position
        rig.hipX = -6;
        rig.hipY = 30;
        rig.bodyRot = 1.42;
        rig.lShoulder = -1.4;
        rig.lElbow = 1.4;
        rig.rShoulder = -1.4;
        rig.rElbow = 1.4;
        drawRealisticHuman(ctx, rig, p);
        return true;
      case 265:
      case 266: // Yoga Lotus / Meditation
        rig.hipY = 32;
        rig.lHip = -1.3;
        rig.lKnee = 2.2;
        rig.rHip = 1.3;
        rig.rKnee = -2.2;
        rig.lShoulder = num === 265 ? 2.5 : 0.7;
        rig.lElbow = num === 265 ? 0.5 : -0.8;
        rig.rShoulder = num === 265 ? -2.5 : -0.7;
        rig.rElbow = num === 265 ? -0.5 : 0.8;
        rig.gaze = 'closed';
        rig.expr = 'smile';
        drawRealisticHuman(ctx, rig, p);
        return true;
      case 267: // Stretching Position
        rig.torsoLean = 0.55 + rep * 0.15;
        rig.lHip = 0.35;
        rig.rHip = -0.35;
        rig.rShoulder = -2.4;
        drawRealisticHuman(ctx, rig, p);
        return true;
      case 268: {
        // Weightlifting Position
        rig.lHip = 0.25;
        rig.rHip = -0.25;
        rig.lShoulder = 2.85;
        rig.rShoulder = -2.85;
        drawRealisticHuman(ctx, rig, p);
        ctx.strokeStyle = mainStroke;
        ctx.fillStyle = subStroke;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(-46, -44);
        ctx.lineTo(46, -44);
        ctx.stroke();
        ctx.fillRect(-44, -54, 8, 20);
        ctx.fillRect(36, -54, 8, 20);
        return true;
      }
      case 269: // Jumping Jack Position
        rig.hipY = 6 - Math.abs(rep) * 6;
        rig.lHip = 0.45 * Math.abs(rep);
        rig.rHip = -0.45 * Math.abs(rep);
        rig.lShoulder = 2.6 * Math.abs(rep);
        rig.rShoulder = -2.6 * Math.abs(rep);
        drawRealisticHuman(ctx, rig, p);
        return true;
      case 270: {
        // Skipping Rope Position
        rig.hipY = 4 - Math.abs(rep) * 7;
        rig.lShoulder = 0.7;
        rig.rShoulder = -0.7;
        const pts = drawRealisticHuman(ctx, rig, p);
        ctx.strokeStyle = subStroke;
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(pts.lHandX, pts.lHandY);
        ctx.quadraticCurveTo(0, rep * 64, pts.rHandX, pts.rHandY);
        ctx.stroke();
        return true;
      }
      case 271: {
        // Cycling Position (with 2D bicycle wheels!)
        drawSpokedWheel(ctx, -26, 38, 14, t * 7, mainStroke, subStroke, !isOutlineOnly);
        drawSpokedWheel(ctx, 26, 38, 14, t * 7, mainStroke, subStroke, !isOutlineOnly);
        rig.hipX = -6;
        rig.hipY = 12;
        rig.torsoLean = 0.48;
        rig.rShoulder = -1.2;
        rig.rHip = -1.1 + rep * 0.4;
        rig.rKnee = 1.2;
        drawRealisticHuman(ctx, rig, p);
        return true;
      }
      case 272: {
        // Swimming Position
        rig.hipY = 18;
        rig.bodyRot = 1.45;
        rig.rShoulder = -2.2 + rep * 0.8;
        rig.lHip = 0.25 * rep;
        rig.rHip = -0.25 * rep;
        drawRealisticHuman(ctx, rig, p);
        ctx.strokeStyle = '#38BDF8';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-54, 34);
        ctx.quadraticCurveTo(0, 26 + rep * 6, 54, 34);
        ctx.stroke();
        return true;
      }
      case 273: {
        // Football Kicking
        rig.torsoLean = -0.2;
        rig.rHip = -1.35;
        drawRealisticHuman(ctx, rig, p);
        ctx.fillStyle = subStroke;
        ctx.strokeStyle = mainStroke;
        ctx.beginPath();
        ctx.arc(30, 40, 8, 0, Math.PI * 2);
        if (!isOutlineOnly) ctx.fill();
        ctx.stroke();
        return true;
      }
      case 274: {
        // Cricket Batting (with stumps & bat!)
        ctx.strokeStyle = mainStroke;
        ctx.lineWidth = 2.5;
        for (const sx of [-38, -33, -28]) {
          ctx.beginPath();
          ctx.moveTo(sx, 18);
          ctx.lineTo(sx, 52);
          ctx.stroke();
        }
        rig.rShoulder = -1.2 + rep * 0.5;
        const pts = drawRealisticHuman(ctx, rig, p);
        ctx.strokeStyle = subStroke;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(pts.rHandX, pts.rHandY);
        ctx.lineTo(pts.rHandX + 22, pts.rHandY + 18);
        ctx.stroke();
        return true;
      }
      case 275: {
        // Cricket Bowling
        rig.torsoLean = 0.28;
        rig.rShoulder = -2.75 + rep * 0.6;
        rig.lHip = 0.45;
        rig.rHip = -0.55;
        const pts = drawRealisticHuman(ctx, rig, p);
        ctx.fillStyle = '#EF4444';
        ctx.beginPath();
        ctx.arc(pts.rHandX, pts.rHandY - 4, 4, 0, Math.PI * 2);
        ctx.fill();
        return true;
      }
      case 276: {
        // Basketball Shooting
        rig.hipY = 2 - Math.abs(rep) * 6;
        rig.rShoulder = -2.5;
        drawRealisticHuman(ctx, rig, p);
        ctx.fillStyle = '#F97316';
        ctx.strokeStyle = mainStroke;
        ctx.beginPath();
        ctx.arc(22, -38, 8, 0, Math.PI * 2);
        if (!isOutlineOnly) ctx.fill();
        ctx.stroke();
        return true;
      }
      case 277:
      case 278: {
        // Tennis / Badminton Racket
        rig.rShoulder = -1.8 + rep * 0.5;
        const pts = drawRealisticHuman(ctx, rig, p);
        ctx.strokeStyle = subStroke;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(pts.rHandX, pts.rHandY);
        ctx.lineTo(pts.rHandX + 14, pts.rHandY - 12);
        ctx.ellipse(pts.rHandX + 20, pts.rHandY - 18, 9, 6, -0.6, 0, Math.PI * 2);
        ctx.stroke();
        return true;
      }
      case 279: {
        // Golf Swing
        rig.torsoLean = 0.22;
        rig.rShoulder = -1.4 + rep * 0.7;
        const pts = drawRealisticHuman(ctx, rig, p);
        ctx.strokeStyle = mainStroke;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(pts.rHandX, pts.rHandY);
        ctx.lineTo(pts.rHandX + 18, 50);
        ctx.stroke();
        return true;
      }
      case 280: {
        // Climbing Position (vertical rope/wall)
        ctx.strokeStyle = subStroke;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(14, -56);
        ctx.lineTo(14, 56);
        ctx.stroke();
        rig.gaze = 'up';
        rig.rShoulder = -2.6;
        rig.lShoulder = -1.8;
        rig.rHip = -1.2;
        rig.rKnee = 1.5;
        drawRealisticHuman(ctx, rig, p);
        return true;
      }
    }
  }

  // ============================================================================
  // 14. CHARACTER INTERACTION POSES (281–300) — All 20 Distinct Two-Person Poses
  // ============================================================================
  if (num >= 281 && num <= 300) {
    const bob = Math.sin(t * 4) * 0.12;
    const dist = num === 282 || num === 290 ? 11 : 25;

    const leftP: HumanPoseRig = {
      hipX: -dist,
      hipY: 8,
      torsoLean: 0.06,
      headTilt: 0,
      gaze: 'right',
      expr: num === 287 || num === 300 ? 'angry' : 'smile',
      lShoulder: 0.2,
      lElbow: 0,
      rShoulder: -1.3 + bob,
      rElbow: -0.3,
      lHip: 0.1,
      lKnee: 0,
      rHip: -0.1,
      rKnee: 0,
    };

    const rightP: HumanPoseRig = {
      hipX: dist,
      hipY: 8,
      torsoLean: -0.06,
      headTilt: 0,
      gaze: 'left',
      expr: num === 287 || num === 300 ? 'angry' : 'smile',
      lShoulder: 1.3 - bob,
      lElbow: 0.3,
      rShoulder: -0.2,
      rElbow: 0,
      lHip: 0.1,
      lKnee: 0,
      rHip: -0.1,
      rKnee: 0,
    };

    switch (num) {
      case 281: // Handshake
        leftP.rShoulder = -1.2;
        rightP.lShoulder = 1.2;
        break;
      case 282: // Hugging
        leftP.torsoLean = 0.18;
        rightP.torsoLean = -0.18;
        leftP.rShoulder = -1.5;
        rightP.lShoulder = 1.5;
        break;
      case 283: // High-Five
        leftP.rShoulder = -2.3;
        rightP.lShoulder = 2.3;
        break;
      case 284: // Fist-Bump
        leftP.rShoulder = -1.45;
        leftP.rHand = 'fist';
        rightP.lShoulder = 1.45;
        rightP.lHand = 'fist';
        break;
      case 285: // Holding Hands
        leftP.rShoulder = -0.65;
        rightP.lShoulder = 0.65;
        break;
      case 286: // Talking Face-to-Face
        leftP.expr = 'talk';
        rightP.expr = 'smile';
        break;
      case 287: // Arguing
        leftP.torsoLean = 0.25;
        rightP.torsoLean = -0.25;
        leftP.rShoulder = -1.8;
        rightP.lShoulder = 1.8;
        break;
      case 288: // Pointing at Someone
        leftP.rShoulder = -1.55;
        leftP.rHand = 'point';
        rightP.expr = 'shock';
        break;
      case 289: // Helping Someone Stand
        rightP.hipY = 26;
        rightP.lHip = -1.2;
        rightP.lKnee = 1.5;
        break;
      case 290: // Carrying Someone
        rightP.hipY = -6;
        rightP.bodyRot = -0.9;
        break;
      case 291: // Pushing Someone
        leftP.torsoLean = 0.35;
        leftP.rShoulder = -1.55;
        rightP.torsoLean = 0.4;
        rightP.expr = 'shock';
        break;
      case 292: // Pulling Someone
        leftP.torsoLean = -0.35;
        rightP.torsoLean = -0.25;
        break;
      case 293:
      case 294: // Giving / Receiving Object
        ctx.fillStyle = subStroke;
        ctx.fillRect(-6, -8, 12, 12);
        break;
      case 295: // Comforting Someone
        rightP.headTilt = 0.35;
        rightP.expr = 'sad';
        leftP.rShoulder = -1.5;
        break;
      case 296: // Bowing Pose
        leftP.torsoLean = 0.55;
        rightP.torsoLean = -0.55;
        break;
      case 297: // Walking Together
        leftP.lHip = Math.sin(t * 5) * 0.4;
        leftP.rHip = -Math.sin(t * 5) * 0.4;
        rightP.lHip = Math.sin(t * 5) * 0.4;
        rightP.rHip = -Math.sin(t * 5) * 0.4;
        break;
      case 298: // Laughing Together
        leftP.expr = 'laugh';
        rightP.expr = 'laugh';
        leftP.torsoLean = -0.15;
        rightP.torsoLean = 0.15;
        break;
      case 299: // Sitting Together
        ctx.strokeStyle = mainStroke;
        ctx.lineWidth = 3;
        ctx.strokeRect(-48, 20, 96, 8);
        leftP.hipY = 16;
        leftP.lHip = -1.4;
        leftP.lKnee = 1.4;
        leftP.rHip = -1.4;
        leftP.rKnee = 1.4;
        rightP.hipY = 16;
        rightP.lHip = 1.4;
        rightP.lKnee = -1.4;
        rightP.rHip = 1.4;
        rightP.rKnee = -1.4;
        break;
      case 300: // Fighting with Another Character
        leftP.rShoulder = -1.6;
        leftP.rHand = 'fist';
        rightP.lHip = 1.5;
        break;
    }

    drawRealisticHuman(ctx, leftP, p);
    drawRealisticHuman(ctx, rightP, p, '#10B981');
    return true;
  }

  // ============================================================================
  // 15. CINEMATIC & SPECIAL POSES (301–320) — All 20 Distinct
  // ============================================================================
  if (num >= 301 && num <= 320) {
    rig.cape = num <= 308;
    rig.expr = 'confident';

    switch (num) {
      case 301: // Superhero Landing
      case 318: // Kneeling Dramatically
        rig.hipY = 26;
        rig.torsoLean = 0.55;
        rig.headTilt = num === 318 ? 0.25 : -0.35;
        rig.lHip = 0.35;
        rig.lKnee = 1.65;
        rig.rHip = -1.45;
        rig.rKnee = 1.55;
        rig.rShoulder = -0.35;
        rig.rHand = 'fist';
        rig.lShoulder = 0.85;
        drawRealisticHuman(ctx, rig, p);
        if (num === 301) {
          ctx.strokeStyle = subStroke;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(-36, 52);
          ctx.lineTo(36, 52);
          ctx.moveTo(0, 52);
          ctx.lineTo(-14, 58);
          ctx.moveTo(8, 52);
          ctx.lineTo(22, 58);
          ctx.stroke();
        }
        return true;
      case 302: // Superhero Flying
        rig.hipY = Math.sin(t * 4) * 6;
        rig.bodyRot = 1.25;
        rig.headTilt = -0.85;
        rig.gaze = 'right';
        rig.rShoulder = -2.95;
        rig.rHand = 'fist';
        rig.lShoulder = 0.2;
        break;
      case 303: // Floating in Air
        rig.hipY = -6 + Math.sin(t * 3) * 8;
        rig.bodyRot = -0.25;
        rig.lShoulder = 1.2;
        rig.rShoulder = -1.2;
        rig.lHip = 0.3;
        rig.rHip = -0.4;
        break;
      case 304: // Levitation Pose
        rig.hipY = -8 + Math.sin(t * 4) * 6;
        rig.lShoulder = 1.4;
        rig.rShoulder = -1.4;
        drawRealisticHuman(ctx, rig, p);
        ctx.strokeStyle = subStroke;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(0, 50, 32 + Math.sin(t * 5) * 4, 6, 0, 0, Math.PI * 2);
        ctx.stroke();
        return true;
      case 305: // Heroic Standing
        rig.lShoulder = 0.75;
        rig.lElbow = -1.4;
        rig.rShoulder = -0.75;
        rig.rElbow = 1.4;
        rig.lHip = 0.22;
        rig.rHip = -0.22;
        break;
      case 306: // Victory Pose
        rig.lShoulder = 2.55;
        rig.rShoulder = -2.55;
        rig.expr = 'laugh';
        break;
      case 307: // Dramatic Entrance
        rig.torsoLean = 0.22;
        rig.lShoulder = 1.6;
        rig.rShoulder = -0.8;
        rig.lHip = 0.45;
        rig.rHip = -0.45;
        break;
      case 308: // Dramatic Exit
        rig.torsoLean = -0.18;
        rig.gaze = 'left';
        rig.lHip = -0.35;
        rig.rHip = 0.35;
        break;
      case 309: // Freeze Pose
        rig.lShoulder = 1.8;
        rig.lElbow = -1.2;
        rig.rShoulder = -1.4;
        rig.rElbow = 0.9;
        rig.rHip = -0.75;
        rig.rKnee = 1.2;
        break;
      case 310: // Looking Over Shoulder
        rig.torsoLean = 0.12;
        rig.headTilt = -0.25;
        rig.gaze = 'left';
        break;
      case 311: // Turning Around Pose
        rig.torsoLean = Math.sin(t * 4) * 0.25;
        rig.lShoulder = 1.1;
        rig.rShoulder = -1.1;
        break;
      case 312: // Spinning Pose
        ctx.save();
        ctx.scale(Math.cos(t * 5), 1);
        rig.lShoulder = 1.5;
        rig.rShoulder = -1.5;
        drawRealisticHuman(ctx, rig, p);
        ctx.restore();
        return true;
      case 313: // Slow-Motion Jump
        rig.hipY = -8 + Math.sin(t * 1.5) * 6;
        rig.bodyRot = 0.35;
        rig.lShoulder = 2.2;
        rig.rShoulder = -2.5;
        rig.lHip = 0.6;
        rig.rHip = -0.9;
        rig.rKnee = 1.2;
        break;
      case 314: // Slow-Motion Falling
        rig.hipY = 8;
        rig.bodyRot = -0.95;
        rig.lShoulder = -1.6;
        rig.rShoulder = -1.8;
        break;
      case 315: // Pointing Towards Camera
        rig.rShoulder = -1.55;
        rig.rHand = 'point';
        rig.gaze = 'forward';
        break;
      case 316: // Looking Directly at Camera
        rig.gaze = 'forward';
        rig.lShoulder = 0.45;
        rig.lElbow = -1.6;
        rig.rShoulder = -0.45;
        rig.rElbow = 1.6;
        break;
      case 317: // Crossed-Leg Stylish
        rig.lHip = -0.22;
        rig.rHip = 0.25;
        rig.rKnee = 0.25;
        rig.lShoulder = 0.75;
        rig.lElbow = -1.4;
        rig.rShoulder = -2.2;
        rig.rElbow = 1.6;
        break;
      case 319: // Arms Spread Wide
        rig.headTilt = -0.25;
        rig.gaze = 'up';
        rig.lShoulder = 1.65;
        rig.rShoulder = -1.65;
        rig.expr = 'smile';
        break;
      case 320: // Floating Meditation Pose
        rig.hipY = -4 + Math.sin(t * 3.5) * 8;
        rig.lHip = -1.3;
        rig.lKnee = 2.2;
        rig.rHip = 1.3;
        rig.rKnee = -2.2;
        rig.lShoulder = 0.85;
        rig.lElbow = -0.9;
        rig.rShoulder = -0.85;
        rig.rElbow = 0.9;
        rig.gaze = 'closed';
        drawRealisticHuman(ctx, rig, p);
        ctx.strokeStyle = subStroke;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(0, 48, 30 + Math.sin(t * 5) * 4, 6, 0, 0, Math.PI * 2);
        ctx.stroke();
        return true;
    }

    drawRealisticHuman(ctx, rig, p);
    return true;
  }

  return false;
}
