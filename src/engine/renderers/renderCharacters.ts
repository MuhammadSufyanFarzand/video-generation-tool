import { posMod, RenderParams } from './helpers';

export function renderCharacterObject(objectId: string, p: RenderParams): boolean {
  const {
    ctx,
    t,
    mainStroke: rawMainStroke,
    subStroke,
    primaryFill,
    softFill,
    glassFill,
    warmHighlight,
    strokeWidth,
    isColorFilled,
    isOutlineOnly,
  } = p;

  // In Colored mode, never use white (#F8FAFC) on characters/creatures — use dark charcoal (#1E293B)
  const mainStroke = isOutlineOnly ? rawMainStroke : '#1E293B';
  const skinTone = isOutlineOnly ? 'transparent' : '#F6B88A';
  const pantsTone = isOutlineOnly ? 'transparent' : '#334155';

  const fillAndStroke = (fillStyle?: string, strokeStyle?: string) => {
    if (isColorFilled) {
      ctx.fillStyle = fillStyle || primaryFill;
      ctx.fill();
    }
    ctx.strokeStyle = strokeStyle || mainStroke;
    ctx.lineWidth = isOutlineOnly ? strokeWidth : 1.8;
    ctx.stroke();
  };

  const drawLimbLine = (x1: number, y1: number, x2: number, y2: number, color: string, width = 7) => {
    ctx.save();
    ctx.lineCap = 'round';
    if (!isOutlineOnly) {
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = width + 2.2;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
    ctx.strokeStyle = isOutlineOnly ? mainStroke : color;
    ctx.lineWidth = isOutlineOnly ? strokeWidth : width;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
  };

  const drawFaceDetails = (cx: number, cy: number) => {
    if (!isOutlineOnly) {
      ctx.fillStyle = '#1E293B';
      ctx.beginPath();
      ctx.arc(cx, cy - 2, 13.5, Math.PI * 0.95, Math.PI * 2.05);
      ctx.fill();
    }
    ctx.fillStyle = isOutlineOnly ? mainStroke : '#0F172A';
    ctx.beginPath();
    ctx.arc(cx - 4, cy - 1, 1.7, 0, Math.PI * 2);
    ctx.arc(cx + 4, cy - 1, 1.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = isOutlineOnly ? mainStroke : '#7C2D12';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(cx, cy + 4, 3.2, 0.15, Math.PI - 0.15);
    ctx.stroke();
  };

  const swing = Math.sin(t * 8) * 22;
  const bob = Math.abs(Math.cos(t * 8)) * 4;

  switch (objectId) {
    case 'walker-character': {
      ctx.save();
      ctx.translate(0, -bob);
      drawLimbLine(0, -20, -swing, 4, skinTone, 6.5);
      drawLimbLine(-3, 10, -swing, 50, pantsTone, 8);
      ctx.beginPath();
      ctx.roundRect(-11, -28, 22, 38, 8);
      fillAndStroke(primaryFill, mainStroke);
      drawLimbLine(3, 10, swing, 50, pantsTone, 8);
      drawLimbLine(0, -20, swing, 4, skinTone, 6.5);
      ctx.beginPath();
      ctx.arc(0, -42, 13.5, 0, Math.PI * 2);
      fillAndStroke(skinTone, mainStroke);
      drawFaceDetails(0, -42);
      ctx.restore();
      return true;
    }

    case 'runner-character': {
      const fast = Math.sin(t * 14) * 28;
      ctx.save();
      ctx.translate(0, -Math.abs(Math.cos(t * 14)) * 6);
      ctx.rotate(0.22);
      drawLimbLine(0, -18, -fast, 0, skinTone, 6.5);
      drawLimbLine(-2, 8, -fast * 1.15, 48, pantsTone, 8);
      ctx.beginPath();
      ctx.roundRect(-9, -28, 18, 36, 7);
      fillAndStroke(primaryFill, mainStroke);
      drawLimbLine(2, 8, fast * 1.15, 48, pantsTone, 8);
      drawLimbLine(0, -18, fast, 0, skinTone, 6.5);
      // Flowing ponytail
      ctx.strokeStyle = isOutlineOnly ? mainStroke : '#1E293B';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-8, -44);
      ctx.quadraticCurveTo(-24, -48, -28, -34);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(4, -42, 13, 0, Math.PI * 2);
      fillAndStroke(skinTone, mainStroke);
      drawFaceDetails(4, -42);
      ctx.restore();
      return true;
    }

    case 'sitting-student': {
      // Student sitting on chair at desk reading book
      ctx.strokeStyle = isOutlineOnly ? mainStroke : '#475569';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-36, 48);
      ctx.lineTo(-36, 12);
      ctx.lineTo(-10, 12);
      ctx.lineTo(-10, 48);
      ctx.moveTo(10, 48);
      ctx.lineTo(10, 0);
      ctx.lineTo(44, 0);
      ctx.stroke();
      drawLimbLine(-22, 10, -8, 12, pantsTone, 7.5);
      drawLimbLine(-8, 12, -8, 44, pantsTone, 7.5);
      ctx.beginPath();
      ctx.roundRect(-32, -14, 18, 26, 6);
      fillAndStroke(primaryFill, mainStroke);
      drawLimbLine(-18, -8, 12, -4, skinTone, 6);
      // Head nodding while reading
      const headY = -28 + Math.sin(t * 4) * 2;
      ctx.beginPath();
      ctx.arc(-22, headY, 13, 0, Math.PI * 2);
      fillAndStroke(skinTone, mainStroke);
      drawFaceDetails(-22, headY);
      // Open book on desk
      ctx.beginPath();
      ctx.moveTo(16, -2);
      ctx.lineTo(28, -14);
      ctx.lineTo(40, -2);
      fillAndStroke(warmHighlight, subStroke);
      return true;
    }

    case 'jumping-kid': {
      const jump = Math.abs(Math.sin(t * 7)) * 22;
      ctx.save();
      ctx.translate(0, -jump);
      drawLimbLine(-10, -10, -26, -28, skinTone, 6.5);
      drawLimbLine(10, -10, 26, -28, skinTone, 6.5);
      drawLimbLine(-6, 10, -18, 34, pantsTone, 7.5);
      drawLimbLine(6, 10, 18, 34, pantsTone, 7.5);
      ctx.beginPath();
      ctx.roundRect(-10, -16, 20, 26, 6);
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.arc(0, -30, 13.5, 0, Math.PI * 2);
      fillAndStroke(skinTone, mainStroke);
      drawFaceDetails(0, -30);
      // Propeller cap on kid's head
      ctx.strokeStyle = warmHighlight;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-12, -46);
      ctx.lineTo(12, -46);
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'speaker-character': {
      const wave = Math.sin(t * 9) * 16;
      drawLimbLine(-6, 14, -10, 50, pantsTone, 8);
      drawLimbLine(6, 14, 10, 50, pantsTone, 8);
      drawLimbLine(-12, -16, -28, 6, skinTone, 6.5);
      drawLimbLine(12, -16, 32, -32 + wave, skinTone, 6.5);
      ctx.beginPath();
      ctx.roundRect(-12, -24, 24, 38, 8);
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.arc(0, -40, 14, 0, Math.PI * 2);
      fillAndStroke(skinTone, mainStroke);
      drawFaceDetails(0, -40);
      return true;
    }

    case 'dancer-character': {
      const sway = Math.sin(t * 7) * 10;
      ctx.save();
      ctx.translate(sway * 0.4, -Math.abs(Math.sin(t * 7)) * 10);
      drawLimbLine(-8, -16, -30, -36 + sway, skinTone, 6.5);
      drawLimbLine(8, -16, 30, -36 - sway, skinTone, 6.5);
      drawLimbLine(-8, 16, -16, 48, skinTone, 7);
      drawLimbLine(8, 16, 16, 48, skinTone, 7);
      ctx.beginPath();
      ctx.moveTo(0, -24);
      ctx.lineTo(-22, 16);
      ctx.lineTo(22, 16);
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.arc(0, -38, 13.5, 0, Math.PI * 2);
      fillAndStroke(skinTone, mainStroke);
      drawFaceDetails(0, -38);
      ctx.restore();
      return true;
    }

    case 'astronaut-floating': {
      ctx.save();
      ctx.rotate(Math.sin(t * 2.5) * 0.18);
      const suitColor = isOutlineOnly ? 'transparent' : '#E2E8F0';
      drawLimbLine(-14, -14, -34, -24 + Math.sin(t * 4) * 8, suitColor, 8);
      drawLimbLine(14, -14, 34, -24 - Math.sin(t * 4) * 8, suitColor, 8);
      drawLimbLine(-8, 18, -16, 46, suitColor, 8.5);
      drawLimbLine(8, 18, 16, 46, suitColor, 8.5);
      ctx.beginPath();
      ctx.roundRect(-20, -24, 40, 42, 8);
      fillAndStroke(suitColor, mainStroke);
      ctx.beginPath();
      ctx.arc(0, -36, 20, 0, Math.PI * 2);
      fillAndStroke(suitColor, mainStroke);
      ctx.beginPath();
      ctx.roundRect(-12, -44, 24, 14, 6);
      fillAndStroke(glassFill, subStroke);
      ctx.restore();
      return true;
    }

    case 'scientist-working': {
      drawLimbLine(-10, 20, -12, 48, pantsTone, 7.5);
      drawLimbLine(-2, 20, 2, 48, pantsTone, 7.5);
      // Lab coat
      ctx.beginPath();
      ctx.moveTo(-20, -24);
      ctx.lineTo(4, -24);
      ctx.lineTo(10, 24);
      ctx.lineTo(-24, 24);
      ctx.closePath();
      fillAndStroke(isColorFilled ? '#F1F5F9' : 'transparent', mainStroke);
      drawLimbLine(4, -14, 28, -10, skinTone, 6.5);
      ctx.beginPath();
      ctx.arc(-8, -38, 13.5, 0, Math.PI * 2);
      fillAndStroke(skinTone, mainStroke);
      drawFaceDetails(-8, -38);
      ctx.beginPath();
      ctx.arc(32, -4, 10, 0, Math.PI * 2);
      fillAndStroke(primaryFill, subStroke);
      ctx.beginPath();
      ctx.arc(32, -20 - posMod(t * 2, 1) * 16, 3.5, 0, Math.PI * 2);
      fillAndStroke(warmHighlight, subStroke);
      return true;
    }

    case 'chef-cooking': {
      drawLimbLine(-8, 14, -10, 48, pantsTone, 7.5);
      drawLimbLine(4, 14, 6, 48, pantsTone, 7.5);
      ctx.beginPath();
      ctx.roundRect(-14, -22, 24, 38, 6);
      fillAndStroke(isColorFilled ? '#F8FAFC' : 'transparent', mainStroke);
      ctx.beginPath();
      ctx.arc(-2, -36, 13, 0, Math.PI * 2);
      fillAndStroke(skinTone, mainStroke);
      drawFaceDetails(-2, -36);
      // Tall puffy chef toque hat
      ctx.beginPath();
      ctx.roundRect(-14, -62, 24, 18, 8);
      fillAndStroke(isColorFilled ? '#F8FAFC' : 'transparent', mainStroke);
      // Frying pan + flipping pancake
      const panTilt = Math.sin(t * 7) * 0.25;
      ctx.save();
      ctx.translate(14, -4);
      ctx.rotate(panTilt);
      ctx.strokeStyle = mainStroke;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(34, 0);
      ctx.arc(24, 0, 12, 0, Math.PI);
      ctx.stroke();
      ctx.restore();
      ctx.beginPath();
      ctx.arc(36, -18 - Math.abs(Math.sin(t * 7)) * 18, 6, 0, Math.PI * 2);
      fillAndStroke(warmHighlight, subStroke);
      return true;
    }

    case 'police-officer': {
      ctx.save();
      ctx.translate(0, -bob);
      drawLimbLine(-4, 14, -swing, 50, pantsTone, 8);
      drawLimbLine(4, 14, swing, 50, pantsTone, 8);
      ctx.beginPath();
      ctx.roundRect(-12, -24, 24, 38, 6);
      fillAndStroke(primaryFill, mainStroke);
      // Gold badge star
      ctx.beginPath();
      ctx.arc(5, -12, 4, 0, Math.PI * 2);
      fillAndStroke(warmHighlight, subStroke);
      ctx.beginPath();
      ctx.arc(0, -38, 13.5, 0, Math.PI * 2);
      fillAndStroke(skinTone, mainStroke);
      drawFaceDetails(0, -38);
      // Police peaked cap
      ctx.beginPath();
      ctx.moveTo(-16, -48);
      ctx.lineTo(18, -48);
      ctx.lineTo(12, -58);
      ctx.lineTo(-12, -58);
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      ctx.restore();
      return true;
    }

    case 'firefighter-running': {
      drawLimbLine(-6, 14, -14, 48, pantsTone, 8);
      drawLimbLine(6, 14, 14, 48, pantsTone, 8);
      ctx.beginPath();
      ctx.roundRect(-12, -24, 24, 38, 6);
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.arc(0, -38, 13.5, 0, Math.PI * 2);
      fillAndStroke(skinTone, mainStroke);
      drawFaceDetails(0, -38);
      ctx.beginPath();
      ctx.moveTo(-20, -44);
      ctx.quadraticCurveTo(0, -60, 20, -44);
      fillAndStroke(warmHighlight, mainStroke);
      // Water jet spraying from hose nozzle
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 4]);
      ctx.lineDashOffset = -t * 50;
      ctx.beginPath();
      ctx.moveTo(14, -4);
      ctx.quadraticCurveTo(38, -14, 58, 4);
      ctx.stroke();
      ctx.setLineDash([]);
      return true;
    }

    case 'delivery-worker': {
      ctx.save();
      ctx.translate(0, -bob);
      drawLimbLine(-10, 12, -10 + swing, 50, pantsTone, 8);
      drawLimbLine(-2, 12, -2 - swing, 50, pantsTone, 8);
      ctx.beginPath();
      ctx.roundRect(-16, -26, 20, 38, 6);
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.arc(-6, -40, 13, 0, Math.PI * 2);
      fillAndStroke(skinTone, mainStroke);
      drawFaceDetails(-6, -40);
      // Carrying cardboard parcel box in front
      ctx.beginPath();
      ctx.rect(4, -18, 26, 24);
      fillAndStroke(warmHighlight, mainStroke);
      ctx.restore();
      return true;
    }

    case 'running-cheetah': {
      const s = Math.sin(t * 15) * 26;
      // Sleek spotted feline body + long tail
      ctx.beginPath();
      ctx.ellipse(0, -4, 36, 12, 0, 0, Math.PI * 2);
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.arc(38, -14, 12, 0, Math.PI * 2);
      fillAndStroke(primaryFill, mainStroke);
      // Cheetah spots
      ctx.fillStyle = mainStroke;
      ctx.beginPath();
      ctx.arc(-10, -6, 2.5, 0, Math.PI * 2);
      ctx.arc(4, -2, 2.5, 0, Math.PI * 2);
      ctx.arc(16, -6, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = mainStroke;
      ctx.beginPath();
      ctx.moveTo(-36, -4);
      ctx.quadraticCurveTo(-56, -16, -62, -4);
      ctx.moveTo(-24, 6);
      ctx.lineTo(-24 - s, 38);
      ctx.moveTo(24, 6);
      ctx.lineTo(24 + s, 38);
      ctx.stroke();
      return true;
    }

    case 'flying-bird': {
      const wingY = Math.sin(t * 14) * 34;
      ctx.beginPath();
      ctx.ellipse(0, 4, 24, 12, 0, 0, Math.PI * 2);
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.moveTo(24, 0);
      ctx.lineTo(38, 4);
      ctx.lineTo(24, 8);
      fillAndStroke(warmHighlight, subStroke);
      ctx.beginPath();
      ctx.moveTo(-6, 0);
      ctx.quadraticCurveTo(-18, -wingY, -42, -wingY * 0.85);
      ctx.quadraticCurveTo(-22, 4, -6, 4);
      fillAndStroke(softFill, mainStroke);
      return true;
    }

    case 'swimming-fish': {
      const tail = Math.sin(t * 11) * 14;
      ctx.beginPath();
      ctx.ellipse(6, 0, 34, 18, 0, 0, Math.PI * 2);
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.moveTo(-28, 0);
      ctx.lineTo(-52, -18 + tail);
      ctx.lineTo(-52, 18 + tail);
      ctx.closePath();
      fillAndStroke(softFill, subStroke);
      ctx.beginPath();
      ctx.arc(24, -4, 3.5, 0, Math.PI * 2);
      fillAndStroke(warmHighlight, mainStroke);
      return true;
    }

    case 'jumping-cat': {
      const hop = Math.abs(Math.sin(t * 7)) * 16;
      ctx.save();
      ctx.translate(0, -hop);
      ctx.beginPath();
      ctx.ellipse(-4, 4, 26, 15, 0, 0, Math.PI * 2);
      fillAndStroke(primaryFill, mainStroke);
      // Cat head with pointed triangle ears & whiskers
      ctx.beginPath();
      ctx.arc(24, -10, 14, 0, Math.PI * 2);
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.moveTo(14, -20);
      ctx.lineTo(18, -34);
      ctx.lineTo(24, -22);
      ctx.moveTo(26, -22);
      ctx.lineTo(32, -34);
      ctx.lineTo(36, -18);
      fillAndStroke(softFill, mainStroke);
      // Upright curved cat tail
      ctx.strokeStyle = mainStroke;
      ctx.beginPath();
      ctx.moveTo(-30, 0);
      ctx.quadraticCurveTo(-48, -24, -36, -38);
      ctx.moveTo(-18, 16);
      ctx.lineTo(-26, 40);
      ctx.moveTo(14, 16);
      ctx.lineTo(24, 40);
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'walking-dog': {
      const wag = Math.sin(t * 16) * 10;
      ctx.beginPath();
      ctx.roundRect(-30, -8, 52, 24, 10);
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.arc(26, -16, 15, 0, Math.PI * 2);
      fillAndStroke(primaryFill, mainStroke);
      // Floppy ear & wagging tail
      ctx.beginPath();
      ctx.ellipse(20, -14, 6, 12, 0.2, 0, Math.PI * 2);
      fillAndStroke(softFill, subStroke);
      ctx.strokeStyle = mainStroke;
      ctx.beginPath();
      ctx.moveTo(-30, -4);
      ctx.lineTo(-46, -20 + wag);
      ctx.moveTo(-20, 16);
      ctx.lineTo(-20 + swing * 0.6, 42);
      ctx.moveTo(14, 16);
      ctx.lineTo(14 - swing * 0.6, 42);
      ctx.stroke();
      return true;
    }

    case 'hopping-rabbit': {
      const hop = Math.abs(Math.sin(t * 7)) * 20;
      ctx.save();
      ctx.translate(0, -hop);
      ctx.beginPath();
      ctx.ellipse(-4, 10, 22, 16, -0.2, 0, Math.PI * 2);
      ctx.arc(16, -6, 13, 0, Math.PI * 2);
      fillAndStroke(primaryFill, mainStroke);
      // Tall bunny ears
      ctx.beginPath();
      ctx.ellipse(12, -32, 5, 16, -0.15, 0, Math.PI * 2);
      ctx.ellipse(20, -32, 5, 16, 0.15, 0, Math.PI * 2);
      fillAndStroke(softFill, subStroke);
      // Fluffy cotton tail
      ctx.beginPath();
      ctx.arc(-28, 12, 7, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#F8FAFC' : 'transparent', mainStroke);
      ctx.restore();
      return true;
    }

    case 'galloping-horse': {
      const stride = Math.sin(t * 11) * 22;
      ctx.beginPath();
      ctx.roundRect(-34, -12, 62, 26, 12);
      fillAndStroke(primaryFill, mainStroke);
      // Long horse neck & snout
      ctx.beginPath();
      ctx.moveTo(18, -8);
      ctx.lineTo(34, -38);
      ctx.lineTo(50, -30);
      ctx.lineTo(46, -20);
      ctx.lineTo(28, 4);
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      ctx.strokeStyle = mainStroke;
      ctx.beginPath();
      ctx.moveTo(-34, -6);
      ctx.quadraticCurveTo(-54, 4, -50, 24);
      ctx.moveTo(-24, 14);
      ctx.lineTo(-24 - stride, 48);
      ctx.moveTo(20, 14);
      ctx.lineTo(20 + stride, 48);
      ctx.stroke();
      return true;
    }

    case 'climbing-monkey': {
      const swingAngle = Math.sin(t * 5) * 0.25;
      ctx.save();
      ctx.rotate(swingAngle);
      ctx.beginPath();
      ctx.arc(0, -28, 15, 0, Math.PI * 2);
      // Big round monkey ears
      ctx.arc(-18, -28, 6, 0, Math.PI * 2);
      ctx.arc(18, -28, 6, 0, Math.PI * 2);
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.ellipse(0, 4, 14, 20, 0, 0, Math.PI * 2);
      fillAndStroke(softFill, mainStroke);
      // Curled prehensile monkey tail
      ctx.strokeStyle = subStroke;
      ctx.beginPath();
      ctx.moveTo(0, 24);
      ctx.bezierCurveTo(28, 34, 38, 4, 20, 2);
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'crawling-turtle': {
      // Domed hexagonal tortoise shell + head + short legs
      ctx.beginPath();
      ctx.arc(0, 12, 36, Math.PI, 0);
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      // Shell pattern
      ctx.strokeStyle = subStroke;
      ctx.beginPath();
      ctx.arc(0, 12, 22, Math.PI, 0);
      ctx.stroke();
      // Poking turtle head
      ctx.beginPath();
      ctx.arc(44, 6, 10, 0, Math.PI * 2);
      fillAndStroke(softFill, mainStroke);
      const step = Math.sin(t * 6) * 6;
      ctx.strokeStyle = mainStroke;
      ctx.lineWidth = strokeWidth + 2;
      ctx.beginPath();
      ctx.moveTo(-22, 12);
      ctx.lineTo(-22 + step, 28);
      ctx.moveTo(22, 12);
      ctx.lineTo(22 - step, 28);
      ctx.stroke();
      return true;
    }

    case 'slithering-snake': {
      // Undulating sine wave serpent body + head + forked tongue
      ctx.strokeStyle = primaryFill !== 'transparent' ? subStroke : mainStroke;
      ctx.lineWidth = strokeWidth + 6;
      ctx.beginPath();
      for (let x = -54; x <= 38; x += 6) {
        const y = Math.sin(x * 0.1 - t * 8) * 16;
        if (x === -54) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.lineWidth = strokeWidth;
      const headY = Math.sin(38 * 0.1 - t * 8) * 16;
      ctx.beginPath();
      ctx.arc(42, headY, 10, 0, Math.PI * 2);
      fillAndStroke(primaryFill, mainStroke);
      // Flickering red tongue
      ctx.strokeStyle = '#EF4444';
      ctx.beginPath();
      ctx.moveTo(52, headY);
      ctx.lineTo(64, headY - 4);
      ctx.moveTo(58, headY - 2);
      ctx.lineTo(64, headY + 4);
      ctx.stroke();
      return true;
    }

    case 'flying-eagle': {
      const span = Math.sin(t * 8) * 32;
      // Wide majestic wingspan with finger feathers
      ctx.beginPath();
      ctx.moveTo(0, 8);
      ctx.quadraticCurveTo(-28, -span, -62, -span * 0.8);
      ctx.lineTo(-48, 8 - span * 0.3);
      ctx.lineTo(0, 18);
      ctx.lineTo(48, 8 - span * 0.3);
      ctx.lineTo(62, -span * 0.8);
      ctx.quadraticCurveTo(28, -span, 0, 8);
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      // White bald eagle head & hooked beak
      ctx.beginPath();
      ctx.arc(0, -6, 10, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#F8FAFC' : 'transparent', mainStroke);
      return true;
    }

    case 'swimming-duck': {
      const bobY = Math.sin(t * 5) * 3;
      ctx.save();
      ctx.translate(0, bobY);
      ctx.beginPath();
      ctx.ellipse(-6, 10, 28, 16, 0, 0, Math.PI * 2);
      ctx.arc(18, -12, 13, 0, Math.PI * 2);
      fillAndStroke(primaryFill, mainStroke);
      // Orange duck bill
      ctx.beginPath();
      ctx.ellipse(34, -10, 9, 4, 0, 0, Math.PI * 2);
      fillAndStroke(warmHighlight, subStroke);
      ctx.restore();
      return true;
    }

    case 'jumping-frog': {
      const jump = Math.abs(Math.sin(t * 6)) * 22;
      ctx.save();
      ctx.translate(0, -jump);
      ctx.beginPath();
      ctx.ellipse(0, 6, 26, 18, 0, 0, Math.PI * 2);
      fillAndStroke(primaryFill, mainStroke);
      // Two bulging top frog eyes
      ctx.beginPath();
      ctx.arc(-12, -12, 8, 0, Math.PI * 2);
      ctx.arc(12, -12, 8, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#F8FAFC' : 'transparent', mainStroke);
      ctx.restore();
      return true;
    }

    case 'walking-cow': {
      ctx.beginPath();
      ctx.roundRect(-38, -14, 66, 34, 8);
      fillAndStroke(primaryFill, mainStroke);
      // Cow head with horns
      ctx.beginPath();
      ctx.roundRect(24, -24, 24, 24, 6);
      fillAndStroke(softFill, mainStroke);
      ctx.strokeStyle = warmHighlight;
      ctx.beginPath();
      ctx.moveTo(28, -24);
      ctx.lineTo(24, -36);
      ctx.moveTo(42, -24);
      ctx.lineTo(46, -36);
      ctx.stroke();
      ctx.strokeStyle = mainStroke;
      ctx.beginPath();
      ctx.moveTo(-26, 20);
      ctx.lineTo(-26 + swing * 0.5, 48);
      ctx.moveTo(14, 20);
      ctx.lineTo(14 - swing * 0.5, 48);
      ctx.stroke();
      return true;
    }

    case 'grazing-sheep': {
      // Fluffy scalloped wool cloud body + dark head
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        ctx.arc(Math.cos(a) * 20, Math.sin(a) * 14, 14, 0, Math.PI * 2);
      }
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.arc(32, -4 + Math.sin(t * 4) * 6, 12, 0, Math.PI * 2);
      fillAndStroke('#1E293B', subStroke);
      ctx.strokeStyle = mainStroke;
      ctx.beginPath();
      ctx.moveTo(-16, 22);
      ctx.lineTo(-16, 46);
      ctx.moveTo(12, 22);
      ctx.lineTo(12, 46);
      ctx.stroke();
      return true;
    }

    case 'roaming-lion': {
      ctx.beginPath();
      ctx.roundRect(-36, -8, 56, 26, 10);
      fillAndStroke(primaryFill, mainStroke);
      // Large shaggy lion mane ring around head
      ctx.beginPath();
      ctx.arc(26, -12, 24, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#B45309' : 'transparent', subStroke);
      ctx.beginPath();
      ctx.arc(26, -12, 14, 0, Math.PI * 2);
      fillAndStroke(primaryFill, mainStroke);
      ctx.strokeStyle = mainStroke;
      ctx.beginPath();
      ctx.moveTo(-24, 18);
      ctx.lineTo(-24 + swing * 0.6, 46);
      ctx.moveTo(14, 18);
      ctx.lineTo(14 - swing * 0.6, 46);
      ctx.stroke();
      return true;
    }

    case 'walking-elephant': {
      // Massive rounded body + big floppy ear + swinging curved trunk
      ctx.beginPath();
      ctx.roundRect(-44, -22, 68, 44, 18);
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.arc(28, -8, 20, 0, Math.PI * 2);
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.ellipse(16, -8, 12, 18, 0, 0, Math.PI * 2);
      fillAndStroke(softFill, subStroke);
      // Swinging trunk
      const trunkSwing = Math.sin(t * 5) * 12;
      ctx.strokeStyle = mainStroke;
      ctx.lineWidth = strokeWidth + 3;
      ctx.beginPath();
      ctx.moveTo(46, -4);
      ctx.quadraticCurveTo(58, 22, 48 + trunkSwing, 34);
      ctx.stroke();
      ctx.lineWidth = strokeWidth;
      ctx.beginPath();
      ctx.rect(-34, 22, 12, 24);
      ctx.rect(6, 22, 12, 24);
      fillAndStroke(primaryFill, mainStroke);
      return true;
    }

    case 'flying-butterfly': {
      const wingScale = 0.4 + Math.abs(Math.sin(t * 12)) * 0.6;
      ctx.save();
      ctx.scale(wingScale, 1);
      // 4 Symmetrical butterfly wings
      ctx.beginPath();
      ctx.ellipse(-22, -16, 22, 18, -0.3, 0, Math.PI * 2);
      ctx.ellipse(22, -16, 22, 18, 0.3, 0, Math.PI * 2);
      ctx.ellipse(-16, 16, 16, 14, 0.3, 0, Math.PI * 2);
      ctx.ellipse(16, 16, 16, 14, -0.3, 0, Math.PI * 2);
      fillAndStroke(primaryFill, mainStroke);
      ctx.restore();
      // Center body & antennae
      ctx.strokeStyle = subStroke;
      ctx.beginPath();
      ctx.moveTo(0, -28);
      ctx.lineTo(0, 28);
      ctx.moveTo(0, -28);
      ctx.lineTo(-10, -42);
      ctx.moveTo(0, -28);
      ctx.lineTo(10, -42);
      ctx.stroke();
      return true;
    }

    case 'crawling-ant': {
      // 3-segment insect body (head, thorax, abdomen) + 6 moving legs
      ctx.beginPath();
      ctx.arc(-28, 4, 14, 0, Math.PI * 2);
      ctx.arc(0, 4, 10, 0, Math.PI * 2);
      ctx.arc(24, 2, 11, 0, Math.PI * 2);
      fillAndStroke(primaryFill, mainStroke);
      ctx.strokeStyle = subStroke;
      for (let i = -1; i <= 1; i++) {
        const s = Math.sin(t * 14 + i) * 6;
        ctx.beginPath();
        ctx.moveTo(i * 12, 10);
        ctx.lineTo(i * 14 + s, 32);
        ctx.stroke();
      }
      return true;
    }

    case 'buzzing-bee': {
      ctx.beginPath();
      ctx.ellipse(0, 4, 28, 18, 0, 0, Math.PI * 2);
      fillAndStroke(warmHighlight, mainStroke);
      // Black bee stripes
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = strokeWidth + 3;
      ctx.beginPath();
      ctx.moveTo(-10, -12);
      ctx.lineTo(-10, 20);
      ctx.moveTo(6, -12);
      ctx.lineTo(6, 20);
      ctx.stroke();
      ctx.lineWidth = strokeWidth;
      // Fluttering translucent wings on top
      const wingH = 14 + Math.sin(t * 35) * 8;
      ctx.beginPath();
      ctx.ellipse(-6, -14, 10, wingH, -0.3, 0, Math.PI * 2);
      ctx.ellipse(8, -14, 10, wingH, 0.3, 0, Math.PI * 2);
      fillAndStroke(glassFill, subStroke);
      return true;
    }

    case 'spider-weaver': {
      const dropY = Math.sin(t * 3) * 18;
      // Vertical silk thread
      ctx.strokeStyle = subStroke;
      ctx.beginPath();
      ctx.moveTo(0, -56);
      ctx.lineTo(0, dropY);
      ctx.stroke();
      ctx.save();
      ctx.translate(0, dropY);
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      fillAndStroke(primaryFill, mainStroke);
      // 8 Curved spider legs
      ctx.strokeStyle = mainStroke;
      for (let i = -2; i <= 1; i++) {
        const y = i * 6;
        ctx.beginPath();
        ctx.moveTo(-12, y);
        ctx.lineTo(-28, y - 6);
        ctx.lineTo(-34, y + 10);
        ctx.moveTo(12, y);
        ctx.lineTo(28, y - 6);
        ctx.lineTo(34, y + 10);
        ctx.stroke();
      }
      ctx.restore();
      return true;
    }

    case 'walking-robot': {
      ctx.save();
      ctx.translate(0, -bob);
      // Antenna + Square metallic robot head + glowing eyes
      ctx.strokeStyle = subStroke;
      ctx.beginPath();
      ctx.moveTo(0, -54);
      ctx.lineTo(0, -66);
      ctx.arc(0, -68, 4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(-18, -54, 36, 26, 4);
      ctx.roundRect(-22, -24, 44, 38, 4);
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.arc(-8, -42, 4, 0, Math.PI * 2);
      ctx.arc(8, -42, 4, 0, Math.PI * 2);
      fillAndStroke(warmHighlight, subStroke);
      ctx.strokeStyle = mainStroke;
      ctx.beginPath();
      ctx.moveTo(-10, 14);
      ctx.lineTo(-10 + swing * 0.5, 48);
      ctx.moveTo(10, 14);
      ctx.lineTo(10 - swing * 0.5, 48);
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'hovering-droid': {
      // Domed R2/BB spherical hover droid with thruster glow below
      ctx.save();
      ctx.translate(0, Math.sin(t * 5) * 6);
      ctx.beginPath();
      ctx.arc(0, -14, 24, Math.PI, 0);
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.arc(0, 10, 26, 0, Math.PI * 2);
      fillAndStroke(softFill, mainStroke);
      ctx.beginPath();
      ctx.arc(0, -24, 6, 0, Math.PI * 2);
      fillAndStroke(warmHighlight, subStroke);
      ctx.restore();
      return true;
    }

    case 'floating-alien': {
      // Classic pear-shaped extraterrestrial head with large almond eyes + 3-finger wave
      ctx.save();
      ctx.translate(0, Math.sin(t * 4) * 6);
      ctx.beginPath();
      ctx.ellipse(0, -24, 22, 26, 0, 0, Math.PI * 2);
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.ellipse(-9, -22, 6, 10, -0.3, 0, Math.PI * 2);
      ctx.ellipse(9, -22, 6, 10, 0.3, 0, Math.PI * 2);
      fillAndStroke('#0F172A', subStroke);
      ctx.strokeStyle = mainStroke;
      ctx.beginPath();
      ctx.moveTo(0, 2);
      ctx.lineTo(0, 36);
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'magic-wizard': {
      // Tall pointed wizard hat + beard + glowing magic staff
      ctx.beginPath();
      ctx.moveTo(-22, -32);
      ctx.lineTo(0, -68);
      ctx.lineTo(22, -32);
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.arc(0, -22, 13, 0, Math.PI * 2);
      fillAndStroke(softFill, mainStroke);
      // Wizard robe triangle
      ctx.beginPath();
      ctx.moveTo(0, -8);
      ctx.lineTo(-24, 48);
      ctx.lineTo(24, 48);
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      // Magic wand with pulsing star orb
      ctx.strokeStyle = warmHighlight;
      ctx.beginPath();
      ctx.moveTo(28, 48);
      ctx.lineTo(34, -24);
      ctx.arc(34, -30, 6 + Math.sin(t * 10) * 3, 0, Math.PI * 2);
      ctx.stroke();
      return true;
    }

    case 'flying-witch': {
      ctx.save();
      ctx.translate(0, Math.sin(t * 4) * 6);
      // Horizontal broomstick with straw bristles on left
      ctx.strokeStyle = warmHighlight;
      ctx.lineWidth = strokeWidth + 1.5;
      ctx.beginPath();
      ctx.moveTo(-42, 14);
      ctx.lineTo(48, 14);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-42, 14);
      ctx.lineTo(-64, 4);
      ctx.lineTo(-64, 24);
      ctx.closePath();
      fillAndStroke(warmHighlight, mainStroke);
      // Witch silhouette with pointed hat sitting on broom
      ctx.beginPath();
      ctx.arc(4, -22, 12, 0, Math.PI * 2);
      ctx.moveTo(-12, -32);
      ctx.lineTo(4, -56);
      ctx.lineTo(20, -32);
      fillAndStroke(primaryFill, mainStroke);
      ctx.restore();
      return true;
    }

    case 'cartoon-monster': {
      const bounceM = Math.abs(Math.sin(t * 6)) * 10;
      ctx.save();
      ctx.translate(0, -bounceM);
      // Cute horned monster with one big cyclops eye & toothy smile
      ctx.beginPath();
      ctx.roundRect(-30, -28, 60, 56, 22);
      fillAndStroke(primaryFill, mainStroke);
      // Horns
      ctx.beginPath();
      ctx.moveTo(-22, -26);
      ctx.lineTo(-34, -46);
      ctx.lineTo(-10, -28);
      ctx.moveTo(22, -26);
      ctx.lineTo(34, -46);
      ctx.lineTo(10, -28);
      fillAndStroke(warmHighlight, mainStroke);
      // Cyclops eye
      ctx.beginPath();
      ctx.arc(0, -8, 12, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#F8FAFC' : 'transparent', mainStroke);
      ctx.beginPath();
      ctx.arc(0, -8, 5, 0, Math.PI * 2);
      fillAndStroke('#0F172A', subStroke);
      ctx.restore();
      return true;
    }

    case 'ninja-running': {
      ctx.save();
      ctx.rotate(0.28);
      drawLimbLine(-2, 10, -swing * 1.2, 46, pantsTone, 8);
      drawLimbLine(2, 10, swing * 1.2, 46, pantsTone, 8);
      ctx.beginPath();
      ctx.roundRect(-10, -24, 20, 34, 6);
      fillAndStroke(pantsTone, mainStroke);
      // Trailing ninja headband ribbons
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-14, -40);
      ctx.quadraticCurveTo(-36, -46 + Math.sin(t * 15) * 8, -48, -34);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -38, 13.5, 0, Math.PI * 2);
      fillAndStroke(pantsTone, mainStroke);
      // Ninja eye slit
      ctx.fillStyle = skinTone;
      ctx.fillRect(-9, -41, 18, 6);
      ctx.restore();
      return true;
    }

    case 'samurai-warrior': {
      drawLimbLine(-6, 14, -10, 48, pantsTone, 8);
      drawLimbLine(6, 14, 10, 48, pantsTone, 8);
      ctx.beginPath();
      ctx.roundRect(-14, -22, 28, 38, 4);
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.arc(0, -36, 13.5, 0, Math.PI * 2);
      fillAndStroke(skinTone, mainStroke);
      drawFaceDetails(0, -36);
      ctx.strokeStyle = warmHighlight;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-16, -48);
      ctx.lineTo(0, -40);
      ctx.lineTo(16, -48);
      ctx.stroke();
      // Swinging curved katana sword
      const slash = Math.sin(t * 6) * 0.6;
      ctx.save();
      ctx.translate(14, -10);
      ctx.rotate(slash);
      ctx.strokeStyle = subStroke;
      ctx.lineWidth = strokeWidth + 1.5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(28, -18, 46, -38);
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'karate-fighter': {
      const kickY = -12 + Math.sin(t * 10) * 14;
      drawLimbLine(-8, 10, -12, 50, isColorFilled ? '#F1F5F9' : 'transparent', 8);
      drawLimbLine(-4, 10, 38, kickY, isColorFilled ? '#F1F5F9' : 'transparent', 8);
      ctx.beginPath();
      ctx.roundRect(-18, -24, 20, 34, 6);
      fillAndStroke(isColorFilled ? '#F8FAFC' : 'transparent', mainStroke);
      ctx.beginPath();
      ctx.arc(-8, -38, 13, 0, Math.PI * 2);
      fillAndStroke(skinTone, mainStroke);
      drawFaceDetails(-8, -38);
      return true;
    }

    case 'ice-skater': {
      ctx.save();
      ctx.translate(Math.sin(t * 4) * 8, 0);
      drawLimbLine(-4, 10, -4, 46, skinTone, 7);
      drawLimbLine(-4, 10, -44, 2, skinTone, 7);
      drawLimbLine(4, -22, -4, 10, primaryFill, 12);
      ctx.beginPath();
      ctx.arc(8, -38, 13, 0, Math.PI * 2);
      fillAndStroke(skinTone, mainStroke);
      drawFaceDetails(8, -38);
      ctx.strokeStyle = subStroke;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-14, 48);
      ctx.lineTo(10, 48);
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'surfer-wave': {
      const rock = Math.sin(t * 5) * 0.12;
      ctx.save();
      ctx.rotate(rock);
      ctx.beginPath();
      ctx.ellipse(0, 28, 44, 7, 0, 0, Math.PI * 2);
      fillAndStroke(warmHighlight, mainStroke);
      drawLimbLine(0, 6, -16, 24, pantsTone, 7.5);
      drawLimbLine(0, 6, 16, 24, pantsTone, 7.5);
      drawLimbLine(-28, -10, 28, -10, skinTone, 6.5);
      drawLimbLine(0, -20, 0, 6, primaryFill, 13);
      ctx.beginPath();
      ctx.arc(0, -32, 12.5, 0, Math.PI * 2);
      fillAndStroke(skinTone, mainStroke);
      drawFaceDetails(0, -32);
      ctx.restore();
      return true;
    }

    case 'soccer-player': {
      const kick = Math.abs(Math.sin(t * 8)) * 26;
      drawLimbLine(-12, 8, -12, 48, pantsTone, 7.5);
      drawLimbLine(-4, 8, 12 + kick * 0.5, 42 - kick * 0.6, pantsTone, 7.5);
      ctx.beginPath();
      ctx.roundRect(-18, -26, 20, 34, 6);
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.arc(-8, -40, 13, 0, Math.PI * 2);
      fillAndStroke(skinTone, mainStroke);
      drawFaceDetails(-8, -40);
      // Kicked soccer ball
      ctx.beginPath();
      ctx.arc(24 + kick, 38 - kick * 0.8, 10, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#F8FAFC' : 'transparent', subStroke);
      return true;
    }

    case 'basketball-player': {
      drawLimbLine(-14, 10, -14, 48, pantsTone, 7.5);
      drawLimbLine(-6, 10, -4, 48, pantsTone, 7.5);
      ctx.beginPath();
      ctx.roundRect(-20, -26, 20, 36, 6);
      fillAndStroke(primaryFill, mainStroke);
      drawLimbLine(-2, -16, 20, 4, skinTone, 6.5);
      ctx.beginPath();
      ctx.arc(-10, -40, 13, 0, Math.PI * 2);
      fillAndStroke(skinTone, mainStroke);
      drawFaceDetails(-10, -40);
      // Bouncing basketball under hand
      const ballY = 14 + Math.abs(Math.sin(t * 10)) * 28;
      ctx.beginPath();
      ctx.arc(22, ballY, 11, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#F97316' : 'transparent', mainStroke);
      return true;
    }

    case 'tennis-player': {
      drawLimbLine(-12, 10, -14, 48, pantsTone, 7.5);
      drawLimbLine(-4, 10, 2, 48, pantsTone, 7.5);
      ctx.beginPath();
      ctx.roundRect(-18, -24, 20, 34, 6);
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.arc(-8, -38, 13, 0, Math.PI * 2);
      fillAndStroke(skinTone, mainStroke);
      drawFaceDetails(-8, -38);
      // Swinging tennis racket
      const swingR = Math.sin(t * 8) * 0.6;
      ctx.save();
      ctx.translate(4, -12);
      ctx.rotate(swingR);
      ctx.strokeStyle = subStroke;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(20, -10);
      ctx.ellipse(32, -16, 14, 10, -0.4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'swimmer-diving': {
      const armY = Math.sin(t * 10) * 20;
      drawLimbLine(20, 0, -36, 6, primaryFill, 11);
      drawLimbLine(14, 0, 36, -6 + armY, skinTone, 6.5);
      ctx.beginPath();
      ctx.arc(32, -4, 11.5, 0, Math.PI * 2);
      fillAndStroke(skinTone, mainStroke);
      ctx.lineWidth = strokeWidth;
      ctx.strokeStyle = subStroke;
      ctx.beginPath();
      ctx.moveTo(-60, 18);
      ctx.quadraticCurveTo(0, 10, 60, 18);
      ctx.stroke();
      return true;
    }

    case 'weightlifter': {
      const liftY = -44 - Math.abs(Math.sin(t * 4)) * 18;
      drawLimbLine(-8, 22, -12, 48, pantsTone, 8);
      drawLimbLine(8, 22, 12, 48, pantsTone, 8);
      drawLimbLine(-14, -4, -24, liftY, skinTone, 6.5);
      drawLimbLine(14, -4, 24, liftY, skinTone, 6.5);
      ctx.beginPath();
      ctx.roundRect(-14, -10, 28, 34, 6);
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.arc(0, -24, 13, 0, Math.PI * 2);
      fillAndStroke(skinTone, mainStroke);
      drawFaceDetails(0, -24);
      // Barbell overhead
      ctx.strokeStyle = mainStroke;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-54, liftY);
      ctx.lineTo(54, liftY);
      ctx.stroke();
      ctx.beginPath();
      ctx.rect(-50, liftY - 14, 10, 28);
      ctx.rect(40, liftY - 14, 10, 28);
      fillAndStroke(primaryFill, subStroke);
      return true;
    }

    case 'boxer-punching': {
      drawLimbLine(-14, 14, -16, 48, pantsTone, 8);
      drawLimbLine(-4, 14, 4, 48, pantsTone, 8);
      ctx.beginPath();
      ctx.roundRect(-20, -22, 22, 36, 6);
      fillAndStroke(primaryFill, mainStroke);
      const jab = Math.abs(Math.sin(t * 14)) * 28;
      drawLimbLine(0, -14, 18 + jab, -14, skinTone, 6.5);
      ctx.beginPath();
      ctx.arc(-8, -36, 13, 0, Math.PI * 2);
      fillAndStroke(skinTone, mainStroke);
      drawFaceDetails(-8, -36);
      ctx.beginPath();
      ctx.arc(24 + jab, -14, 10, 0, Math.PI * 2);
      fillAndStroke('#EF4444', mainStroke);
      return true;
    }

    case 'thick-white-stickman': {
      // Slightly thick / chubby white stickman with crisp dark vector outline and lively walk/wave motion
      const whiteCol = isOutlineOnly ? 'transparent' : primaryFill || '#FFFFFF';
      const legSwing = Math.sin(t * 7) * 16;
      const armWave = Math.sin(t * 7) * 14;
      const bounceY = Math.abs(Math.cos(t * 7)) * 3.5;

      ctx.save();
      ctx.translate(0, -bounceY);

      // Thick rounded back arm & back leg
      drawLimbLine(-8, -16, -28, 4 + armWave, whiteCol, 12.5);
      drawLimbLine(-7, 16, -14 - legSwing, 48, whiteCol, 14);

      // Chubby thick rounded stickman torso
      ctx.beginPath();
      ctx.roundRect(-13, -24, 26, 44, 13);
      fillAndStroke(whiteCol, mainStroke);

      // Thick rounded front leg & front arm
      drawLimbLine(7, 16, 14 + legSwing, 48, whiteCol, 14);
      drawLimbLine(8, -16, 30, -2 - armWave, whiteCol, 12.5);

      // Big round thick stickman head
      ctx.beginPath();
      ctx.arc(0, -40, 17.5, 0, Math.PI * 2);
      fillAndStroke(whiteCol, mainStroke);

      // Expressive eyes & friendly mouth
      ctx.fillStyle = isOutlineOnly ? mainStroke : '#0F172A';
      ctx.beginPath();
      ctx.arc(-5.5, -42, 2.3, 0, Math.PI * 2);
      ctx.arc(5.5, -42, 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = isOutlineOnly ? mainStroke : '#0F172A';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, -35, 5.5, 0.15, Math.PI - 0.15);
      ctx.stroke();

      ctx.restore();
      return true;
    }

    case 'red-ghost': {
      // Spooky floating red ghost with animated wavy hem, eerie red aura, and glowing eyes
      const ghostCol = isOutlineOnly
        ? 'transparent'
        : primaryFill === '#F8FAFC'
          ? '#EF4444'
          : primaryFill;
      const hoverY = Math.sin(t * 4) * 6;
      const tilt = Math.sin(t * 3) * 0.08;

      ctx.save();
      ctx.translate(0, hoverY);
      ctx.rotate(tilt);

      // Subtle eerie red glow behind ghost
      if (isColorFilled) {
        const glow = ctx.createRadialGradient(0, 0, 12, 0, 0, 50);
        glow.addColorStop(0, 'rgba(239, 68, 68, 0.36)');
        glow.addColorStop(1, 'rgba(239, 68, 68, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, 0, 50, 0, Math.PI * 2);
        ctx.fill();
      }

      // Left & Right floating ghostly arms
      const armBob = Math.sin(t * 6) * 8;
      drawLimbLine(-22, -2, -38, -10 + armBob, ghostCol, 11);
      drawLimbLine(22, -2, 38, -10 - armBob, ghostCol, 11);

      // Main domed ghost body + animated wavy bottom scallops
      ctx.beginPath();
      ctx.arc(0, -14, 27, Math.PI, 0);
      ctx.lineTo(29, 28);
      const waves = 4;
      for (let i = waves; i >= 0; i--) {
        const wx = -29 + (i / waves) * 58;
        const nextWx = -29 + ((i - 1) / waves) * 58;
        const midX = (wx + nextWx) / 2;
        const waveDepth = 8 + Math.sin(t * 8 + i * 1.4) * 4;
        if (i > 0) {
          ctx.quadraticCurveTo(midX, 28 + (i % 2 === 0 ? waveDepth : -waveDepth * 0.5), nextWx, 28);
        }
      }
      ctx.closePath();
      fillAndStroke(ghostCol, mainStroke);

      // Spooky glowing eyes
      for (const ex of [-9, 9]) {
        ctx.beginPath();
        ctx.ellipse(ex, -16, 5.2, 6.8, 0, 0, Math.PI * 2);
        fillAndStroke(isColorFilled ? '#FEF08A' : 'transparent', mainStroke);
        ctx.fillStyle = isOutlineOnly ? mainStroke : '#0F172A';
        ctx.beginPath();
        ctx.arc(ex, -15, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Classic ghostly "O" mouth
      ctx.beginPath();
      ctx.ellipse(0, -1, 5.5, 7.5 + Math.sin(t * 6) * 1.2, 0, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#450A0A' : 'transparent', mainStroke);

      ctx.restore();
      return true;
    }

    default:
      return false;
  }
}
