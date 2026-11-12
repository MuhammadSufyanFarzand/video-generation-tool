import { posMod, RenderParams } from './helpers';

export function renderCharacterObject(objectId: string, p: RenderParams): boolean {
  const {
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
    fillAndStroke,
  } = p;

  const swing = Math.sin(t * 8) * 22;
  const bob = Math.abs(Math.cos(t * 8)) * 4;

  switch (objectId) {
    case 'walker-character': {
      ctx.save();
      ctx.translate(0, -bob);
      ctx.beginPath();
      ctx.arc(0, -42, 14, 0, Math.PI * 2);
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.roundRect(-10, -28, 20, 38, 8);
      fillAndStroke(softFill, mainStroke);
      ctx.strokeStyle = subStroke;
      ctx.beginPath();
      ctx.moveTo(0, -20);
      ctx.lineTo(swing, 4);
      ctx.moveTo(0, -20);
      ctx.lineTo(-swing, 4);
      ctx.stroke();
      ctx.strokeStyle = mainStroke;
      ctx.beginPath();
      ctx.moveTo(-3, 10);
      ctx.lineTo(swing, 50);
      ctx.moveTo(3, 10);
      ctx.lineTo(-swing, 50);
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'runner-character': {
      const fast = Math.sin(t * 14) * 28;
      ctx.save();
      ctx.translate(0, -Math.abs(Math.cos(t * 14)) * 6);
      ctx.rotate(0.22);
      ctx.beginPath();
      ctx.arc(4, -42, 13, 0, Math.PI * 2);
      fillAndStroke(primaryFill, mainStroke);
      // Flowing ponytail
      ctx.strokeStyle = subStroke;
      ctx.beginPath();
      ctx.moveTo(-8, -44);
      ctx.quadraticCurveTo(-24, -48, -28, -34);
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(-8, -28, 16, 36, 7);
      fillAndStroke(softFill, mainStroke);
      ctx.beginPath();
      ctx.moveTo(0, -18);
      ctx.lineTo(fast, 0);
      ctx.moveTo(0, -18);
      ctx.lineTo(-fast, 0);
      ctx.moveTo(-2, 8);
      ctx.lineTo(fast * 1.15, 48);
      ctx.moveTo(2, 8);
      ctx.lineTo(-fast * 1.15, 48);
      ctx.strokeStyle = mainStroke;
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'sitting-student': {
      // Student sitting on chair at desk reading book
      ctx.strokeStyle = mainStroke;
      ctx.beginPath();
      ctx.moveTo(-36, 48);
      ctx.lineTo(-36, 12);
      ctx.lineTo(-10, 12);
      ctx.lineTo(-10, 48);
      ctx.moveTo(10, 48);
      ctx.lineTo(10, 0);
      ctx.lineTo(44, 0);
      ctx.stroke();
      // Head nodding while reading
      ctx.beginPath();
      ctx.arc(-22, -28 + Math.sin(t * 4) * 2, 13, 0, Math.PI * 2);
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.roundRect(-32, -14, 18, 26, 6);
      fillAndStroke(softFill, mainStroke);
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
      ctx.beginPath();
      ctx.arc(0, -30, 14, 0, Math.PI * 2);
      fillAndStroke(primaryFill, mainStroke);
      // Propeller cap on kid's head
      ctx.strokeStyle = warmHighlight;
      ctx.beginPath();
      ctx.moveTo(-12, -46);
      ctx.lineTo(12, -46);
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(-10, -16, 20, 26, 6);
      fillAndStroke(softFill, mainStroke);
      ctx.strokeStyle = mainStroke;
      ctx.beginPath();
      ctx.moveTo(-10, -10);
      ctx.lineTo(-26, -28);
      ctx.moveTo(10, -10);
      ctx.lineTo(26, -28);
      ctx.moveTo(-6, 10);
      ctx.lineTo(-18, 34);
      ctx.moveTo(6, 10);
      ctx.lineTo(18, 34);
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'speaker-character': {
      const wave = Math.sin(t * 9) * 16;
      ctx.beginPath();
      ctx.arc(0, -40, 15, 0, Math.PI * 2);
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.roundRect(-12, -24, 24, 38, 8);
      fillAndStroke(softFill, mainStroke);
      ctx.strokeStyle = subStroke;
      ctx.beginPath();
      ctx.moveTo(-12, -16);
      ctx.lineTo(-28, 6);
      ctx.moveTo(12, -16);
      ctx.lineTo(32, -32 + wave);
      ctx.stroke();
      ctx.strokeStyle = mainStroke;
      ctx.beginPath();
      ctx.moveTo(-6, 14);
      ctx.lineTo(-12, 50);
      ctx.moveTo(6, 14);
      ctx.lineTo(12, 50);
      ctx.stroke();
      return true;
    }

    case 'dancer-character': {
      const sway = Math.sin(t * 7) * 10;
      ctx.save();
      ctx.translate(sway * 0.4, -Math.abs(Math.sin(t * 7)) * 10);
      ctx.beginPath();
      ctx.arc(0, -38, 14, 0, Math.PI * 2);
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.moveTo(0, -24);
      ctx.lineTo(-22, 16);
      ctx.lineTo(22, 16);
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      ctx.strokeStyle = subStroke;
      ctx.beginPath();
      ctx.moveTo(-8, -16);
      ctx.lineTo(-30, -36 + sway);
      ctx.moveTo(8, -16);
      ctx.lineTo(30, -36 - sway);
      ctx.moveTo(-8, 16);
      ctx.lineTo(-16, 48);
      ctx.moveTo(8, 16);
      ctx.lineTo(16, 48);
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'astronaut-floating': {
      ctx.save();
      ctx.rotate(Math.sin(t * 2.5) * 0.18);
      // Large spherical space helmet + visor + backpack suit
      ctx.beginPath();
      ctx.roundRect(-20, -24, 40, 42, 8);
      fillAndStroke(softFill, mainStroke);
      ctx.beginPath();
      ctx.arc(0, -36, 20, 0, Math.PI * 2);
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.roundRect(-12, -44, 24, 14, 6);
      fillAndStroke(glassFill, subStroke);
      ctx.strokeStyle = mainStroke;
      ctx.beginPath();
      ctx.moveTo(-14, -14);
      ctx.lineTo(-34, -24 + Math.sin(t * 4) * 8);
      ctx.moveTo(14, -14);
      ctx.lineTo(34, -24 - Math.sin(t * 4) * 8);
      ctx.moveTo(-8, 18);
      ctx.lineTo(-16, 46);
      ctx.moveTo(8, 18);
      ctx.lineTo(16, 46);
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'scientist-working': {
      ctx.beginPath();
      ctx.arc(-8, -38, 14, 0, Math.PI * 2);
      fillAndStroke(primaryFill, mainStroke);
      // Lab coat
      ctx.beginPath();
      ctx.moveTo(-20, -24);
      ctx.lineTo(4, -24);
      ctx.lineTo(10, 24);
      ctx.lineTo(-24, 24);
      ctx.closePath();
      fillAndStroke(isColorFilled ? '#F8FAFC' : 'transparent', mainStroke);
      // Holding bubbling test flask in extended hand
      ctx.strokeStyle = subStroke;
      ctx.beginPath();
      ctx.moveTo(4, -14);
      ctx.lineTo(28, -10);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(32, -4, 10, 0, Math.PI * 2);
      fillAndStroke(primaryFill, subStroke);
      ctx.beginPath();
      ctx.arc(32, -20 - posMod(t * 2, 1) * 16, 3.5, 0, Math.PI * 2);
      fillAndStroke(warmHighlight, subStroke);
      return true;
    }

    case 'chef-cooking': {
      // Tall puffy chef toque hat + frying pan tossing food
      ctx.beginPath();
      ctx.roundRect(-14, -62, 24, 18, 8);
      fillAndStroke(isColorFilled ? '#F8FAFC' : 'transparent', mainStroke);
      ctx.beginPath();
      ctx.arc(-2, -36, 13, 0, Math.PI * 2);
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.roundRect(-14, -22, 24, 38, 6);
      fillAndStroke(softFill, mainStroke);
      // Frying pan + flipping pancake
      const panTilt = Math.sin(t * 7) * 0.25;
      ctx.save();
      ctx.translate(14, -4);
      ctx.rotate(panTilt);
      ctx.strokeStyle = mainStroke;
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
      // Police peaked cap + badge on chest
      ctx.beginPath();
      ctx.arc(0, -38, 14, 0, Math.PI * 2);
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.moveTo(-16, -48);
      ctx.lineTo(18, -48);
      ctx.lineTo(12, -58);
      ctx.lineTo(-12, -58);
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.roundRect(-12, -24, 24, 38, 6);
      fillAndStroke(primaryFill, mainStroke);
      // Gold badge star
      ctx.beginPath();
      ctx.arc(5, -12, 4, 0, Math.PI * 2);
      fillAndStroke(warmHighlight, subStroke);
      ctx.strokeStyle = mainStroke;
      ctx.beginPath();
      ctx.moveTo(-4, 14);
      ctx.lineTo(swing, 50);
      ctx.moveTo(4, 14);
      ctx.lineTo(-swing, 50);
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'firefighter-running': {
      // Helmet with rear brim + spraying water hose
      ctx.beginPath();
      ctx.arc(0, -38, 14, 0, Math.PI * 2);
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.moveTo(-20, -44);
      ctx.quadraticCurveTo(0, -60, 20, -44);
      fillAndStroke(warmHighlight, mainStroke);
      ctx.beginPath();
      ctx.roundRect(-12, -24, 24, 38, 6);
      fillAndStroke(primaryFill, mainStroke);
      // Water jet spraying from hose nozzle
      ctx.strokeStyle = '#38BDF8';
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
      ctx.beginPath();
      ctx.arc(-6, -40, 13, 0, Math.PI * 2);
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.roundRect(-16, -26, 20, 38, 6);
      fillAndStroke(softFill, mainStroke);
      // Carrying cardboard parcel box in front
      ctx.beginPath();
      ctx.rect(4, -18, 26, 24);
      fillAndStroke(warmHighlight, mainStroke);
      ctx.strokeStyle = mainStroke;
      ctx.beginPath();
      ctx.moveTo(-10, 12);
      ctx.lineTo(-10 + swing, 50);
      ctx.moveTo(-2, 12);
      ctx.lineTo(-2 - swing, 50);
      ctx.stroke();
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
      ctx.beginPath();
      ctx.arc(0, -38, 14, 0, Math.PI * 2);
      fillAndStroke(primaryFill, mainStroke);
      // Trailing ninja headband ribbons + katana on back
      ctx.strokeStyle = '#EF4444';
      ctx.beginPath();
      ctx.moveTo(-14, -40);
      ctx.quadraticCurveTo(-36, -46 + Math.sin(t * 15) * 8, -48, -34);
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(-10, -24, 20, 34, 6);
      fillAndStroke(primaryFill, mainStroke);
      ctx.strokeStyle = mainStroke;
      ctx.beginPath();
      ctx.moveTo(-2, 10);
      ctx.lineTo(swing * 1.2, 46);
      ctx.moveTo(2, 10);
      ctx.lineTo(-swing * 1.2, 46);
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'samurai-warrior': {
      // Kabuto horned helmet + swinging katana blade
      ctx.beginPath();
      ctx.arc(0, -36, 14, 0, Math.PI * 2);
      fillAndStroke(primaryFill, mainStroke);
      ctx.strokeStyle = warmHighlight;
      ctx.beginPath();
      ctx.moveTo(-16, -46);
      ctx.lineTo(0, -38);
      ctx.lineTo(16, -46);
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(-14, -22, 28, 38, 4);
      fillAndStroke(primaryFill, mainStroke);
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
      // High side-kick martial arts pose + black belt
      ctx.beginPath();
      ctx.arc(-8, -38, 13, 0, Math.PI * 2);
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.roundRect(-18, -24, 20, 34, 6);
      fillAndStroke(isColorFilled ? '#F8FAFC' : 'transparent', mainStroke);
      const kickY = -12 + Math.sin(t * 10) * 14;
      ctx.strokeStyle = mainStroke;
      ctx.lineWidth = strokeWidth + 1.5;
      ctx.beginPath();
      ctx.moveTo(-8, 10);
      ctx.lineTo(-12, 50);
      ctx.moveTo(-4, 10);
      ctx.lineTo(38, kickY);
      ctx.stroke();
      return true;
    }

    case 'ice-skater': {
      // Graceful Arabesque glide pose on one skate blade
      ctx.save();
      ctx.translate(Math.sin(t * 4) * 8, 0);
      ctx.beginPath();
      ctx.arc(8, -38, 13, 0, Math.PI * 2);
      fillAndStroke(primaryFill, mainStroke);
      ctx.strokeStyle = mainStroke;
      ctx.beginPath();
      ctx.moveTo(4, -25);
      ctx.lineTo(-4, 10);
      ctx.lineTo(-4, 46);
      // Extended rear leg + skate blade
      ctx.moveTo(-4, 10);
      ctx.lineTo(-44, 2);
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
      // Surfboard + crouched surfer balancing with both arms out
      ctx.beginPath();
      ctx.ellipse(0, 28, 44, 7, 0, 0, Math.PI * 2);
      fillAndStroke(warmHighlight, mainStroke);
      ctx.beginPath();
      ctx.arc(0, -32, 12, 0, Math.PI * 2);
      fillAndStroke(primaryFill, mainStroke);
      ctx.strokeStyle = mainStroke;
      ctx.beginPath();
      ctx.moveTo(0, -20);
      ctx.lineTo(0, 6);
      ctx.lineTo(-16, 24);
      ctx.moveTo(0, 6);
      ctx.lineTo(16, 24);
      ctx.moveTo(-28, -10);
      ctx.lineTo(28, -10);
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'soccer-player': {
      ctx.beginPath();
      ctx.arc(-8, -40, 13, 0, Math.PI * 2);
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.roundRect(-18, -26, 20, 34, 6);
      fillAndStroke(primaryFill, mainStroke);
      const kick = Math.abs(Math.sin(t * 8)) * 26;
      ctx.strokeStyle = mainStroke;
      ctx.beginPath();
      ctx.moveTo(-12, 8);
      ctx.lineTo(-12, 48);
      ctx.moveTo(-4, 8);
      ctx.lineTo(12 + kick * 0.5, 42 - kick * 0.6);
      ctx.stroke();
      // Kicked soccer ball
      ctx.beginPath();
      ctx.arc(24 + kick, 38 - kick * 0.8, 10, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#F8FAFC' : 'transparent', subStroke);
      return true;
    }

    case 'basketball-player': {
      ctx.beginPath();
      ctx.arc(-10, -40, 13, 0, Math.PI * 2);
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.roundRect(-20, -26, 20, 36, 6);
      fillAndStroke(primaryFill, mainStroke);
      // Bouncing basketball under hand
      const ballY = 14 + Math.abs(Math.sin(t * 10)) * 28;
      ctx.beginPath();
      ctx.arc(22, ballY, 11, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#F97316' : 'transparent', mainStroke);
      return true;
    }

    case 'tennis-player': {
      ctx.beginPath();
      ctx.arc(-8, -38, 13, 0, Math.PI * 2);
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.roundRect(-18, -24, 20, 34, 6);
      fillAndStroke(softFill, mainStroke);
      // Swinging tennis racket
      const swingR = Math.sin(t * 8) * 0.6;
      ctx.save();
      ctx.translate(4, -12);
      ctx.rotate(swingR);
      ctx.strokeStyle = subStroke;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(20, -10);
      ctx.ellipse(32, -16, 14, 10, -0.4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'swimmer-diving': {
      // Horizontal freestyle swimmer + water wave below
      ctx.beginPath();
      ctx.arc(32, -4, 11, 0, Math.PI * 2);
      fillAndStroke(primaryFill, mainStroke);
      ctx.strokeStyle = mainStroke;
      ctx.lineWidth = strokeWidth + 2;
      ctx.beginPath();
      ctx.moveTo(20, 0);
      ctx.lineTo(-36, 6);
      // Rotating crawl arm
      const armY = Math.sin(t * 10) * 20;
      ctx.moveTo(14, 0);
      ctx.lineTo(36, -6 + armY);
      ctx.stroke();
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
      ctx.beginPath();
      ctx.arc(0, -24, 13, 0, Math.PI * 2);
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.roundRect(-14, -10, 28, 34, 6);
      fillAndStroke(softFill, mainStroke);
      // Arms holding heavy barbell overhead
      ctx.strokeStyle = mainStroke;
      ctx.beginPath();
      ctx.moveTo(-14, -4);
      ctx.lineTo(-24, liftY);
      ctx.moveTo(14, -4);
      ctx.lineTo(24, liftY);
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
      ctx.beginPath();
      ctx.arc(-8, -36, 13, 0, Math.PI * 2);
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.roundRect(-20, -22, 22, 36, 6);
      fillAndStroke(softFill, mainStroke);
      // Rapid jabbing boxing glove
      const jab = Math.abs(Math.sin(t * 14)) * 28;
      ctx.strokeStyle = mainStroke;
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.lineTo(18 + jab, -14);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(24 + jab, -14, 10, 0, Math.PI * 2);
      fillAndStroke('#EF4444', mainStroke);
      return true;
    }

    default:
      return false;
  }
}
