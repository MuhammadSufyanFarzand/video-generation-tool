import { drawGearCog, drawSpokedWheel, posMod, RenderParams } from './helpers';

export function renderTechIconObject(objectId: string, p: RenderParams): boolean {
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

  switch (objectId) {
    case 'smartphone-ring': {
      ctx.save();
      ctx.rotate(Math.sin(t * 25) * 0.14);
      ctx.beginPath();
      ctx.roundRect(-26, -48, 52, 96, 10);
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.roundRect(-20, -34, 40, 64, 4);
      fillAndStroke(glassFill, subStroke);
      ctx.strokeStyle = mainStroke;
      ctx.beginPath();
      ctx.moveTo(-8, -41);
      ctx.lineTo(8, -41);
      ctx.arc(0, 39, 3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'laptop-code': {
      ctx.beginPath();
      ctx.roundRect(-48, -42, 96, 60, 6);
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.rect(-40, -34, 80, 44);
      fillAndStroke(glassFill, subStroke);
      ctx.beginPath();
      ctx.moveTo(-64, 18);
      ctx.lineTo(64, 18);
      ctx.lineTo(54, 30);
      ctx.lineTo(-54, 30);
      ctx.closePath();
      fillAndStroke(softFill, mainStroke);
      // Typing code lines
      ctx.strokeStyle = subStroke;
      for (let i = 0; i < 3; i++) {
        const w = 16 + posMod(t * 35 + i * 18, 48);
        ctx.beginPath();
        ctx.moveTo(-32, -22 + i * 12);
        ctx.lineTo(-32 + w, -22 + i * 12);
        ctx.stroke();
      }
      return true;
    }

    case 'tablet-floating': {
      ctx.save();
      ctx.translate(0, Math.sin(t * 4) * 5);
      ctx.beginPath();
      ctx.roundRect(-46, -34, 92, 68, 8);
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.roundRect(-36, -26, 72, 52, 4);
      fillAndStroke(glassFill, subStroke);
      // Stylus pen hovering over screen
      ctx.strokeStyle = warmHighlight;
      ctx.lineWidth = strokeWidth + 1;
      ctx.beginPath();
      ctx.moveTo(4, 4);
      ctx.lineTo(32, -32);
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'smartwatch-ticking': {
      // Wrist straps top & bottom + rounded square watch case + heartbeat line
      ctx.beginPath();
      ctx.rect(-14, -56, 28, 22);
      ctx.rect(-14, 34, 28, 22);
      fillAndStroke(softFill, mainStroke);
      ctx.beginPath();
      ctx.roundRect(-28, -34, 56, 68, 14);
      fillAndStroke(primaryFill, mainStroke);
      // ECG pulse wave on screen
      ctx.strokeStyle = warmHighlight;
      ctx.beginPath();
      ctx.moveTo(-18, 0);
      ctx.lineTo(-6, 0);
      ctx.lineTo(-2, -14 - Math.sin(t * 12) * 6);
      ctx.lineTo(4, 14);
      ctx.lineTo(8, 0);
      ctx.lineTo(18, 0);
      ctx.stroke();
      return true;
    }

    case 'vr-headset': {
      ctx.save();
      ctx.rotate(Math.sin(t * 3) * 0.1);
      // Goggles visor with nose notch & head strap
      ctx.beginPath();
      ctx.moveTo(-48, -18);
      ctx.lineTo(48, -18);
      ctx.quadraticCurveTo(56, 0, 48, 22);
      ctx.lineTo(12, 22);
      ctx.quadraticCurveTo(0, 6, -12, 22);
      ctx.lineTo(-48, 22);
      ctx.quadraticCurveTo(-56, 0, -48, -18);
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      // Dual optical lenses inside visor
      ctx.beginPath();
      ctx.arc(-22, 0, 12, 0, Math.PI * 2);
      ctx.arc(22, 0, 12, 0, Math.PI * 2);
      fillAndStroke(glassFill, subStroke);
      ctx.restore();
      return true;
    }

    case 'wireless-earbuds': {
      const b = Math.sin(t * 5) * 6;
      // Left & Right ergonomic stems + charging case below
      ctx.beginPath();
      ctx.arc(-22, -24 + b, 12, 0, Math.PI * 2);
      ctx.rect(-28, -14 + b, 8, 22);
      ctx.arc(22, -24 - b, 12, 0, Math.PI * 2);
      ctx.rect(20, -14 - b, 8, 22);
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.roundRect(-34, 18, 68, 32, 14);
      fillAndStroke(softFill, mainStroke);
      return true;
    }

    case 'mouse-cursor': {
      const clickScale = 1 - Math.pow(Math.sin(t * 4), 6) * 0.2;
      ctx.save();
      ctx.scale(clickScale, clickScale);
      // Classic diagonal arrow pointer
      ctx.beginPath();
      ctx.moveTo(-22, -42);
      ctx.lineTo(-22, 26);
      ctx.lineTo(-4, 12);
      ctx.lineTo(10, 38);
      ctx.lineTo(22, 32);
      ctx.lineTo(8, 6);
      ctx.lineTo(28, 6);
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      ctx.restore();
      // Click ripple ring at tip
      const p = posMod(t * 1.5, 1);
      ctx.save();
      ctx.globalAlpha = 1 - p;
      ctx.strokeStyle = subStroke;
      ctx.beginPath();
      ctx.arc(-22, -42, 6 + p * 26, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'hand-pointer': {
      const tap = Math.sin(t * 6) * 6;
      ctx.save();
      ctx.translate(0, tap);
      // Index finger pointing up + palm
      ctx.beginPath();
      ctx.roundRect(-10, -46, 14, 42, 7);
      ctx.roundRect(-24, -14, 48, 44, 12);
      fillAndStroke(primaryFill, mainStroke);
      ctx.restore();
      return true;
    }

    case 'scrolling-finger': {
      const scrollY = Math.sin(t * 5) * 18;
      // Vertical scroll track arrow + moving finger
      ctx.strokeStyle = subStroke;
      ctx.beginPath();
      ctx.moveTo(-32, -38);
      ctx.lineTo(-32, 38);
      ctx.moveTo(-40, -28);
      ctx.lineTo(-32, -38);
      ctx.lineTo(-24, -28);
      ctx.moveTo(-40, 28);
      ctx.lineTo(-32, 38);
      ctx.lineTo(-24, 28);
      ctx.stroke();
      ctx.save();
      ctx.translate(10, scrollY);
      ctx.beginPath();
      ctx.roundRect(-12, -24, 24, 42, 10);
      fillAndStroke(primaryFill, mainStroke);
      ctx.restore();
      return true;
    }

    case 'drag-drop-hand': {
      const shiftX = Math.sin(t * 4) * 20;
      ctx.save();
      ctx.translate(shiftX, 0);
      // Dashed drop box + grabbing hand
      ctx.strokeStyle = subStroke;
      ctx.setLineDash([6, 4]);
      ctx.strokeRect(-28, -28, 56, 56);
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.arc(0, 0, 16, 0, Math.PI * 2);
      fillAndStroke(primaryFill, mainStroke);
      ctx.restore();
      return true;
    }

    case 'keyboard-typing': {
      ctx.beginPath();
      ctx.roundRect(-58, -26, 116, 52, 8);
      fillAndStroke(primaryFill, mainStroke);
      // Grid of keys with animated pressing highlight
      const activeKey = Math.floor(t * 8) % 8;
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 4; c++) {
          const idx = r * 4 + c;
          ctx.beginPath();
          ctx.roundRect(-46 + c * 24, -16 + r * 16, 18, 11, 2);
          fillAndStroke(idx === activeKey ? warmHighlight : glassFill, subStroke);
        }
      }
      // Spacebar
      ctx.beginPath();
      ctx.roundRect(-30, 14, 60, 8, 2);
      fillAndStroke(softFill, mainStroke);
      return true;
    }

    case 'wifi-waves': {
      ctx.beginPath();
      ctx.arc(0, 32, 8, 0, Math.PI * 2);
      fillAndStroke(primaryFill, mainStroke);
      for (let i = 1; i <= 3; i++) {
        const active = Math.floor(t * 4) % 4 >= i;
        ctx.strokeStyle = active ? subStroke : mainStroke;
        ctx.lineWidth = strokeWidth + 2;
        ctx.beginPath();
        ctx.arc(0, 32, i * 20, -Math.PI * 0.78, -Math.PI * 0.22);
        ctx.stroke();
      }
      return true;
    }

    case 'bluetooth-icon': {
      // Iconic angular Bluetooth rune B with radiating waves
      ctx.strokeStyle = subStroke;
      ctx.lineWidth = strokeWidth + 1.5;
      ctx.beginPath();
      ctx.moveTo(-18, -24);
      ctx.lineTo(18, 20);
      ctx.lineTo(0, 42);
      ctx.lineTo(0, -42);
      ctx.lineTo(18, -20);
      ctx.lineTo(-18, 24);
      ctx.stroke();
      return true;
    }

    case 'download-arrow': {
      const y = posMod(t * 2, 1) * 18 - 9;
      // Tray at bottom + downward arrow
      ctx.strokeStyle = mainStroke;
      ctx.beginPath();
      ctx.moveTo(-42, 20);
      ctx.lineTo(-42, 42);
      ctx.lineTo(42, 42);
      ctx.lineTo(42, 20);
      ctx.stroke();
      ctx.save();
      ctx.translate(0, y);
      ctx.beginPath();
      ctx.moveTo(-12, -38);
      ctx.lineTo(12, -38);
      ctx.lineTo(12, -4);
      ctx.lineTo(28, -4);
      ctx.lineTo(0, 24);
      ctx.lineTo(-28, -4);
      ctx.lineTo(-12, -4);
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      ctx.restore();
      return true;
    }

    case 'upload-arrow': {
      const y = 9 - posMod(t * 2, 1) * 18;
      ctx.strokeStyle = mainStroke;
      ctx.beginPath();
      ctx.moveTo(-42, 20);
      ctx.lineTo(-42, 42);
      ctx.lineTo(42, 42);
      ctx.lineTo(42, 20);
      ctx.stroke();
      ctx.save();
      ctx.translate(0, y);
      ctx.beginPath();
      ctx.moveTo(0, -38);
      ctx.lineTo(28, -10);
      ctx.lineTo(12, -10);
      ctx.lineTo(12, 24);
      ctx.lineTo(-12, 24);
      ctx.lineTo(-12, -10);
      ctx.lineTo(-28, -10);
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      ctx.restore();
      return true;
    }

    case 'refresh-spin': {
      ctx.save();
      ctx.rotate(t * 3);
      ctx.strokeStyle = subStroke;
      ctx.lineWidth = strokeWidth + 2;
      ctx.beginPath();
      ctx.arc(0, 0, 36, 0.3, Math.PI * 1.65);
      ctx.stroke();
      // Arrowhead at end of arc
      ctx.beginPath();
      ctx.moveTo(18, -32);
      ctx.lineTo(36, -34);
      ctx.lineTo(32, -16);
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      ctx.restore();
      return true;
    }

    case 'loading-spinner': {
      ctx.save();
      ctx.rotate(t * 5);
      for (let i = 0; i < 8; i++) {
        ctx.rotate(Math.PI / 4);
        ctx.save();
        ctx.globalAlpha = (i + 1) / 8;
        ctx.strokeStyle = subStroke;
        ctx.lineWidth = strokeWidth + 2;
        ctx.beginPath();
        ctx.moveTo(0, -24);
        ctx.lineTo(0, -42);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
      return true;
    }

    case 'settings-gear': {
      drawGearCog(ctx, 0, 0, 36, 10, t * 2, mainStroke, subStroke, primaryFill, isColorFilled);
      return true;
    }

    case 'green-checkmark': {
      ctx.beginPath();
      ctx.arc(0, 0, 44, 0, Math.PI * 2);
      fillAndStroke(softFill, mainStroke);
      ctx.strokeStyle = subStroke;
      ctx.lineWidth = strokeWidth + 3;
      ctx.beginPath();
      ctx.moveTo(-20, 2);
      ctx.lineTo(-6, 18);
      ctx.lineTo(24, -16);
      ctx.stroke();
      return true;
    }

    case 'red-cross': {
      ctx.beginPath();
      ctx.arc(0, 0, 44, 0, Math.PI * 2);
      fillAndStroke(softFill, mainStroke);
      ctx.strokeStyle = subStroke;
      ctx.lineWidth = strokeWidth + 3;
      ctx.beginPath();
      ctx.moveTo(-18, -18);
      ctx.lineTo(18, 18);
      ctx.moveTo(18, -18);
      ctx.lineTo(-18, 18);
      ctx.stroke();
      return true;
    }

    case 'question-mark': {
      ctx.beginPath();
      ctx.arc(0, 0, 44, 0, Math.PI * 2);
      fillAndStroke(softFill, mainStroke);
      ctx.strokeStyle = subStroke;
      ctx.lineWidth = strokeWidth + 2.5;
      ctx.beginPath();
      ctx.arc(0, -12, 12, Math.PI * 0.9, Math.PI * 0.25);
      ctx.quadraticCurveTo(0, 4, 0, 12);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 26, 3.5, 0, Math.PI * 2);
      fillAndStroke(warmHighlight, subStroke);
      return true;
    }

    case 'warning-mark': {
      // Warning triangle + exclamation point
      ctx.beginPath();
      ctx.moveTo(0, -46);
      ctx.lineTo(48, 38);
      ctx.lineTo(-48, 38);
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      ctx.strokeStyle = mainStroke;
      ctx.lineWidth = strokeWidth + 2.5;
      ctx.beginPath();
      ctx.moveTo(0, -18);
      ctx.lineTo(0, 12);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 25, 3.5, 0, Math.PI * 2);
      fillAndStroke(warmHighlight, mainStroke);
      return true;
    }

    case 'bell-ringing': {
      ctx.save();
      ctx.rotate(Math.sin(t * 20) * 0.22);
      ctx.beginPath();
      ctx.moveTo(-34, 24);
      ctx.quadraticCurveTo(-26, -34, 0, -38);
      ctx.quadraticCurveTo(26, -34, 34, 24);
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.arc(0, 30, 9, 0, Math.PI);
      fillAndStroke(warmHighlight, mainStroke);
      ctx.restore();
      return true;
    }

    case 'envelope-flying': {
      ctx.save();
      ctx.translate(0, Math.sin(t * 5) * 6);
      ctx.beginPath();
      ctx.roundRect(-46, -28, 92, 56, 4);
      fillAndStroke(primaryFill, mainStroke);
      // Envelope V flap
      ctx.strokeStyle = subStroke;
      ctx.beginPath();
      ctx.moveTo(-46, -26);
      ctx.lineTo(0, 8);
      ctx.lineTo(46, -26);
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'shopping-cart': {
      ctx.strokeStyle = mainStroke;
      ctx.beginPath();
      ctx.moveTo(-52, -34);
      ctx.lineTo(-36, -34);
      ctx.lineTo(-22, 14);
      ctx.lineTo(34, 14);
      ctx.lineTo(46, -22);
      ctx.lineTo(-32, -22);
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      drawSpokedWheel(ctx, -18, 28, 10, t * 10, mainStroke, subStroke, isColorFilled, 4);
      drawSpokedWheel(ctx, 28, 28, 10, t * 10, mainStroke, subStroke, isColorFilled, 4);
      return true;
    }

    case 'credit-card': {
      ctx.save();
      ctx.rotate(Math.sin(t * 3) * 0.08);
      ctx.beginPath();
      ctx.roundRect(-48, -30, 96, 60, 8);
      fillAndStroke(primaryFill, mainStroke);
      // Magnetic stripe & EMV gold chip
      ctx.beginPath();
      ctx.rect(-48, -16, 96, 12);
      fillAndStroke('#0F172A', mainStroke);
      ctx.beginPath();
      ctx.roundRect(-34, 4, 18, 14, 3);
      fillAndStroke(warmHighlight, subStroke);
      ctx.restore();
      return true;
    }

    case 'coin-spinning': {
      const scaleX = Math.max(0.15, Math.abs(Math.cos(t * 4)));
      ctx.save();
      ctx.scale(scaleX, 1);
      ctx.beginPath();
      ctx.arc(0, 0, 40, 0, Math.PI * 2);
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.arc(0, 0, 30, 0, Math.PI * 2);
      ctx.strokeStyle = subStroke;
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'dollar-sign': {
      ctx.beginPath();
      ctx.arc(0, 0, 42, 0, Math.PI * 2);
      fillAndStroke(softFill, mainStroke);
      ctx.strokeStyle = subStroke;
      ctx.lineWidth = strokeWidth + 2;
      ctx.beginPath();
      ctx.moveTo(0, -30);
      ctx.lineTo(0, 30);
      ctx.moveTo(14, -16);
      ctx.quadraticCurveTo(-18, -24, -14, -4);
      ctx.quadraticCurveTo(18, 4, 14, 18);
      ctx.quadraticCurveTo(-14, 24, -16, 14);
      ctx.stroke();
      return true;
    }

    case 'lock-opening': {
      const shackleLift = Math.abs(Math.sin(t * 3)) * 12;
      // Shackle arch lifting up
      ctx.strokeStyle = subStroke;
      ctx.lineWidth = strokeWidth + 1.5;
      ctx.beginPath();
      ctx.moveTo(-20, -6 - shackleLift);
      ctx.lineTo(-20, -26 - shackleLift);
      ctx.arc(0, -26 - shackleLift, 20, Math.PI, 0);
      ctx.lineTo(20, -14 - shackleLift);
      ctx.stroke();
      ctx.lineWidth = strokeWidth;
      // Padlock body & keyhole
      ctx.beginPath();
      ctx.roundRect(-32, -8, 64, 50, 8);
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.arc(0, 14, 6, 0, Math.PI * 2);
      fillAndStroke('#0F172A', subStroke);
      return true;
    }

    case 'key-turning': {
      ctx.save();
      ctx.rotate(Math.sin(t * 4) * 0.35);
      // Key bow ring + shaft + teeth
      ctx.beginPath();
      ctx.arc(-26, 0, 18, 0, Math.PI * 2);
      fillAndStroke(primaryFill, mainStroke);
      ctx.strokeStyle = mainStroke;
      ctx.lineWidth = strokeWidth + 2;
      ctx.beginPath();
      ctx.moveTo(-8, 0);
      ctx.lineTo(44, 0);
      ctx.moveTo(28, 0);
      ctx.lineTo(28, 14);
      ctx.moveTo(40, 0);
      ctx.lineTo(40, 18);
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'shield-protection': {
      ctx.beginPath();
      ctx.moveTo(0, -46);
      ctx.lineTo(38, -30);
      ctx.quadraticCurveTo(38, 22, 0, 48);
      ctx.quadraticCurveTo(-38, 22, -38, -30);
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      // Checkmark inside shield
      ctx.strokeStyle = warmHighlight;
      ctx.lineWidth = strokeWidth + 1.5;
      ctx.beginPath();
      ctx.moveTo(-14, 0);
      ctx.lineTo(-4, 12);
      ctx.lineTo(16, -12);
      ctx.stroke();
      return true;
    }

    case 'magnifying-glass': {
      ctx.beginPath();
      ctx.arc(-10, -10, 28, 0, Math.PI * 2);
      fillAndStroke(glassFill, mainStroke);
      ctx.strokeStyle = subStroke;
      ctx.lineWidth = strokeWidth + 3;
      ctx.beginPath();
      ctx.moveTo(10, 10);
      ctx.lineTo(38, 38);
      ctx.stroke();
      return true;
    }

    case 'folder-opening': {
      // Folder back tab + front flap tilting open
      ctx.beginPath();
      ctx.moveTo(-44, -34);
      ctx.lineTo(-12, -34);
      ctx.lineTo(-4, -22);
      ctx.lineTo(44, -22);
      ctx.lineTo(44, 34);
      ctx.lineTo(-44, 34);
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      const openOffset = Math.abs(Math.sin(t * 3)) * 10;
      ctx.beginPath();
      ctx.moveTo(-44, 34);
      ctx.lineTo(-36 - openOffset * 0.4, -10 + openOffset);
      ctx.lineTo(50, -10 + openOffset);
      ctx.lineTo(44, 34);
      ctx.closePath();
      fillAndStroke(softFill, subStroke);
      return true;
    }

    case 'file-flying': {
      // Document sheet with folded top-right dog-ear corner & lines
      ctx.beginPath();
      ctx.moveTo(-30, -44);
      ctx.lineTo(14, -44);
      ctx.lineTo(30, -28);
      ctx.lineTo(30, 44);
      ctx.lineTo(-30, 44);
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      ctx.strokeStyle = subStroke;
      ctx.beginPath();
      ctx.moveTo(14, -44);
      ctx.lineTo(14, -28);
      ctx.lineTo(30, -28);
      for (let y = -10; y <= 24; y += 12) {
        ctx.moveTo(-18, y);
        ctx.lineTo(18, y);
      }
      ctx.stroke();
      return true;
    }

    case 'trash-bin': {
      // Canister with vertical ribs + lid flipping up
      ctx.beginPath();
      ctx.moveTo(-28, -18);
      ctx.lineTo(28, -18);
      ctx.lineTo(22, 42);
      ctx.lineTo(-22, 42);
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      // Lid tilting open
      ctx.save();
      ctx.translate(-28, -22);
      ctx.rotate(-Math.abs(Math.sin(t * 4)) * 0.45);
      ctx.beginPath();
      ctx.roundRect(-4, -8, 64, 8, 3);
      fillAndStroke(softFill, subStroke);
      ctx.restore();
      return true;
    }

    case 'power-button': {
      const s = 1 + Math.sin(t * 6) * 0.07;
      ctx.save();
      ctx.scale(s, s);
      ctx.strokeStyle = subStroke;
      ctx.lineWidth = strokeWidth + 2.5;
      ctx.beginPath();
      ctx.arc(0, 4, 34, -Math.PI * 0.3, Math.PI * 1.3);
      ctx.moveTo(0, -38);
      ctx.lineTo(0, 0);
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'speaker-waves': {
      // Speaker cone + 3 pulsing acoustic arcs
      ctx.beginPath();
      ctx.moveTo(-38, -12);
      ctx.lineTo(-20, -12);
      ctx.lineTo(4, -34);
      ctx.lineTo(4, 34);
      ctx.lineTo(-20, 12);
      ctx.lineTo(-38, 12);
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      for (let i = 1; i <= 3; i++) {
        const p = posMod(t * 2.5 + i * 0.3, 1);
        ctx.save();
        ctx.globalAlpha = 1 - p;
        ctx.strokeStyle = subStroke;
        ctx.beginPath();
        ctx.arc(6, 0, 10 + p * 34, -0.6, 0.6);
        ctx.stroke();
        ctx.restore();
      }
      return true;
    }

    case 'mic-recording': {
      // Studio podcast microphone capsule on stand + soundwaves
      ctx.beginPath();
      ctx.roundRect(-16, -42, 32, 48, 16);
      fillAndStroke(primaryFill, mainStroke);
      ctx.strokeStyle = subStroke;
      ctx.beginPath();
      ctx.arc(0, -12, 26, 0, Math.PI);
      ctx.moveTo(0, 14);
      ctx.lineTo(0, 42);
      ctx.moveTo(-20, 42);
      ctx.lineTo(20, 42);
      ctx.stroke();
      return true;
    }

    case 'camera-shutter': {
      ctx.beginPath();
      ctx.roundRect(-44, -24, 88, 56, 8);
      ctx.rect(-18, -36, 36, 12);
      fillAndStroke(primaryFill, mainStroke);
      const lensR = 16 + Math.sin(t * 8) * 3;
      ctx.beginPath();
      ctx.arc(0, 4, lensR, 0, Math.PI * 2);
      fillAndStroke(glassFill, subStroke);
      return true;
    }

    case 'play-button': {
      const s = 1 + Math.sin(t * 5) * 0.08;
      ctx.save();
      ctx.scale(s, s);
      ctx.beginPath();
      ctx.arc(0, 0, 42, 0, Math.PI * 2);
      fillAndStroke(softFill, mainStroke);
      ctx.beginPath();
      ctx.moveTo(-12, -20);
      ctx.lineTo(22, 0);
      ctx.lineTo(-12, 20);
      ctx.closePath();
      fillAndStroke(primaryFill, subStroke);
      ctx.restore();
      return true;
    }

    case 'pause-button': {
      ctx.beginPath();
      ctx.arc(0, 0, 42, 0, Math.PI * 2);
      fillAndStroke(softFill, mainStroke);
      ctx.beginPath();
      ctx.roundRect(-16, -18, 11, 36, 3);
      ctx.roundRect(5, -18, 11, 36, 3);
      fillAndStroke(primaryFill, subStroke);
      return true;
    }

    case 'fast-forward': {
      const shift = Math.sin(t * 8) * 5;
      ctx.save();
      ctx.translate(shift, 0);
      ctx.beginPath();
      ctx.moveTo(-34, -24);
      ctx.lineTo(0, 0);
      ctx.lineTo(-34, 24);
      ctx.closePath();
      ctx.moveTo(0, -24);
      ctx.lineTo(34, 0);
      ctx.lineTo(0, 24);
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      ctx.restore();
      return true;
    }

    case 'rewind-arrow': {
      const shift = -Math.sin(t * 8) * 5;
      ctx.save();
      ctx.translate(shift, 0);
      ctx.beginPath();
      ctx.moveTo(34, -24);
      ctx.lineTo(0, 0);
      ctx.lineTo(34, 24);
      ctx.closePath();
      ctx.moveTo(0, -24);
      ctx.lineTo(-34, 0);
      ctx.lineTo(0, 24);
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      ctx.restore();
      return true;
    }

    case 'share-nodes': {
      // 3 connected network nodes
      ctx.strokeStyle = subStroke;
      ctx.beginPath();
      ctx.moveTo(-26, 0);
      ctx.lineTo(24, -26);
      ctx.moveTo(-26, 0);
      ctx.lineTo(24, 26);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-26, 0, 12, 0, Math.PI * 2);
      ctx.arc(24, -26, 12, 0, Math.PI * 2);
      ctx.arc(24, 26, 12, 0, Math.PI * 2);
      fillAndStroke(primaryFill, mainStroke);
      return true;
    }

    case 'bookmark-star': {
      // Ribbon bookmark with V notch at bottom & star inside
      ctx.beginPath();
      ctx.moveTo(-26, -44);
      ctx.lineTo(26, -44);
      ctx.lineTo(26, 44);
      ctx.lineTo(0, 24);
      ctx.lineTo(-26, 44);
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.arc(0, -10, 9, 0, Math.PI * 2);
      fillAndStroke(warmHighlight, subStroke);
      return true;
    }

    case 'beating-heart': {
      const beat = 1 + Math.pow(Math.sin(t * 5), 4) * 0.22;
      ctx.save();
      ctx.scale(beat, beat);
      ctx.beginPath();
      ctx.moveTo(0, 34);
      ctx.bezierCurveTo(-52, 2, -54, -38, -22, -42);
      ctx.bezierCurveTo(-6, -44, 0, -24, 0, -20);
      ctx.bezierCurveTo(0, -24, 6, -44, 22, -42);
      ctx.bezierCurveTo(54, -38, 52, 2, 0, 34);
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      ctx.restore();
      return true;
    }

    case 'thumbs-up': {
      ctx.save();
      ctx.rotate(Math.sin(t * 5) * 0.14);
      // Cuff + fist + raised thumb
      ctx.beginPath();
      ctx.rect(-38, -6, 16, 38);
      fillAndStroke(softFill, mainStroke);
      ctx.beginPath();
      ctx.moveTo(-22, -6);
      ctx.lineTo(-6, -38);
      ctx.quadraticCurveTo(6, -42, 6, -24);
      ctx.lineTo(6, -6);
      ctx.lineTo(34, -6);
      ctx.quadraticCurveTo(40, 12, 28, 32);
      ctx.lineTo(-22, 32);
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      ctx.restore();
      return true;
    }

    case 'chat-bubble': {
      ctx.beginPath();
      ctx.roundRect(-44, -34, 88, 54, 16);
      ctx.moveTo(-18, 20);
      ctx.lineTo(-30, 40);
      ctx.lineTo(-2, 20);
      fillAndStroke(primaryFill, mainStroke);
      // 3 animated typing dots inside bubble
      for (let i = -1; i <= 1; i++) {
        const dy = Math.sin(t * 8 + i * 1.2) * 5;
        ctx.beginPath();
        ctx.arc(i * 18, -7 + dy, 5, 0, Math.PI * 2);
        fillAndStroke(warmHighlight, subStroke);
      }
      return true;
    }

    case 'location-pin': {
      const bounceY = Math.abs(Math.sin(t * 6)) * 14;
      ctx.save();
      ctx.translate(0, -bounceY);
      ctx.beginPath();
      ctx.arc(0, -14, 26, Math.PI * 0.85, Math.PI * 2.15);
      ctx.lineTo(0, 40);
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.arc(0, -14, 10, 0, Math.PI * 2);
      fillAndStroke(warmHighlight, subStroke);
      ctx.restore();
      return true;
    }

    case 'compass-needle': {
      ctx.beginPath();
      ctx.arc(0, 0, 44, 0, Math.PI * 2);
      fillAndStroke(softFill, mainStroke);
      ctx.save();
      ctx.rotate(Math.sin(t * 3) * 0.8);
      // Diamond needle (North half colored, South half dark)
      ctx.beginPath();
      ctx.moveTo(0, -34);
      ctx.lineTo(10, 0);
      ctx.lineTo(-10, 0);
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.moveTo(0, 34);
      ctx.lineTo(10, 0);
      ctx.lineTo(-10, 0);
      ctx.closePath();
      fillAndStroke('#0F172A', subStroke);
      ctx.restore();
      return true;
    }

    default:
      return false;
  }
}
