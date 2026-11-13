import { posMod, RenderParams } from './helpers';

export function renderGeneticsExplainerObject(objectId: string, p: RenderParams): boolean {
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

  const walk = Math.sin(t * 6);
  const pulse = 1 + Math.sin(t * 4) * 0.06;

  // Helper to draw a realistic 4-legged mammal (Lion / Lioness / Cub)
  const drawQuadrupedAnimal = (opts: {
    scale: number;
    hasMane: boolean;
    isCub: boolean;
    bodyColor: string;
    maneColor: string;
    bellyColor: string;
    genderBadge?: 'male' | 'female';
  }) => {
    const { scale, hasMane, isCub, bodyColor, maneColor, bellyColor, genderBadge } = opts;
    ctx.save();
    ctx.scale(scale, scale);
    ctx.translate(0, Math.abs(walk) * 2);

    // Swaying tufted tail
    const tailSway = Math.sin(t * 5) * 8;
    ctx.strokeStyle = isColorFilled ? bodyColor : mainStroke;
    ctx.lineWidth = strokeWidth + 3;
    ctx.beginPath();
    ctx.moveTo(-34, -4);
    ctx.quadraticCurveTo(-54, -14 + tailSway, -56, -26 + tailSway);
    ctx.stroke();
    ctx.strokeStyle = mainStroke;
    ctx.lineWidth = strokeWidth;
    ctx.stroke();
    // Tail tuft
    ctx.beginPath();
    ctx.ellipse(-57, -28 + tailSway, 6, 4, 0.4, 0, Math.PI * 2);
    fillAndStroke(isColorFilled ? maneColor : softFill, mainStroke);

    // Back legs (darker shaded tone)
    const legSwing = walk * 7;
    const drawLeg = (hipX: number, hipY: number, swing: number, fillCol: string) => {
      ctx.beginPath();
      ctx.moveTo(hipX - 5, hipY);
      ctx.lineTo(hipX - 4 + swing, hipY + 26);
      ctx.arc(hipX + 2 + swing, hipY + 26, 4.5, Math.PI, 0, true);
      ctx.lineTo(hipX + 6, hipY);
      ctx.closePath();
      fillAndStroke(isColorFilled ? fillCol : primaryFill, mainStroke);
    };

    drawLeg(-22, 10, -legSwing, bellyColor);
    drawLeg(18, 10, legSwing, bellyColor);

    // Muscular animal torso
    ctx.beginPath();
    ctx.roundRect(-36, -14, 60, 26, 13);
    fillAndStroke(isColorFilled ? bodyColor : primaryFill, mainStroke);

    // Cub juvenile spots
    if (isCub && isColorFilled) {
      ctx.fillStyle = maneColor;
      for (const [sx, sy] of [
        [-22, -4],
        [-10, 0],
        [-16, 5],
        [0, -3],
      ]) {
        ctx.beginPath();
        ctx.arc(sx, sy, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Front legs
    drawLeg(-26, 10, legSwing, bodyColor);
    drawLeg(14, 10, -legSwing, bodyColor);

    // Majestic Male Lion Mane (layered scalloped rosette)
    const headX = 26;
    const headY = isCub ? -14 : -16;
    const headR = isCub ? 15 : 14;

    if (hasMane) {
      ctx.beginPath();
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI * 2) / 12;
        const r = i % 2 === 0 ? 24 : 19;
        const px = headX - 2 + Math.cos(a) * r;
        const py = headY + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      fillAndStroke(isColorFilled ? maneColor : softFill, mainStroke);
    }

    // Rounded Ears
    ctx.beginPath();
    ctx.arc(headX - 8, headY - headR + 2, 5.5, 0, Math.PI * 2);
    ctx.arc(headX + 6, headY - headR + 2, 5.5, 0, Math.PI * 2);
    fillAndStroke(isColorFilled ? bodyColor : primaryFill, mainStroke);

    // Head & Snout
    ctx.beginPath();
    ctx.arc(headX, headY, headR, 0, Math.PI * 2);
    fillAndStroke(isColorFilled ? bodyColor : primaryFill, mainStroke);

    // Muzzle / Chin pad
    ctx.beginPath();
    ctx.ellipse(headX + 9, headY + 4, 7, 5.5, 0, 0, Math.PI * 2);
    fillAndStroke(isColorFilled ? '#FEF3C7' : softFill, mainStroke);

    // Nose & Eye
    ctx.beginPath();
    ctx.arc(headX + 13, headY + 1, 2.8, 0, Math.PI * 2);
    fillAndStroke(isColorFilled ? '#78350F' : mainStroke, mainStroke);

    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.arc(headX + 4, headY - 3, isCub ? 2.8 : 2.2, 0, Math.PI * 2);
    ctx.fill();
    if (isColorFilled) {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(headX + 4.8, headY - 3.8, 0.9, 0, Math.PI * 2);
      ctx.fill();
    }

    // Optional Male (♂) or Female (♀) biological badge
    if (genderBadge === 'male') {
      ctx.save();
      ctx.translate(-44, -38);
      ctx.beginPath();
      ctx.arc(0, 0, 9, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#3B82F6' : 'transparent', mainStroke);
      ctx.strokeStyle = isColorFilled ? '#FFFFFF' : mainStroke;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(-1.5, 1.5, 3.5, 0, Math.PI * 2);
      ctx.moveTo(1, -1);
      ctx.lineTo(4.5, -4.5);
      ctx.moveTo(1.5, -4.5);
      ctx.lineTo(4.5, -4.5);
      ctx.lineTo(4.5, -1.5);
      ctx.stroke();
      ctx.restore();
    } else if (genderBadge === 'female') {
      ctx.save();
      ctx.translate(-44, -38);
      ctx.beginPath();
      ctx.arc(0, 0, 9, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#EC4899' : 'transparent', mainStroke);
      ctx.strokeStyle = isColorFilled ? '#FFFFFF' : mainStroke;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, -2, 3.5, 0, Math.PI * 2);
      ctx.moveTo(0, 1.5);
      ctx.lineTo(0, 6);
      ctx.moveTo(-2.5, 4);
      ctx.lineTo(2.5, 4);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  };

  switch (objectId) {
    // =========================================================================
    // PART 1: GENETICS, REPRODUCTION & ANIMAL HEREDITY (15 OBJECTS)
    // =========================================================================
    case 'male-animal': {
      drawQuadrupedAnimal({
        scale: 1.0,
        hasMane: true,
        isCub: false,
        bodyColor: '#F59E0B',
        maneColor: '#78350F',
        bellyColor: '#D97706',
        genderBadge: 'male',
      });
      return true;
    }

    case 'female-animal': {
      drawQuadrupedAnimal({
        scale: 0.96,
        hasMane: false,
        isCub: false,
        bodyColor: '#FBBF24',
        maneColor: '#B45309',
        bellyColor: '#D97706',
        genderBadge: 'female',
      });
      return true;
    }

    case 'sperm-cell': {
      // Swimming Male Reproductive Cell (Sperm) with whipping flagellum tail
      const swimY = Math.sin(t * 8) * 3;
      ctx.save();
      ctx.translate(0, swimY);
      // Sinusoidal flagellum tail
      ctx.strokeStyle = isColorFilled ? '#0284C7' : mainStroke;
      ctx.lineWidth = strokeWidth + 1.2;
      ctx.beginPath();
      ctx.moveTo(4, 0);
      for (let x = 4; x >= -62; x -= 4) {
        const wave = Math.sin(x * 0.14 + t * 14) * (6 + (-x / 62) * 6);
        ctx.lineTo(x, wave);
      }
      ctx.stroke();
      // Helical mitochondrial midpiece
      ctx.beginPath();
      ctx.roundRect(2, -5, 16, 10, 4);
      fillAndStroke(isColorFilled ? '#F59E0B' : softFill, mainStroke);
      // Streamlined oval acrosome head & nucleus
      ctx.beginPath();
      ctx.ellipse(34, 0, 20, 13, 0, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#38BDF8' : primaryFill, mainStroke);
      // Inner haploid DNA nucleus
      ctx.beginPath();
      ctx.ellipse(30, 0, 9, 6, 0, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#E0F2FE' : glassFill, mainStroke);
      ctx.restore();
      return true;
    }

    case 'egg-cell': {
      // Female Reproductive Cell (Ovum / Egg) with corona radiata, zona pellucida & nucleus
      ctx.save();
      ctx.scale(pulse, pulse);
      // Outer Corona Radiata follicular crown
      for (let i = 0; i < 16; i++) {
        const a = (i * Math.PI * 2) / 16 + t * 0.3;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * 40, Math.sin(a) * 40, 6.5, 0, Math.PI * 2);
        fillAndStroke(isColorFilled ? '#F472B6' : softFill, mainStroke);
      }
      // Zona Pellucida outer glycoprotein shell
      ctx.beginPath();
      ctx.arc(0, 0, 36, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#FBCFE8' : glassFill, mainStroke);
      // Ooplasm cytoplasm
      ctx.beginPath();
      ctx.arc(0, 0, 28, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#FB7185' : primaryFill, mainStroke);
      // Haploid Pronucleus & Nucleolus
      ctx.beginPath();
      ctx.arc(-5, -4, 11, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#BE185D' : softFill, mainStroke);
      ctx.beginPath();
      ctx.arc(-7, -6, 4, 0, Math.PI * 2);
      fillAndStroke(warmHighlight, mainStroke);
      ctx.restore();
      return true;
    }

    case 'fertilization-anim': {
      // Sperm fusing with Egg Cell + fertilization calcium wave halo
      const progress = posMod(t * 0.6, 1);
      const spermX = -56 + progress * 34;
      // Glowing fertilization halo when close
      if (progress > 0.55) {
        ctx.save();
        ctx.globalAlpha = 1 - (progress - 0.55) * 2;
        ctx.strokeStyle = warmHighlight;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(20, 0, 32 + (progress - 0.55) * 35, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      // Egg Cell on right
      ctx.beginPath();
      ctx.arc(20, 0, 32, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#FBCFE8' : softFill, mainStroke);
      ctx.beginPath();
      ctx.arc(20, 0, 24, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#FB7185' : primaryFill, mainStroke);
      ctx.beginPath();
      ctx.arc(24, -2, 8, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#BE185D' : softFill, mainStroke);

      // Approaching Sperm Cell from left
      ctx.strokeStyle = isColorFilled ? '#0284C7' : mainStroke;
      ctx.lineWidth = strokeWidth + 0.8;
      ctx.beginPath();
      ctx.moveTo(spermX - 10, 0);
      for (let x = 0; x <= 28; x += 4) {
        ctx.lineTo(spermX - 10 - x, Math.sin(x * 0.25 - t * 16) * 5);
      }
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(spermX, 0, 11, 7, 0, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#38BDF8' : glassFill, mainStroke);
      return true;
    }

    case 'dna-splitting': {
      // DNA Splitting / Unzipping Replication Fork Animation
      const splitY = -6 + Math.sin(t * 2.5) * 10;
      const rungColors = ['#22C55E', '#FACC15', '#EF4444', '#38BDF8'];
      for (let i = -4; i <= 4; i++) {
        const y = i * 11;
        const isSplit = y > splitY;
        const spread = isSplit ? 16 + (y - splitY) * 0.55 : Math.sin(y * 0.08 + t * 3) * 18;
        const lx = -Math.abs(spread);
        const rx = Math.abs(spread);
        const col = isColorFilled ? rungColors[Math.abs(i) % 4] : subStroke;

        ctx.strokeStyle = col;
        ctx.lineWidth = strokeWidth;
        if (!isSplit) {
          ctx.beginPath();
          ctx.moveTo(lx, y);
          ctx.lineTo(rx, y);
          ctx.stroke();
        } else {
          // Unzipped half-rungs
          ctx.beginPath();
          ctx.moveTo(lx, y);
          ctx.lineTo(lx + 9, y);
          ctx.moveTo(rx, y);
          ctx.lineTo(rx - 9, y);
          ctx.stroke();
        }
        // Left & Right sugar-phosphate nodes
        ctx.beginPath();
        ctx.arc(lx, y, 4.5, 0, Math.PI * 2);
        fillAndStroke(isColorFilled ? '#3B82F6' : primaryFill, mainStroke);
        ctx.beginPath();
        ctx.arc(rx, y, 4.5, 0, Math.PI * 2);
        fillAndStroke(isColorFilled ? '#EC4899' : softFill, mainStroke);
      }
      return true;
    }

    case 'dna-50-father': {
      // 50% DNA From Father Graphic (Blue Paternal Gauge + Helix + 50% Badge)
      ctx.beginPath();
      ctx.roundRect(-58, -42, 116, 84, 12);
      fillAndStroke(isColorFilled ? '#1E293B' : 'transparent', mainStroke);
      // Left 50% Paternal Circle Gauge
      ctx.beginPath();
      ctx.arc(-22, 0, 26, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#0F172A' : 'transparent', mainStroke);
      ctx.beginPath();
      ctx.moveTo(-22, 0);
      ctx.arc(-22, 0, 26, -Math.PI / 2, Math.PI / 2);
      ctx.closePath();
      fillAndStroke(isColorFilled ? '#3B82F6' : primaryFill, mainStroke);
      // Mini DNA strand on right
      for (let i = -2; i <= 2; i++) {
        const y = i * 11;
        const w = Math.sin(i * 0.9 + t * 4) * 12;
        ctx.strokeStyle = isColorFilled ? '#60A5FA' : mainStroke;
        ctx.beginPath();
        ctx.moveTo(26 - w, y);
        ctx.lineTo(26 + w, y);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(26 - w, y, 3.5, 0, Math.PI * 2);
        ctx.arc(26 + w, y, 3.5, 0, Math.PI * 2);
        fillAndStroke(isColorFilled ? '#38BDF8' : primaryFill, mainStroke);
      }
      // 50% Text Pill
      ctx.fillStyle = isColorFilled ? '#FFFFFF' : mainStroke;
      ctx.font = 'bold 13px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('50% ♂', -22, 0);
      return true;
    }

    case 'dna-50-mother': {
      // 50% DNA From Mother Graphic (Pink Maternal Gauge + Helix + 50% Badge)
      ctx.beginPath();
      ctx.roundRect(-58, -42, 116, 84, 12);
      fillAndStroke(isColorFilled ? '#1E293B' : 'transparent', mainStroke);
      // Left 50% Maternal Circle Gauge
      ctx.beginPath();
      ctx.arc(-22, 0, 26, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#0F172A' : 'transparent', mainStroke);
      ctx.beginPath();
      ctx.moveTo(-22, 0);
      ctx.arc(-22, 0, 26, Math.PI / 2, -Math.PI / 2);
      ctx.closePath();
      fillAndStroke(isColorFilled ? '#EC4899' : primaryFill, mainStroke);
      // Mini Maternal DNA strand on right
      for (let i = -2; i <= 2; i++) {
        const y = i * 11;
        const w = Math.sin(i * 0.9 + t * 4) * 12;
        ctx.strokeStyle = isColorFilled ? '#F472B6' : mainStroke;
        ctx.beginPath();
        ctx.moveTo(26 - w, y);
        ctx.lineTo(26 + w, y);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(26 - w, y, 3.5, 0, Math.PI * 2);
        ctx.arc(26 + w, y, 3.5, 0, Math.PI * 2);
        fillAndStroke(isColorFilled ? '#EC4899' : primaryFill, mainStroke);
      }
      ctx.fillStyle = isColorFilled ? '#FFFFFF' : mainStroke;
      ctx.font = 'bold 13px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('50% ♀', -22, 0);
      return true;
    }

    case 'dna-mixing': {
      // Paternal Blue + Maternal Pink DNA strands spiraling & recombining into hybrid DNA
      ctx.save();
      for (let i = -4; i <= 4; i++) {
        const y = i * 10.5;
        const phase = i * 0.7 - t * 4.5;
        const x1 = Math.sin(phase) * 24;
        const x2 = -x1;
        ctx.strokeStyle = isColorFilled ? (i % 2 === 0 ? '#FACC15' : '#10B981') : subStroke;
        ctx.lineWidth = strokeWidth;
        ctx.beginPath();
        ctx.moveTo(x1, y);
        ctx.lineTo(x2, y);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(x1, y, 5, 0, Math.PI * 2);
        fillAndStroke(isColorFilled ? '#3B82F6' : primaryFill, mainStroke);

        ctx.beginPath();
        ctx.arc(x2, y, 5, 0, Math.PI * 2);
        fillAndStroke(isColorFilled ? '#EC4899' : softFill, mainStroke);
      }
      ctx.restore();
      return true;
    }

    case 'baby-animal': {
      drawQuadrupedAnimal({
        scale: 0.76,
        hasMane: false,
        isCub: true,
        bodyColor: '#FBBF24',
        maneColor: '#92400E',
        bellyColor: '#F59E0B',
      });
      return true;
    }

    case 'parent-offspring-compare': {
      // Adult Parent on left + Baby Offspring on right with trait comparison arrows
      ctx.save();
      ctx.translate(-26, 4);
      drawQuadrupedAnimal({
        scale: 0.62,
        hasMane: true,
        isCub: false,
        bodyColor: '#D97706',
        maneColor: '#78350F',
        bellyColor: '#B45309',
      });
      ctx.restore();

      ctx.save();
      ctx.translate(32, 12);
      drawQuadrupedAnimal({
        scale: 0.44,
        hasMane: false,
        isCub: true,
        bodyColor: '#FBBF24',
        maneColor: '#92400E',
        bellyColor: '#F59E0B',
      });
      ctx.restore();

      // Trait comparison arc arrow above
      ctx.strokeStyle = isColorFilled ? '#38BDF8' : mainStroke;
      ctx.lineWidth = strokeWidth + 0.5;
      ctx.beginPath();
      ctx.moveTo(-22, -26);
      ctx.quadraticCurveTo(6, -46, 30, -22);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(30, -22, 4, 0, Math.PI * 2);
      fillAndStroke(warmHighlight, mainStroke);
      return true;
    }

    case 'multiple-offspring': {
      // Litter of 3 cute baby animals with genetic coat variations
      const offsets: [number, number, string][] = [
        [-34, 8, '#F59E0B'],
        [0, -8, '#FBBF24'],
        [34, 8, '#D97706'],
      ];
      for (const [ox, oy, col] of offsets) {
        ctx.save();
        ctx.translate(ox, oy);
        drawQuadrupedAnimal({
          scale: 0.46,
          hasMane: false,
          isCub: true,
          bodyColor: col,
          maneColor: '#78350F',
          bellyColor: '#B45309',
        });
        ctx.restore();
      }
      return true;
    }

    case 'different-siblings': {
      // 3 Sibling human characters showing inherited variation in hair/shirt colors & height
      const siblings: [number, number, string, string, string][] = [
        [-38, 1.0, '#3B82F6', '#0F172A', '#F1C27D'],
        [0, 0.88, '#EC4899', '#92400E', '#F5CBA7'],
        [38, 0.94, '#10B981', '#D97706', '#E0AC69'],
      ];
      for (const [sx, sc, shirtCol, hairCol, skinCol] of siblings) {
        ctx.save();
        ctx.translate(sx, (1 - sc) * 35);
        ctx.scale(sc, sc);
        // Legs
        ctx.beginPath();
        ctx.roundRect(-8, 12, 6, 24, 3);
        ctx.roundRect(2, 12, 6, 24, 3);
        fillAndStroke(isColorFilled ? '#1E293B' : softFill, mainStroke);
        // Shirt torso
        ctx.beginPath();
        ctx.roundRect(-11, -12, 22, 26, 6);
        fillAndStroke(isColorFilled ? shirtCol : primaryFill, mainStroke);
        // Head
        ctx.beginPath();
        ctx.arc(0, -24, 10, 0, Math.PI * 2);
        fillAndStroke(isColorFilled ? skinCol : softFill, mainStroke);
        // Distinct Hair cap
        ctx.beginPath();
        ctx.arc(0, -26, 10.5, Math.PI, 0);
        fillAndStroke(isColorFilled ? hairCol : mainStroke, mainStroke);
        ctx.restore();
      }
      return true;
    }

    case 'family-tree-graphic': {
      // Organic lush green tree with family portrait medallions on branches
      ctx.beginPath();
      ctx.moveTo(-10, 46);
      ctx.lineTo(-5, 4);
      ctx.lineTo(5, 4);
      ctx.lineTo(10, 46);
      ctx.closePath();
      fillAndStroke(isColorFilled ? '#78350F' : softFill, mainStroke);

      // Green canopy
      ctx.beginPath();
      ctx.arc(-24, -6, 24, 0, Math.PI * 2);
      ctx.arc(24, -6, 24, 0, Math.PI * 2);
      ctx.arc(0, -24, 28, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#16A34A' : primaryFill, mainStroke);

      // Connecting pedigree lines inside tree
      ctx.strokeStyle = warmHighlight;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-16, -24);
      ctx.lineTo(16, -24);
      ctx.moveTo(0, -24);
      ctx.lineTo(0, -2);
      ctx.moveTo(-24, -2);
      ctx.lineTo(24, -2);
      ctx.stroke();

      // Parent medallions (Top) & Offspring medallions (Bottom)
      const nodes: [number, number, string][] = [
        [-16, -24, '#3B82F6'],
        [16, -24, '#EC4899'],
        [-24, -2, '#FACC15'],
        [0, -2, '#38BDF8'],
        [24, -2, '#A855F7'],
      ];
      for (const [nx, ny, col] of nodes) {
        ctx.beginPath();
        ctx.arc(nx, ny, 7, 0, Math.PI * 2);
        fillAndStroke(isColorFilled ? col : warmHighlight, mainStroke);
      }
      return true;
    }

    case 'dna-transfer-arrows': {
      // Converging Paternal (Blue) + Maternal (Pink) DNA Transfer Arrows -> Offspring (Green/Gold)
      const flow = posMod(t * 2, 1);
      // Left Paternal Arrow
      ctx.beginPath();
      ctx.moveTo(-48, -38);
      ctx.lineTo(-10, -4);
      ctx.lineTo(-18, 4);
      ctx.lineTo(-56, -30);
      ctx.closePath();
      fillAndStroke(isColorFilled ? '#3B82F6' : primaryFill, mainStroke);
      // Right Maternal Arrow
      ctx.beginPath();
      ctx.moveTo(48, -38);
      ctx.lineTo(56, -30);
      ctx.lineTo(18, 4);
      ctx.lineTo(10, -4);
      ctx.closePath();
      fillAndStroke(isColorFilled ? '#EC4899' : softFill, mainStroke);
      // Merged downward Offspring Arrow
      ctx.beginPath();
      ctx.moveTo(-10, -4);
      ctx.lineTo(10, -4);
      ctx.lineTo(10, 22);
      ctx.lineTo(22, 22);
      ctx.lineTo(0, 46);
      ctx.lineTo(-22, 22);
      ctx.lineTo(-10, 22);
      ctx.closePath();
      fillAndStroke(isColorFilled ? '#10B981' : primaryFill, mainStroke);
      // Animated glowing pulse orb
      ctx.beginPath();
      ctx.arc(0, -22 + flow * 52, 5.5, 0, Math.PI * 2);
      fillAndStroke(warmHighlight, mainStroke);
      return true;
    }

    // =========================================================================
    // PART 2: 25 SCIENTIFIC INFOGRAPHIC & EXPLAINER ELEMENTS (ITEMS 1–25)
    // =========================================================================
    case 'directional-arrow': {
      const shift = Math.sin(t * 6) * 6;
      ctx.save();
      ctx.translate(shift, 0);
      ctx.beginPath();
      ctx.moveTo(-54, -14);
      ctx.lineTo(8, -14);
      ctx.lineTo(8, -30);
      ctx.lineTo(54, 0);
      ctx.lineTo(8, 30);
      ctx.lineTo(8, 14);
      ctx.lineTo(-54, 14);
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      ctx.restore();
      return true;
    }

    case 'curved-arrow': {
      ctx.beginPath();
      ctx.moveTo(-52, 32);
      ctx.quadraticCurveTo(-20, -38, 28, -18);
      ctx.lineTo(34, -32);
      ctx.lineTo(56, -6);
      ctx.lineTo(20, 6);
      ctx.lineTo(25, -6);
      ctx.quadraticCurveTo(-12, -20, -38, 36);
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      return true;
    }

    case 'circular-arrows': {
      ctx.save();
      ctx.rotate(t * 1.6);
      const cols = ['#10B981', '#3B82F6', '#F59E0B'];
      for (let i = 0; i < 3; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI * 2) / 3);
        ctx.strokeStyle = isColorFilled ? cols[i] : mainStroke;
        ctx.lineWidth = strokeWidth + 4;
        ctx.beginPath();
        ctx.arc(0, 0, 34, -0.8, 0.8);
        ctx.stroke();
        // Arrowhead
        ctx.beginPath();
        ctx.moveTo(24, 24);
        ctx.lineTo(38, 18);
        ctx.lineTo(18, 34);
        ctx.closePath();
        fillAndStroke(isColorFilled ? cols[i] : primaryFill, mainStroke);
        ctx.restore();
      }
      ctx.restore();
      return true;
    }

    case 'magnifying-glass-info': {
      const scanX = Math.sin(t * 3) * 8;
      ctx.save();
      ctx.translate(scanX, 0);
      // Handle
      ctx.beginPath();
      ctx.moveTo(14, 14);
      ctx.lineTo(44, 44);
      ctx.lineTo(36, 52);
      ctx.lineTo(6, 22);
      ctx.closePath();
      fillAndStroke(isColorFilled ? '#78350F' : softFill, mainStroke);
      // Metallic outer rim
      ctx.beginPath();
      ctx.arc(-8, -8, 28, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#CBD5E1' : primaryFill, mainStroke);
      // Glass lens
      ctx.beginPath();
      ctx.arc(-8, -8, 21, 0, Math.PI * 2);
      fillAndStroke(glassFill, mainStroke);
      ctx.restore();
      return true;
    }

    case 'question-mark-info': {
      ctx.save();
      ctx.rotate(Math.sin(t * 4) * 0.12);
      ctx.beginPath();
      ctx.arc(0, -18, 20, Math.PI * 0.85, Math.PI * 0.15);
      ctx.quadraticCurveTo(18, 2, 4, 10);
      ctx.lineTo(4, 18);
      ctx.lineTo(-6, 18);
      ctx.lineTo(-6, 6);
      ctx.quadraticCurveTo(8, -2, 8, -18);
      ctx.arc(0, -18, 9, 0, Math.PI, true);
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      // Bottom dot
      ctx.beginPath();
      ctx.arc(-1, 34, 7, 0, Math.PI * 2);
      fillAndStroke(warmHighlight, mainStroke);
      ctx.restore();
      return true;
    }

    case 'exclamation-mark-info': {
      ctx.save();
      ctx.scale(pulse, pulse);
      ctx.beginPath();
      ctx.moveTo(-10, -44);
      ctx.lineTo(10, -44);
      ctx.lineTo(6, 14);
      ctx.lineTo(-6, 14);
      ctx.closePath();
      fillAndStroke(isColorFilled ? '#EF4444' : primaryFill, mainStroke);
      ctx.beginPath();
      ctx.arc(0, 32, 8, 0, Math.PI * 2);
      fillAndStroke(warmHighlight, mainStroke);
      ctx.restore();
      return true;
    }

    case 'green-check-mark': {
      ctx.save();
      ctx.scale(pulse, pulse);
      ctx.beginPath();
      ctx.arc(0, 0, 38, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#10B981' : primaryFill, mainStroke);
      // Bold checkmark inside
      ctx.beginPath();
      ctx.moveTo(-18, 2);
      ctx.lineTo(-5, 15);
      ctx.lineTo(20, -12);
      ctx.lineTo(13, -19);
      ctx.lineTo(-5, 1);
      ctx.lineTo(-11, -5);
      ctx.closePath();
      fillAndStroke(isColorFilled ? '#FFFFFF' : softFill, mainStroke);
      ctx.restore();
      return true;
    }

    case 'red-cross-mark': {
      ctx.save();
      ctx.rotate(Math.sin(t * 10) * 0.05);
      ctx.beginPath();
      ctx.arc(0, 0, 38, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#EF4444' : primaryFill, mainStroke);
      // Bold X cross
      ctx.strokeStyle = isColorFilled ? '#FFFFFF' : mainStroke;
      ctx.lineWidth = strokeWidth + 4;
      ctx.beginPath();
      ctx.moveTo(-15, -15);
      ctx.lineTo(15, 15);
      ctx.moveTo(15, -15);
      ctx.lineTo(-15, 15);
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'dna-icon-graphic': {
      for (let i = -4; i <= 4; i++) {
        const y = i * 10;
        const w = Math.sin(i * 0.65 + t * 4) * 24;
        ctx.strokeStyle = isColorFilled ? (i % 2 === 0 ? '#22C55E' : '#FACC15') : subStroke;
        ctx.lineWidth = strokeWidth + 0.5;
        ctx.beginPath();
        ctx.moveTo(-w, y);
        ctx.lineTo(w, y);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(-w, y, 5, 0, Math.PI * 2);
        fillAndStroke(isColorFilled ? '#38BDF8' : primaryFill, mainStroke);
        ctx.beginPath();
        ctx.arc(w, y, 5, 0, Math.PI * 2);
        fillAndStroke(isColorFilled ? '#F43F5E' : softFill, mainStroke);
      }
      return true;
    }

    case 'cell-icon-graphic': {
      ctx.save();
      ctx.scale(pulse, pulse);
      // Outer cell membrane
      ctx.beginPath();
      ctx.ellipse(0, 0, 44, 34, 0.15, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#10B981' : primaryFill, mainStroke);
      // Cytoplasm inner area
      ctx.beginPath();
      ctx.ellipse(0, 0, 37, 27, 0.15, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#6EE7B7' : softFill, mainStroke);
      // Nucleus
      ctx.beginPath();
      ctx.arc(-8, -2, 13, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#9333EA' : primaryFill, mainStroke);
      // Mitochondria & vacuoles
      ctx.beginPath();
      ctx.ellipse(18, -8, 8, 4.5, 0.5, 0, Math.PI * 2);
      ctx.ellipse(14, 10, 7, 4, -0.4, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#EF4444' : warmHighlight, mainStroke);
      ctx.restore();
      return true;
    }

    case 'evolution-timeline': {
      // Horizontal timeline bar with 4 progressive evolutionary stages
      ctx.strokeStyle = mainStroke;
      ctx.lineWidth = strokeWidth + 1;
      ctx.beginPath();
      ctx.moveTo(-58, 26);
      ctx.lineTo(58, 26);
      ctx.stroke();

      const activeIdx = Math.floor(posMod(t * 1.5, 4));
      const stages = [-44, -15, 15, 44];
      stages.forEach((sx, idx) => {
        const h = 14 + idx * 10;
        // Stage figure bar
        ctx.beginPath();
        ctx.roundRect(sx - 6, 20 - h, 12, h, 4);
        fillAndStroke(
          isColorFilled ? (idx === activeIdx ? '#FACC15' : '#38BDF8') : primaryFill,
          mainStroke
        );
        // Head circle
        ctx.beginPath();
        ctx.arc(sx, 14 - h, 5, 0, Math.PI * 2);
        fillAndStroke(isColorFilled ? '#F59E0B' : softFill, mainStroke);
        // Timeline node dot
        ctx.beginPath();
        ctx.arc(sx, 26, 4.5, 0, Math.PI * 2);
        fillAndStroke(warmHighlight, mainStroke);
      });
      return true;
    }

    case 'clock-time-passing': {
      ctx.beginPath();
      ctx.arc(0, 0, 40, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#F59E0B' : primaryFill, mainStroke);
      ctx.beginPath();
      ctx.arc(0, 0, 33, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#F8FAFC' : 'transparent', mainStroke);
      // Sweeping elapsed time sector
      const sweep = posMod(t * 2.2, Math.PI * 2);
      if (isColorFilled) {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, 31, -Math.PI / 2, -Math.PI / 2 + sweep);
        ctx.closePath();
        ctx.fill();
      }
      // Clock hands
      ctx.strokeStyle = mainStroke;
      ctx.lineWidth = strokeWidth + 0.8;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(-Math.PI / 2 + sweep) * 24, Math.sin(-Math.PI / 2 + sweep) * 24);
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(-Math.PI / 2 + sweep * 0.15) * 16, Math.sin(-Math.PI / 2 + sweep * 0.15) * 16);
      ctx.stroke();
      return true;
    }

    case 'calendar-explainer': {
      ctx.beginPath();
      ctx.roundRect(-42, -38, 84, 76, 8);
      fillAndStroke(isColorFilled ? '#F8FAFC' : 'transparent', mainStroke);
      // Red top header
      ctx.beginPath();
      ctx.roundRect(-42, -38, 84, 22, [8, 8, 0, 0]);
      fillAndStroke(isColorFilled ? '#EF4444' : primaryFill, mainStroke);
      // Grid of days with animated active day
      const activeDay = Math.floor(posMod(t * 4, 9));
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          const idx = r * 3 + c;
          ctx.beginPath();
          ctx.roundRect(-30 + c * 22, -8 + r * 14, 16, 10, 2);
          fillAndStroke(
            isColorFilled ? (idx === activeDay ? '#10B981' : '#CBD5E1') : softFill,
            mainStroke
          );
        }
      }
      return true;
    }

    case 'family-tree-diagram': {
      // Pedigree chart diagram: 2 top parent nodes -> 3 bottom offspring nodes
      ctx.strokeStyle = mainStroke;
      ctx.lineWidth = strokeWidth;
      ctx.beginPath();
      ctx.moveTo(-22, -26);
      ctx.lineTo(22, -26);
      ctx.moveTo(0, -26);
      ctx.lineTo(0, 4);
      ctx.moveTo(-36, 4);
      ctx.lineTo(36, 4);
      ctx.moveTo(-36, 4);
      ctx.lineTo(-36, 22);
      ctx.moveTo(0, 4);
      ctx.lineTo(0, 22);
      ctx.moveTo(36, 4);
      ctx.lineTo(36, 22);
      ctx.stroke();

      // Father square (left) & Mother circle (right)
      ctx.beginPath();
      ctx.roundRect(-34, -38, 24, 24, 4);
      fillAndStroke(isColorFilled ? '#3B82F6' : primaryFill, mainStroke);
      ctx.beginPath();
      ctx.arc(22, -26, 12, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#EC4899' : softFill, mainStroke);

      // 3 Offspring nodes
      for (const [ox, col] of [
        [-36, '#10B981'],
        [0, '#F59E0B'],
        [36, '#38BDF8'],
      ] as [number, string][]) {
        ctx.beginPath();
        ctx.arc(ox, 28, 10, 0, Math.PI * 2);
        fillAndStroke(isColorFilled ? col : primaryFill, mainStroke);
      }
      return true;
    }

    case 'comparison-split-screen': {
      // Left vs Right Split Screen Comparison
      ctx.beginPath();
      ctx.roundRect(-56, -36, 52, 72, 6);
      fillAndStroke(isColorFilled ? '#3B82F6' : primaryFill, mainStroke);
      ctx.beginPath();
      ctx.roundRect(4, -36, 52, 72, 6);
      fillAndStroke(isColorFilled ? '#F43F5E' : softFill, mainStroke);
      // Central VS circle badge
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      fillAndStroke(warmHighlight, mainStroke);
      return true;
    }

    case 'zoom-in-out-graphic': {
      const z = 0.78 + Math.sin(t * 3.5) * 0.22;
      ctx.save();
      ctx.scale(z, z);
      ctx.strokeStyle = isColorFilled ? '#38BDF8' : mainStroke;
      ctx.lineWidth = strokeWidth + 1.5;
      const b = 42;
      const l = 16;
      ctx.beginPath();
      // 4 Corner viewfinder brackets
      ctx.moveTo(-b, -b + l);
      ctx.lineTo(-b, -b);
      ctx.lineTo(-b + l, -b);
      ctx.moveTo(b - l, -b);
      ctx.lineTo(b, -b);
      ctx.lineTo(b, -b + l);
      ctx.moveTo(b, b - l);
      ctx.lineTo(b, b);
      ctx.lineTo(b - l, b);
      ctx.moveTo(-b + l, b);
      ctx.lineTo(-b, b);
      ctx.lineTo(-b, b - l);
      ctx.stroke();
      // Center + reticle
      ctx.beginPath();
      ctx.arc(0, 0, 16, 0, Math.PI * 2);
      fillAndStroke(glassFill, mainStroke);
      ctx.beginPath();
      ctx.moveTo(-8, 0);
      ctx.lineTo(8, 0);
      ctx.moveTo(0, -8);
      ctx.lineTo(0, 8);
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'highlight-circle-anim': {
      // Hand-drawn style callout marker circle + outer ripple
      const rPulse = 36 + Math.sin(t * 6) * 5;
      ctx.strokeStyle = isColorFilled ? '#EF4444' : mainStroke;
      ctx.lineWidth = strokeWidth + 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 32, -0.3, Math.PI * 1.9);
      ctx.stroke();
      ctx.strokeStyle = warmHighlight;
      ctx.lineWidth = strokeWidth;
      ctx.beginPath();
      ctx.arc(0, 0, rPulse + 6, 0, Math.PI * 2);
      ctx.stroke();
      return true;
    }

    case 'pointer-hand-click': {
      const tap = Math.sin(t * 6) * 4;
      // Click ripple at tip
      if (tap < 0) {
        ctx.strokeStyle = isColorFilled ? '#38BDF8' : subStroke;
        ctx.beginPath();
        ctx.arc(-8, -28, 12 + Math.abs(tap) * 2.5, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.save();
      ctx.translate(0, tap);
      ctx.beginPath();
      ctx.moveTo(-14, 24);
      ctx.lineTo(-14, -22);
      ctx.arc(-8, -22, 6, Math.PI, 0);
      ctx.lineTo(-2, -4);
      ctx.lineTo(22, 0);
      ctx.quadraticCurveTo(28, 16, 16, 32);
      ctx.lineTo(-8, 32);
      ctx.closePath();
      fillAndStroke(isColorFilled ? '#FDBA74' : primaryFill, mainStroke);
      // Blue sleeve cuff
      ctx.beginPath();
      ctx.roundRect(-14, 28, 34, 12, 3);
      fillAndStroke(isColorFilled ? '#3B82F6' : softFill, mainStroke);
      ctx.restore();
      return true;
    }

    case 'dotted-connection-lines': {
      ctx.save();
      ctx.setLineDash([6, 6]);
      ctx.lineDashOffset = -t * 28;
      ctx.strokeStyle = isColorFilled ? '#38BDF8' : mainStroke;
      ctx.lineWidth = strokeWidth + 1;
      ctx.beginPath();
      ctx.moveTo(-46, 26);
      ctx.quadraticCurveTo(0, -36, 46, -22);
      ctx.stroke();
      ctx.restore();
      for (const [nx, ny, col] of [
        [-46, 26, '#3B82F6'],
        [0, -6, '#FACC15'],
        [46, -22, '#10B981'],
      ] as [number, number, string][]) {
        ctx.beginPath();
        ctx.arc(nx, ny, 9, 0, Math.PI * 2);
        fillAndStroke(isColorFilled ? col : primaryFill, mainStroke);
      }
      return true;
    }

    case 'scientific-labels-hud': {
      // Target point + angled callout line + scientific data tag box
      ctx.beginPath();
      ctx.arc(-42, 24, 8, 0, Math.PI * 2);
      fillAndStroke(warmHighlight, mainStroke);
      ctx.strokeStyle = mainStroke;
      ctx.lineWidth = strokeWidth;
      ctx.beginPath();
      ctx.moveTo(-36, 18);
      ctx.lineTo(-14, -12);
      ctx.lineTo(48, -12);
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(-14, -38, 66, 26, 4);
      fillAndStroke(isColorFilled ? '#0EA5E9' : primaryFill, mainStroke);
      return true;
    }

    case 'fifty-fifty-infographic': {
      // 50% / 50% Split Donut Chart Infographic
      ctx.beginPath();
      ctx.arc(0, 0, 38, -Math.PI / 2, Math.PI / 2);
      ctx.arc(0, 0, 18, Math.PI / 2, -Math.PI / 2, true);
      ctx.closePath();
      fillAndStroke(isColorFilled ? '#3B82F6' : primaryFill, mainStroke);

      ctx.beginPath();
      ctx.arc(0, 0, 38, Math.PI / 2, -Math.PI / 2);
      ctx.arc(0, 0, 18, -Math.PI / 2, Math.PI / 2, true);
      ctx.closePath();
      fillAndStroke(isColorFilled ? '#EC4899' : softFill, mainStroke);
      return true;
    }

    case 'population-growth-graph': {
      // Coordinate axes + ascending population bars + exponential growth curve
      const heights = [14, 24, 38, 56];
      heights.forEach((h, i) => {
        ctx.beginPath();
        ctx.roundRect(-44 + i * 24, 34 - h, 16, h, 3);
        fillAndStroke(isColorFilled ? '#10B981' : primaryFill, mainStroke);
      });
      ctx.strokeStyle = warmHighlight;
      ctx.lineWidth = strokeWidth + 1.5;
      ctx.beginPath();
      ctx.moveTo(-44, 24);
      ctx.quadraticCurveTo(0, 16, 42, -32);
      ctx.stroke();
      return true;
    }

    case 'survival-rate-graph': {
      // Axes + High survival curve (blue/green) vs Declining curve (red)
      ctx.strokeStyle = mainStroke;
      ctx.beginPath();
      ctx.moveTo(-50, -36);
      ctx.lineTo(-50, 34);
      ctx.lineTo(52, 34);
      ctx.stroke();
      // Adapted species high curve
      ctx.strokeStyle = isColorFilled ? '#22C55E' : mainStroke;
      ctx.lineWidth = strokeWidth + 1.8;
      ctx.beginPath();
      ctx.moveTo(-48, -24);
      ctx.quadraticCurveTo(10, -22, 48, -8);
      ctx.stroke();
      // Non-adapted declining curve
      ctx.strokeStyle = isColorFilled ? '#EF4444' : subStroke;
      ctx.beginPath();
      ctx.moveTo(-48, -24);
      ctx.quadraticCurveTo(-10, 26, 48, 30);
      ctx.stroke();
      return true;
    }

    case 'species-branching-diagram': {
      // Evolutionary Cladogram / Phylogenetic Branching Tree
      ctx.strokeStyle = mainStroke;
      ctx.lineWidth = strokeWidth + 1;
      ctx.beginPath();
      ctx.moveTo(-48, 32);
      ctx.lineTo(36, -32);
      ctx.moveTo(-24, 14);
      ctx.lineTo(-24, -26);
      ctx.moveTo(4, -8);
      ctx.lineTo(4, -32);
      ctx.stroke();

      for (const [bx, by, col] of [
        [-48, 32, '#F59E0B'],
        [-24, -26, '#3B82F6'],
        [4, -32, '#EC4899'],
        [36, -32, '#10B981'],
      ] as [number, number, string][]) {
        ctx.beginPath();
        ctx.arc(bx, by, 8, 0, Math.PI * 2);
        fillAndStroke(isColorFilled ? col : primaryFill, mainStroke);
      }
      return true;
    }

    case 'before-after-transition': {
      // Before / After Wipe Comparison Frame with moving vertical slider
      const splitX = Math.sin(t * 2.5) * 28;
      // Left "Before" panel
      ctx.beginPath();
      ctx.roundRect(-54, -34, 54 + splitX, 68, [6, 0, 0, 6]);
      fillAndStroke(isColorFilled ? '#64748B' : softFill, mainStroke);
      // Right "After" panel
      ctx.beginPath();
      ctx.roundRect(splitX, -34, 54 - splitX, 68, [0, 6, 6, 0]);
      fillAndStroke(isColorFilled ? '#10B981' : primaryFill, mainStroke);
      // Vertical slider line & handle
      ctx.strokeStyle = mainStroke;
      ctx.lineWidth = strokeWidth + 1;
      ctx.beginPath();
      ctx.moveTo(splitX, -40);
      ctx.lineTo(splitX, 40);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(splitX, 0, 11, 0, Math.PI * 2);
      fillAndStroke(warmHighlight, mainStroke);
      return true;
    }

    default:
      return false;
  }
}
