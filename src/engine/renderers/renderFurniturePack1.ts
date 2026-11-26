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

export function renderFurniturePack1(
  objectId: string,
  p: RenderParams
): boolean {
  const { ctx, t, fillAndStroke, isColorFilled, mainStroke, primaryFill, softFill } = p;
  const fabricMain = isColorFilled ? primaryFill : 'transparent';
  const fabricDark = isColorFilled ? softFill : 'transparent';
  const fabricLight = isColorFilled ? shadeHexColor(primaryFill, 18) : 'transparent';

  switch (objectId) {
    // 1. 3-Seater Living Sofa
    case 'furn-3seat-sofa': {
      const cushionSquish = Math.sin(t * 2.4) * 1.2;
      // Wooden legs
      rr(ctx, -44, 24, 6, 12, 2);
      fillAndStroke('#78350F');
      rr(ctx, 38, 24, 6, 12, 2);
      fillAndStroke('#78350F');

      // Backrest frame
      rr(ctx, -46, -24, 92, 34, 8);
      fillAndStroke(fabricDark);

      // 3 Back cushions
      for (const cx of [-27, 0, 27]) {
        rr(ctx, cx - 13, -20, 26, 24, 6);
        fillAndStroke(fabricMain);
      }

      // Base frame
      rr(ctx, -48, 12, 96, 15, 4);
      fillAndStroke(fabricDark);

      // 3 Plush seat cushions
      for (const cx of [-26, 0, 26]) {
        rr(ctx, cx - 13, 2 + cushionSquish * 0.4, 26, 13, 5);
        fillAndStroke(fabricLight);
      }

      // Rolled armrests left & right
      rr(ctx, -52, -8, 14, 34, 6);
      fillAndStroke(fabricMain);
      rr(ctx, 38, -8, 14, 34, 6);
      fillAndStroke(fabricMain);

      // Decorative throw pillows
      ctx.save();
      ctx.translate(-32, -3);
      ctx.rotate(-0.18 + Math.sin(t * 2) * 0.04);
      rr(ctx, -8, -8, 16, 16, 4);
      fillAndStroke('#FACC15');
      ctx.restore();

      ctx.save();
      ctx.translate(32, -3);
      ctx.rotate(0.18 - Math.sin(t * 2) * 0.04);
      rr(ctx, -8, -8, 16, 16, 4);
      fillAndStroke('#F43F5E');
      ctx.restore();
      return true;
    }

    // 2. L-Shape Sectional Sofa
    case 'furn-l-sectional-sofa': {
      // Legs
      for (const lx of [-48, -14, 42]) {
        rr(ctx, lx, 28, 5, 9, 2);
        fillAndStroke('#451A03');
      }
      // Backrest
      rr(ctx, -48, -26, 96, 30, 7);
      fillAndStroke(fabricDark);
      // Right chaise extension
      rr(ctx, 14, -4, 36, 34, 6);
      fillAndStroke(fabricLight);
      // Main seat section
      rr(ctx, -44, -2, 60, 24, 5);
      fillAndStroke(fabricMain);
      // Left armrest
      rr(ctx, -52, -12, 11, 38, 5);
      fillAndStroke(fabricDark);
      // Right armrest
      rr(ctx, 43, -12, 10, 38, 5);
      fillAndStroke(fabricDark);
      // Accent cushions
      for (let i = 0; i < 3; i++) {
        rr(ctx, -36 + i * 24, -18, 18, 15, 4);
        fillAndStroke(i === 1 ? '#F59E0B' : '#FEF3C7');
      }
      return true;
    }

    // 3. Classic Wingback Armchair
    case 'furn-armchair': {
      const bob = Math.sin(t * 2.5) * 1;
      // Legs
      rr(ctx, -24, 24, 5, 14, 2);
      fillAndStroke('#78350F');
      rr(ctx, 19, 24, 5, 14, 2);
      fillAndStroke('#78350F');
      // High wingback silhouette
      ctx.beginPath();
      ctx.moveTo(-26, 8);
      ctx.quadraticCurveTo(-32, -24, -20, -36);
      ctx.quadraticCurveTo(0, -42, 20, -36);
      ctx.quadraticCurveTo(32, -24, 26, 8);
      ctx.closePath();
      fillAndStroke(fabricMain);
      // Tufted buttons
      if (isColorFilled) {
        ctx.fillStyle = '#0F172A';
        for (const [bx, by] of [[-9, -22], [9, -22], [0, -12]]) {
          ctx.beginPath();
          ctx.arc(bx, by, 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      // Seat cushion
      rr(ctx, -24, 4 + bob * 0.4, 48, 15, 5);
      fillAndStroke(fabricLight);
      // Lower skirt + rolled arms
      rr(ctx, -28, 15, 56, 12, 4);
      fillAndStroke(fabricDark);
      rr(ctx, -34, -4, 12, 28, 6);
      fillAndStroke(fabricDark);
      rr(ctx, 22, -4, 12, 28, 6);
      fillAndStroke(fabricDark);
      return true;
    }

    // 4. Recliner Lounge Chair (smoothly leans back & extends footrest)
    case 'furn-recliner': {
      const recline = 0.5 - 0.5 * Math.cos(t * 1.9);
      // Base pedestal
      rr(ctx, -24, 26, 48, 10, 3);
      fillAndStroke('#451A03');

      // Tilting backrest
      ctx.save();
      ctx.translate(-14, 12);
      ctx.rotate(-0.12 - recline * 0.48);
      rr(ctx, -14, -44, 22, 48, 8);
      fillAndStroke(fabricMain);
      rr(ctx, -12, -40, 16, 18, 6);
      fillAndStroke(fabricLight);
      ctx.restore();

      // Extending footrest flap
      ctx.save();
      ctx.translate(18, 16);
      ctx.rotate(recline * -1.1);
      rr(ctx, -4, 0, 12, 22, 4);
      fillAndStroke(fabricLight);
      ctx.restore();

      // Seat & padded armrest
      rr(ctx, -22, 6, 44, 16, 6);
      fillAndStroke(fabricMain);
      rr(ctx, -20, -2, 38, 12, 6);
      fillAndStroke(fabricDark);
      return true;
    }

    // 5. Wooden Rocking Chair (smoothly rocks back and forth)
    case 'furn-rocking-chair': {
      const rock = Math.sin(t * 2.6) * 0.16;
      ctx.save();
      ctx.translate(0, 26);
      ctx.rotate(rock);
      ctx.translate(0, -26);

      // Curved bottom rocker runner
      ctx.strokeStyle = isColorFilled ? '#78350F' : mainStroke;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(-34, 26);
      ctx.quadraticCurveTo(0, 40, 34, 26);
      ctx.stroke();

      // Legs & stretchers
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-18, 8);
      ctx.lineTo(-22, 30);
      ctx.moveTo(16, 8);
      ctx.lineTo(20, 30);
      ctx.moveTo(-20, 19);
      ctx.lineTo(18, 19);
      ctx.stroke();

      // Slatted high backrest
      ctx.beginPath();
      ctx.moveTo(-20, 8);
      ctx.lineTo(-28, -36);
      ctx.moveTo(-12, 8);
      ctx.lineTo(-18, -34);
      ctx.moveTo(-4, 8);
      ctx.lineTo(-9, -34);
      ctx.stroke();

      // Top crest rail
      rr(ctx, -32, -40, 28, 7, 3);
      fillAndStroke(fabricMain);

      // Wooden seat & armrest
      rr(ctx, -22, 4, 42, 7, 3);
      fillAndStroke(fabricMain);
      rr(ctx, -22, -10, 36, 5, 2.5);
      fillAndStroke(fabricLight);
      ctx.restore();
      return true;
    }

    // 6. Cozy Bean Bag Chair
    case 'furn-bean-bag': {
      const sq = Math.sin(t * 3.1) * 0.04;
      ctx.save();
      ctx.translate(0, 26);
      ctx.scale(1 + sq, 1 - sq);
      ctx.translate(0, -26);

      ctx.beginPath();
      ctx.moveTo(-36, 26);
      ctx.bezierCurveTo(-44, 6, -34, -26, -6, -34);
      ctx.bezierCurveTo(18, -38, 30, -14, 34, 0);
      ctx.bezierCurveTo(44, 14, 38, 30, 18, 32);
      ctx.quadraticCurveTo(-10, 36, -36, 26);
      ctx.closePath();
      fillAndStroke(fabricMain);

      // Seam curves
      ctx.strokeStyle = isColorFilled ? 'rgba(15,23,42,0.35)' : mainStroke;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-6, -33);
      ctx.quadraticCurveTo(-18, 0, -14, 31);
      ctx.moveTo(-6, -33);
      ctx.quadraticCurveTo(14, -4, 16, 31);
      ctx.stroke();
      ctx.restore();
      return true;
    }

    // 7. Tufted Ottoman / Footstool
    case 'furn-ottoman': {
      // Turned wooden legs
      for (const lx of [-28, 22]) {
        rr(ctx, lx, 14, 6, 18, 2);
        fillAndStroke('#78350F');
      }
      // Wooden base trim
      rr(ctx, -34, 8, 68, 9, 3);
      fillAndStroke('#92400E');
      // Plush tufted cushion top
      rr(ctx, -36, -14, 72, 24, 9);
      fillAndStroke(fabricMain);
      // Tufted dimples
      if (isColorFilled) {
        ctx.fillStyle = '#0F172A';
        for (const bx of [-18, 0, 18]) {
          ctx.beginPath();
          ctx.arc(bx, -3, 2.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      return true;
    }

    // 8. Classic Wooden Bench
    case 'furn-wooden-bench': {
      // Legs
      for (const lx of [-42, 36]) {
        rr(ctx, lx, 6, 6, 26, 2);
        fillAndStroke('#78350F');
      }
      // Backrest wooden slats
      rr(ctx, -44, -28, 88, 7, 2);
      fillAndStroke(fabricMain);
      rr(ctx, -44, -17, 88, 7, 2);
      fillAndStroke(fabricLight);
      // Vertical posts
      rr(ctx, -42, -30, 6, 38, 2);
      fillAndStroke('#78350F');
      rr(ctx, 36, -30, 6, 38, 2);
      fillAndStroke('#78350F');
      // Seat plank
      rr(ctx, -48, 2, 96, 9, 3);
      fillAndStroke(fabricMain);
      return true;
    }

    // 9. Living Room Coffee Table (with steaming coffee mug & books)
    case 'furn-coffee-table': {
      // Tapered wooden legs
      rr(ctx, -40, 6, 6, 28, 2);
      fillAndStroke('#78350F');
      rr(ctx, 34, 6, 6, 28, 2);
      fillAndStroke('#78350F');
      // Lower shelf
      rr(ctx, -38, 18, 76, 5, 2);
      fillAndStroke(fabricDark);
      // Tabletop
      rr(ctx, -48, -2, 96, 10, 4);
      fillAndStroke(fabricMain);
      // Stacked books on left
      rr(ctx, -36, -9, 26, 7, 2);
      fillAndStroke('#2563EB');
      rr(ctx, -33, -15, 22, 6, 2);
      fillAndStroke('#EF4444');
      // Coffee mug + rising steam on right
      rr(ctx, 16, -15, 13, 13, 3);
      fillAndStroke('#F8FAFC');
      for (let i = 0; i < 2; i++) {
        const su = posMod(t * 0.9 + i * 0.5, 1);
        ctx.save();
        ctx.globalAlpha = Math.sin(su * Math.PI);
        ctx.strokeStyle = isColorFilled ? '#E2E8F0' : mainStroke;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(20 + i * 5, -18 - su * 14);
        ctx.quadraticCurveTo(23 + i * 5, -22 - su * 14, 20 + i * 5, -26 - su * 14);
        ctx.stroke();
        ctx.restore();
      }
      return true;
    }

    // 10. TV Stand & Media Console
    case 'furn-tv-console': {
      // Media console cabinet
      rr(ctx, -48, 10, 96, 24, 4);
      fillAndStroke(fabricMain);
      rr(ctx, -42, 34, 5, 7, 1.5);
      fillAndStroke('#1E293B');
      rr(ctx, 37, 34, 5, 7, 1.5);
      fillAndStroke('#1E293B');
      // Cabinet doors & center shelf
      rr(ctx, -44, 14, 24, 16, 2);
      fillAndStroke(fabricLight);
      rr(ctx, 20, 14, 24, 16, 2);
      fillAndStroke(fabricLight);
      rr(ctx, -16, 14, 32, 7, 2);
      fillAndStroke('#0F172A');

      // TV Stand neck
      rr(ctx, -7, 2, 14, 9, 2);
      fillAndStroke('#334155');
      // Flat-screen TV
      rr(ctx, -38, -40, 76, 44, 4);
      fillAndStroke('#0F172A');
      rr(ctx, -34, -36, 68, 36, 2);
      fillAndStroke('#0284C7');

      // Animated broadcast wave/glint on TV screen
      if (isColorFilled) {
        const sweep = -34 + posMod(t * 28, 86);
        ctx.save();
        ctx.beginPath();
        ctx.rect(-34, -36, 68, 36);
        ctx.clip();
        ctx.fillStyle = 'rgba(255,255,255,0.25)';
        ctx.fillRect(sweep, -36, 12, 36);
        ctx.restore();
      }
      return true;
    }

    // 11. Cozy Brick Fireplace (animated flickering flames)
    case 'furn-fireplace': {
      // Brick chimney surround
      rr(ctx, -44, -34, 88, 72, 4);
      fillAndStroke('#991B1B');
      // Wooden mantelpiece top & hearth bottom
      rr(ctx, -50, -40, 100, 10, 3);
      fillAndStroke('#78350F');
      rr(ctx, -48, 34, 96, 8, 3);
      fillAndStroke('#475569');
      // Dark arched firebox opening
      ctx.beginPath();
      ctx.moveTo(-26, 34);
      ctx.lineTo(-26, 4);
      ctx.arc(0, 4, 26, Math.PI, Math.PI * 2);
      ctx.lineTo(26, 34);
      ctx.closePath();
      fillAndStroke('#0F172A');

      // Firewood logs
      rr(ctx, -18, 24, 36, 7, 3);
      fillAndStroke('#78350F');

      // Animated flickering multi-layer flames
      const f1 = Math.sin(t * 11) * 4;
      const f2 = Math.cos(t * 14) * 3;
      ctx.beginPath();
      ctx.moveTo(-16, 26);
      ctx.quadraticCurveTo(-14, 4, f1 * 0.4, -10 + f2);
      ctx.quadraticCurveTo(14, 4, 16, 26);
      ctx.closePath();
      fillAndStroke('#F97316');

      ctx.beginPath();
      ctx.moveTo(-9, 26);
      ctx.quadraticCurveTo(-6, 10, -f1 * 0.3, 2 - f2 * 0.6);
      ctx.quadraticCurveTo(8, 12, 9, 26);
      ctx.closePath();
      fillAndStroke('#FACC15');
      return true;
    }

    // 12. Patterned Living Room Rug
    case 'furn-area-rug': {
      // Fringe tassels on left and right
      ctx.strokeStyle = isColorFilled ? '#FEF3C7' : mainStroke;
      ctx.lineWidth = 2;
      for (let y = -20; y <= 20; y += 5) {
        ctx.beginPath();
        ctx.moveTo(-52, y);
        ctx.lineTo(-44, y);
        ctx.moveTo(44, y);
        ctx.lineTo(52, y);
        ctx.stroke();
      }
      // Rug body
      rr(ctx, -45, -24, 90, 48, 4);
      fillAndStroke(fabricMain);
      // Inner gold border
      rr(ctx, -38, -18, 76, 36, 3);
      fillAndStroke('#F59E0B');
      rr(ctx, -32, -13, 64, 26, 2);
      fillAndStroke(fabricDark);
      // Center medallion diamond
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.lineTo(16, 0);
      ctx.lineTo(0, 10);
      ctx.lineTo(-16, 0);
      ctx.closePath();
      fillAndStroke('#FEF3C7');
      return true;
    }

    // 13. King Size Double Bed
    case 'furn-king-bed': {
      // Tall padded headboard
      rr(ctx, -46, -38, 92, 40, 8);
      fillAndStroke('#78350F');
      rr(ctx, -40, -32, 80, 28, 6);
      fillAndStroke('#92400E');
      // Twin fluffy white pillows
      rr(ctx, -36, -16, 32, 16, 7);
      fillAndStroke('#FFFFFF');
      rr(ctx, 4, -16, 32, 16, 7);
      fillAndStroke('#FFFFFF');
      // Mattress + Duvet blanket
      rr(ctx, -48, -2, 96, 26, 6);
      fillAndStroke('#E2E8F0');
      rr(ctx, -48, 4, 96, 22, 6);
      fillAndStroke(fabricMain);
      // Folded duvet top edge
      rr(ctx, -48, 2, 96, 7, 3);
      fillAndStroke(fabricLight);
      // Wooden bed base & legs
      rr(ctx, -50, 24, 100, 10, 3);
      fillAndStroke('#78350F');
      rr(ctx, -46, 34, 6, 8, 2);
      fillAndStroke('#451A03');
      rr(ctx, 40, 34, 6, 8, 2);
      fillAndStroke('#451A03');
      return true;
    }

    // 14. Cozy Single Bed
    case 'furn-single-bed': {
      // Side profile headboard & footboard
      rr(ctx, -46, -24, 9, 54, 3);
      fillAndStroke('#92400E');
      rr(ctx, 37, -6, 9, 36, 3);
      fillAndStroke('#92400E');
      // Mattress
      rr(ctx, -38, 2, 76, 15, 4);
      fillAndStroke('#F8FAFC');
      // Pillow
      rr(ctx, -35, -9, 22, 12, 6);
      fillAndStroke('#FFFFFF');
      // Blanket cover
      rr(ctx, -16, 0, 54, 17, 5);
      fillAndStroke(fabricMain);
      // Frame rail
      rr(ctx, -44, 16, 88, 8, 2);
      fillAndStroke('#78350F');
      return true;
    }

    // 15. Kids Bunk Bed
    case 'furn-bunk-bed': {
      // Tall corner posts
      rr(ctx, -42, -44, 6, 86, 2);
      fillAndStroke('#92400E');
      rr(ctx, 36, -44, 6, 86, 2);
      fillAndStroke('#92400E');
      // Upper bunk guard rail, mattress & pillow
      rr(ctx, -36, -22, 72, 11, 3);
      fillAndStroke('#38BDF8');
      rr(ctx, -34, -30, 18, 9, 4);
      fillAndStroke('#FFFFFF');
      rr(ctx, -36, -12, 72, 7, 2);
      fillAndStroke(fabricMain);
      // Safety rail top
      rr(ctx, -36, -34, 52, 5, 2);
      fillAndStroke(fabricMain);
      // Lower bunk mattress & pillow
      rr(ctx, -36, 14, 72, 12, 3);
      fillAndStroke('#FB7185');
      rr(ctx, -34, 6, 18, 9, 4);
      fillAndStroke('#FFFFFF');
      rr(ctx, -36, 25, 72, 7, 2);
      fillAndStroke(fabricMain);
      // Climbing ladder on right
      rr(ctx, 18, -32, 3.5, 72, 1);
      fillAndStroke('#D97706');
      rr(ctx, 30, -32, 3.5, 72, 1);
      fillAndStroke('#D97706');
      for (let ry = -22; ry <= 28; ry += 12) {
        rr(ctx, 18, ry, 15, 3, 1);
        fillAndStroke('#F59E0B');
      }
      return true;
    }

    // 16. Baby Crib & Spinning Toy Mobile
    case 'furn-baby-crib': {
      const rock = Math.sin(t * 2.4) * 0.05;
      ctx.save();
      ctx.rotate(rock);

      // Mobile arm & spinning star/moon toys
      ctx.strokeStyle = isColorFilled ? '#94A3B8' : mainStroke;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-26, -8);
      ctx.quadraticCurveTo(-26, -42, 0, -42);
      ctx.stroke();

      const mSpin = Math.sin(t * 3.2) * 14;
      ctx.beginPath();
      ctx.moveTo(-mSpin, -38);
      ctx.lineTo(mSpin, -38);
      ctx.moveTo(-mSpin, -38);
      ctx.lineTo(-mSpin, -26);
      ctx.moveTo(mSpin, -38);
      ctx.lineTo(mSpin, -26);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(-mSpin, -24, 4.5, 0, Math.PI * 2);
      fillAndStroke('#FACC15');
      ctx.beginPath();
      ctx.arc(mSpin, -24, 4.5, 0, Math.PI * 2);
      fillAndStroke('#38BDF8');

      // Crib frame & vertical slats
      rr(ctx, -36, -10, 72, 36, 4);
      fillAndStroke('#FEF3C7');
      for (let sx = -28; sx <= 28; sx += 8) {
        rr(ctx, sx - 1.5, -6, 3, 28, 1);
        fillAndStroke('#F59E0B');
      }
      // Pink/pastel blanket peeking inside
      rr(ctx, -32, 10, 64, 12, 3);
      fillAndStroke(fabricMain);
      // Crib legs
      rr(ctx, -36, 26, 6, 12, 2);
      fillAndStroke('#D97706');
      rr(ctx, 30, 26, 6, 12, 2);
      fillAndStroke('#D97706');
      ctx.restore();
      return true;
    }

    // 17. Double-Door Wardrobe Closet (right door peeks open gently)
    case 'furn-wardrobe': {
      const doorOpen = 0.5 - 0.5 * Math.cos(t * 1.8);
      // Main wooden body
      rr(ctx, -36, -44, 72, 82, 4);
      fillAndStroke(fabricDark);
      // Top crown molding & bottom legs
      rr(ctx, -40, -48, 80, 6, 2);
      fillAndStroke(fabricMain);
      rr(ctx, -32, 38, 6, 6, 2);
      fillAndStroke('#451A03');
      rr(ctx, 26, 38, 6, 6, 2);
      fillAndStroke('#451A03');

      // Interior dark recess + clothes hangers visible on right side
      rr(ctx, 1, -38, 31, 70, 2);
      fillAndStroke('#1E293B');
      if (isColorFilled) {
        ctx.fillStyle = '#38BDF8';
        ctx.fillRect(6, -26, 8, 34);
        ctx.fillStyle = '#F43F5E';
        ctx.fillRect(16, -26, 8, 38);
      }

      // Left closed door
      rr(ctx, -32, -38, 31, 70, 2);
      fillAndStroke(fabricMain);
      ctx.beginPath();
      ctx.arc(-5, -2, 2.6, 0, Math.PI * 2);
      fillAndStroke('#FACC15');

      // Right swinging door
      ctx.save();
      ctx.translate(32, 0);
      ctx.scale(Math.max(0.25, 1 - doorOpen * 0.65), 1);
      rr(ctx, -31, -38, 31, 70, 2);
      fillAndStroke(fabricLight);
      ctx.beginPath();
      ctx.arc(-26, -2, 2.6, 0, Math.PI * 2);
      fillAndStroke('#FACC15');
      ctx.restore();
      return true;
    }

    // 18. Chest of Drawers / Dresser (top drawer slides smoothly in & out)
    case 'furn-chest-drawers': {
      const pull = (0.5 - 0.5 * Math.cos(t * 2.1)) * 7;
      // Legs
      rr(ctx, -34, 34, 6, 8, 2);
      fillAndStroke('#451A03');
      rr(ctx, 28, 34, 6, 8, 2);
      fillAndStroke('#451A03');
      // Cabinet frame
      rr(ctx, -38, -36, 76, 72, 4);
      fillAndStroke(fabricDark);
      rr(ctx, -42, -40, 84, 7, 2);
      fillAndStroke(fabricMain);

      // 4 drawers (top one slides gently outward)
      for (let i = 0; i < 4; i++) {
        const dy = -30 + i * 16;
        const offset = i === 0 ? pull : 0;
        rr(ctx, -33 - offset * 0.3, dy + offset * 0.4, 66 + offset * 0.6, 13, 2);
        fillAndStroke(i === 0 ? fabricLight : fabricMain);
        // Brass knobs
        ctx.beginPath();
        ctx.arc(-12, dy + 6.5 + offset * 0.4, 2.2, 0, Math.PI * 2);
        ctx.arc(12, dy + 6.5 + offset * 0.4, 2.2, 0, Math.PI * 2);
        fillAndStroke('#FACC15');
      }
      return true;
    }

    // 19. Bedside Nightstand & Glowing Lamp
    case 'furn-nightstand': {
      // Warm glowing light halo around lampshade
      if (isColorFilled) {
        const pulse = 0.38 + 0.14 * Math.sin(t * 3.2);
        const glow = ctx.createRadialGradient(0, -24, 4, 0, -24, 36);
        glow.addColorStop(0, `rgba(254, 240, 138, ${pulse})`);
        glow.addColorStop(1, 'rgba(254, 240, 138, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, -24, 36, 0, Math.PI * 2);
        ctx.fill();
      }

      // Lamp shade & base
      rr(ctx, -3, -14, 6, 14, 2);
      fillAndStroke('#CBD5E1');
      rr(ctx, -9, -4, 18, 4, 2);
      fillAndStroke('#94A3B8');
      ctx.beginPath();
      ctx.moveTo(-16, -14);
      ctx.lineTo(16, -14);
      ctx.lineTo(11, -34);
      ctx.lineTo(-11, -34);
      ctx.closePath();
      fillAndStroke('#FEF08A');

      // Wooden nightstand body
      rr(ctx, -28, 0, 56, 36, 4);
      fillAndStroke('#92400E');
      rr(ctx, -31, -2, 62, 5, 2);
      fillAndStroke('#B45309');
      // Two drawers
      rr(ctx, -23, 7, 46, 11, 2);
      fillAndStroke('#D97706');
      rr(ctx, -23, 21, 46, 11, 2);
      fillAndStroke('#D97706');
      // Legs
      rr(ctx, -25, 36, 5, 7, 1.5);
      fillAndStroke('#451A03');
      rr(ctx, 20, 36, 5, 7, 1.5);
      fillAndStroke('#451A03');
      return true;
    }

    // 20. Dressing / Vanity Table & Mirror
    case 'furn-vanity-table': {
      // Oval vanity mirror on top
      ctx.beginPath();
      ctx.ellipse(0, -22, 18, 22, 0, 0, Math.PI * 2);
      fillAndStroke('#F472B6');
      ctx.beginPath();
      ctx.ellipse(0, -22, 14, 18, 0, 0, Math.PI * 2);
      fillAndStroke('#E0F2FE');

      // Softly twinkling Hollywood mirror bulbs
      const glowPulse = 0.65 + 0.35 * Math.sin(t * 4);
      for (let i = 0; i < 6; i++) {
        const a = Math.PI + (i / 5) * Math.PI;
        ctx.save();
        ctx.globalAlpha = glowPulse;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * 16, -22 + Math.sin(a) * 20, 2.3, 0, Math.PI * 2);
        fillAndStroke('#FEF08A');
        ctx.restore();
      }

      // Vanity tabletop & legs
      rr(ctx, -40, 2, 80, 12, 3);
      fillAndStroke('#F8FAFC');
      rr(ctx, -37, 14, 6, 26, 2);
      fillAndStroke('#E2E8F0');
      rr(ctx, 31, 14, 6, 26, 2);
      fillAndStroke('#E2E8F0');

      // Cushioned vanity stool tucked underneath
      rr(ctx, -14, 22, 28, 8, 4);
      fillAndStroke(fabricMain);
      rr(ctx, -11, 30, 4, 10, 1);
      fillAndStroke('#CBD5E1');
      rr(ctx, 7, 30, 4, 10, 1);
      fillAndStroke('#CBD5E1');
      return true;
    }

    default:
      return false;
  }
}
