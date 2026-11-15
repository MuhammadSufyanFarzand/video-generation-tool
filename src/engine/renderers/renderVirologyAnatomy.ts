import { RenderParams, shadeHexColor } from './helpers';

export function renderVirologyAnatomyObject(
  objectId: string,
  p: RenderParams
): boolean {
  const {
    ctx,
    t,
    mainStroke,
    primaryFill,
    softFill,
    glassFill,
    warmHighlight,
    strokeWidth,
    isColorFilled,
    fillAndStroke,
  } = p;

  const pulse = 1 + Math.sin(t * 3.5) * 0.05;
  const breath = Math.sin(t * 2.4);

  // Reusable detailed virus sphere helper
  const drawDetailedVirus = (
    cx: number,
    cy: number,
    r: number,
    rotOffset: number,
    bodyCol: string,
    spikeCol: string,
    showRNA = true
  ) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(t * 0.45 + rotOffset);

    // 14 Surface Glycoprotein Spikes (H & F spikes)
    const spikeCount = 14;
    for (let i = 0; i < spikeCount; i++) {
      const a = (i * Math.PI * 2) / spikeCount;
      const sx1 = Math.cos(a) * (r - 2);
      const sy1 = Math.sin(a) * (r - 2);
      const sx2 = Math.cos(a) * (r + r * 0.34);
      const sy2 = Math.sin(a) * (r + r * 0.34);

      ctx.strokeStyle = mainStroke;
      ctx.lineWidth = Math.max(1.8, strokeWidth * 0.85);
      ctx.beginPath();
      ctx.moveTo(sx1, sy1);
      ctx.lineTo(sx2, sy2);
      ctx.stroke();

      // Bilobed spike head
      ctx.beginPath();
      ctx.arc(sx2, sy2, Math.max(2.4, r * 0.12), 0, Math.PI * 2);
      fillAndStroke(
        isColorFilled ? (i % 2 === 0 ? spikeCol : '#F59E0B') : primaryFill,
        mainStroke
      );
    }

    // Lipid envelope outer ring
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    fillAndStroke(isColorFilled ? bodyCol : primaryFill, mainStroke);

    // Inner matrix protein shell ring
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.78, 0, Math.PI * 2);
    ctx.strokeStyle = isColorFilled
      ? shadeHexColor(bodyCol, -28)
      : mainStroke;
    ctx.lineWidth = Math.max(1.5, strokeWidth * 0.75);
    ctx.stroke();

    // Coiled helical RNA / Nucleocapsid inside
    if (showRNA) {
      ctx.beginPath();
      for (let s = 0; s <= 40; s++) {
        const ang = (s / 40) * Math.PI * 4.5;
        const rad = (s / 40) * r * 0.58;
        const px = Math.cos(ang) * rad;
        const py = Math.sin(ang) * rad;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = isColorFilled ? '#FDE047' : mainStroke;
      ctx.lineWidth = Math.max(1.6, strokeWidth * 0.7);
      ctx.stroke();
    }

    ctx.restore();
  };

  // Reusable glowing cell helper
  const drawBiologicalCell = (
    cx: number,
    cy: number,
    r: number,
    cytoCol: string,
    nucCol: string,
    lobes = 1
  ) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(pulse, 2 - pulse);

    // Subtle organic membrane ripple
    ctx.beginPath();
    const pts = 24;
    for (let i = 0; i <= pts; i++) {
      const a = (i / pts) * Math.PI * 2;
      const wobble = 1 + Math.sin(a * 5 + t * 3) * 0.05;
      const px = Math.cos(a) * r * wobble;
      const py = Math.sin(a) * r * wobble;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    fillAndStroke(isColorFilled ? cytoCol : primaryFill, mainStroke);

    // Multi-lobed or round nucleus
    if (lobes === 1) {
      ctx.beginPath();
      ctx.arc(-r * 0.08, -r * 0.05, r * 0.42, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? nucCol : softFill, mainStroke);
    } else {
      for (let l = 0; l < lobes; l++) {
        const la = (l * Math.PI * 2) / lobes + 0.3;
        ctx.beginPath();
        ctx.arc(
          Math.cos(la) * r * 0.24,
          Math.sin(la) * r * 0.24,
          r * 0.24,
          0,
          Math.PI * 2
        );
        fillAndStroke(isColorFilled ? nucCol : softFill, mainStroke);
      }
    }
    ctx.restore();
  };

  switch (objectId) {
    // =========================================================================
    // 1. VIRUS & MICROBIOLOGY (12)
    // =========================================================================
    case 'measles-virus': {
      ctx.save();
      ctx.scale(pulse, pulse);
      drawDetailedVirus(0, 0, 34, 0, '#EF4444', '#F43F5E', true);
      ctx.restore();
      return true;
    }

    case 'virus-particle': {
      drawDetailedVirus(-14, -8, 22, 0, '#F43F5E', '#38BDF8', true);
      drawDetailedVirus(24, 16, 15, 1.4, '#FB7185', '#FACC15', true);
      return true;
    }

    case 'virus-envelope': {
      // Cross-section lipid bilayer arc showing outer membrane + phospholipid heads
      ctx.save();
      ctx.rotate(Math.sin(t * 1.5) * 0.06);
      ctx.beginPath();
      ctx.arc(0, 4, 42, Math.PI * 0.15, Math.PI * 1.85);
      ctx.arc(0, 4, 28, Math.PI * 1.85, Math.PI * 0.15, true);
      ctx.closePath();
      fillAndStroke(isColorFilled ? '#F59E0B' : primaryFill, mainStroke);

      // Phospholipid bilayer beads along outer rim
      for (let i = 0; i < 16; i++) {
        const a = Math.PI * 0.2 + (i / 15) * Math.PI * 1.6;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * 42, 4 + Math.sin(a) * 42, 3.5, 0, Math.PI * 2);
        fillAndStroke(isColorFilled ? '#EF4444' : softFill, mainStroke);
      }
      // Inner core
      ctx.beginPath();
      ctx.arc(0, 4, 20, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#38BDF8' : softFill, mainStroke);
      ctx.restore();
      return true;
    }

    case 'protein-shell': {
      // Icosahedral geometric protein capsid
      ctx.save();
      ctx.rotate(t * 0.4);
      const R = 40;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        const x = Math.cos(a) * R;
        const y = Math.sin(a) * R;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      fillAndStroke(isColorFilled ? '#8B5CF6' : primaryFill, mainStroke);

      // Inner triangular facets
      const innerR = 20;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        ctx.moveTo(Math.cos(a) * R, Math.sin(a) * R);
        ctx.lineTo(Math.cos(a + 0.52) * innerR, Math.sin(a + 0.52) * innerR);
      }
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3 + 0.52;
        const nx = Math.cos(a) * innerR;
        const ny = Math.sin(a) * innerR;
        if (i === 0) ctx.moveTo(nx, ny);
        else ctx.lineTo(nx, ny);
      }
      ctx.closePath();
      ctx.strokeStyle = mainStroke;
      ctx.lineWidth = strokeWidth;
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'protein-spikes': {
      // Zoomed view of lipid membrane with animated H & F glycoprotein spikes
      ctx.beginPath();
      ctx.roundRect(-52, 16, 104, 20, 10);
      fillAndStroke(isColorFilled ? '#F59E0B' : primaryFill, mainStroke);

      const spikeXs = [-34, -12, 12, 34];
      spikeXs.forEach((sx, idx) => {
        const sway = Math.sin(t * 3.5 + idx) * 3;
        ctx.strokeStyle = mainStroke;
        ctx.lineWidth = strokeWidth + 1.5;
        ctx.beginPath();
        ctx.moveTo(sx, 16);
        ctx.lineTo(sx + sway, -14);
        ctx.stroke();

        // Twin receptor-binding heads
        ctx.beginPath();
        ctx.arc(sx + sway - 5, -18, 6.5, 0, Math.PI * 2);
        ctx.arc(sx + sway + 5, -18, 6.5, 0, Math.PI * 2);
        fillAndStroke(
          isColorFilled ? (idx % 2 === 0 ? '#EF4444' : '#3B82F6') : softFill,
          mainStroke
        );
      });
      return true;
    }

    case 'rna-strand': {
      // Single-stranded negative-sense RNA helix with colorful nucleotide teeth
      const baseColors = ['#EF4444', '#3B82F6', '#10B981', '#F59E0B'];
      ctx.beginPath();
      for (let x = -50; x <= 50; x += 2) {
        const y = Math.sin(x * 0.14 - t * 4) * 16;
        if (x === -50) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = isColorFilled ? '#8B5CF6' : mainStroke;
      ctx.lineWidth = strokeWidth + 2;
      ctx.stroke();
      ctx.strokeStyle = mainStroke;
      ctx.lineWidth = strokeWidth * 0.7;
      ctx.stroke();

      for (let i = 0; i < 11; i++) {
        const x = -44 + i * 8.8;
        const y = Math.sin(x * 0.14 - t * 4) * 16;
        const dy = Math.cos(x * 0.14 - t * 4) > 0 ? 13 : -13;
        ctx.strokeStyle = mainStroke;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + dy);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(x, y + dy, 3.5, 0, Math.PI * 2);
        fillAndStroke(
          isColorFilled ? baseColors[i % 4] : primaryFill,
          mainStroke
        );
      }
      return true;
    }

    case 'nucleocapsid': {
      // Helical Herringbone Nucleocapsid complex inside protective tube
      ctx.save();
      ctx.rotate(-0.2);
      ctx.beginPath();
      ctx.roundRect(-48, -18, 96, 36, 18);
      fillAndStroke(isColorFilled ? '#EC4899' : primaryFill, mainStroke);

      // Internal helical protein subunits
      for (let i = -36; i <= 36; i += 9) {
        const offset = Math.sin(t * 4 + i * 0.2) * 3;
        ctx.beginPath();
        ctx.ellipse(i, offset, 5, 13, 0.35, 0, Math.PI * 2);
        fillAndStroke(isColorFilled ? '#FDE047' : softFill, mainStroke);
      }
      ctx.restore();
      return true;
    }

    case 'human-hair': {
      // Cross-section & cylindrical human hair shaft with overlapping cuticle scales (~80,000 nm)
      ctx.save();
      ctx.rotate(-0.18);
      ctx.beginPath();
      ctx.roundRect(-56, -15, 112, 30, 8);
      fillAndStroke(isColorFilled ? '#78350F' : primaryFill, mainStroke);

      // Cuticle scale bands
      for (let x = -42; x <= 38; x += 16) {
        ctx.beginPath();
        ctx.moveTo(x, -15);
        ctx.quadraticCurveTo(x + 8, 0, x, 15);
        ctx.strokeStyle = isColorFilled ? '#D97706' : mainStroke;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      // Tiny virus comparison dot beside it
      ctx.beginPath();
      ctx.arc(0, -28 + Math.sin(t * 4) * 2, 4, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#EF4444' : softFill, mainStroke);
      ctx.restore();
      return true;
    }

    case 'nanometer-scale': {
      // Logarithmic scientific nanometer ruler (1 nm → 1000 nm)
      ctx.beginPath();
      ctx.roundRect(-54, -14, 108, 34, 6);
      fillAndStroke(isColorFilled ? '#0EA5E9' : primaryFill, mainStroke);

      // Ruler ticks
      ctx.strokeStyle = isColorFilled ? '#FFFFFF' : mainStroke;
      ctx.lineWidth = 2;
      for (let i = 0; i <= 10; i++) {
        const x = -46 + i * 9.2;
        const h = i % 5 === 0 ? 14 : 8;
        ctx.beginPath();
        ctx.moveTo(x, -14);
        ctx.lineTo(x, -14 + h);
        ctx.stroke();
      }
      // Animated scanning indicator bar
      const scanX = -42 + ((Math.sin(t * 2.2) + 1) / 2) * 84;
      ctx.strokeStyle = isColorFilled ? '#FACC15' : mainStroke;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(scanX, -24);
      ctx.lineTo(scanX, 24);
      ctx.stroke();
      return true;
    }

    case 'clinical-microscope': {
      // High-precision optical/clinical microscope with illuminated stage
      ctx.beginPath();
      ctx.roundRect(-34, 34, 68, 12, 5);
      fillAndStroke(isColorFilled ? '#334155' : primaryFill, mainStroke);

      // C-arm
      ctx.beginPath();
      ctx.arc(-8, 6, 30, Math.PI * 0.45, Math.PI * 1.55);
      ctx.strokeStyle = isColorFilled ? '#64748B' : mainStroke;
      ctx.lineWidth = 10;
      ctx.stroke();
      ctx.strokeStyle = mainStroke;
      ctx.lineWidth = strokeWidth;
      ctx.stroke();

      // Viewing tube
      ctx.save();
      ctx.translate(10, -18);
      ctx.rotate(0.32);
      ctx.beginPath();
      ctx.roundRect(-8, -26, 16, 44, 4);
      fillAndStroke(isColorFilled ? '#E2E8F0' : primaryFill, mainStroke);
      ctx.beginPath();
      ctx.roundRect(-6, -32, 12, 8, 2);
      fillAndStroke(isColorFilled ? '#0F172A' : softFill, mainStroke);
      ctx.restore();

      // Specimen stage & glowing blue light beam
      ctx.beginPath();
      ctx.roundRect(-14, 14, 40, 6, 2);
      fillAndStroke(isColorFilled ? '#0EA5E9' : softFill, mainStroke);
      if (isColorFilled) {
        ctx.fillStyle = `rgba(56, 189, 248, ${0.28 + Math.sin(t * 5) * 0.12})`;
        ctx.beginPath();
        ctx.moveTo(6, 14);
        ctx.lineTo(-4, 34);
        ctx.lineTo(16, 34);
        ctx.closePath();
        ctx.fill();
      }
      return true;
    }

    case 'virus-replication': {
      // Host cell bursting open & releasing replicated viruses
      drawBiologicalCell(-16, 4, 28, '#93C5FD', '#3B82F6', 1);
      const progress = (t * 0.6) % 1;
      for (let i = 0; i < 3; i++) {
        const angle = -0.5 + i * 0.5;
        const dist = 20 + progress * 32;
        drawDetailedVirus(
          -16 + Math.cos(angle) * dist,
          4 + Math.sin(angle) * dist,
          9,
          i,
          '#EF4444',
          '#F59E0B',
          false
        );
      }
      return true;
    }

    case 'multiple-virus-copies': {
      const coords = [
        [-24, -20, 14],
        [18, -22, 16],
        [-28, 20, 15],
        [12, 22, 18],
        [36, 0, 12],
      ];
      coords.forEach(([x, y, r], i) => {
        const dx = Math.sin(t * 2 + i) * 3;
        const dy = Math.cos(t * 2.3 + i) * 3;
        drawDetailedVirus(x + dx, y + dy, r, i * 0.9, '#EF4444', '#F43F5E', true);
      });
      return true;
    }

    // =========================================================================
    // 2. HUMAN ANATOMY & PHYSIOLOGY (17)
    // =========================================================================
    case 'human-body': {
      // Full anatomical human silhouette with visible internal thorax highlight
      ctx.beginPath();
      ctx.arc(0, -38, 11, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#FDBA74' : primaryFill, mainStroke);

      ctx.beginPath();
      ctx.roundRect(-16, -24, 32, 42, 10);
      fillAndStroke(isColorFilled ? '#38BDF8' : primaryFill, mainStroke);

      // Arms & Legs
      ctx.beginPath();
      ctx.roundRect(-27, -22, 9, 34, 4.5);
      ctx.roundRect(18, -22, 9, 34, 4.5);
      ctx.roundRect(-14, 18, 11, 32, 5);
      ctx.roundRect(3, 18, 11, 32, 5);
      fillAndStroke(isColorFilled ? '#0284C7' : softFill, mainStroke);

      // Glowing heart/vital point
      ctx.beginPath();
      ctx.arc(4, -10, 5 * pulse, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#EF4444' : warmHighlight, mainStroke);
      return true;
    }

    case 'human-head': {
      // Side profile anatomical head with cranial/airway cutout
      ctx.beginPath();
      ctx.arc(-4, -8, 30, Math.PI * 0.65, Math.PI * 2.15);
      ctx.lineTo(30, 6);
      ctx.lineTo(22, 10);
      ctx.lineTo(24, 22);
      ctx.lineTo(10, 26);
      ctx.lineTo(8, 42);
      ctx.lineTo(-18, 42);
      ctx.lineTo(-22, 14);
      ctx.closePath();
      fillAndStroke(isColorFilled ? '#FDBA74' : primaryFill, mainStroke);

      // Cranial brain glow
      ctx.beginPath();
      ctx.ellipse(-5, -14, 18, 14, -0.1, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#F472B6' : softFill, mainStroke);
      return true;
    }

    case 'human-face': {
      // Detailed realistic front human face with blinking eyes
      ctx.beginPath();
      ctx.ellipse(0, 0, 32, 39, 0, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#FDBA74' : primaryFill, mainStroke);

      // Hair crown
      ctx.beginPath();
      ctx.arc(0, -10, 33, Math.PI * 1.02, Math.PI * 1.98);
      ctx.quadraticCurveTo(0, -24, -33, -8);
      fillAndStroke(isColorFilled ? '#334155' : softFill, mainStroke);

      // Eyes
      const blink = Math.sin(t * 2.2) > 0.94 ? 0.15 : 1;
      for (const ex of [-12, 12]) {
        ctx.save();
        ctx.translate(ex, -6);
        ctx.scale(1, blink);
        ctx.beginPath();
        ctx.ellipse(0, 0, 5.5, 4, 0, 0, Math.PI * 2);
        fillAndStroke('#FFFFFF', mainStroke);
        ctx.beginPath();
        ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
        fillAndStroke('#0F172A', mainStroke);
        ctx.restore();
      }

      // Nose & friendly mouth
      ctx.strokeStyle = mainStroke;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -4);
      ctx.lineTo(-3, 8);
      ctx.lineTo(3, 9);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 16, 10, 0.2, Math.PI - 0.2);
      ctx.stroke();
      return true;
    }

    case 'skin-layer': {
      // 3-layer histological skin cross-section (Epidermis, Dermis, Subcutis) + hair follicle
      ctx.beginPath();
      ctx.roundRect(-48, -24, 96, 14, 4);
      fillAndStroke(isColorFilled ? '#FDBA74' : primaryFill, mainStroke);
      ctx.beginPath();
      ctx.roundRect(-48, -10, 96, 20, 2);
      fillAndStroke(isColorFilled ? '#FB7185' : softFill, mainStroke);
      ctx.beginPath();
      ctx.roundRect(-48, 10, 96, 18, 4);
      fillAndStroke(isColorFilled ? '#FDE047' : softFill, mainStroke);

      // Hair shaft emerging from follicle
      ctx.strokeStyle = isColorFilled ? '#451A03' : mainStroke;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(12, 16);
      ctx.quadraticCurveTo(14, -18, 22, -40);
      ctx.stroke();
      return true;
    }

    case 'nose-anatomy': {
      // Anatomical nose & nasal cavity with incoming airflow
      ctx.beginPath();
      ctx.moveTo(-10, -34);
      ctx.quadraticCurveTo(16, -8, 26, 16);
      ctx.quadraticCurveTo(28, 28, 10, 28);
      ctx.lineTo(-18, 24);
      ctx.closePath();
      fillAndStroke(isColorFilled ? '#FDBA74' : primaryFill, mainStroke);

      // Internal nasal passage
      ctx.beginPath();
      ctx.ellipse(-2, 8, 13, 8, -0.2, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#FB7185' : softFill, mainStroke);

      // Animated inhale stream
      const streamOff = (t * 25) % 16;
      ctx.strokeStyle = isColorFilled ? '#38BDF8' : mainStroke;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(24 + 14 - streamOff, 24);
      ctx.quadraticCurveTo(10, 22, 0, 12);
      ctx.stroke();
      return true;
    }

    case 'mouth-anatomy': {
      // Open anatomical mouth showing lips, teeth, and uvula/throat
      ctx.beginPath();
      ctx.ellipse(0, 0, 42, 28, 0, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#E11D48' : primaryFill, mainStroke);

      ctx.beginPath();
      ctx.ellipse(0, 0, 30, 18, 0, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#4C0519' : softFill, mainStroke);

      // Upper teeth
      ctx.beginPath();
      ctx.roundRect(-22, -16, 44, 9, 4);
      fillAndStroke('#FFFFFF', mainStroke);

      // Tongue
      ctx.beginPath();
      ctx.ellipse(0, 12, 18, 9, 0, Math.PI, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#FB7185' : softFill, mainStroke);
      return true;
    }

    case 'eyes-anatomy': {
      // Detailed pair of human eyes with sclera, iris, pupil, and tracking gaze
      const lookX = Math.sin(t * 2) * 3;
      for (const cx of [-24, 24]) {
        ctx.beginPath();
        ctx.moveTo(cx - 20, 0);
        ctx.quadraticCurveTo(cx, -18, cx + 20, 0);
        ctx.quadraticCurveTo(cx, 18, cx - 20, 0);
        ctx.closePath();
        fillAndStroke('#FFFFFF', mainStroke);

        ctx.beginPath();
        ctx.arc(cx + lookX, 0, 8.5, 0, Math.PI * 2);
        fillAndStroke(isColorFilled ? '#0284C7' : primaryFill, mainStroke);

        ctx.beginPath();
        ctx.arc(cx + lookX, 0, 4, 0, Math.PI * 2);
        fillAndStroke('#0F172A', mainStroke);

        if (isColorFilled) {
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(cx + lookX - 2.5, -2.5, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      return true;
    }

    case 'lungs-anatomy': {
      const expand = 1 + breath * 0.06;
      ctx.save();
      ctx.scale(expand, expand);
      // Trachea stem
      ctx.beginPath();
      ctx.roundRect(-6, -42, 12, 30, 4);
      fillAndStroke(isColorFilled ? '#CBD5E1' : softFill, mainStroke);

      // Left & Right Pink Lungs
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(side * 6, -20);
        ctx.bezierCurveTo(side * 38, -24, side * 46, 16, side * 34, 34);
        ctx.quadraticCurveTo(side * 16, 40, side * 6, 22);
        ctx.closePath();
        fillAndStroke(isColorFilled ? '#FB7185' : primaryFill, mainStroke);
      }
      ctx.restore();
      return true;
    }

    case 'trachea-anatomy': {
      // Cartilage-ringed trachea branching into primary bronchi
      ctx.beginPath();
      ctx.roundRect(-10, -40, 20, 56, 5);
      fillAndStroke(isColorFilled ? '#93C5FD' : primaryFill, mainStroke);

      // C-shaped hyaline cartilage rings
      for (let y = -32; y <= 8; y += 8) {
        ctx.beginPath();
        ctx.roundRect(-12, y, 24, 4, 2);
        fillAndStroke(isColorFilled ? '#E2E8F0' : softFill, mainStroke);
      }

      // Carina bifurcation
      ctx.beginPath();
      ctx.moveTo(-10, 14);
      ctx.lineTo(-32, 38);
      ctx.lineTo(-22, 44);
      ctx.lineTo(0, 22);
      ctx.lineTo(22, 44);
      ctx.lineTo(32, 38);
      ctx.lineTo(10, 14);
      ctx.closePath();
      fillAndStroke(isColorFilled ? '#93C5FD' : primaryFill, mainStroke);
      return true;
    }

    case 'bronchi-anatomy': {
      // Detailed bronchial tree with terminal alveoli clusters
      ctx.strokeStyle = isColorFilled ? '#EC4899' : mainStroke;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(0, -36);
      ctx.lineTo(0, -10);
      ctx.lineTo(-24, 14);
      ctx.moveTo(0, -10);
      ctx.lineTo(24, 14);
      ctx.stroke();

      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-24, 14);
      ctx.lineTo(-36, 28);
      ctx.moveTo(-24, 14);
      ctx.lineTo(-14, 30);
      ctx.moveTo(24, 14);
      ctx.lineTo(14, 30);
      ctx.moveTo(24, 14);
      ctx.lineTo(36, 28);
      ctx.stroke();

      for (const [ax, ay] of [
        [-36, 28],
        [-14, 30],
        [14, 30],
        [36, 28],
      ]) {
        ctx.beginPath();
        ctx.arc(ax, ay, 7 * pulse, 0, Math.PI * 2);
        fillAndStroke(isColorFilled ? '#FB7185' : softFill, mainStroke);
      }
      return true;
    }

    case 'lymphatic-system': {
      // Green lymphatic network vessels + pulsing lymph node clusters
      ctx.strokeStyle = isColorFilled ? '#10B981' : mainStroke;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(0, -40);
      ctx.lineTo(0, 38);
      ctx.moveTo(0, -18);
      ctx.lineTo(-26, -6);
      ctx.moveTo(0, -18);
      ctx.lineTo(26, -6);
      ctx.moveTo(0, 12);
      ctx.lineTo(-24, 30);
      ctx.moveTo(0, 12);
      ctx.lineTo(24, 30);
      ctx.stroke();

      const nodes = [
        [0, -28],
        [-18, -10],
        [18, -10],
        [0, 0],
        [-16, 22],
        [16, 22],
      ];
      nodes.forEach(([nx, ny], idx) => {
        const nr = 5.5 + Math.sin(t * 4 + idx) * 1.2;
        ctx.beginPath();
        ctx.arc(nx, ny, nr, 0, Math.PI * 2);
        fillAndStroke(isColorFilled ? '#34D399' : softFill, mainStroke);
      });
      return true;
    }

    case 'lymph-nodes': {
      // Kidney-bean cross-section of a lymph node with afferent/efferent vessels
      ctx.save();
      ctx.scale(pulse, pulse);
      ctx.beginPath();
      ctx.ellipse(0, 0, 34, 24, 0, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#10B981' : primaryFill, mainStroke);

      // Follicle germinal centers
      for (const [fx, fy] of [
        [-14, -8],
        [0, -11],
        [14, -7],
        [-10, 9],
        [10, 9],
      ]) {
        ctx.beginPath();
        ctx.arc(fx, fy, 6, 0, Math.PI * 2);
        fillAndStroke(isColorFilled ? '#A7F3D0' : softFill, mainStroke);
      }
      ctx.restore();
      return true;
    }

    case 'brain-anatomy': {
      // Detailed folded cerebral cortex + cerebellum + brain stem
      ctx.beginPath();
      ctx.roundRect(-5, 18, 12, 22, 4);
      fillAndStroke(isColorFilled ? '#FBCFE8' : softFill, mainStroke);

      ctx.beginPath();
      ctx.ellipse(12, 16, 16, 11, -0.2, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#F472B6' : softFill, mainStroke);

      ctx.beginPath();
      ctx.moveTo(-36, 4);
      ctx.bezierCurveTo(-40, -26, -12, -38, 12, -32);
      ctx.bezierCurveTo(38, -26, 40, 8, 22, 16);
      ctx.quadraticCurveTo(-8, 18, -36, 4);
      ctx.closePath();
      fillAndStroke(isColorFilled ? '#F9A8D4' : primaryFill, mainStroke);

      // Sulci folds
      ctx.strokeStyle = isColorFilled ? '#BE185D' : mainStroke;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-20, -14);
      ctx.quadraticCurveTo(-4, -22, 6, -10);
      ctx.moveTo(-12, 2);
      ctx.quadraticCurveTo(4, -6, 18, 4);
      ctx.stroke();
      return true;
    }

    case 'bloodstream-flow': {
      // Flowing arterial lumen with moving red & white blood cells
      ctx.beginPath();
      ctx.roundRect(-52, -22, 104, 44, 14);
      fillAndStroke(isColorFilled ? '#991B1B' : primaryFill, mainStroke);

      for (let i = 0; i < 6; i++) {
        const x = -42 + ((i * 20 + t * 42) % 90);
        const y = Math.sin(i * 1.7 + t * 3) * 8;
        ctx.beginPath();
        ctx.ellipse(x, y, 7, 4.5, 0.2, 0, Math.PI * 2);
        fillAndStroke(isColorFilled ? '#EF4444' : softFill, mainStroke);
      }
      // White blood cell in stream
      const wx = -38 + ((t * 30) % 82);
      ctx.beginPath();
      ctx.arc(wx, -2, 8, 0, Math.PI * 2);
      fillAndStroke('#F8FAFC', mainStroke);
      return true;
    }

    case 'blood-vessels': {
      // Branched arterial (red) & venous (blue) capillary network
      ctx.strokeStyle = isColorFilled ? '#EF4444' : mainStroke;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(-44, -24);
      ctx.quadraticCurveTo(-10, -8, 44, -22);
      ctx.moveTo(-10, -12);
      ctx.lineTo(14, 18);
      ctx.stroke();

      ctx.strokeStyle = isColorFilled ? '#3B82F6' : mainStroke;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(-44, 24);
      ctx.quadraticCurveTo(0, 6, 44, 24);
      ctx.stroke();
      return true;
    }

    case 'ear-anatomy': {
      // Outer pinna, ear canal, tympanic membrane, and spiral cochlea
      ctx.beginPath();
      ctx.ellipse(-26, 0, 16, 28, -0.1, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#FDBA74' : primaryFill, mainStroke);

      // Ear canal
      ctx.beginPath();
      ctx.roundRect(-20, -6, 36, 12, 5);
      fillAndStroke(isColorFilled ? '#FB7185' : softFill, mainStroke);

      // Snail cochlea
      ctx.beginPath();
      for (let s = 0; s <= 32; s++) {
        const a = (s / 32) * Math.PI * 4;
        const r = (1 - s / 36) * 16;
        const px = 28 + Math.cos(a) * r;
        const py = -2 + Math.sin(a) * r;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = isColorFilled ? '#38BDF8' : mainStroke;
      ctx.lineWidth = 4;
      ctx.stroke();
      return true;
    }

    case 'nerve-cells': {
      // Neuron soma, branching dendrites, myelinated axon + firing action potential pulse
      // Axon
      ctx.strokeStyle = isColorFilled ? '#38BDF8' : mainStroke;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-12, 0);
      ctx.lineTo(38, 0);
      ctx.stroke();

      // Myelin sheaths
      for (const mx of [2, 16, 30]) {
        ctx.beginPath();
        ctx.roundRect(mx, -6, 10, 12, 4);
        fillAndStroke(isColorFilled ? '#FACC15' : softFill, mainStroke);
      }

      //Soma & dendrites
      ctx.strokeStyle = mainStroke;
      ctx.lineWidth = 2.5;
      for (let a = 1.8; a < 4.5; a += 0.65) {
        ctx.beginPath();
        ctx.moveTo(-22, 0);
        ctx.lineTo(-22 + Math.cos(a) * 26, Math.sin(a) * 26);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(-22, 0, 14, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#0EA5E9' : primaryFill, mainStroke);

      // Firing electric spark traveling along axon
      const sparkX = -10 + ((t * 55) % 52);
      ctx.beginPath();
      ctx.arc(sparkX, 0, 5, 0, Math.PI * 2);
      fillAndStroke('#FDE047', mainStroke);
      return true;
    }

    // =========================================================================
    // 3. IMMUNOLOGY & IMMUNE DEFENSE (10)
    // =========================================================================
    case 'immune-cells': {
      drawBiologicalCell(-20, -6, 22, '#60A5FA', '#1D4ED8', 2);
      drawBiologicalCell(20, 10, 18, '#34D399', '#047857', 1);
      return true;
    }

    case 'white-blood-cells': {
      // Polymorphonuclear leukocyte (tri-lobed nucleus)
      drawBiologicalCell(0, 0, 34, '#E0F2FE', '#6366F1', 3);
      return true;
    }

    case 'memory-b-cells': {
      drawBiologicalCell(0, 4, 28, '#38BDF8', '#1E3A8A', 1);
      // Y-shaped B-cell receptors around rim
      for (const a of [-2.2, -1.5, -0.8]) {
        const bx = Math.cos(a) * 28;
        const by = 4 + Math.sin(a) * 28;
        ctx.strokeStyle = isColorFilled ? '#FACC15' : mainStroke;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(a) * 12, by + Math.sin(a) * 12);
        ctx.stroke();
      }
      return true;
    }

    case 'memory-t-cells': {
      drawBiologicalCell(0, 0, 28, '#A855F7', '#581C87', 1);
      // TCR spikes & shield badge
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.lineTo(12, -8);
      ctx.lineTo(10, 8);
      ctx.lineTo(0, 15);
      ctx.lineTo(-10, 8);
      ctx.lineTo(-12, -8);
      ctx.closePath();
      fillAndStroke(isColorFilled ? '#FACC15' : softFill, mainStroke);
      return true;
    }

    case 'antibodies': {
      // Twin Y-shaped immunoglobulins locking onto targets
      const drawY = (cx: number, cy: number, ang: number, col: string) => {
        ctx.save();
        ctx.translate(cx, cy + Math.sin(t * 4 + cx) * 3);
        ctx.rotate(ang);
        ctx.strokeStyle = isColorFilled ? col : mainStroke;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(0, 20);
        ctx.lineTo(0, 0);
        ctx.lineTo(-14, -15);
        ctx.moveTo(0, 0);
        ctx.lineTo(14, -15);
        ctx.stroke();
        ctx.strokeStyle = mainStroke;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      };
      drawY(-18, 0, -0.2, '#38BDF8');
      drawY(20, -4, 0.25, '#10B981');
      return true;
    }

    case 'immune-response': {
      // White blood cell firing antibodies toward virus
      drawBiologicalCell(-24, 4, 22, '#60A5FA', '#1E40AF', 2);
      drawDetailedVirus(26, -6, 15, 0, '#EF4444', '#F59E0B', false);
      // Flying Y antibody arrow
      const ax = -2 + ((t * 24) % 18);
      ctx.strokeStyle = isColorFilled ? '#22C55E' : mainStroke;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(ax - 8, 2);
      ctx.lineTo(ax + 6, -2);
      ctx.stroke();
      return true;
    }

    case 'immune-memory': {
      // Glowing immune cell cradling a golden memory lock/shield
      drawBiologicalCell(0, 0, 34, '#38BDF8', '#0284C7', 1);
      ctx.beginPath();
      ctx.roundRect(-10, -4, 20, 16, 4);
      fillAndStroke(isColorFilled ? '#FACC15' : warmHighlight, mainStroke);
      ctx.beginPath();
      ctx.arc(0, -4, 7, Math.PI, 0);
      ctx.strokeStyle = mainStroke;
      ctx.lineWidth = 3;
      ctx.stroke();
      return true;
    }

    case 'immune-amnesia': {
      // Fading/erased memory cells losing their protective shield
      ctx.save();
      ctx.globalAlpha = 0.65 + Math.sin(t * 4) * 0.25;
      drawBiologicalCell(-8, 0, 28, '#94A3B8', '#475569', 1);
      ctx.restore();
      // Cracking shatter bolts across cell
      ctx.strokeStyle = isColorFilled ? '#EF4444' : mainStroke;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(14, -26);
      ctx.lineTo(4, -4);
      ctx.lineTo(18, 4);
      ctx.lineTo(6, 26);
      ctx.stroke();
      return true;
    }

    case 'weak-immune-system': {
      // Cracked shield + depleted battery bar
      ctx.beginPath();
      ctx.moveTo(0, -34);
      ctx.lineTo(28, -22);
      ctx.lineTo(24, 14);
      ctx.lineTo(0, 34);
      ctx.lineTo(-24, 14);
      ctx.lineTo(-28, -22);
      ctx.closePath();
      fillAndStroke(isColorFilled ? '#64748B' : primaryFill, mainStroke);

      // Fracture crack
      ctx.strokeStyle = isColorFilled ? '#EF4444' : mainStroke;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(2, -26);
      ctx.lineTo(-8, -4);
      ctx.lineTo(6, 6);
      ctx.lineTo(-4, 26);
      ctx.stroke();
      return true;
    }

    case 'forgotten-pathogens': {
      // Silhouetted grey/faded microbes with floating question marks
      drawDetailedVirus(-18, 6, 15, 0, '#64748B', '#94A3B8', false);
      drawDetailedVirus(20, 12, 13, 1.1, '#475569', '#94A3B8', false);
      ctx.fillStyle = isColorFilled ? '#FACC15' : mainStroke;
      ctx.font = 'bold 26px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('?', 0, -18 + Math.sin(t * 4) * 3);
      return true;
    }

    default:
      return false;
  }
}
