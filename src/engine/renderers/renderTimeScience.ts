import { drawGearCog, posMod, RenderParams } from './helpers';

export function renderTimeScienceObject(objectId: string, p: RenderParams): boolean {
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
    isOutlineOnly,
    fillAndStroke,
  } = p;

  switch (objectId) {
    case 'wall-clock': {
      ctx.beginPath();
      ctx.arc(0, 4, 48, 0, Math.PI * 2);
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.arc(0, 4, 40, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#0F172A' : 'transparent', subStroke);
      // Top twin bells
      ctx.beginPath();
      ctx.arc(-26, -38, 12, Math.PI * 0.9, Math.PI * 2.1);
      ctx.arc(26, -38, 12, Math.PI * 0.9, Math.PI * 2.1);
      fillAndStroke(warmHighlight, mainStroke);
      const hA = -Math.PI / 2 + t * 0.8;
      const mA = -Math.PI / 2 + t * 3.5;
      ctx.strokeStyle = mainStroke;
      ctx.beginPath();
      ctx.moveTo(0, 4);
      ctx.lineTo(Math.cos(hA) * 20, 4 + Math.sin(hA) * 20);
      ctx.moveTo(0, 4);
      ctx.lineTo(Math.cos(mA) * 32, 4 + Math.sin(mA) * 32);
      ctx.stroke();
      return true;
    }

    case 'digital-timer': {
      // Rectangular LED digital clock housing with blinking colon & 7-segment style bars
      ctx.beginPath();
      ctx.roundRect(-56, -28, 112, 56, 8);
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.roundRect(-46, -18, 92, 36, 4);
      fillAndStroke('#0F172A', subStroke);
      // Blinking digital colon & changing segments
      ctx.strokeStyle = warmHighlight;
      ctx.lineWidth = strokeWidth + 1;
      ctx.beginPath();
      ctx.rect(-34, -10, 14, 20);
      ctx.rect(-14, -10, 8, 20);
      ctx.rect(12, -10, 14, 20);
      if (Math.sin(t * 8) > 0) {
        ctx.arc(0, -5, 2, 0, Math.PI * 2);
        ctx.arc(0, 5, 2, 0, Math.PI * 2);
      }
      ctx.stroke();
      return true;
    }

    case 'hourglass': {
      ctx.strokeStyle = mainStroke;
      ctx.beginPath();
      ctx.moveTo(-36, -52);
      ctx.lineTo(36, -52);
      ctx.moveTo(-36, 52);
      ctx.lineTo(36, 52);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-30, -52);
      ctx.quadraticCurveTo(-28, -10, -4, 0);
      ctx.quadraticCurveTo(-28, 10, -30, 52);
      ctx.lineTo(30, 52);
      ctx.quadraticCurveTo(28, 10, 4, 0);
      ctx.quadraticCurveTo(28, -10, 30, -52);
      ctx.closePath();
      fillAndStroke(glassFill, mainStroke);
      ctx.strokeStyle = subStroke;
      ctx.setLineDash([4, 4]);
      ctx.lineDashOffset = -t * 45;
      ctx.beginPath();
      ctx.moveTo(0, -16);
      ctx.lineTo(0, 46);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(-24, 50);
      ctx.quadraticCurveTo(0, 26, 24, 50);
      ctx.closePath();
      fillAndStroke(primaryFill, subStroke);
      return true;
    }

    case 'stopwatch': {
      ctx.beginPath();
      ctx.arc(0, 6, 46, 0, Math.PI * 2);
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.rect(-8, -50, 16, 10);
      fillAndStroke(softFill, mainStroke);
      const sweep = posMod(t * 2.4, Math.PI * 2);
      ctx.strokeStyle = subStroke;
      ctx.lineWidth = strokeWidth + 2;
      ctx.beginPath();
      ctx.arc(0, 6, 36, -Math.PI / 2, -Math.PI / 2 + sweep);
      ctx.stroke();
      ctx.lineWidth = strokeWidth;
      ctx.strokeStyle = mainStroke;
      ctx.beginPath();
      ctx.moveTo(0, 6);
      ctx.lineTo(Math.cos(-Math.PI / 2 + sweep) * 32, 6 + Math.sin(-Math.PI / 2 + sweep) * 32);
      ctx.stroke();
      return true;
    }

    case 'calendar-flip': {
      // Spiral bound desk calendar with flipping page
      ctx.beginPath();
      ctx.roundRect(-42, -38, 84, 76, 6);
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.rect(-42, -38, 84, 20);
      fillAndStroke(subStroke, mainStroke);
      // Binder rings on top
      ctx.strokeStyle = warmHighlight;
      ctx.beginPath();
      ctx.moveTo(-22, -46);
      ctx.lineTo(-22, -30);
      ctx.moveTo(22, -46);
      ctx.lineTo(22, -30);
      ctx.stroke();
      // Calendar grid inside
      const flipH = Math.cos(t * 4) * 28;
      ctx.beginPath();
      ctx.rect(-30, -8, 60, Math.max(4, Math.abs(flipH)));
      fillAndStroke(glassFill, mainStroke);
      return true;
    }

    case 'pendulum-clock': {
      ctx.beginPath();
      ctx.roundRect(-32, -58, 64, 116, 10);
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.arc(0, -26, 20, 0, Math.PI * 2);
      fillAndStroke('#0F172A', subStroke);
      const swing = Math.sin(t * 4.5) * 0.4;
      ctx.save();
      ctx.translate(0, -4);
      ctx.rotate(swing);
      ctx.strokeStyle = subStroke;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, 38);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 42, 9, 0, Math.PI * 2);
      fillAndStroke(warmHighlight, mainStroke);
      ctx.restore();
      return true;
    }

    case 'hour-hand-clock': {
      // Minimalist clock highlighting a bold rotating Hour Hand & 12-3-6-9 markers
      ctx.beginPath();
      ctx.arc(0, 0, 46, 0, Math.PI * 2);
      fillAndStroke(softFill, mainStroke);
      const a = t * 1.5;
      ctx.strokeStyle = subStroke;
      ctx.lineWidth = strokeWidth + 4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * 26, Math.sin(a) * 26);
      ctx.stroke();
      return true;
    }

    case 'minute-hand-clock': {
      // Minimalist clock highlighting a long fast-sweeping Minute Hand + minute arc
      ctx.beginPath();
      ctx.arc(0, 0, 46, 0, Math.PI * 2);
      fillAndStroke(softFill, mainStroke);
      const a = t * 4.5;
      ctx.strokeStyle = warmHighlight;
      ctx.lineWidth = strokeWidth + 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * 38, Math.sin(a) * 38);
      ctx.stroke();
      return true;
    }

    case 'atom-model': {
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      fillAndStroke(primaryFill, mainStroke);
      for (let i = 0; i < 3; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 3);
        ctx.strokeStyle = subStroke;
        ctx.beginPath();
        ctx.ellipse(0, 0, 52, 18, 0, 0, Math.PI * 2);
        ctx.stroke();
        const eA = t * 5 + i * 2;
        ctx.beginPath();
        ctx.arc(Math.cos(eA) * 52, Math.sin(eA) * 18, 5, 0, Math.PI * 2);
        fillAndStroke(warmHighlight, mainStroke);
        ctx.restore();
      }
      return true;
    }

    case 'dna-helix': {
      // Twisting double-helix strands with base-pair rungs
      for (let y = -48; y <= 48; y += 12) {
        const phase = y * 0.08 + t * 4;
        const x1 = Math.sin(phase) * 28;
        const x2 = -x1;
        ctx.strokeStyle = subStroke;
        ctx.beginPath();
        ctx.moveTo(x1, y);
        ctx.lineTo(x2, y);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x1, y, 4.5, 0, Math.PI * 2);
        ctx.arc(x2, y, 4.5, 0, Math.PI * 2);
        fillAndStroke(primaryFill, mainStroke);
      }
      return true;
    }

    case 'microscope': {
      // Laboratory microscope with curved C-arm, stage, and moving objective lens tube
      ctx.strokeStyle = mainStroke;
      ctx.lineWidth = strokeWidth + 2;
      ctx.beginPath();
      ctx.moveTo(-32, 46);
      ctx.lineTo(32, 46);
      ctx.moveTo(-16, 46);
      ctx.quadraticCurveTo(-36, 0, -6, -26);
      ctx.moveTo(-18, 14);
      ctx.lineTo(24, 14);
      ctx.stroke();
      ctx.lineWidth = strokeWidth;
      const focusY = Math.sin(t * 4) * 5;
      ctx.beginPath();
      ctx.roundRect(-6, -46 + focusY, 16, 44, 3);
      fillAndStroke(primaryFill, mainStroke);
      return true;
    }

    case 'telescope': {
      // Tripod stand + tilting astronomical refractor tube
      ctx.strokeStyle = mainStroke;
      ctx.beginPath();
      ctx.moveTo(0, 6);
      ctx.lineTo(-28, 50);
      ctx.moveTo(0, 6);
      ctx.lineTo(28, 50);
      ctx.moveTo(0, 6);
      ctx.lineTo(0, 50);
      ctx.stroke();
      ctx.save();
      ctx.translate(0, 4);
      ctx.rotate(-0.4 + Math.sin(t * 2.5) * 0.18);
      ctx.beginPath();
      ctx.moveTo(-36, -6);
      ctx.lineTo(44, -14);
      ctx.lineTo(44, 14);
      ctx.lineTo(-36, 6);
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      ctx.restore();
      return true;
    }

    case 'test-tube': {
      ctx.save();
      ctx.rotate(Math.sin(t * 4) * 0.12);
      ctx.beginPath();
      ctx.moveTo(-16, -46);
      ctx.lineTo(16, -46);
      ctx.moveTo(-12, -46);
      ctx.lineTo(-12, 26);
      ctx.arc(0, 26, 12, Math.PI, 0, true);
      ctx.lineTo(12, -46);
      fillAndStroke(glassFill, mainStroke);
      ctx.beginPath();
      ctx.rect(-11, 0, 22, 26);
      fillAndStroke(primaryFill, subStroke);
      // Rising bubbles
      for (let i = 0; i < 3; i++) {
        const by = 20 - posMod(t * 2 + i * 0.33, 1) * 56;
        ctx.beginPath();
        ctx.arc((i - 1) * 4, by, 3.5, 0, Math.PI * 2);
        fillAndStroke(warmHighlight, subStroke);
      }
      ctx.restore();
      return true;
    }

    case 'beaker-boiling': {
      // Wide cylindrical graduated beaker with measurement marks & boiling bubbles
      ctx.beginPath();
      ctx.moveTo(-34, -40);
      ctx.lineTo(-30, 42);
      ctx.lineTo(30, 42);
      ctx.lineTo(34, -40);
      fillAndStroke(glassFill, mainStroke);
      ctx.beginPath();
      ctx.rect(-30, 4, 60, 38);
      fillAndStroke(primaryFill, subStroke);
      for (let i = -1; i <= 1; i++) {
        const by = 32 - posMod(t * 2.5 + i * 0.3, 1) * 58;
        ctx.beginPath();
        ctx.arc(i * 14, by, 4.5, 0, Math.PI * 2);
        fillAndStroke(warmHighlight, subStroke);
      }
      return true;
    }

    case 'flask-chemical': {
      // Conical Erlenmeyer flask
      ctx.beginPath();
      ctx.moveTo(-12, -44);
      ctx.lineTo(12, -44);
      ctx.lineTo(10, -18);
      ctx.lineTo(38, 42);
      ctx.lineTo(-38, 42);
      ctx.lineTo(-10, -18);
      ctx.closePath();
      fillAndStroke(glassFill, mainStroke);
      ctx.beginPath();
      ctx.moveTo(-26, 14);
      ctx.lineTo(26, 14);
      ctx.lineTo(36, 40);
      ctx.lineTo(-36, 40);
      ctx.closePath();
      fillAndStroke(primaryFill, subStroke);
      return true;
    }

    case 'magnet-field': {
      // Classic U-shaped horseshoe magnet with silver tips & pulsing magnetic wave lines
      ctx.strokeStyle = primaryFill !== 'transparent' ? subStroke : mainStroke;
      ctx.lineWidth = strokeWidth + 10;
      ctx.beginPath();
      ctx.moveTo(-24, -32);
      ctx.lineTo(-24, 12);
      ctx.arc(0, 12, 24, Math.PI, 0, true);
      ctx.lineTo(24, -32);
      ctx.stroke();
      ctx.lineWidth = strokeWidth;
      // Magnetic spark lines between poles
      ctx.strokeStyle = warmHighlight;
      const spark = Math.sin(t * 18) * 6;
      ctx.beginPath();
      ctx.moveTo(-18, -36);
      ctx.quadraticCurveTo(0, -48 + spark, 18, -36);
      ctx.stroke();
      return true;
    }

    case 'battery-charging': {
      ctx.beginPath();
      ctx.roundRect(-28, -38, 56, 82, 6);
      ctx.rect(-12, -48, 24, 10);
      fillAndStroke(softFill, mainStroke);
      // Animated rising charge bars (1 to 4)
      const bars = (Math.floor(t * 3) % 4) + 1;
      for (let i = 0; i < bars; i++) {
        ctx.beginPath();
        ctx.roundRect(-20, 22 - i * 16, 40, 12, 2);
        fillAndStroke(primaryFill, subStroke);
      }
      return true;
    }

    case 'idea-bulb': {
      const s = 1 + Math.sin(t * 7) * 0.07;
      ctx.save();
      ctx.scale(s, s);
      ctx.beginPath();
      ctx.arc(0, -12, 28, Math.PI * 0.75, Math.PI * 2.25);
      ctx.lineTo(14, 24);
      ctx.lineTo(-14, 24);
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      ctx.strokeStyle = subStroke;
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 36, -12 + Math.sin(a) * 36);
        ctx.lineTo(Math.cos(a) * 48, -12 + Math.sin(a) * 48);
        ctx.stroke();
      }
      ctx.restore();
      return true;
    }

    case 'compass-rose': {
      // 8-point nautical star compass rose rotating
      ctx.save();
      ctx.rotate(Math.sin(t * 2) * 0.5);
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        const r = i % 2 === 0 ? 48 : 16;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      ctx.restore();
      return true;
    }

    case 'globe-rotating': {
      // Desk globe with tilted meridian arc & stand base
      ctx.strokeStyle = mainStroke;
      ctx.beginPath();
      ctx.arc(0, -4, 42, -Math.PI * 0.4, Math.PI * 0.6);
      ctx.moveTo(0, 38);
      ctx.lineTo(0, 50);
      ctx.moveTo(-22, 50);
      ctx.lineTo(22, 50);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -4, 34, 0, Math.PI * 2);
      fillAndStroke(primaryFill, mainStroke);
      const lonW = Math.abs(Math.sin(t * 2.5)) * 32;
      ctx.strokeStyle = subStroke;
      ctx.beginPath();
      ctx.ellipse(0, -4, Math.max(2, lonW), 34, 0, 0, Math.PI * 2);
      ctx.moveTo(-34, -4);
      ctx.lineTo(34, -4);
      ctx.stroke();
      return true;
    }

    case 'abacus-beads': {
      ctx.beginPath();
      ctx.roundRect(-44, -38, 88, 76, 4);
      fillAndStroke(softFill, mainStroke);
      for (let r = -1; r <= 1; r++) {
        const y = r * 20;
        ctx.strokeStyle = mainStroke;
        ctx.beginPath();
        ctx.moveTo(-40, y);
        ctx.lineTo(40, y);
        ctx.stroke();
        const shift = Math.sin(t * 4 + r) * 14;
        for (let b = -1; b <= 1; b++) {
          ctx.beginPath();
          ctx.arc(b * 14 + shift, y, 6, 0, Math.PI * 2);
          fillAndStroke(primaryFill, subStroke);
        }
      }
      return true;
    }

    case 'calculator-keys': {
      ctx.beginPath();
      ctx.roundRect(-34, -46, 68, 92, 8);
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.roundRect(-24, -36, 48, 20, 3);
      fillAndStroke(glassFill, subStroke);
      const active = Math.floor(t * 6) % 9;
      for (let i = 0; i < 9; i++) {
        const r = Math.floor(i / 3);
        const c = i % 3;
        ctx.beginPath();
        ctx.roundRect(-24 + c * 18, -8 + r * 16, 12, 11, 2);
        fillAndStroke(i === active ? warmHighlight : '#0F172A', subStroke);
      }
      return true;
    }

    case 'geiger-counter': {
      // Analog radiation meter box with rapid twitching gauge needle
      ctx.beginPath();
      ctx.roundRect(-42, -36, 84, 72, 8);
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.arc(0, 6, 28, Math.PI, 0);
      fillAndStroke(glassFill, subStroke);
      const needleA = -Math.PI / 2 + Math.sin(t * 22) * 0.7;
      ctx.strokeStyle = warmHighlight;
      ctx.beginPath();
      ctx.moveTo(0, 6);
      ctx.lineTo(Math.cos(needleA) * 24, 6 + Math.sin(needleA) * 24);
      ctx.stroke();
      return true;
    }

    case 'radar-sweep': {
      ctx.beginPath();
      ctx.arc(0, 0, 46, 0, Math.PI * 2);
      fillAndStroke('#0F172A', mainStroke);
      ctx.strokeStyle = subStroke;
      ctx.beginPath();
      ctx.arc(0, 0, 28, 0, Math.PI * 2);
      ctx.moveTo(-46, 0);
      ctx.lineTo(46, 0);
      ctx.moveTo(0, -46);
      ctx.lineTo(0, 46);
      ctx.stroke();
      // Rotating radar beam
      const a = t * 3;
      ctx.strokeStyle = warmHighlight;
      ctx.lineWidth = strokeWidth + 1.5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * 44, Math.sin(a) * 44);
      ctx.stroke();
      return true;
    }

    case 'satellite-dish': {
      // Base stand + tilting parabolic dish + feed horn + waves
      ctx.strokeStyle = mainStroke;
      ctx.beginPath();
      ctx.moveTo(-24, 48);
      ctx.lineTo(0, 12);
      ctx.lineTo(24, 48);
      ctx.closePath();
      fillAndStroke(softFill, mainStroke);
      ctx.save();
      ctx.translate(0, 6);
      ctx.rotate(-0.6 + Math.sin(t * 2) * 0.2);
      ctx.beginPath();
      ctx.arc(0, 0, 36, Math.PI * 0.2, Math.PI * 0.8);
      fillAndStroke(primaryFill, mainStroke);
      ctx.strokeStyle = subStroke;
      ctx.beginPath();
      ctx.moveTo(0, 34);
      ctx.lineTo(0, 6);
      ctx.arc(0, 4, 4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'prism-light': {
      // Glass triangle prism + incoming white beam + dispersed rainbow rays
      ctx.beginPath();
      ctx.moveTo(0, -38);
      ctx.lineTo(40, 34);
      ctx.lineTo(-40, 34);
      ctx.closePath();
      fillAndStroke(glassFill, mainStroke);
      ctx.strokeStyle = '#F8FAFC';
      ctx.beginPath();
      ctx.moveTo(-64, 12);
      ctx.lineTo(-18, -4);
      ctx.stroke();
      const cols = ['#EF4444', '#FACC15', '#22C55E', '#38BDF8', '#A855F7'];
      for (let i = 0; i < cols.length; i++) {
        ctx.strokeStyle = isOutlineOnly ? subStroke : cols[i];
        ctx.beginPath();
        ctx.moveTo(16, -4);
        ctx.lineTo(64, -18 + i * 10);
        ctx.stroke();
      }
      return true;
    }

    case 'twin-gears': {
      drawGearCog(ctx, -20, -10, 26, 10, t * 2.5, mainStroke, subStroke, primaryFill, isColorFilled);
      drawGearCog(ctx, 24, 16, 18, 8, -t * 3.6, subStroke, mainStroke, softFill, isColorFilled);
      return true;
    }

    case 'pulley-rope': {
      // Top wheel pulley + rope + lifting weight block
      drawGearCog(ctx, 0, -28, 16, 8, Math.sin(t * 3) * 2, mainStroke, subStroke, primaryFill, isColorFilled);
      const lift = Math.sin(t * 3) * 18;
      ctx.strokeStyle = mainStroke;
      ctx.beginPath();
      ctx.moveTo(-16, -28);
      ctx.lineTo(-16, 20 + lift);
      ctx.moveTo(16, -28);
      ctx.lineTo(16, 20 - lift);
      ctx.stroke();
      ctx.beginPath();
      ctx.rect(4, 20 - lift, 24, 22);
      fillAndStroke(warmHighlight, mainStroke);
      return true;
    }

    case 'spring-bounce': {
      // Compressing and expanding helical coil spring
      const comp = 1 + Math.sin(t * 7) * 0.35;
      ctx.strokeStyle = subStroke;
      ctx.lineWidth = strokeWidth + 1.5;
      ctx.beginPath();
      for (let i = 0; i <= 7; i++) {
        const x = i % 2 === 0 ? -26 : 26;
        const y = (i - 3.5) * 11 * comp;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      return true;
    }

    case 'lever-beam': {
      // Triangle fulcrum + tilting seesaw beam with weight
      ctx.beginPath();
      ctx.moveTo(0, 6);
      ctx.lineTo(20, 42);
      ctx.lineTo(-20, 42);
      ctx.closePath();
      fillAndStroke(softFill, mainStroke);
      ctx.save();
      ctx.translate(0, 6);
      ctx.rotate(Math.sin(t * 3.5) * 0.28);
      ctx.beginPath();
      ctx.roundRect(-56, -8, 112, 8, 3);
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.rect(-48, -28, 20, 20);
      fillAndStroke(warmHighlight, subStroke);
      ctx.restore();
      return true;
    }

    case 'weight-scale': {
      // Classic two-pan justice balance scale tilting
      ctx.strokeStyle = mainStroke;
      ctx.beginPath();
      ctx.moveTo(0, -44);
      ctx.lineTo(0, 46);
      ctx.moveTo(-24, 46);
      ctx.lineTo(24, 46);
      ctx.stroke();
      ctx.save();
      ctx.translate(0, -34);
      ctx.rotate(Math.sin(t * 3) * 0.22);
      ctx.beginPath();
      ctx.moveTo(-42, 0);
      ctx.lineTo(42, 0);
      ctx.moveTo(-42, 0);
      ctx.lineTo(-42, 34);
      ctx.moveTo(42, 0);
      ctx.lineTo(42, 34);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-42, 34, 14, 0, Math.PI);
      ctx.arc(42, 34, 14, 0, Math.PI);
      fillAndStroke(primaryFill, subStroke);
      ctx.restore();
      return true;
    }

    case 'turbine-blades': {
      ctx.save();
      ctx.rotate(t * 4);
      for (let i = 0; i < 6; i++) {
        ctx.rotate(Math.PI / 3);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(22, -20, 0, -46);
        ctx.quadraticCurveTo(-10, -20, 0, 0);
        fillAndStroke(primaryFill, mainStroke);
      }
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      fillAndStroke(warmHighlight, subStroke);
      ctx.restore();
      return true;
    }

    case 'solar-panel': {
      // Tilting photovoltaic grid panel + sun rays above
      ctx.strokeStyle = mainStroke;
      ctx.beginPath();
      ctx.moveTo(0, 14);
      ctx.lineTo(0, 48);
      ctx.moveTo(-24, 48);
      ctx.lineTo(24, 48);
      ctx.stroke();
      ctx.save();
      ctx.translate(0, 10);
      ctx.rotate(Math.sin(t * 2) * 0.2);
      ctx.beginPath();
      ctx.roundRect(-48, -18, 96, 32, 4);
      fillAndStroke(primaryFill, mainStroke);
      ctx.strokeStyle = subStroke;
      ctx.beginPath();
      ctx.moveTo(-48, -2);
      ctx.lineTo(48, -2);
      ctx.moveTo(-16, -18);
      ctx.lineTo(-16, 14);
      ctx.moveTo(16, -18);
      ctx.lineTo(16, 14);
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'windmill': {
      ctx.beginPath();
      ctx.moveTo(-22, 54);
      ctx.lineTo(-10, -14);
      ctx.lineTo(10, -14);
      ctx.lineTo(22, 54);
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      ctx.save();
      ctx.translate(0, -14);
      ctx.rotate(t * 2.5);
      for (let i = 0; i < 4; i++) {
        ctx.rotate(Math.PI / 2);
        ctx.beginPath();
        ctx.rect(-4, -46, 12, 38);
        fillAndStroke(softFill, subStroke);
      }
      ctx.restore();
      return true;
    }

    case 'laser-beam': {
      // Emitter barrel on left shooting intense pulsing laser beam to right
      ctx.beginPath();
      ctx.roundRect(-64, -16, 36, 32, 4);
      fillAndStroke(primaryFill, mainStroke);
      ctx.strokeStyle = subStroke;
      ctx.lineWidth = strokeWidth + 3 + Math.sin(t * 30) * 2;
      ctx.beginPath();
      ctx.moveTo(-28, 0);
      ctx.lineTo(64, 0);
      ctx.stroke();
      return true;
    }

    case 'hologram-ring': {
      // Base projector emitter + floating 3D holographic rings
      ctx.beginPath();
      ctx.ellipse(0, 40, 38, 10, 0, 0, Math.PI * 2);
      fillAndStroke(primaryFill, mainStroke);
      for (let i = 1; i <= 3; i++) {
        const y = 30 - i * 20 + Math.sin(t * 5 + i) * 4;
        ctx.strokeStyle = subStroke;
        ctx.beginPath();
        ctx.ellipse(0, y, 14 + i * 8, 5, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      return true;
    }

    case 'energy-orb': {
      const r = 30 + Math.sin(t * 10) * 5;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      fillAndStroke(primaryFill, mainStroke);
      // Crackling electric arcs around orb
      ctx.strokeStyle = warmHighlight;
      for (let i = 0; i < 4; i++) {
        const a = t * 4 + (i * Math.PI) / 2;
        ctx.beginPath();
        ctx.arc(0, 0, r + 10, a, a + 0.7);
        ctx.stroke();
      }
      return true;
    }

    case 'portal-vortex': {
      ctx.save();
      ctx.rotate(t * 3);
      for (let i = 4; i >= 1; i--) {
        ctx.beginPath();
        ctx.ellipse(0, 0, i * 12, i * 9, i * 0.4, 0, Math.PI * 2);
        fillAndStroke(i === 1 ? warmHighlight : softFill, i % 2 === 0 ? mainStroke : subStroke);
      }
      ctx.restore();
      return true;
    }

    case 'time-warp': {
      // Perspective radial tunnel lines + expanding rings
      ctx.strokeStyle = subStroke;
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 10, Math.sin(a) * 10);
        ctx.lineTo(Math.cos(a) * 52, Math.sin(a) * 52);
        ctx.stroke();
      }
      const r = 10 + posMod(t * 35, 42);
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.strokeStyle = mainStroke;
      ctx.stroke();
      return true;
    }

    case 'crystal-shimmer': {
      const floatY = Math.sin(t * 4) * 6;
      ctx.save();
      ctx.translate(0, floatY);
      // Faceted hexagonal quartz crystal
      ctx.beginPath();
      ctx.moveTo(0, -50);
      ctx.lineTo(26, -20);
      ctx.lineTo(26, 20);
      ctx.lineTo(0, 50);
      ctx.lineTo(-26, 20);
      ctx.lineTo(-26, -20);
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      ctx.strokeStyle = subStroke;
      ctx.beginPath();
      ctx.moveTo(0, -50);
      ctx.lineTo(0, 50);
      ctx.moveTo(-26, -20);
      ctx.lineTo(26, -20);
      ctx.moveTo(-26, 20);
      ctx.lineTo(26, 20);
      ctx.stroke();
      ctx.restore();
      return true;
    }

    default:
      return false;
  }
}
