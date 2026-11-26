import { RenderParams, posMod, shadeHexColor } from './helpers';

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

export function renderFurniturePack2(
  objectId: string,
  p: RenderParams
): boolean {
  const { ctx, t, fillAndStroke, isColorFilled, mainStroke, primaryFill, softFill } = p;
  const colMain = isColorFilled ? primaryFill : 'transparent';
  const colDark = isColorFilled ? softFill : 'transparent';
  const colLight = isColorFilled ? shadeHexColor(primaryFill, 18) : 'transparent';

  switch (objectId) {
    // 21. Family Dining Table & Chairs Set
    case 'furn-dining-set': {
      // Back chairs peeking behind table
      for (const cx of [-20, 20]) {
        rr(ctx, cx - 10, -26, 20, 24, 4);
        fillAndStroke(colDark);
      }
      // Left & Right side chairs
      for (const side of [-1, 1]) {
        const bx = side * 44;
        rr(ctx, bx - (side === -1 ? 6 : 0), -20, 6, 52, 2);
        fillAndStroke(colDark);
        rr(ctx, side === -1 ? -46 : 26, 8, 20, 7, 2);
        fillAndStroke(colLight);
        rr(ctx, side === -1 ? -30 : 26, 15, 5, 17, 1.5);
        fillAndStroke(colDark);
      }
      // Wooden Dining Tabletop & Legs
      rr(ctx, -36, -4, 72, 10, 3);
      fillAndStroke(colMain);
      rr(ctx, -30, 6, 6, 26, 2);
      fillAndStroke(colDark);
      rr(ctx, 24, 6, 6, 26, 2);
      fillAndStroke(colDark);
      // Centerpiece vase with swaying flower
      ctx.beginPath();
      ctx.arc(0, -10, 6, 0, Math.PI * 2);
      fillAndStroke('#38BDF8');
      ctx.beginPath();
      ctx.arc(Math.sin(t * 2.5) * 1.5, -20, 4.5, 0, Math.PI * 2);
      fillAndStroke('#F43F5E');
      return true;
    }

    // 22. Classic Wooden Dining Chair
    case 'furn-dining-chair': {
      // High backrest frame
      rr(ctx, -18, -42, 6, 48, 2);
      fillAndStroke(colDark);
      rr(ctx, 12, -42, 6, 48, 2);
      fillAndStroke(colDark);
      for (const sy of [-38, -26, -14]) {
        rr(ctx, -14, sy, 28, 6, 2);
        fillAndStroke(colMain);
      }
      // Seat cushion + wooden seat
      rr(ctx, -20, 2, 40, 8, 3);
      fillAndStroke('#EF4444');
      rr(ctx, -22, 8, 44, 6, 2);
      fillAndStroke(colMain);
      // Legs
      rr(ctx, -19, 14, 5, 26, 2);
      fillAndStroke(colDark);
      rr(ctx, 14, 14, 5, 26, 2);
      fillAndStroke(colDark);
      return true;
    }

    // 23. Swivel Counter Bar Stool (gently swivels)
    case 'furn-bar-stool': {
      const swiv = Math.sin(t * 2.6) * 0.14;
      // Chrome pedestal & circular footrest
      rr(ctx, -18, 34, 36, 5, 2.5);
      fillAndStroke('#94A3B8');
      rr(ctx, -3.5, -14, 7, 48, 2);
      fillAndStroke('#CBD5E1');
      rr(ctx, -14, 14, 28, 4, 2);
      fillAndStroke('#64748B');

      // Swiveling cushioned seat
      ctx.save();
      ctx.translate(0, -18);
      ctx.scale(1 - Math.abs(swiv) * 0.4, 1);
      rr(ctx, -20, -16, 40, 12, 5);
      fillAndStroke(colDark);
      rr(ctx, -22, -6, 44, 12, 6);
      fillAndStroke(colMain);
      ctx.restore();
      return true;
    }

    // 24. Kitchen Island Counter
    case 'furn-kitchen-island': {
      // Cabinet base
      rr(ctx, -46, -4, 92, 40, 4);
      fillAndStroke(colMain);
      // Marble overhanging countertop
      rr(ctx, -52, -12, 104, 10, 3);
      fillAndStroke('#F8FAFC');
      // 3 Cabinet panel doors
      for (const dx of [-30, 0, 30]) {
        rr(ctx, dx - 12, 2, 24, 28, 2);
        fillAndStroke(colLight);
        rr(ctx, dx - 3, 6, 6, 2.5, 1);
        fillAndStroke('#FACC15');
      }
      // Fruit bowl & kettle on counter
      ctx.beginPath();
      ctx.arc(-22, -14, 10, 0, Math.PI);
      ctx.closePath();
      fillAndStroke('#F59E0B');
      ctx.beginPath();
      ctx.arc(-25, -18, 4, 0, Math.PI * 2);
      fillAndStroke('#EF4444');
      ctx.beginPath();
      ctx.arc(-18, -18, 4, 0, Math.PI * 2);
      fillAndStroke('#22C55E');

      rr(ctx, 18, -26, 16, 14, 4);
      fillAndStroke('#CBD5E1');
      return true;
    }

    // 25. Kitchen Cupboard & Pantry
    case 'furn-kitchen-cabinet': {
      // Upper wall cabinet with glass doors showing dishes
      rr(ctx, -42, -46, 84, 34, 4);
      fillAndStroke(colMain);
      for (const gx of [-20, 20]) {
        rr(ctx, gx - 16, -42, 32, 26, 2);
        fillAndStroke('#BAE6FD');
        // Stacked plates inside
        rr(ctx, gx - 10, -24, 20, 4, 1);
        fillAndStroke('#FFFFFF');
        rr(ctx, gx - 10, -29, 20, 4, 1);
        fillAndStroke('#FEF08A');
      }
      // Lower counter & base cupboards
      rr(ctx, -46, -2, 92, 7, 2);
      fillAndStroke('#E2E8F0');
      rr(ctx, -44, 5, 88, 36, 3);
      fillAndStroke(colDark);
      for (const bx of [-21, 21]) {
        rr(ctx, bx - 17, 10, 34, 26, 2);
        fillAndStroke(colMain);
      }
      return true;
    }

    // 26. Crockery Cabinet / Dining Sideboard
    case 'furn-buffet-sideboard': {
      // Legs
      rr(ctx, -42, 26, 5, 12, 2);
      fillAndStroke('#451A03');
      rr(ctx, 37, 26, 5, 12, 2);
      fillAndStroke('#451A03');
      // Main sideboard cabinet
      rr(ctx, -46, -6, 92, 34, 4);
      fillAndStroke(colMain);
      // 3 Front panels
      for (const px of [-29, 0, 29]) {
        rr(ctx, px - 12, 0, 24, 22, 2);
        fillAndStroke(colLight);
      }
      // Sparkling glassware & plates displayed on top
      for (const gx of [-24, 0, 24]) {
        ctx.beginPath();
        ctx.arc(gx, -18, 9, 0, Math.PI * 2);
        fillAndStroke('#FEF3C7');
      }
      return true;
    }

    // 27. Baby Feeding High Chair
    case 'furn-high-chair': {
      // Splayed sturdy wooden legs
      ctx.strokeStyle = isColorFilled ? '#92400E' : mainStroke;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-14, 6);
      ctx.lineTo(-24, 40);
      ctx.moveTo(14, 6);
      ctx.lineTo(24, 40);
      ctx.moveTo(-19, 24);
      ctx.lineTo(19, 24);
      ctx.stroke();
      // Backrest & cushioned seat
      rr(ctx, -18, -32, 36, 32, 6);
      fillAndStroke(colMain);
      rr(ctx, -18, -2, 36, 12, 4);
      fillAndStroke(colLight);
      // Front feeding tray & bowl
      rr(ctx, -24, -10, 48, 7, 3);
      fillAndStroke('#FFFFFF');
      ctx.beginPath();
      ctx.arc(0, -13, 7, 0, Math.PI);
      ctx.closePath();
      fillAndStroke('#FACC15');
      return true;
    }

    // 28. Executive Office Desk
    case 'furn-office-desk': {
      // Side drawer pedestals
      rr(ctx, -46, 2, 24, 34, 3);
      fillAndStroke(colDark);
      rr(ctx, 22, 2, 24, 34, 3);
      fillAndStroke(colDark);
      for (const dy of [7, 20]) {
        rr(ctx, -42, dy, 16, 9, 1.5);
        fillAndStroke(colMain);
        rr(ctx, 26, dy, 16, 9, 1.5);
        fillAndStroke(colMain);
      }
      // Grand mahogany desktop
      rr(ctx, -50, -6, 100, 10, 3);
      fillAndStroke(colMain);
      // Open laptop glowing on center of desk
      rr(ctx, -14, -26, 28, 19, 2);
      fillAndStroke('#1E293B');
      rr(ctx, -11, -23, 22, 13, 1.5);
      fillAndStroke('#38BDF8');
      rr(ctx, -18, -8, 36, 3, 1);
      fillAndStroke('#94A3B8');
      // Brass desk lamp on right
      ctx.strokeStyle = isColorFilled ? '#F59E0B' : mainStroke;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(32, -6);
      ctx.lineTo(36, -24);
      ctx.lineTo(25, -24);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(24, -22, 5, Math.PI, Math.PI * 2);
      fillAndStroke('#FACC15');
      return true;
    }

    // 29. Student Study Desk
    case 'furn-study-table': {
      // Desk frame & legs
      rr(ctx, -42, -2, 84, 9, 3);
      fillAndStroke(colMain);
      rr(ctx, -38, 7, 6, 30, 2);
      fillAndStroke(colDark);
      rr(ctx, 32, 7, 6, 30, 2);
      fillAndStroke(colDark);
      // Stacked books on left
      rr(ctx, -34, -10, 22, 8, 2);
      fillAndStroke('#EF4444');
      rr(ctx, -32, -17, 19, 7, 2);
      fillAndStroke('#22C55E');
      // Open notebook center
      rr(ctx, -6, -7, 24, 5, 1);
      fillAndStroke('#FFFFFF');
      // Glowing study lamp on right
      rr(ctx, 26, -24, 4, 22, 1);
      fillAndStroke('#475569');
      ctx.beginPath();
      ctx.moveTo(16, -22);
      ctx.lineTo(36, -22);
      ctx.lineTo(32, -32);
      ctx.lineTo(20, -32);
      ctx.closePath();
      fillAndStroke('#FACC15');
      return true;
    }

    // 30. Rolling Swivel Office Chair
    case 'furn-office-chair': {
      const swiv = Math.sin(t * 2.4) * 0.08;
      // 5-star caster base & wheels
      rr(ctx, -3, 12, 6, 20, 2);
      fillAndStroke('#94A3B8');
      ctx.strokeStyle = isColorFilled ? '#475569' : mainStroke;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 30);
      ctx.lineTo(-22, 36);
      ctx.moveTo(0, 30);
      ctx.lineTo(22, 36);
      ctx.stroke();
      for (const wx of [-22, 0, 22]) {
        ctx.beginPath();
        ctx.arc(wx, 38, 3.5, 0, Math.PI * 2);
        fillAndStroke('#0F172A');
      }

      ctx.save();
      ctx.rotate(swiv);
      // Ergonomic high backrest
      rr(ctx, -18, -38, 36, 44, 9);
      fillAndStroke(colMain);
      rr(ctx, -13, -32, 26, 30, 6);
      fillAndStroke(colLight);
      // Seat & armrests
      rr(ctx, -22, 4, 44, 10, 5);
      fillAndStroke(colMain);
      rr(ctx, -26, -8, 6, 16, 2);
      fillAndStroke('#1E293B');
      rr(ctx, 20, -8, 6, 16, 2);
      fillAndStroke('#1E293B');
      ctx.restore();
      return true;
    }

    // 31. Racing Gaming Chair (pulsing RGB trim)
    case 'furn-gaming-chair': {
      // Base & casters
      rr(ctx, -3, 14, 6, 18, 2);
      fillAndStroke('#334155');
      rr(ctx, -22, 30, 44, 5, 2);
      fillAndStroke('#1E293B');
      for (const wx of [-20, 0, 20]) {
        ctx.beginPath();
        ctx.arc(wx, 38, 3.5, 0, Math.PI * 2);
        fillAndStroke(colMain);
      }
      // Racing bucket seat silhouette
      ctx.beginPath();
      ctx.moveTo(-18, 6);
      ctx.lineTo(-22, -16);
      ctx.lineTo(-14, -42);
      ctx.lineTo(14, -42);
      ctx.lineTo(22, -16);
      ctx.lineTo(18, 6);
      ctx.closePath();
      fillAndStroke('#0F172A');

      // Racing stripes + pulsing accent bolsters
      const pulse = 0.75 + 0.25 * Math.sin(t * 5);
      ctx.save();
      ctx.globalAlpha = pulse;
      rr(ctx, -12, -36, 24, 8, 3);
      fillAndStroke(colMain);
      rr(ctx, -14, -6, 28, 8, 3);
      fillAndStroke(colMain);
      ctx.restore();

      // Seat cushion
      rr(ctx, -23, 5, 46, 11, 5);
      fillAndStroke('#1E293B');
      return true;
    }

    // 32. Tall Wooden Bookshelf
    case 'furn-bookshelf': {
      // Outer wooden bookcase frame
      rr(ctx, -34, -46, 68, 90, 4);
      fillAndStroke(colMain);
      // 4 Interior shelf recesses packed with colorful books
      const bookPalette = ['#EF4444', '#3B82F6', '#10B981', '#F59E0B', '#A855F7', '#EC4899'];
      for (let row = 0; row < 4; row++) {
        const sy = -40 + row * 20;
        rr(ctx, -29, sy, 58, 16, 2);
        fillAndStroke('#1E293B');
        for (let b = 0; b < 6; b++) {
          const bh = 11 + ((row + b) % 3) * 1.8;
          rr(ctx, -27 + b * 9, sy + 16 - bh, 7.5, bh, 1);
          fillAndStroke(bookPalette[(row * 2 + b) % bookPalette.length]);
        }
      }
      return true;
    }

    // 33. Steel Office Filing Cabinet (middle drawer slides smoothly out showing folders)
    case 'furn-filing-cabinet': {
      const pull = (0.5 - 0.5 * Math.cos(t * 2.0)) * 10;
      rr(ctx, -26, -44, 52, 86, 4);
      fillAndStroke(colDark);

      for (let i = 0; i < 3; i++) {
        const dy = -38 + i * 26;
        const off = i === 1 ? pull : 0;
        // Manila folders peeking when middle drawer opens
        if (i === 1 && off > 2) {
          rr(ctx, -18, dy - 5 + off * 0.3, 36, 9, 1.5);
          fillAndStroke('#FDE047');
        }
        rr(ctx, -22 - off * 0.25, dy + off * 0.35, 44 + off * 0.5, 22, 2);
        fillAndStroke(i === 1 ? colLight : colMain);
        // Label card & silver handle
        rr(ctx, -9, dy + 4 + off * 0.35, 18, 6, 1);
        fillAndStroke('#F8FAFC');
        rr(ctx, -7, dy + 13 + off * 0.35, 14, 3, 1);
        fillAndStroke('#CBD5E1');
      }
      return true;
    }

    // 34. Boardroom Conference Table
    case 'furn-conference-table': {
      // Top & bottom executive chairs arranged around table
      for (const cx of [-28, 0, 28]) {
        rr(ctx, cx - 8, -32, 16, 12, 4);
        fillAndStroke('#334155');
        rr(ctx, cx - 8, 20, 16, 12, 4);
        fillAndStroke('#334155');
      }
      // Left & right head chairs
      rr(ctx, -52, -9, 12, 18, 4);
      fillAndStroke('#1E293B');
      rr(ctx, 40, -9, 12, 18, 4);
      fillAndStroke('#1E293B');
      // Grand oval mahogany boardroom table
      ctx.beginPath();
      ctx.ellipse(0, 0, 44, 22, 0, 0, Math.PI * 2);
      fillAndStroke(colMain);
      ctx.beginPath();
      ctx.ellipse(0, 0, 35, 14, 0, 0, Math.PI * 2);
      fillAndStroke(colLight);
      return true;
    }

    // 35. Arched Standing Floor Lamp (warm pulsing light cone)
    case 'furn-floor-lamp': {
      const glowAlpha = 0.25 + 0.12 * Math.sin(t * 3.0);
      // Soft light cone beneath dome
      if (isColorFilled) {
        const cone = ctx.createLinearGradient(14, -22, 14, 38);
        cone.addColorStop(0, `rgba(254, 240, 138, ${glowAlpha + 0.25})`);
        cone.addColorStop(1, 'rgba(254, 240, 138, 0)');
        ctx.fillStyle = cone;
        ctx.beginPath();
        ctx.moveTo(4, -20);
        ctx.lineTo(26, -20);
        ctx.lineTo(44, 38);
        ctx.lineTo(-14, 38);
        ctx.closePath();
        ctx.fill();
      }
      // Heavy round base
      rr(ctx, -32, 34, 26, 7, 3);
      fillAndStroke('#334155');
      // Tall graceful brass arch pole
      ctx.strokeStyle = isColorFilled ? '#F59E0B' : mainStroke;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-19, 34);
      ctx.lineTo(-19, -20);
      ctx.quadraticCurveTo(-19, -46, 15, -34);
      ctx.stroke();
      // Dome lampshade
      ctx.beginPath();
      ctx.arc(15, -22, 13, Math.PI, Math.PI * 2);
      ctx.closePath();
      fillAndStroke(colMain);
      return true;
    }

    // 36. Crystal Ceiling Chandelier (swaying & sparkling)
    case 'furn-chandelier': {
      const sway = Math.sin(t * 1.9) * 0.05;
      ctx.save();
      ctx.translate(0, -48);
      ctx.rotate(sway);
      ctx.translate(0, 48);

      // Ceiling chain & central gold rod
      rr(ctx, -2.5, -48, 5, 62, 2);
      fillAndStroke('#F59E0B');

      // Curved gold chandelier arms
      ctx.strokeStyle = isColorFilled ? '#F59E0B' : mainStroke;
      ctx.lineWidth = 3;
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(0, 4);
        ctx.quadraticCurveTo(side * 22, 18, side * 36, -6);
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(side * 12, 10, side * 19, -12);
        ctx.stroke();
      }

      // Candle bulbs + sparkling glows
      const flicker = 0.75 + 0.25 * Math.sin(t * 9);
      for (const [bx, by] of [[-36, -12], [-19, -18], [0, -20], [19, -18], [36, -12]]) {
        rr(ctx, bx - 2.5, by, 5, 8, 1);
        fillAndStroke('#FFFFFF');
        ctx.save();
        ctx.globalAlpha = flicker;
        ctx.beginPath();
        ctx.arc(bx, by - 4, 4, 0, Math.PI * 2);
        fillAndStroke('#FEF08A');
        ctx.restore();
      }

      // Hanging crystal drops
      for (const cx of [-26, 0, 26]) {
        ctx.beginPath();
        ctx.moveTo(cx, 10);
        ctx.lineTo(cx + 4, 19);
        ctx.lineTo(cx, 27);
        ctx.lineTo(cx - 4, 19);
        ctx.closePath();
        fillAndStroke('#BAE6FD');
      }
      ctx.restore();
      return true;
    }

    // 37. Standing Coat & Hat Rack
    case 'furn-coat-rack': {
      const sway = Math.sin(t * 2.2) * 0.06;
      // Tripod wooden base & tall pole
      ctx.strokeStyle = isColorFilled ? '#78350F' : mainStroke;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(0, 24);
      ctx.lineTo(-22, 40);
      ctx.moveTo(0, 24);
      ctx.lineTo(22, 40);
      ctx.stroke();
      rr(ctx, -3.5, -36, 7, 74, 3);
      fillAndStroke(colMain);

      // Curved coat hooks
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, -24);
      ctx.quadraticCurveTo(-16, -24, -18, -32);
      ctx.moveTo(0, -24);
      ctx.quadraticCurveTo(16, -24, 18, -32);
      ctx.stroke();

      // Hanging fedora hat on top left hook
      ctx.save();
      ctx.translate(-16, -34);
      ctx.rotate(-0.2 + sway);
      rr(ctx, -12, -2, 24, 4, 2);
      fillAndStroke('#1E293B');
      rr(ctx, -7, -10, 14, 9, 3);
      fillAndStroke('#334155');
      ctx.restore();

      // Hanging trench coat swaying gently on right hook
      ctx.save();
      ctx.translate(14, -24);
      ctx.rotate(sway);
      ctx.beginPath();
      ctx.moveTo(-4, 0);
      ctx.lineTo(10, 8);
      ctx.lineTo(14, 42);
      ctx.lineTo(-8, 42);
      ctx.closePath();
      fillAndStroke('#2563EB');
      ctx.restore();
      return true;
    }

    // 38. Entryway Shoe Rack Cabinet
    case 'furn-shoe-rack': {
      // Side uprights
      rr(ctx, -44, -30, 6, 66, 2);
      fillAndStroke(colDark);
      rr(ctx, 38, -30, 6, 66, 2);
      fillAndStroke(colDark);
      // 3 Horizontal shelves + tidy pairs of shoes
      const shoeColors = ['#EF4444', '#2563EB', '#10B981', '#F59E0B', '#A855F7', '#0F172A'];
      for (let r = 0; r < 3; r++) {
        const sy = -14 + r * 22;
        rr(ctx, -40, sy, 80, 5, 2);
        fillAndStroke(colMain);
        for (let s = 0; s < 2; s++) {
          const sx = -24 + s * 36;
          rr(ctx, sx - 10, sy - 9, 18, 9, 3);
          fillAndStroke(shoeColors[r * 2 + s]);
          rr(ctx, sx - 10, sy - 2.5, 20, 2.5, 1);
          fillAndStroke('#FFFFFF');
        }
      }
      return true;
    }

    // 39. Full-Length Standing Mirror (glossy shimmer sweep)
    case 'furn-wall-mirror': {
      // Back easel stand leg
      ctx.strokeStyle = isColorFilled ? '#92400E' : mainStroke;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(18, -16);
      ctx.lineTo(30, 40);
      ctx.stroke();

      // Ornate gold outer frame
      rr(ctx, -24, -44, 48, 86, 22);
      fillAndStroke(colMain);
      // Reflective mirror glass
      rr(ctx, -19, -39, 38, 76, 18);
      fillAndStroke('#BAE6FD');

      // Animated diagonal glass sheen
      if (isColorFilled) {
        const sweep = -54 + posMod(t * 36, 120);
        ctx.save();
        rr(ctx, -19, -39, 38, 76, 18);
        ctx.clip();
        ctx.translate(0, sweep);
        ctx.rotate(-0.45);
        ctx.fillStyle = 'rgba(255,255,255,0.55)';
        ctx.fillRect(-30, -6, 60, 12);
        ctx.restore();
      }
      return true;
    }

    // 40. Garden Porch Swing Bench (swings peacefully back and forth)
    case 'furn-patio-swing': {
      const swing = Math.sin(t * 2.1) * 0.14;
      // A-frame wooden supports
      ctx.strokeStyle = isColorFilled ? '#78350F' : mainStroke;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(-40, -32);
      ctx.lineTo(-48, 38);
      ctx.moveTo(-40, -32);
      ctx.lineTo(-30, 38);
      ctx.moveTo(40, -32);
      ctx.lineTo(48, 38);
      ctx.moveTo(40, -32);
      ctx.lineTo(30, 38);
      ctx.stroke();

      // Canopy roof awning
      ctx.beginPath();
      ctx.moveTo(-48, -28);
      ctx.lineTo(0, -44);
      ctx.lineTo(48, -28);
      ctx.closePath();
      fillAndStroke(colMain);

      // Swinging chains & hanging bench seat
      ctx.save();
      ctx.translate(0, -30);
      ctx.rotate(swing);
      ctx.strokeStyle = isColorFilled ? '#94A3B8' : mainStroke;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-26, 0);
      ctx.lineTo(-26, 44);
      ctx.moveTo(26, 0);
      ctx.lineTo(26, 44);
      ctx.stroke();

      // Hanging wooden bench & cushion
      rr(ctx, -30, 26, 60, 18, 4);
      fillAndStroke('#B45309');
      rr(ctx, -28, 40, 56, 9, 3);
      fillAndStroke('#FEF3C7');
      ctx.restore();
      return true;
    }

    default:
      return false;
  }
}
