import { RenderParams, posMod, drawSpokedWheel } from './helpers';

export function renderSportsGameObject(objectId: string, p: RenderParams): boolean {
  const {
    ctx,
    t,
    mainStroke: stroke,
    subStroke: accent,
    primaryFill: fill,
    isOutlineOnly: isOutline,
  } = p;

  switch (objectId) {
    case 'soccer-ball': {
      // Spinning football / soccer ball with classic pentagon-hexagon pattern
      ctx.save();
      ctx.rotate(t * 4.5);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.beginPath();
      ctx.arc(0, 0, 48, 0, Math.PI * 2);
      if (!isOutline) ctx.fill();
      ctx.stroke();
      // Center pentagon
      ctx.fillStyle = isOutline ? 'transparent' : stroke;
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
        const x = Math.cos(a) * 16;
        const y = Math.sin(a) * 16;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      if (!isOutline) ctx.fill();
      ctx.stroke();
      // Seam lines to outer edge
      for (let i = 0; i < 5; i++) {
        const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 16, Math.sin(a) * 16);
        ctx.lineTo(Math.cos(a) * 46, Math.sin(a) * 46);
        ctx.stroke();
      }
      ctx.restore();
      return true;
    }

    case 'basketball-bounce': {
      // Dribbling basketball with squash-and-stretch bounce and curved ribs
      const bouncePhase = Math.abs(Math.sin(t * 5.5));
      const y = 18 - bouncePhase * 34;
      const sx = 1 + (1 - bouncePhase) * 0.14;
      const sy = 1 - (1 - bouncePhase) * 0.14;
      ctx.save();
      ctx.translate(0, y);
      ctx.scale(sx, sy);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.beginPath();
      ctx.arc(0, 0, 42, 0, Math.PI * 2);
      if (!isOutline) ctx.fill();
      ctx.stroke();
      // Basketball seam ribs
      ctx.beginPath();
      ctx.moveTo(-42, 0);
      ctx.lineTo(42, 0);
      ctx.moveTo(0, -42);
      ctx.lineTo(0, 42);
      ctx.arc(-44, 0, 34, -0.75, 0.75);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(44, 0, 34, Math.PI - 0.75, Math.PI + 0.75);
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'tennis-ball': {
      // Spinning fluorescent tennis ball with white curved hourglass seam
      ctx.save();
      ctx.rotate(t * 6);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.beginPath();
      ctx.arc(0, 0, 42, 0, Math.PI * 2);
      if (!isOutline) ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = isOutline ? stroke : '#ffffff';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(-44, 0, 32, -0.85, 0.85);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(44, 0, 32, Math.PI - 0.85, Math.PI + 0.85);
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'bowling-ball': {
      // Rolling heavy bowling ball with 3 finger holes rotating around
      ctx.save();
      ctx.rotate(t * 5);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.beginPath();
      ctx.arc(0, 0, 48, 0, Math.PI * 2);
      if (!isOutline) ctx.fill();
      ctx.stroke();
      // Three finger holes
      ctx.fillStyle = stroke;
      for (const [hx, hy] of [[-10, -18], [10, -18], [0, -2]]) {
        ctx.beginPath();
        ctx.arc(hx, hy, 5.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      return true;
    }

    case 'golf-ball': {
      // Golf ball on a wooden tee with dimple texture and flight hop
      const hop = Math.abs(Math.sin(t * 4)) * 14;
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      // Tee peg at bottom
      ctx.fillStyle = isOutline ? 'transparent' : accent;
      ctx.beginPath();
      ctx.moveTo(-14, 16);
      ctx.lineTo(14, 16);
      ctx.lineTo(4, 34);
      ctx.lineTo(0, 62);
      ctx.lineTo(-4, 34);
      ctx.closePath();
      if (!isOutline) ctx.fill();
      ctx.stroke();
      // Dimpled golf ball
      ctx.save();
      ctx.translate(0, -16 - hop);
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.beginPath();
      ctx.arc(0, 0, 30, 0, Math.PI * 2);
      if (!isOutline) ctx.fill();
      ctx.stroke();
      // Dimples
      ctx.lineWidth = 2;
      for (const [dx, dy] of [[-10, -10], [8, -12], [0, 0], [-12, 8], [10, 8]]) {
        ctx.beginPath();
        ctx.arc(dx, dy, 3, 0, Math.PI);
        ctx.stroke();
      }
      ctx.restore();
      return true;
    }

    case 'billiard-ball': {
      // 8-Ball pool ball rolling with white number circle in center
      const rollX = Math.sin(t * 4) * 10;
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.beginPath();
      ctx.arc(0, 0, 48, 0, Math.PI * 2);
      if (!isOutline) ctx.fill();
      ctx.stroke();
      // Inner white spot shifting slightly
      ctx.fillStyle = isOutline ? 'transparent' : '#ffffff';
      ctx.beginPath();
      ctx.arc(rollX, -4, 20, 0, Math.PI * 2);
      if (!isOutline) ctx.fill();
      ctx.stroke();
      // '8' figure
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(rollX, -9, 5, 0, Math.PI * 2);
      ctx.arc(rollX, 1, 6, 0, Math.PI * 2);
      ctx.stroke();
      return true;
    }

    case 'target-arrow': {
      // Bullseye archery target with an arrow flying into the center
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      for (const [r, col] of [[48, fill], [32, '#ffffff'], [16, accent]] as const) {
        ctx.fillStyle = isOutline ? 'transparent' : col;
        ctx.beginPath();
        ctx.arc(-8, 4, r, 0, Math.PI * 2);
        if (!isOutline) ctx.fill();
        ctx.stroke();
      }
      // Arrow vibrating in bullseye
      const vib = Math.sin(t * 25) * 0.06;
      ctx.save();
      ctx.translate(-8, 4);
      ctx.rotate(-0.55 + vib);
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(68, 0);
      // Fletching feathers
      ctx.moveTo(54, 0);
      ctx.lineTo(64, -10);
      ctx.moveTo(54, 0);
      ctx.lineTo(64, 10);
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'flying-frisbee': {
      // Tilted flying disc with spinning rim grooves and speed lines
      const hover = Math.sin(t * 5) * 10;
      ctx.save();
      ctx.translate(0, hover);
      ctx.rotate(-0.18);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.beginPath();
      ctx.ellipse(0, 0, 58, 20, 0, 0, Math.PI * 2);
      if (!isOutline) ctx.fill();
      ctx.stroke();
      ctx.fillStyle = isOutline ? 'transparent' : accent;
      ctx.beginPath();
      ctx.ellipse(0, -3, 38, 11, 0, 0, Math.PI * 2);
      if (!isOutline) ctx.fill();
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'boomerang-arc': {
      // V-shaped wooden boomerang spinning rapidly in mid-air
      ctx.save();
      ctx.rotate(t * 8);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.beginPath();
      ctx.moveTo(-48, 28);
      ctx.quadraticCurveTo(0, -48, 48, 28);
      ctx.quadraticCurveTo(38, 40, 26, 32);
      ctx.quadraticCurveTo(0, -14, -26, 32);
      ctx.quadraticCurveTo(-38, 40, -48, 28);
      ctx.closePath();
      if (!isOutline) ctx.fill();
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'spinning-top': {
      // Classic conical toy top spinning on its tip with precession wobble
      const wobble = Math.sin(t * 8) * 0.2;
      ctx.save();
      ctx.translate(0, 48);
      ctx.rotate(wobble);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-42, -56);
      ctx.quadraticCurveTo(0, -76, 42, -56);
      ctx.closePath();
      if (!isOutline) ctx.fill();
      ctx.stroke();
      // Stem handle
      ctx.fillStyle = isOutline ? 'transparent' : accent;
      ctx.fillRect(-6, -92, 12, 26);
      ctx.strokeRect(-6, -92, 12, 26);
      ctx.restore();
      return true;
    }

    case 'rubik-cube': {
      // 3x3 Puzzle cube with top layer twisting back and forth
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3;
      const cell = 26;
      const start = -39;
      const shiftTop = Math.sin(t * 4) * 10;
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          const ox = r === 0 ? shiftTop : 0;
          const x = start + c * cell + ox;
          const y = start + r * cell;
          ctx.fillStyle = isOutline
            ? 'transparent'
            : (r + c) % 2 === 0
              ? fill
              : accent;
          ctx.beginPath();
          ctx.roundRect(x + 2, y + 2, cell - 4, cell - 4, 4);
          if (!isOutline) ctx.fill();
          ctx.stroke();
        }
      }
      return true;
    }

    case 'yoyo-updown': {
      // Yo-yo climbing up and down its string while spinning fast
      const drop = -10 + Math.sin(t * 5) * 32;
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3;
      // String from top finger loop
      ctx.beginPath();
      ctx.arc(0, -58, 6, 0, Math.PI * 2);
      ctx.moveTo(0, -52);
      ctx.lineTo(0, drop);
      ctx.stroke();
      // Spinning yo-yo disc
      ctx.save();
      ctx.translate(0, drop);
      ctx.rotate(t * 10);
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.beginPath();
      ctx.arc(0, 0, 28, 0, Math.PI * 2);
      if (!isOutline) ctx.fill();
      ctx.stroke();
      // Star pattern on yo-yo
      ctx.strokeStyle = accent;
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * 24, Math.sin(a) * 24);
        ctx.stroke();
      }
      ctx.restore();
      return true;
    }

    case 'hula-hoop': {
      // Striped hula hoop orbiting andgyrating in an elliptical path
      const gx = Math.cos(t * 6) * 14;
      const gy = Math.sin(t * 6) * 6;
      ctx.save();
      ctx.translate(gx, gy);
      ctx.rotate(Math.sin(t * 3) * 0.2);
      ctx.strokeStyle = fill;
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.ellipse(0, 0, 56, 22, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3;
      ctx.setLineDash([12, 12]);
      ctx.lineDashOffset = -t * 40;
      ctx.beginPath();
      ctx.ellipse(0, 0, 56, 22, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
      return true;
    }

    case 'skipping-rope': {
      // Jump rope handles with whipping parabolic rope arc
      const swingY = Math.sin(t * 6.5) * 56;
      ctx.strokeStyle = accent;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-48, 0);
      ctx.quadraticCurveTo(0, swingY * 1.4, 48, 0);
      ctx.stroke();
      // Handles
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.beginPath();
      ctx.roundRect(-64, -8, 20, 16, 5);
      ctx.roundRect(44, -8, 20, 16, 5);
      if (!isOutline) ctx.fill();
      ctx.stroke();
      return true;
    }

    case 'boxing-glove': {
      // Padded boxing glove jabbing forward with impact lines
      const jab = Math.abs(Math.sin(t * 6)) * 18;
      ctx.save();
      ctx.translate(jab - 8, 0);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      // Wrist cuff
      ctx.fillStyle = isOutline ? 'transparent' : accent;
      ctx.beginPath();
      ctx.roundRect(-48, -18, 24, 36, 6);
      if (!isOutline) ctx.fill();
      ctx.stroke();
      // Padded fist
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.beginPath();
      ctx.arc(4, 0, 34, 0, Math.PI * 2);
      if (!isOutline) ctx.fill();
      ctx.stroke();
      // Thumb
      ctx.beginPath();
      ctx.ellipse(-6, -24, 18, 11, -0.3, 0, Math.PI * 2);
      if (!isOutline) ctx.fill();
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'skateboard-ramp': {
      // Half-pipe quarter ramp with a skateboard riding up the curve
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.beginPath();
      ctx.moveTo(-58, -36);
      ctx.lineTo(-58, 48);
      ctx.lineTo(58, 48);
      ctx.quadraticCurveTo(-28, 48, -44, -36);
      ctx.closePath();
      if (!isOutline) ctx.fill();
      ctx.stroke();
      // Skateboard riding up/down curve
      const prog = 0.2 + Math.abs(Math.sin(t * 3.5)) * 0.65;
      const bx = -38 + prog * 70;
      const by = -20 + prog * 54;
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(0.65 - prog * 0.5);
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.roundRect(-18, -6, 36, 6, 3);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'surfboard-wave': {
      // Pointed surfboard with center stripe carving on a curling wave
      const tilt = Math.sin(t * 4) * 0.2;
      ctx.save();
      ctx.rotate(-0.45 + tilt);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.beginPath();
      ctx.moveTo(0, -64);
      ctx.quadraticCurveTo(28, -10, 18, 56);
      ctx.lineTo(-18, 56);
      ctx.quadraticCurveTo(-28, -10, 0, -64);
      ctx.closePath();
      if (!isOutline) ctx.fill();
      ctx.stroke();
      // Center stringer stripe
      ctx.strokeStyle = accent;
      ctx.beginPath();
      ctx.moveTo(0, -60);
      ctx.lineTo(0, 56);
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'snowboard-glide': {
      // Twin-tip snowboard with two foot bindings carving down slope
      const carve = Math.sin(t * 4) * 0.18;
      ctx.save();
      ctx.rotate(0.25 + carve);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.beginPath();
      ctx.roundRect(-62, -16, 124, 32, 16);
      if (!isOutline) ctx.fill();
      ctx.stroke();
      // Bindings
      ctx.fillStyle = isOutline ? 'transparent' : accent;
      ctx.beginPath();
      ctx.roundRect(-34, -12, 18, 24, 5);
      ctx.roundRect(16, -12, 18, 24, 5);
      if (!isOutline) ctx.fill();
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'playing-cards': {
      // Fan of 3 playing cards spreading open and closing with Ace heart
      const spread = 0.25 + Math.abs(Math.sin(t * 3)) * 0.35;
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3;
      for (let i = -1; i <= 1; i++) {
        ctx.save();
        ctx.translate(0, 36);
        ctx.rotate(i * spread);
        ctx.fillStyle = isOutline ? 'transparent' : i === 0 ? fill : '#ffffff';
        ctx.beginPath();
        ctx.roundRect(-26, -84, 52, 76, 6);
        if (!isOutline) ctx.fill();
        ctx.stroke();
        // Diamond pip in center
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.moveTo(0, -58);
        ctx.lineTo(10, -46);
        ctx.lineTo(0, -34);
        ctx.lineTo(-10, -46);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      return true;
    }

    case 'rolling-dice': {
      // Tumbling casino die showing 5 pips
      const bounce = Math.abs(Math.sin(t * 5)) * 14;
      ctx.save();
      ctx.translate(0, 6 - bounce);
      ctx.rotate(t * 3.5);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.beginPath();
      ctx.roundRect(-36, -36, 72, 72, 12);
      if (!isOutline) ctx.fill();
      ctx.stroke();
      // 5 Pips
      ctx.fillStyle = isOutline ? stroke : '#ffffff';
      for (const [px, py] of [[-18, -18], [18, -18], [0, 0], [-18, 18], [18, 18]]) {
        ctx.beginPath();
        ctx.arc(px, py, 5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      return true;
    }

    case 'chess-piece': {
      // Royal Chess Knight / King piece rocking strategically
      const rock = Math.sin(t * 3.5) * 0.16;
      ctx.save();
      ctx.translate(0, 48);
      ctx.rotate(rock);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      // Base pedestal
      ctx.beginPath();
      ctx.roundRect(-34, -14, 68, 14, 5);
      ctx.moveTo(-24, -14);
      ctx.lineTo(-16, -68);
      ctx.lineTo(-26, -84);
      ctx.lineTo(26, -84);
      ctx.lineTo(16, -68);
      ctx.lineTo(24, -14);
      ctx.closePath();
      if (!isOutline) ctx.fill();
      ctx.stroke();
      // Cross crown on top
      ctx.beginPath();
      ctx.moveTo(0, -84);
      ctx.lineTo(0, -106);
      ctx.moveTo(-10, -96);
      ctx.lineTo(10, -96);
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'puzzle-piece': {
      // Jigsaw puzzle piece with interlocking tabs bobbing and rotating
      ctx.save();
      ctx.rotate(Math.sin(t * 3) * 0.15);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.beginPath();
      ctx.moveTo(-36, -36);
      ctx.lineTo(-10, -36);
      ctx.arc(0, -46, 12, Math.PI * 0.8, Math.PI * 0.2, false);
      ctx.lineTo(36, -36);
      ctx.lineTo(36, -10);
      ctx.arc(46, 0, 12, -Math.PI * 0.7, Math.PI * 0.7, false);
      ctx.lineTo(36, 36);
      ctx.lineTo(-36, 36);
      ctx.closePath();
      if (!isOutline) ctx.fill();
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'arcade-joystick': {
      // Retro arcade joystick tilting left and right with red arcade button
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      // Base console box
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.beginPath();
      ctx.roundRect(-52, 18, 104, 34, 8);
      if (!isOutline) ctx.fill();
      ctx.stroke();
      // Arcade button
      ctx.fillStyle = isOutline ? 'transparent' : accent;
      ctx.beginPath();
      ctx.roundRect(18, 8, 22, 10, 4);
      if (!isOutline) ctx.fill();
      ctx.stroke();
      // Tilting stick + ball top
      const tilt = Math.sin(t * 6) * 0.45;
      ctx.save();
      ctx.translate(-16, 18);
      ctx.rotate(tilt);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -48);
      ctx.stroke();
      ctx.fillStyle = isOutline ? 'transparent' : accent;
      ctx.beginPath();
      ctx.arc(0, -56, 16, 0, Math.PI * 2);
      if (!isOutline) ctx.fill();
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'game-controller': {
      // Twin-grip gamepad with D-pad and pulsing action buttons
      const tilt = Math.sin(t * 4) * 0.1;
      ctx.save();
      ctx.rotate(tilt);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.beginPath();
      ctx.moveTo(-36, -24);
      ctx.lineTo(36, -24);
      ctx.quadraticCurveTo(62, -24, 56, 28);
      ctx.quadraticCurveTo(48, 46, 30, 26);
      ctx.lineTo(18, 12);
      ctx.lineTo(-18, 12);
      ctx.lineTo(-30, 26);
      ctx.quadraticCurveTo(-48, 46, -56, 28);
      ctx.quadraticCurveTo(-62, -24, -36, -24);
      ctx.closePath();
      if (!isOutline) ctx.fill();
      ctx.stroke();
      // D-Pad on left
      ctx.beginPath();
      ctx.moveTo(-38, -6);
      ctx.lineTo(-22, -6);
      ctx.moveTo(-30, -14);
      ctx.lineTo(-30, 2);
      ctx.stroke();
      // Action buttons on right
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(26, -12, 4, 0, Math.PI * 2);
      ctx.arc(36, -4, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return true;
    }

    case 'wheel-fortune': {
      // Prize wheel spinning with 8 pie wedges and top flapper pointer
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3;
      ctx.save();
      ctx.rotate(t * 4);
      for (let i = 0; i < 8; i++) {
        const a1 = (i * Math.PI) / 4;
        const a2 = ((i + 1) * Math.PI) / 4;
        ctx.fillStyle = isOutline ? 'transparent' : i % 2 === 0 ? fill : accent;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, 48, a1, a2);
        ctx.closePath();
        if (!isOutline) ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
      // Top flapper triangle
      ctx.fillStyle = stroke;
      ctx.beginPath();
      ctx.moveTo(-8, -56);
      ctx.lineTo(8, -56);
      ctx.lineTo(0, -38);
      ctx.closePath();
      ctx.fill();
      return true;
    }

    case 'confetti-burst': {
      // Party popper cone shooting colorful confetti pieces outward
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.beginPath();
      ctx.moveTo(-48, 48);
      ctx.lineTo(-24, -8);
      ctx.lineTo(8, 24);
      ctx.closePath();
      if (!isOutline) ctx.fill();
      ctx.stroke();
      // Confetti pieces flying out
      const burst = posMod(t * 36, 44);
      for (let i = 0; i < 6; i++) {
        const a = -0.2 - i * 0.22;
        const r = 18 + burst + (i % 2) * 10;
        const cx = -8 + Math.cos(a) * r;
        const cy = 8 + Math.sin(a) * r;
        ctx.fillStyle = i % 2 === 0 ? accent : fill;
        ctx.fillRect(cx - 4, cy - 4, 8, 8);
      }
      return true;
    }

    case 'fireworks-burst': {
      // Radial exploding firework star-burst expanding and sparkling
      const pBurst = posMod(t * 1.4, 1);
      const rMax = 14 + pBurst * 46;
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3;
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6;
        ctx.strokeStyle = i % 2 === 0 ? fill : accent;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * (rMax * 0.35), Math.sin(a) * (rMax * 0.35));
        ctx.lineTo(Math.cos(a) * rMax, Math.sin(a) * rMax);
        ctx.stroke();
      }
      return true;
    }

    case 'party-horn': {
      // Party blower horn uncurling its spiral paper tube
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      // Cone mouthpiece
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.beginPath();
      ctx.moveTo(-58, 12);
      ctx.lineTo(-14, -6);
      ctx.lineTo(-14, 18);
      ctx.closePath();
      if (!isOutline) ctx.fill();
      ctx.stroke();
      // Uncurling blower tube
      const ext = Math.abs(Math.sin(t * 4)) * 38;
      ctx.strokeStyle = accent;
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-14, 6);
      ctx.lineTo(8 + ext, 6);
      ctx.arc(8 + ext, -6, 12, Math.PI * 0.5, -Math.PI * 0.8, true);
      ctx.stroke();
      return true;
    }

    case 'magic-hat': {
      // Magician top hat inverted with a magic wand tapping and stars
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      // Hat crown & brim
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.fillRect(-32, -8, 64, 52);
      ctx.strokeRect(-32, -8, 64, 52);
      ctx.beginPath();
      ctx.roundRect(-52, -18, 104, 12, 6);
      if (!isOutline) ctx.fill();
      ctx.stroke();
      // Magic wand waving above
      const wave = Math.sin(t * 5) * 0.35;
      ctx.save();
      ctx.translate(0, -24);
      ctx.rotate(wave);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-28, -10);
      ctx.lineTo(28, -32);
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'balloon-float': {
      // Tear-drop party balloon with knot and wavy string floating upward
      const bob = Math.sin(t * 3.5) * 8;
      ctx.save();
      ctx.translate(0, bob);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.beginPath();
      ctx.ellipse(0, -16, 34, 42, 0, 0, Math.PI * 2);
      if (!isOutline) ctx.fill();
      ctx.stroke();
      // Knot
      ctx.beginPath();
      ctx.moveTo(-6, 32);
      ctx.lineTo(6, 32);
      ctx.lineTo(0, 26);
      ctx.closePath();
      ctx.stroke();
      // Wavy string
      ctx.beginPath();
      ctx.moveTo(0, 32);
      ctx.quadraticCurveTo(10, 48, -6, 64);
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'soap-bubble': {
      // Iridescent soap bubble wobbling with twin curved shine highlights
      const rx = 44 + Math.sin(t * 5) * 4;
      const ry = 44 - Math.sin(t * 5) * 4;
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3;
      ctx.fillStyle = isOutline ? 'transparent' : fill + '35';
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      if (!isOutline) ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, 0, 30, -Math.PI * 0.85, -Math.PI * 0.45);
      ctx.stroke();
      return true;
    }

    case 'pinwheel-spin': {
      // 4-blade folded paper pinwheel spinning on a stick
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, 64);
      ctx.stroke();
      ctx.save();
      ctx.rotate(t * 6);
      for (let i = 0; i < 4; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 2);
        ctx.fillStyle = isOutline ? 'transparent' : i % 2 === 0 ? fill : accent;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(38, 0);
        ctx.lineTo(22, 26);
        ctx.closePath();
        if (!isOutline) ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
      return true;
    }

    case 'kite-flying': {
      // Diamond kite swaying in the wind with bow-tie tail ribbons
      const sway = Math.sin(t * 3.5) * 0.16;
      ctx.save();
      ctx.rotate(sway);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.beginPath();
      ctx.moveTo(0, -56);
      ctx.lineTo(38, -14);
      ctx.lineTo(0, 34);
      ctx.lineTo(-38, -14);
      ctx.closePath();
      if (!isOutline) ctx.fill();
      ctx.stroke();
      // Cross spars
      ctx.beginPath();
      ctx.moveTo(0, -56);
      ctx.lineTo(0, 34);
      ctx.moveTo(-38, -14);
      ctx.lineTo(38, -14);
      ctx.stroke();
      // Tail with bows
      ctx.strokeStyle = accent;
      ctx.beginPath();
      ctx.moveTo(0, 34);
      ctx.quadraticCurveTo(16, 48, -8, 64);
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'roller-coaster': {
      // Loop-the-loop coaster track with a coaster car racing around
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-60, 44);
      ctx.lineTo(60, 44);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 4, 38, 0, Math.PI * 2);
      ctx.stroke();
      // Coaster car orbiting loop
      const a = t * 5;
      const cx = Math.cos(a) * 38;
      const cy = 4 + Math.sin(a) * 38;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(a + Math.PI / 2);
      ctx.fillStyle = isOutline ? 'transparent' : accent;
      ctx.beginPath();
      ctx.roundRect(-12, -10, 24, 12, 4);
      if (!isOutline) ctx.fill();
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'ferris-wheel': {
      // Giant amusement park Ferris wheel with hanging passenger gondolas
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      // Support A-frame legs
      ctx.beginPath();
      ctx.moveTo(-28, 60);
      ctx.lineTo(0, 0);
      ctx.lineTo(28, 60);
      ctx.stroke();
      // Rotating wheel rim + spokes
      drawSpokedWheel(ctx, 0, -4, 42, t * 1.8, stroke, fill, isOutline);
      // Passenger cabins staying upright
      for (let i = 0; i < 6; i++) {
        const a = t * 1.8 + (i * Math.PI) / 3;
        const gx = Math.cos(a) * 42;
        const gy = -4 + Math.sin(a) * 42;
        ctx.fillStyle = isOutline ? 'transparent' : accent;
        ctx.fillRect(gx - 6, gy, 12, 10);
        ctx.strokeRect(gx - 6, gy, 12, 10);
      }
      return true;
    }

    case 'carousel-horse': {
      // Merry-go-round horse sliding up and down on a brass carousel pole
      const bob = Math.sin(t * 4.5) * 14;
      ctx.strokeStyle = accent;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, -62);
      ctx.lineTo(0, 62);
      ctx.stroke();
      // Horse silhouette
      ctx.save();
      ctx.translate(0, bob);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.beginPath();
      ctx.roundRect(-28, -12, 52, 24, 10);
      if (!isOutline) ctx.fill();
      ctx.stroke();
      // Neck & head
      ctx.beginPath();
      ctx.moveTo(16, -12);
      ctx.lineTo(28, -34);
      ctx.lineTo(42, -26);
      ctx.lineTo(24, -4);
      ctx.closePath();
      if (!isOutline) ctx.fill();
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'toy-train': {
      // Wooden nursery toy locomotive with colorful blocks and puffing stack
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.fillRect(-44, -6, 52, 32);
      ctx.strokeRect(-44, -6, 52, 32);
      ctx.fillStyle = isOutline ? 'transparent' : accent;
      ctx.fillRect(-44, -34, 28, 28);
      ctx.strokeRect(-44, -34, 28, 28);
      // Smokestack
      ctx.strokeRect(14, -24, 12, 18);
      drawSpokedWheel(ctx, -26, 32, 12, t * 6, stroke, accent, isOutline);
      drawSpokedWheel(ctx, 16, 32, 12, t * 6, stroke, accent, isOutline);
      return true;
    }

    case 'building-blocks': {
      // Interlocking toy bricks stacking down onto each other
      const drop = Math.abs(Math.sin(t * 4)) * 20;
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      // Bottom 2 bricks
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.fillRect(-48, 16, 46, 28);
      ctx.strokeRect(-48, 16, 46, 28);
      ctx.fillRect(2, 16, 46, 28);
      ctx.strokeRect(2, 16, 46, 28);
      // Top brick dropping onto studs
      ctx.save();
      ctx.translate(0, -drop);
      ctx.fillStyle = isOutline ? 'transparent' : accent;
      ctx.fillRect(-26, -12, 52, 28);
      ctx.strokeRect(-26, -12, 52, 28);
      ctx.strokeRect(-18, -20, 12, 8);
      ctx.strokeRect(6, -20, 12, 8);
      ctx.restore();
      return true;
    }

    case 'origami-bird': {
      // Geometric folded paper crane flapping its triangular wings
      const flap = Math.sin(t * 6) * 24;
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3;
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      // Body & neck/tail triangles
      ctx.beginPath();
      ctx.moveTo(-46, -24);
      ctx.lineTo(-18, 8);
      ctx.lineTo(22, 8);
      ctx.lineTo(44, -28);
      ctx.lineTo(54, -22);
      ctx.lineTo(14, 22);
      ctx.lineTo(-14, 22);
      ctx.closePath();
      if (!isOutline) ctx.fill();
      ctx.stroke();
      // Flapping geometric wing
      ctx.fillStyle = isOutline ? 'transparent' : accent;
      ctx.beginPath();
      ctx.moveTo(-16, 8);
      ctx.lineTo(16, 8);
      ctx.lineTo(0, -28 + flap);
      ctx.closePath();
      if (!isOutline) ctx.fill();
      ctx.stroke();
      return true;
    }

    case 'theater-mask': {
      // Dramatic Comedy & Tragedy theater mask swaying with expressive grin
      const sway = Math.sin(t * 3) * 0.14;
      ctx.save();
      ctx.rotate(sway);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.beginPath();
      ctx.moveTo(-38, -44);
      ctx.quadraticCurveTo(0, -52, 38, -44);
      ctx.quadraticCurveTo(42, 24, 0, 52);
      ctx.quadraticCurveTo(-42, 24, -38, -44);
      ctx.closePath();
      if (!isOutline) ctx.fill();
      ctx.stroke();
      // Arched eye cutouts
      ctx.beginPath();
      ctx.arc(-15, -14, 9, Math.PI, 0);
      ctx.arc(15, -14, 9, Math.PI, 0);
      ctx.stroke();
      // Laughing mouth
      ctx.fillStyle = isOutline ? 'transparent' : accent;
      ctx.beginPath();
      ctx.arc(0, 10, 18, 0, Math.PI);
      ctx.closePath();
      if (!isOutline) ctx.fill();
      ctx.stroke();
      ctx.restore();
      return true;
    }

    default:
      return false;
  }
}
