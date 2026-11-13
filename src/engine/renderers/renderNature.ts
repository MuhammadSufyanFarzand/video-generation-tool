import { posMod, RenderParams } from './helpers';

export function renderNatureObject(objectId: string, p: RenderParams): boolean {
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
    case 'spinning-sun': {
      const s = 1 + Math.sin(t * 4) * 0.06;
      ctx.save();
      ctx.scale(s, s);
      // Rotating triangular golden sun rays
      ctx.save();
      ctx.rotate(t * 1.1);
      for (let i = 0; i < 12; i++) {
        ctx.rotate(Math.PI / 6);
        ctx.beginPath();
        ctx.moveTo(-6, -30);
        ctx.lineTo(0, i % 2 === 0 ? -52 : -43);
        ctx.lineTo(6, -30);
        ctx.closePath();
        fillAndStroke(isColorFilled ? (i % 2 === 0 ? '#F59E0B' : '#FACC15') : primaryFill, mainStroke);
      }
      ctx.restore();
      // Glowing solar core
      ctx.beginPath();
      ctx.arc(0, 0, 29, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#FACC15' : primaryFill, mainStroke);
      ctx.restore();
      return true;
    }

    case 'rotating-moon': {
      ctx.save();
      ctx.rotate(t * 0.5);
      ctx.beginPath();
      ctx.arc(0, 0, 38, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#E2E8F0' : primaryFill, mainStroke);
      // Distinct shaded lunar craters
      ctx.beginPath();
      ctx.arc(-12, -10, 8, 0, Math.PI * 2);
      ctx.arc(14, 8, 10, 0, Math.PI * 2);
      ctx.arc(-4, 18, 5, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#94A3B8' : softFill, mainStroke);
      ctx.restore();
      return true;
    }

    case 'crescent-moon': {
      ctx.save();
      ctx.rotate(Math.sin(t * 3) * 0.14);
      ctx.beginPath();
      ctx.arc(0, 0, 40, 0.45, Math.PI * 1.82);
      ctx.quadraticCurveTo(-12, 0, 18, 34);
      ctx.closePath();
      fillAndStroke(isColorFilled ? '#FDE047' : primaryFill, mainStroke);
      // Dangling golden star
      ctx.beginPath();
      ctx.arc(24, -14, 5.5, 0, Math.PI * 2);
      fillAndStroke(warmHighlight, mainStroke);
      ctx.restore();
      return true;
    }

    case 'shining-star': {
      const s = 0.9 + Math.sin(t * 6) * 0.14;
      ctx.save();
      ctx.scale(s, s);
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5 - Math.PI / 2;
        const r = i % 2 === 0 ? 44 : 18;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      fillAndStroke(isColorFilled ? '#FACC15' : primaryFill, mainStroke);
      ctx.restore();
      return true;
    }

    case 'shooting-star': {
      // Glowing diagonal tail + 5-point star head
      ctx.strokeStyle = isColorFilled ? '#FDE047' : subStroke;
      ctx.lineWidth = strokeWidth + 1;
      for (let i = 0; i < 3; i++) {
        const dash = posMod(t * 60 + i * 20, 60);
        ctx.beginPath();
        ctx.moveTo(16 - dash, -8 + i * 10);
        ctx.lineTo(-48 - dash * 0.4, 22 + i * 10);
        ctx.stroke();
      }
      ctx.save();
      ctx.translate(28, -14);
      ctx.rotate(t * 4);
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5;
        const r = i % 2 === 0 ? 22 : 9;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      fillAndStroke(warmHighlight, mainStroke);
      ctx.restore();
      return true;
    }

    case 'planet-earth': {
      ctx.beginPath();
      ctx.arc(0, 0, 40, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#0284C7' : 'transparent', mainStroke);
      // Continents scrolling horizontally
      const shift = Math.sin(t * 2) * 10;
      ctx.beginPath();
      ctx.ellipse(-10 + shift, -10, 14, 10, 0.3, 0, Math.PI * 2);
      ctx.ellipse(12 + shift, 12, 12, 15, -0.2, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#22C55E' : primaryFill, mainStroke);
      return true;
    }

    case 'mars-planet': {
      ctx.beginPath();
      ctx.arc(0, 0, 38, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#EA580C' : primaryFill, mainStroke);
      // Polar ice cap + red dust bands
      ctx.beginPath();
      ctx.arc(0, -28, 14, 0, Math.PI);
      fillAndStroke(isColorFilled ? '#F8FAFC' : 'transparent', mainStroke);
      ctx.strokeStyle = mainStroke;
      ctx.beginPath();
      ctx.moveTo(-28, 4);
      ctx.quadraticCurveTo(0, 12, 28, 2);
      ctx.stroke();
      return true;
    }

    case 'saturn-planet': {
      ctx.save();
      ctx.rotate(-0.28 + Math.sin(t * 2) * 0.08);
      ctx.beginPath();
      ctx.arc(0, 0, 28, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#F59E0B' : primaryFill, mainStroke);
      // Concentric planetary rings
      ctx.strokeStyle = isColorFilled ? '#FDE047' : subStroke;
      ctx.lineWidth = strokeWidth + 3.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, 62, 16, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'floating-cloud': {
      ctx.save();
      ctx.translate(Math.sin(t * 2.5) * 6, 0);
      // Soft lower shadow puff
      ctx.beginPath();
      ctx.roundRect(-42, 4, 84, 18, 9);
      fillAndStroke(isColorFilled ? '#CBD5E1' : softFill, mainStroke);
      // Fluffy white cumulus cloud body
      ctx.beginPath();
      ctx.arc(-28, 4, 20, Math.PI * 0.5, Math.PI * 1.6);
      ctx.arc(0, -10, 26, Math.PI * 1.05, Math.PI * 1.95);
      ctx.arc(28, 4, 18, Math.PI * 1.4, Math.PI * 0.5);
      ctx.closePath();
      fillAndStroke(isColorFilled ? '#F8FAFC' : primaryFill, mainStroke);
      ctx.restore();
      return true;
    }

    case 'rain-cloud': {
      // Dark storm cloud with falling blue rain droplets
      ctx.beginPath();
      ctx.arc(-26, -12, 20, Math.PI * 0.5, Math.PI * 1.6);
      ctx.arc(0, -24, 24, Math.PI * 1.05, Math.PI * 1.95);
      ctx.arc(28, -10, 18, Math.PI * 1.4, Math.PI * 0.5);
      ctx.closePath();
      fillAndStroke(isColorFilled ? '#475569' : primaryFill, mainStroke);
      ctx.strokeStyle = isColorFilled ? '#38BDF8' : subStroke;
      ctx.lineWidth = strokeWidth + 0.8;
      for (let i = 0; i < 5; i++) {
        const drop = posMod(t * 3.5 + i * 0.22, 1);
        ctx.beginPath();
        ctx.moveTo(-30 + i * 15, 10 + drop * 34);
        ctx.lineTo(-34 + i * 15, 20 + drop * 34);
        ctx.stroke();
      }
      return true;
    }

    case 'rain-drops': {
      // Three large teardrop falling raindrops
      for (let i = -1; i <= 1; i++) {
        const yOff = posMod(t * 2.5 + (i + 1) * 0.33, 1) * 44 - 22;
        const x = i * 28;
        ctx.beginPath();
        ctx.moveTo(x, yOff - 18);
        ctx.quadraticCurveTo(x + 14, yOff + 4, x, yOff + 14);
        ctx.quadraticCurveTo(x - 14, yOff + 4, x, yOff - 18);
        ctx.closePath();
        fillAndStroke(isColorFilled ? '#38BDF8' : primaryFill, mainStroke);
      }
      return true;
    }

    case 'lightning-bolt': {
      const s = 1 + Math.sin(t * 22) * 0.08;
      ctx.save();
      ctx.scale(s, s);
      ctx.beginPath();
      ctx.moveTo(10, -54);
      ctx.lineTo(-26, 2);
      ctx.lineTo(4, 2);
      ctx.lineTo(-14, 54);
      ctx.lineTo(28, -6);
      ctx.lineTo(-2, -6);
      ctx.closePath();
      fillAndStroke(warmHighlight, mainStroke);
      ctx.restore();
      return true;
    }

    case 'snowflake': {
      ctx.save();
      ctx.rotate(t * 0.8);
      ctx.strokeStyle = isColorFilled ? '#38BDF8' : mainStroke;
      ctx.lineWidth = strokeWidth + 0.8;
      for (let i = 0; i < 6; i++) {
        ctx.rotate(Math.PI / 3);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -46);
        ctx.moveTo(-12, -26);
        ctx.lineTo(0, -36);
        ctx.lineTo(12, -26);
        ctx.moveTo(-8, -14);
        ctx.lineTo(0, -20);
        ctx.lineTo(8, -14);
        ctx.stroke();
      }
      ctx.restore();
      return true;
    }

    case 'autumn-leaf': {
      // Maple-style multi-pointed leaf swaying as it falls
      ctx.save();
      ctx.rotate(Math.sin(t * 3.5) * 0.35);
      ctx.beginPath();
      ctx.moveTo(0, 44);
      ctx.lineTo(0, 22);
      ctx.lineTo(-34, 14);
      ctx.lineTo(-20, -4);
      ctx.lineTo(-36, -24);
      ctx.lineTo(-12, -20);
      ctx.lineTo(0, -46);
      ctx.lineTo(12, -20);
      ctx.lineTo(36, -24);
      ctx.lineTo(20, -4);
      ctx.lineTo(34, 14);
      ctx.lineTo(0, 22);
      ctx.closePath();
      fillAndStroke(isColorFilled ? '#EA580C' : primaryFill, mainStroke);
      ctx.restore();
      return true;
    }

    case 'green-leaf': {
      ctx.save();
      ctx.rotate(Math.sin(t * 3) * 0.18);
      ctx.beginPath();
      ctx.moveTo(0, 46);
      ctx.quadraticCurveTo(-42, 4, 0, -46);
      ctx.quadraticCurveTo(42, 4, 0, 46);
      ctx.closePath();
      fillAndStroke(isColorFilled ? '#22C55E' : primaryFill, mainStroke);
      // Leaf veins
      ctx.strokeStyle = mainStroke;
      ctx.beginPath();
      ctx.moveTo(0, 44);
      ctx.lineTo(0, -36);
      ctx.moveTo(0, 10);
      ctx.lineTo(-16, -4);
      ctx.moveTo(0, -6);
      ctx.lineTo(16, -20);
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'tree-sapling': {
      const sway = Math.sin(t * 3.5) * 0.08;
      // Rich brown soil mound
      ctx.beginPath();
      ctx.arc(0, 48, 30, Math.PI, 0);
      fillAndStroke(isColorFilled ? '#78350F' : softFill, mainStroke);
      ctx.save();
      ctx.translate(0, 38);
      ctx.rotate(sway);
      // Tapered brown wooden tree trunk & branches
      ctx.beginPath();
      ctx.moveTo(-7, 0);
      ctx.lineTo(-3, -52);
      ctx.lineTo(3, -52);
      ctx.lineTo(7, 0);
      ctx.closePath();
      fillAndStroke(isColorFilled ? '#92400E' : softFill, mainStroke);
      // Lush multi-layered green tree canopy & side leaves
      ctx.beginPath();
      ctx.arc(-18, -48, 16, 0, Math.PI * 2);
      ctx.arc(18, -48, 16, 0, Math.PI * 2);
      ctx.arc(0, -64, 22, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#16A34A' : primaryFill, mainStroke);
      ctx.restore();
      return true;
    }

    case 'blooming-flower': {
      const bloom = 0.88 + Math.sin(t * 3) * 0.12;
      // Green stem & pair of leaves
      ctx.strokeStyle = isColorFilled ? '#15803D' : mainStroke;
      ctx.lineWidth = strokeWidth + 1.5;
      ctx.beginPath();
      ctx.moveTo(0, 8);
      ctx.lineTo(0, 54);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(-12, 32, 12, 6, -0.4, 0, Math.PI * 2);
      ctx.ellipse(12, 26, 12, 6, 0.4, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#22C55E' : softFill, mainStroke);
      // Blooming petals & golden pollen center
      ctx.save();
      ctx.translate(0, -10);
      ctx.scale(bloom, bloom);
      for (let i = 0; i < 6; i++) {
        ctx.rotate(Math.PI / 3);
        ctx.beginPath();
        ctx.ellipse(0, -22, 11, 18, 0, 0, Math.PI * 2);
        fillAndStroke(primaryFill, mainStroke);
      }
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      fillAndStroke(warmHighlight, mainStroke);
      ctx.restore();
      return true;
    }

    case 'flowing-river': {
      // Filled winding blue river stream with current ripples
      ctx.beginPath();
      ctx.moveTo(-24, -48);
      ctx.bezierCurveTo(-52, -16, 12, 16, -24, 48);
      ctx.lineTo(24, 48);
      ctx.bezierCurveTo(60, 16, -4, -16, 24, -48);
      ctx.closePath();
      fillAndStroke(isColorFilled ? '#0EA5E9' : primaryFill, mainStroke);
      ctx.strokeStyle = isColorFilled ? '#E0F2FE' : subStroke;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        for (let y = -40; y <= 40; y += 8) {
          const x = i * 12 + Math.sin(y * 0.08 - t * 5) * 10;
          if (y === -40) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      return true;
    }

    case 'ocean-wave': {
      // Curling cresting blue ocean wave with white seafoam crest
      const crest = Math.sin(t * 4) * 6;
      ctx.beginPath();
      ctx.moveTo(-60, 32);
      ctx.quadraticCurveTo(-30, -34 + crest, 24, -26 + crest);
      ctx.quadraticCurveTo(8, -4, 28, 12);
      ctx.lineTo(60, 32);
      ctx.closePath();
      fillAndStroke(isColorFilled ? '#0284C7' : primaryFill, mainStroke);
      // White seafoam cap
      ctx.beginPath();
      ctx.arc(22, -24 + crest, 10, 0, Math.PI * 2);
      ctx.arc(8, -28 + crest, 8, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#F8FAFC' : softFill, mainStroke);
      return true;
    }

    case 'water-splash': {
      // Crown splash with flying droplets
      ctx.beginPath();
      ctx.moveTo(-44, 28);
      ctx.lineTo(-32, -16);
      ctx.lineTo(-12, 8);
      ctx.lineTo(0, -28);
      ctx.lineTo(12, 8);
      ctx.lineTo(32, -16);
      ctx.lineTo(44, 28);
      ctx.closePath();
      fillAndStroke(isColorFilled ? '#38BDF8' : primaryFill, mainStroke);
      const dropY = Math.abs(Math.sin(t * 6)) * 18;
      ctx.beginPath();
      ctx.arc(-24, -28 - dropY, 5, 0, Math.PI * 2);
      ctx.arc(0, -40 - dropY, 6, 0, Math.PI * 2);
      ctx.arc(24, -28 - dropY, 5, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#7DD3FC' : subStroke, mainStroke);
      return true;
    }

    case 'water-ripple': {
      for (let i = 0; i < 3; i++) {
        const p = posMod(t * 1.4 + i * 0.33, 1);
        ctx.save();
        ctx.globalAlpha = 1 - p;
        ctx.strokeStyle = isColorFilled ? '#0EA5E9' : mainStroke;
        ctx.lineWidth = strokeWidth + 0.8;
        ctx.beginPath();
        ctx.ellipse(0, 0, 10 + p * 54, 4 + p * 22, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      return true;
    }

    case 'fire-flame': {
      const f = Math.sin(t * 18) * 6;
      // Outer orange-red flame
      ctx.beginPath();
      ctx.moveTo(0, -48 + f);
      ctx.quadraticCurveTo(38, -8, 26, 38);
      ctx.quadraticCurveTo(0, 48, -26, 38);
      ctx.quadraticCurveTo(-38, -8, 0, -48 + f);
      ctx.closePath();
      fillAndStroke(isColorFilled ? '#EF4444' : primaryFill, mainStroke);
      // Inner golden-yellow core flame
      ctx.beginPath();
      ctx.moveTo(0, -18 - f * 0.5);
      ctx.quadraticCurveTo(18, 10, 12, 35);
      ctx.lineTo(-12, 35);
      ctx.quadraticCurveTo(-18, 10, 0, -18 - f * 0.5);
      ctx.closePath();
      fillAndStroke(warmHighlight, mainStroke);
      return true;
    }

    case 'smoke-plume': {
      for (let i = 0; i < 4; i++) {
        const p = posMod(t * 1.5 + i * 0.25, 1);
        ctx.save();
        ctx.globalAlpha = Math.max(0.25, 1 - p * 0.85);
        ctx.beginPath();
        ctx.arc(Math.sin(t * 3 + i) * 10, 36 - p * 74, 8 + p * 20, 0, Math.PI * 2);
        fillAndStroke(isColorFilled ? '#94A3B8' : softFill, mainStroke);
        ctx.restore();
      }
      return true;
    }

    case 'tornado': {
      // Spinning stacked funnel rings tapering down
      for (let i = 0; i < 7; i++) {
        const y = -42 + i * 14;
        const rx = 46 - i * 5.5;
        const sx = Math.sin(t * 10 + i) * 6;
        ctx.beginPath();
        ctx.ellipse(sx, y, Math.max(4, rx), 6, 0, 0, Math.PI * 2);
        fillAndStroke(isColorFilled ? '#64748B' : softFill, mainStroke);
      }
      return true;
    }

    case 'whirlpool': {
      ctx.save();
      ctx.rotate(t * 3.5);
      ctx.strokeStyle = isColorFilled ? '#0284C7' : mainStroke;
      ctx.lineWidth = strokeWidth + 1;
      ctx.beginPath();
      for (let a = 0; a < Math.PI * 6; a += 0.2) {
        const r = a * 2.8;
        const x = Math.cos(a) * r;
        const y = Math.sin(a) * r;
        if (a === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'earthquake-dust': {
      const shake = Math.sin(t * 35) * 3;
      ctx.save();
      ctx.translate(shake, 0);
      // Earth slab + jagged ground fissure crack
      ctx.beginPath();
      ctx.roundRect(-58, -8, 116, 44, 6);
      fillAndStroke(isColorFilled ? '#92400E' : softFill, mainStroke);
      ctx.strokeStyle = mainStroke;
      ctx.lineWidth = strokeWidth + 1.5;
      ctx.beginPath();
      ctx.moveTo(-58, 12);
      ctx.lineTo(-26, 12);
      ctx.lineTo(-14, 34);
      ctx.lineTo(0, -8);
      ctx.lineTo(16, 28);
      ctx.lineTo(28, 12);
      ctx.lineTo(58, 12);
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'meteorite': {
      ctx.save();
      ctx.rotate(-0.5);
      // Flaming trail + jagged asteroid rock
      ctx.beginPath();
      ctx.moveTo(-18, -18);
      ctx.lineTo(-64, 0);
      ctx.lineTo(-18, 18);
      fillAndStroke(warmHighlight, mainStroke);
      ctx.beginPath();
      ctx.arc(8, 0, 22, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#78350F' : primaryFill, mainStroke);
      ctx.restore();
      return true;
    }

    case 'rainbow-arc': {
      const cols = ['#EF4444', '#F59E0B', '#FACC15', '#22C55E', '#38BDF8', '#A855F7'];
      for (let i = 0; i < cols.length; i++) {
        ctx.strokeStyle = isOutlineOnly ? mainStroke : cols[i];
        ctx.lineWidth = strokeWidth + 2.2;
        ctx.beginPath();
        ctx.arc(0, 30, Math.max(10, 56 - i * 7), Math.PI, 0);
        ctx.stroke();
      }
      return true;
    }

    case 'sand-dune': {
      ctx.beginPath();
      ctx.moveTo(-64, 36);
      ctx.quadraticCurveTo(-24, -18, 22, 16);
      ctx.quadraticCurveTo(44, -8, 64, 36);
      ctx.closePath();
      fillAndStroke(isColorFilled ? '#F59E0B' : primaryFill, mainStroke);
      return true;
    }

    case 'falling-rock': {
      const y = posMod(t * 2.5, 1) * 40 - 20;
      ctx.save();
      ctx.translate(0, y);
      ctx.rotate(t * 4);
      ctx.beginPath();
      ctx.moveTo(-22, -14);
      ctx.lineTo(4, -26);
      ctx.lineTo(26, -8);
      ctx.lineTo(18, 22);
      ctx.lineTo(-18, 18);
      ctx.closePath();
      fillAndStroke(isColorFilled ? '#64748B' : primaryFill, mainStroke);
      ctx.restore();
      return true;
    }

    case 'volcano-lava': {
      // Rocky brown-slate volcano cone + glowing red-orange magma crater & fountain
      ctx.beginPath();
      ctx.moveTo(-56, 44);
      ctx.lineTo(-18, -12);
      ctx.lineTo(18, -12);
      ctx.lineTo(56, 44);
      ctx.closePath();
      fillAndStroke(isColorFilled ? '#57534E' : softFill, mainStroke);
      // Flowing lava cap down the rim
      ctx.beginPath();
      ctx.moveTo(-18, -12);
      ctx.lineTo(18, -12);
      ctx.lineTo(25, 6);
      ctx.quadraticCurveTo(10, -2, 0, 10);
      ctx.quadraticCurveTo(-10, -2, -25, 6);
      ctx.closePath();
      fillAndStroke(isColorFilled ? '#EF4444' : warmHighlight, mainStroke);
      const h = 24 + Math.abs(Math.sin(t * 8)) * 22;
      ctx.strokeStyle = isOutlineOnly ? mainStroke : '#F97316';
      ctx.lineWidth = strokeWidth + 2.5;
      ctx.beginPath();
      ctx.moveTo(0, -12);
      ctx.quadraticCurveTo(-24, -12 - h, -36, 4);
      ctx.moveTo(0, -12);
      ctx.quadraticCurveTo(24, -12 - h, 36, 4);
      ctx.stroke();
      return true;
    }

    case 'icicle-drop': {
      // Three pointed icicles hanging from top bar + falling water drop
      ctx.beginPath();
      ctx.moveTo(-48, -42);
      ctx.lineTo(-32, 6);
      ctx.lineTo(-16, -42);
      ctx.lineTo(0, 24);
      ctx.lineTo(16, -42);
      ctx.lineTo(32, 2);
      ctx.lineTo(48, -42);
      ctx.closePath();
      fillAndStroke(glassFill, mainStroke);
      const dropY = 28 + posMod(t * 2, 1) * 24;
      ctx.beginPath();
      ctx.arc(0, dropY, 4, 0, Math.PI * 2);
      fillAndStroke(subStroke, mainStroke);
      return true;
    }

    case 'wind-gust': {
      ctx.strokeStyle = subStroke;
      for (let i = -1; i <= 1; i++) {
        const shift = posMod(t * 50 + i * 20, 40) - 20;
        const y = i * 20;
        ctx.beginPath();
        ctx.moveTo(-52 + shift, y);
        ctx.lineTo(28 + shift, y);
        ctx.arc(28 + shift, y - 8, 8, Math.PI * 0.5, -Math.PI * 0.5, true);
        ctx.stroke();
      }
      return true;
    }

    case 'bubble-float': {
      const y = Math.sin(t * 3) * 8;
      ctx.beginPath();
      ctx.arc(-14, y, 24, 0, Math.PI * 2);
      fillAndStroke(glassFill, mainStroke);
      ctx.beginPath();
      ctx.arc(22, -18 - y, 14, 0, Math.PI * 2);
      fillAndStroke(glassFill, subStroke);
      return true;
    }

    case 'dew-drop': {
      const s = 1 + Math.sin(t * 4) * 0.06;
      ctx.save();
      ctx.scale(s, s);
      ctx.beginPath();
      ctx.moveTo(0, -44);
      ctx.quadraticCurveTo(36, 10, 0, 42);
      ctx.quadraticCurveTo(-36, 10, 0, -44);
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      ctx.restore();
      return true;
    }

    case 'comets': {
      ctx.beginPath();
      ctx.moveTo(28, -22);
      ctx.lineTo(-56, 12);
      ctx.lineTo(-42, 34);
      ctx.closePath();
      fillAndStroke(softFill, subStroke);
      ctx.beginPath();
      ctx.arc(28, -22, 16, 0, Math.PI * 2);
      fillAndStroke(primaryFill, mainStroke);
      return true;
    }

    case 'galaxy-swirl': {
      ctx.save();
      ctx.rotate(t * 1.5);
      ctx.strokeStyle = subStroke;
      for (let arm = 0; arm < 2; arm++) {
        ctx.rotate(Math.PI);
        ctx.beginPath();
        for (let a = 0; a < Math.PI * 2.5; a += 0.2) {
          const r = a * 6.5;
          ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(0, 0, 9, 0, Math.PI * 2);
      fillAndStroke(warmHighlight, mainStroke);
      ctx.restore();
      return true;
    }

    case 'aurora-lights': {
      // Shimmering vertical curtain ribbons
      for (let x = -48; x <= 48; x += 12) {
        const h = 22 + Math.sin(t * 4 + x * 0.1) * 14;
        ctx.strokeStyle = x % 24 === 0 ? subStroke : mainStroke;
        ctx.beginPath();
        ctx.moveTo(x, -h);
        ctx.lineTo(x + 4, h);
        ctx.stroke();
      }
      return true;
    }

    case 'sun-ray-beam': {
      ctx.beginPath();
      ctx.arc(-36, -36, 22, 0, Math.PI * 2);
      fillAndStroke(warmHighlight, mainStroke);
      ctx.strokeStyle = subStroke;
      for (let i = 0; i < 5; i++) {
        const a = 0.2 + i * 0.22;
        ctx.beginPath();
        ctx.moveTo(-36 + Math.cos(a) * 26, -36 + Math.sin(a) * 26);
        ctx.lineTo(-36 + Math.cos(a) * 86, -36 + Math.sin(a) * 86);
        ctx.stroke();
      }
      return true;
    }

    case 'eclipse-sun': {
      // Glowing outer corona + dark moon disc sliding over sun
      ctx.beginPath();
      ctx.arc(0, 0, 38, 0, Math.PI * 2);
      fillAndStroke(warmHighlight, subStroke);
      const shift = Math.sin(t * 1.8) * 10;
      ctx.beginPath();
      ctx.arc(shift, 0, 34, 0, Math.PI * 2);
      fillAndStroke('#0F172A', mainStroke);
      return true;
    }

    default:
      return false;
  }
}
