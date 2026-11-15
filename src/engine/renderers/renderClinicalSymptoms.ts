import { RenderParams } from './helpers';

export function renderClinicalSymptomsObject(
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

  const pulse = 1 + Math.sin(t * 3.8) * 0.06;

  // Helper: Draw expressive bust/face for clinical & transmission items
  const drawBustPerson = (
    cx: number,
    cy: number,
    shirtCol: string,
    skinCol: string,
    opts?: {
      spots?: boolean;
      redEyes?: boolean;
      feverGlow?: boolean;
      runnyNose?: boolean;
      droplets?: boolean;
      headTilt?: number;
    }
  ) => {
    ctx.save();
    ctx.translate(cx, cy);
    if (opts?.headTilt) ctx.rotate(opts.headTilt);

    if (opts?.feverGlow && isColorFilled) {
      ctx.fillStyle = `rgba(239, 68, 68, ${0.22 + Math.sin(t * 5) * 0.1})`;
      ctx.beginPath();
      ctx.arc(0, -14, 34, 0, Math.PI * 2);
      ctx.fill();
    }

    // Shoulders
    ctx.beginPath();
    ctx.roundRect(-24, 12, 48, 28, 12);
    fillAndStroke(isColorFilled ? shirtCol : primaryFill, mainStroke);

    // Head
    ctx.beginPath();
    ctx.arc(0, -10, 21, 0, Math.PI * 2);
    fillAndStroke(isColorFilled ? skinCol : primaryFill, mainStroke);

    // Hair cap
    ctx.beginPath();
    ctx.arc(0, -14, 21.5, Math.PI * 1.05, Math.PI * 1.95);
    fillAndStroke(isColorFilled ? '#334155' : softFill, mainStroke);

    // Eyes
    for (const ex of [-7, 7]) {
      ctx.beginPath();
      ctx.arc(ex, -11, opts?.redEyes ? 4 : 3, 0, Math.PI * 2);
      fillAndStroke(
        isColorFilled ? (opts?.redEyes ? '#FCA5A5' : '#FFFFFF') : '#FFFFFF',
        mainStroke
      );
      ctx.beginPath();
      ctx.arc(ex, -11, 1.5, 0, Math.PI * 2);
      fillAndStroke(opts?.redEyes ? '#DC2626' : '#0F172A', mainStroke);
    }

    // Spots (rash) on face/chest
    if (opts?.spots && isColorFilled) {
      ctx.fillStyle = '#E11D48';
      for (const [sx, sy] of [
        [-10, -4],
        [9, -3],
        [-4, 2],
        [6, 4],
        [-8, 20],
        [7, 24],
      ]) {
        ctx.beginPath();
        ctx.arc(sx, sy, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Runny nose drop
    if (opts?.runnyNose) {
      const dropY = -1 + ((t * 14) % 9);
      ctx.beginPath();
      ctx.ellipse(2, dropY, 2.8, 4.5, 0, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#38BDF8' : glassFill, mainStroke);
    }

    // Mouth + animated droplets
    if (opts?.droplets) {
      ctx.beginPath();
      ctx.ellipse(3, 1, 5, 4, 0, 0, Math.PI * 2);
      fillAndStroke('#7F1D1D', mainStroke);
      for (let d = 0; d < 4; d++) {
        const dx = 12 + ((t * 36 + d * 10) % 34);
        const dy = -4 + Math.sin(d * 2.1 + t * 5) * 9;
        ctx.beginPath();
        ctx.arc(dx, dy, 2.8, 0, Math.PI * 2);
        fillAndStroke(isColorFilled ? '#EF4444' : softFill, mainStroke);
      }
    } else {
      ctx.strokeStyle = mainStroke;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, -1, 6, 0.2, Math.PI - 0.2);
      ctx.stroke();
    }

    ctx.restore();
  };

  switch (objectId) {
    // =========================================================================
    // 4. TRANSMISSION & AIRFLOW (14)
    // =========================================================================
    case 'infected-person': {
      drawBustPerson(0, 6, '#EF4444', '#FDBA74', {
        spots: true,
        feverGlow: true,
        redEyes: true,
      });
      return true;
    }

    case 'healthy-person': {
      drawBustPerson(0, 6, '#10B981', '#FDBA74', {});
      ctx.beginPath();
      ctx.arc(24, -22, 9, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#22C55E' : softFill, mainStroke);
      return true;
    }

    case 'coughing-person': {
      drawBustPerson(-12, 6, '#F97316', '#FDBA74', {
        droplets: true,
        headTilt: 0.1 + Math.sin(t * 6) * 0.08,
      });
      return true;
    }

    case 'sneezing-person': {
      drawBustPerson(-12, 6, '#F43F5E', '#FDBA74', {
        droplets: true,
        runnyNose: true,
        headTilt: -0.1 + Math.sin(t * 8) * 0.14,
      });
      return true;
    }

    case 'breathing-person': {
      drawBustPerson(-12, 6, '#38BDF8', '#FDBA74', {});
      // Smooth breathing mist arc
      const breathPhase = (Math.sin(t * 2.5) + 1) / 2;
      ctx.strokeStyle = isColorFilled ? '#7DD3FC' : mainStroke;
      ctx.lineWidth = 3;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(
          14 + breathPhase * 12,
          0 + (i - 1) * 7,
          6 + i * 3,
          -0.6,
          0.6
        );
        ctx.stroke();
      }
      return true;
    }

    case 'respiratory-droplets': {
      for (let i = 0; i < 7; i++) {
        const px = -42 + ((i * 17 + t * 38) % 86);
        const py = Math.sin(i * 1.3 + t * 3) * 18;
        const r = 4 + (i % 3) * 2.5;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        fillAndStroke(isColorFilled ? '#38BDF8' : glassFill, mainStroke);
        // Tiny red dot inside droplet
        ctx.beginPath();
        ctx.arc(px, py, r * 0.38, 0, Math.PI * 2);
        fillAndStroke(isColorFilled ? '#EF4444' : softFill, mainStroke);
      }
      return true;
    }

    case 'aerosols-cloud': {
      // Fine suspended aerosol mist cloud hovering in air
      for (let i = 0; i < 12; i++) {
        const ax = Math.cos(i * 1.1 + t * 0.8) * 32;
        const ay = Math.sin(i * 1.7 + t * 0.9) * 20;
        ctx.beginPath();
        ctx.arc(ax, ay, 7 + (i % 3) * 3, 0, Math.PI * 2);
        fillAndStroke(
          isColorFilled ? 'rgba(125, 211, 252, 0.7)' : glassFill,
          mainStroke
        );
      }
      return true;
    }

    case 'airborne-virus': {
      // Winged/floating airborne virus particles riding wind waves
      ctx.strokeStyle = isColorFilled ? '#38BDF8' : mainStroke;
      ctx.lineWidth = 2.5;
      for (const y of [-16, 4, 24]) {
        ctx.beginPath();
        ctx.moveTo(-46, y);
        ctx.quadraticCurveTo(0, y - 10 * Math.sin(t * 3), 46, y);
        ctx.stroke();
      }
      for (const [vx, vy] of [
        [-18, -10],
        [14, 12],
      ]) {
        const floatY = vy + Math.sin(t * 3 + vx) * 4;
        ctx.beginPath();
        ctx.arc(vx, floatY, 9, 0, Math.PI * 2);
        fillAndStroke(isColorFilled ? '#EF4444' : primaryFill, mainStroke);
      }
      return true;
    }

    case 'airflow-currents': {
      // HVAC / room circulation curved wind arrows
      ctx.strokeStyle = isColorFilled ? '#22D3EE' : mainStroke;
      ctx.lineWidth = 4;
      for (let row = -1; row <= 1; row++) {
        const y = row * 18;
        const shift = ((t * 36) % 24) - 12;
        ctx.beginPath();
        ctx.moveTo(-42 + shift, y);
        ctx.bezierCurveTo(-15 + shift, y - 10, 15 + shift, y + 10, 38 + shift, y);
        ctx.stroke();
        // Arrowhead
        ctx.beginPath();
        ctx.moveTo(32 + shift, y - 6);
        ctx.lineTo(42 + shift, y);
        ctx.lineTo(32 + shift, y + 6);
        ctx.stroke();
      }
      return true;
    }

    case 'waiting-room': {
      // Clinic waiting room bench row + wall clock + cross sign
      ctx.beginPath();
      ctx.roundRect(-50, -34, 100, 68, 6);
      fillAndStroke(isColorFilled ? '#E2E8F0' : primaryFill, mainStroke);
      // Green cross plaque
      ctx.beginPath();
      ctx.roundRect(-8, -28, 16, 16, 3);
      fillAndStroke(isColorFilled ? '#10B981' : softFill, mainStroke);
      // 3 Waiting chairs
      for (const cx of [-28, 0, 28]) {
        ctx.beginPath();
        ctx.roundRect(cx - 10, 4, 20, 18, 3);
        fillAndStroke(isColorFilled ? '#3B82F6' : softFill, mainStroke);
        ctx.beginPath();
        ctx.roundRect(cx - 10, 22, 20, 6, 2);
        fillAndStroke(isColorFilled ? '#1E3A8A' : softFill, mainStroke);
      }
      return true;
    }

    case 'hospital-chair': {
      ctx.beginPath();
      ctx.roundRect(-22, -28, 44, 32, 6);
      fillAndStroke(isColorFilled ? '#38BDF8' : primaryFill, mainStroke);
      ctx.beginPath();
      ctx.roundRect(-26, 4, 52, 12, 4);
      fillAndStroke(isColorFilled ? '#0284C7' : softFill, mainStroke);
      // Chrome legs
      ctx.strokeStyle = mainStroke;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-18, 16);
      ctx.lineTo(-18, 36);
      ctx.moveTo(18, 16);
      ctx.lineTo(18, 36);
      ctx.stroke();
      return true;
    }

    case 'virus-transmission-arrows': {
      // Branching red transmission vectors (R0 = 12–18)
      ctx.beginPath();
      ctx.arc(-32, 0, 11 * pulse, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#EF4444' : primaryFill, mainStroke);

      const targets = [
        [26, -24],
        [34, 0],
        [26, 24],
      ];
      targets.forEach(([tx, ty]) => {
        ctx.strokeStyle = isColorFilled ? '#F43F5E' : mainStroke;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-20, 0);
        ctx.lineTo(tx - 8, ty);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(tx, ty, 8, 0, Math.PI * 2);
        fillAndStroke(isColorFilled ? '#F97316' : softFill, mainStroke);
      });
      return true;
    }

    case 'infection-network': {
      // Multi-node epidemiological cluster graph
      const nodes: [number, number, string][] = [
        [0, 0, '#EF4444'],
        [-32, -20, '#F97316'],
        [32, -20, '#F97316'],
        [-34, 20, '#FACC15'],
        [34, 20, '#FACC15'],
        [0, -34, '#38BDF8'],
      ];
      ctx.strokeStyle = isColorFilled ? '#FB7185' : mainStroke;
      ctx.lineWidth = 2.5;
      for (let i = 1; i < nodes.length; i++) {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(nodes[i][0], nodes[i][1]);
        ctx.stroke();
      }
      nodes.forEach(([nx, ny, col], i) => {
        ctx.beginPath();
        ctx.arc(nx, ny, i === 0 ? 11 * pulse : 7.5, 0, Math.PI * 2);
        fillAndStroke(isColorFilled ? col : primaryFill, mainStroke);
      });
      return true;
    }

    case 'two-hour-timer': {
      // 2-Hour airborne persistence timer dial
      ctx.beginPath();
      ctx.arc(0, 2, 32, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#F8FAFC' : primaryFill, mainStroke);

      // Sweeping 2h amber arc
      const sweep = (t * 1.2) % (Math.PI * 2);
      ctx.beginPath();
      ctx.moveTo(0, 2);
      ctx.arc(0, 2, 26, -Math.PI / 2, -Math.PI / 2 + sweep);
      ctx.closePath();
      fillAndStroke(isColorFilled ? '#F59E0B' : softFill, mainStroke);

      ctx.fillStyle = mainStroke;
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('2 HR', 0, 7);
      return true;
    }

    // =========================================================================
    // 5. SYMPTOMS, COMPLICATIONS & CLINICAL CARE (33)
    // =========================================================================
    case 'fever-person': {
      drawBustPerson(0, 6, '#DC2626', '#FCA5A5', { feverGlow: true });
      // Heat wavy lines above head
      ctx.strokeStyle = isColorFilled ? '#EF4444' : mainStroke;
      ctx.lineWidth = 2.5;
      for (const hx of [-12, 0, 12]) {
        ctx.beginPath();
        ctx.moveTo(hx, -34);
        ctx.quadraticCurveTo(hx + Math.sin(t * 8) * 4, -40, hx, -46);
        ctx.stroke();
      }
      return true;
    }

    case 'medical-thermometer': {
      ctx.save();
      ctx.rotate(-0.4);
      ctx.beginPath();
      ctx.roundRect(-8, -42, 16, 70, 8);
      fillAndStroke('#FFFFFF', mainStroke);
      ctx.beginPath();
      ctx.arc(0, 30, 13, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#EF4444' : primaryFill, mainStroke);
      // Rising mercury column
      const level = 24 + Math.sin(t * 3) * 14;
      ctx.beginPath();
      ctx.roundRect(-3.5, 28 - level, 7, level, 3);
      fillAndStroke(isColorFilled ? '#EF4444' : softFill, mainStroke);
      ctx.restore();
      return true;
    }

    case 'cough-symptom': {
      // Torso chest highlight with vibrating bronchial cough rings
      ctx.beginPath();
      ctx.roundRect(-24, -18, 48, 52, 14);
      fillAndStroke(isColorFilled ? '#F97316' : primaryFill, mainStroke);
      ctx.beginPath();
      ctx.arc(0, -30, 13, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#FDBA74' : softFill, mainStroke);

      const waveR = 10 + ((t * 22) % 16);
      ctx.strokeStyle = isColorFilled ? '#FACC15' : mainStroke;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 6, waveR, 0, Math.PI * 2);
      ctx.stroke();
      return true;
    }

    case 'runny-nose': {
      drawBustPerson(0, 6, '#38BDF8', '#FDBA74', { runnyNose: true });
      return true;
    }

    case 'watery-eyes': {
      // Eyes with animated glistening tear drops
      for (const ex of [-22, 22]) {
        ctx.beginPath();
        ctx.ellipse(ex, -4, 16, 10, 0, 0, Math.PI * 2);
        fillAndStroke('#FFFFFF', mainStroke);
        ctx.beginPath();
        ctx.arc(ex, -4, 6, 0, Math.PI * 2);
        fillAndStroke(isColorFilled ? '#0284C7' : primaryFill, mainStroke);

        const tearY = 10 + ((t * 16) % 16);
        ctx.beginPath();
        ctx.ellipse(ex + 6, tearY, 3.5, 5.5, 0, 0, Math.PI * 2);
        fillAndStroke(isColorFilled ? '#38BDF8' : glassFill, mainStroke);
      }
      return true;
    }

    case 'red-eyes': {
      for (const ex of [-22, 22]) {
        ctx.beginPath();
        ctx.ellipse(ex, 0, 17, 11, 0, 0, Math.PI * 2);
        fillAndStroke(isColorFilled ? '#FEE2E2' : '#FFFFFF', mainStroke);
        ctx.beginPath();
        ctx.arc(ex, 0, 6.5, 0, Math.PI * 2);
        fillAndStroke(isColorFilled ? '#DC2626' : primaryFill, mainStroke);
        ctx.beginPath();
        ctx.arc(ex, 0, 3, 0, Math.PI * 2);
        fillAndStroke('#0F172A', mainStroke);
      }
      return true;
    }

    case 'conjunctivitis': {
      // Detailed inflamed eye closeup showing red sclera blood vessels
      ctx.beginPath();
      ctx.moveTo(-44, 0);
      ctx.quadraticCurveTo(0, -30, 44, 0);
      ctx.quadraticCurveTo(0, 30, -44, 0);
      ctx.closePath();
      fillAndStroke(isColorFilled ? '#FECACA' : '#FFFFFF', mainStroke);

      ctx.strokeStyle = isColorFilled ? '#EF4444' : mainStroke;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-36, -2);
      ctx.lineTo(-16, -6);
      ctx.moveTo(-32, 6);
      ctx.lineTo(-18, 4);
      ctx.moveTo(36, -2);
      ctx.lineTo(16, -6);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, 15, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#3B82F6' : primaryFill, mainStroke);
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      fillAndStroke('#0F172A', mainStroke);
      return true;
    }

    case 'koplik-spots': {
      // Inner buccal mucosa showing characteristic bluish-white grains on red base
      ctx.beginPath();
      ctx.ellipse(0, 0, 40, 28, 0, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#E11D48' : primaryFill, mainStroke);
      for (const [kx, ky] of [
        [-18, -6],
        [-10, 5],
        [0, -8],
        [12, 4],
        [20, -4],
        [-4, 10],
      ]) {
        ctx.beginPath();
        ctx.arc(kx, ky, 4 * pulse, 0, Math.PI * 2);
        fillAndStroke('#F8FAFC', mainStroke);
      }
      return true;
    }

    case 'mouth-interior': {
      ctx.beginPath();
      ctx.ellipse(0, 0, 42, 30, 0, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#9F1239' : primaryFill, mainStroke);
      ctx.beginPath();
      ctx.roundRect(-24, -18, 48, 10, 4);
      fillAndStroke('#FFFFFF', mainStroke);
      ctx.beginPath();
      ctx.ellipse(0, 14, 22, 11, 0, Math.PI, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#FB7185' : softFill, mainStroke);
      return true;
    }

    case 'measles-rash':
    case 'red-skin-spots': {
      // Skin patch covered in coalescing maculopapular red measles rash
      ctx.beginPath();
      ctx.roundRect(-42, -32, 84, 64, 12);
      fillAndStroke(isColorFilled ? '#FDBA74' : primaryFill, mainStroke);

      const spotCoords = [
        [-24, -16],
        [-8, -20],
        [14, -14],
        [26, -4],
        [-18, 4],
        [2, 2],
        [18, 14],
        [-26, 18],
        [-4, 20],
      ];
      spotCoords.forEach(([sx, sy], idx) => {
        const sr = 4.5 + Math.sin(t * 4 + idx) * 1.2;
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        fillAndStroke(isColorFilled ? '#E11D48' : softFill, mainStroke);
      });
      return true;
    }

    case 'face-rash': {
      drawBustPerson(0, 6, '#38BDF8', '#FDBA74', { spots: true });
      return true;
    }

    case 'body-rash': {
      // Full torso & arms covered with spreading measles spots
      ctx.beginPath();
      ctx.roundRect(-22, -26, 44, 62, 12);
      fillAndStroke(isColorFilled ? '#FDBA74' : primaryFill, mainStroke);
      if (isColorFilled) {
        ctx.fillStyle = '#E11D48';
        for (let y = -16; y <= 24; y += 11) {
          for (let x = -12; x <= 12; x += 12) {
            ctx.beginPath();
            ctx.arc(x + ((y % 2) * 3), y, 3.2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      return true;
    }

    case 'symptom-timeline': {
      // 4-stage clinical progression timeline bar
      ctx.strokeStyle = mainStroke;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-44, 6);
      ctx.lineTo(44, 6);
      ctx.stroke();

      const stages = ['#38BDF8', '#FACC15', '#F97316', '#EF4444'];
      stages.forEach((col, idx) => {
        const sx = -36 + idx * 24;
        const active = Math.floor(t * 1.5) % 4 === idx;
        ctx.beginPath();
        ctx.arc(sx, 6, active ? 9 : 6.5, 0, Math.PI * 2);
        fillAndStroke(isColorFilled ? col : softFill, mainStroke);
      });
      return true;
    }

    case 'incubation-clock': {
      // Calendar + clock showing 10–14 day incubation phase
      ctx.beginPath();
      ctx.roundRect(-36, -30, 72, 62, 8);
      fillAndStroke('#F8FAFC', mainStroke);
      ctx.beginPath();
      ctx.roundRect(-36, -30, 72, 18, 6);
      fillAndStroke(isColorFilled ? '#EF4444' : primaryFill, mainStroke);

      ctx.beginPath();
      ctx.arc(0, 10, 17, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#FACC15' : softFill, mainStroke);
      ctx.strokeStyle = mainStroke;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, 10);
      ctx.lineTo(Math.cos(t * 3) * 11, 10 + Math.sin(t * 3) * 11);
      ctx.stroke();
      return true;
    }

    case 'pneumonia-lungs':
    case 'infected-lungs': {
      // Lungs showing lower-lobe viral/bacterial consolidation patches
      ctx.beginPath();
      ctx.roundRect(-5, -40, 10, 26, 3);
      fillAndStroke(isColorFilled ? '#CBD5E1' : softFill, mainStroke);
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(side * 22, 6, 17, 28, side * 0.15, 0, Math.PI * 2);
        fillAndStroke(isColorFilled ? '#FB7185' : primaryFill, mainStroke);
        // Infected consolidation patch
        ctx.beginPath();
        ctx.arc(side * 22, 14, 9 * pulse, 0, Math.PI * 2);
        fillAndStroke(isColorFilled ? '#991B1B' : softFill, mainStroke);
      }
      return true;
    }

    case 'encephalitis-brain':
    case 'swollen-brain': {
      // Pulsing inflamed brain with red inflammation aura
      ctx.save();
      ctx.scale(pulse * 1.04, pulse * 1.04);
      if (isColorFilled) {
        ctx.fillStyle = 'rgba(239, 68, 68, 0.25)';
        ctx.beginPath();
        ctx.arc(0, 0, 44, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.beginPath();
      ctx.ellipse(0, 0, 34, 27, 0, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#EF4444' : primaryFill, mainStroke);
      ctx.strokeStyle = isColorFilled ? '#FECACA' : mainStroke;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(-10, -4, 10, 0, Math.PI);
      ctx.arc(10, -4, 10, 0, Math.PI);
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'brain-damage': {
      ctx.beginPath();
      ctx.ellipse(0, 0, 34, 26, 0, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#F472B6' : primaryFill, mainStroke);
      // Warning lesion + crack
      ctx.strokeStyle = isColorFilled ? '#DC2626' : mainStroke;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(4, -20);
      ctx.lineTo(-4, -2);
      ctx.lineTo(8, 6);
      ctx.lineTo(-2, 22);
      ctx.stroke();
      return true;
    }

    case 'seizures-waves': {
      // High-frequency spike-and-wave EEG trace inside brain outline
      ctx.beginPath();
      ctx.roundRect(-48, -30, 96, 60, 10);
      fillAndStroke(isColorFilled ? '#0F172A' : primaryFill, mainStroke);

      ctx.strokeStyle = isColorFilled ? '#EF4444' : mainStroke;
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let x = -40; x <= 40; x += 4) {
        const y =
          Math.sin(x * 0.6 + t * 18) * 16 * (Math.abs(x) < 25 ? 1 : 0.4);
        if (x === -40) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      return true;
    }

    case 'hearing-loss':
    case 'deafness-icon': {
      // Ear with muted/blocked sound waves & red diagonal bar
      ctx.beginPath();
      ctx.ellipse(-6, 0, 18, 28, 0, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#FDBA74' : primaryFill, mainStroke);
      ctx.strokeStyle = isColorFilled ? '#EF4444' : mainStroke;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-28, -28);
      ctx.lineTo(28, 28);
      ctx.stroke();
      return true;
    }

    case 'ear-infection': {
      // Ear showing inflamed red inner tympanic zone
      ctx.beginPath();
      ctx.ellipse(-12, 0, 18, 28, 0, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#FDBA74' : primaryFill, mainStroke);
      ctx.beginPath();
      ctx.arc(8, 2, 13 * pulse, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#EF4444' : softFill, mainStroke);
      return true;
    }

    case 'blindness-eye': {
      // Eye crossed out with red diagnostic slash
      ctx.beginPath();
      ctx.ellipse(0, 0, 34, 18, 0, 0, Math.PI * 2);
      fillAndStroke('#FFFFFF', mainStroke);
      ctx.beginPath();
      ctx.arc(0, 0, 9, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#64748B' : softFill, mainStroke);
      ctx.strokeStyle = isColorFilled ? '#EF4444' : mainStroke;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-30, -24);
      ctx.lineTo(30, 24);
      ctx.stroke();
      return true;
    }

    case 'dehydration-cell': {
      // Water drop depleted / low-fluid clinical indicator
      ctx.beginPath();
      ctx.moveTo(0, -34);
      ctx.bezierCurveTo(28, -4, 28, 32, 0, 32);
      ctx.bezierCurveTo(-28, 32, -28, -4, 0, -34);
      ctx.closePath();
      fillAndStroke(isColorFilled ? '#BAE6FD' : primaryFill, mainStroke);
      // Low remaining fluid at bottom
      ctx.beginPath();
      ctx.arc(0, 18, 13, 0, Math.PI);
      fillAndStroke(isColorFilled ? '#0284C7' : softFill, mainStroke);
      return true;
    }

    case 'hospital-bed': {
      // Clinical hospital bed with raised backrest, pillow & IV pole
      ctx.beginPath();
      ctx.roundRect(-42, 6, 84, 14, 4);
      fillAndStroke('#F8FAFC', mainStroke);
      ctx.beginPath();
      ctx.roundRect(-44, 18, 88, 10, 3);
      fillAndStroke(isColorFilled ? '#3B82F6' : primaryFill, mainStroke);
      // Patient silhouette under blanket
      ctx.beginPath();
      ctx.arc(-28, -4, 10, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#FDBA74' : softFill, mainStroke);
      ctx.beginPath();
      ctx.roundRect(-14, -2, 50, 14, 6);
      fillAndStroke(isColorFilled ? '#38BDF8' : softFill, mainStroke);
      // IV Stand
      ctx.strokeStyle = mainStroke;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(42, -36);
      ctx.lineTo(42, 34);
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(36, -32, 12, 16, 3);
      fillAndStroke(isColorFilled ? '#7DD3FC' : glassFill, mainStroke);
      return true;
    }

    case 'icu-room': {
      // ICU bay showing bed + glowing vital monitor + cross emblem
      ctx.beginPath();
      ctx.roundRect(-50, -34, 100, 68, 8);
      fillAndStroke(isColorFilled ? '#0F172A' : primaryFill, mainStroke);
      ctx.beginPath();
      ctx.roundRect(-38, 8, 60, 16, 4);
      fillAndStroke(isColorFilled ? '#38BDF8' : softFill, mainStroke);
      // Monitor screen
      ctx.beginPath();
      ctx.roundRect(12, -24, 30, 22, 4);
      fillAndStroke(isColorFilled ? '#10B981' : softFill, mainStroke);
      ctx.fillStyle = isColorFilled ? '#EF4444' : mainStroke;
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('ICU', -22, -14);
      return true;
    }

    case 'medical-monitor': {
      // Live ICU ECG Vital Signs Monitor
      ctx.beginPath();
      ctx.roundRect(-44, -32, 88, 60, 8);
      fillAndStroke(isColorFilled ? '#1E293B' : primaryFill, mainStroke);
      ctx.beginPath();
      ctx.roundRect(-36, -24, 72, 42, 4);
      fillAndStroke('#020617', mainStroke);

      // Scrolling ECG PQRST heartbeat line
      ctx.strokeStyle = isColorFilled ? '#22C55E' : mainStroke;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let x = -32; x <= 32; x += 2) {
        const phase = ((x + 32 + t * 40) % 28) / 28;
        let spike = 0;
        if (phase > 0.35 && phase < 0.45) spike = -14;
        else if (phase >= 0.45 && phase < 0.52) spike = 10;
        const y = -2 + spike;
        if (x === -32) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      return true;
    }

    case 'sspe-brain': {
      // Brain with latent viral foci glowing inside neural tissue
      ctx.beginPath();
      ctx.ellipse(0, 0, 34, 26, 0, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#F9A8D4' : primaryFill, mainStroke);
      for (const [vx, vy] of [
        [-12, -6],
        [10, 4],
        [0, 12],
      ]) {
        ctx.beginPath();
        ctx.arc(vx, vy, 5 * pulse, 0, Math.PI * 2);
        fillAndStroke(isColorFilled ? '#DC2626' : softFill, mainStroke);
      }
      return true;
    }

    case 'dormant-virus': {
      // Sleeping/hibernating dimmed virus with 'Zzz' sleep wave
      ctx.save();
      ctx.globalAlpha = 0.72;
      ctx.beginPath();
      ctx.arc(-4, 6, 22, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#64748B' : primaryFill, mainStroke);
      ctx.restore();
      ctx.fillStyle = isColorFilled ? '#38BDF8' : mainStroke;
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText('Zzz', 14, -18 + Math.sin(t * 2) * 3);
      return true;
    }

    case 'reactivated-virus': {
      // Dormant particle bursting with bright red reactivation shockwaves
      ctx.strokeStyle = isColorFilled ? '#EF4444' : mainStroke;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 26 + ((t * 18) % 14), 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 20 * pulse, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#EF4444' : primaryFill, mainStroke);
      return true;
    }

    default:
      return false;
  }
}
