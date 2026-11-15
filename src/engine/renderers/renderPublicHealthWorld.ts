import { RenderParams } from './helpers';

export function renderPublicHealthWorldObject(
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
  const walk = Math.sin(t * 5);

  // Helper: Draw a clean person icon/character of varied age/role
  const drawPersonCharacter = (
    cx: number,
    cy: number,
    scale: number,
    shirtCol: string,
    skinCol: string,
    opts?: {
      hatCol?: string;
      pregnant?: boolean;
      elderly?: boolean;
      mask?: boolean;
      hairCol?: string;
      badge?: string;
    }
  ) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    // Legs
    ctx.beginPath();
    ctx.roundRect(-12, 16, 9, 24, 4);
    ctx.roundRect(3, 16, 9, 24, 4);
    fillAndStroke(isColorFilled ? '#1E293B' : softFill, mainStroke);

    // Torso
    ctx.beginPath();
    ctx.roundRect(-16, -12, 32, 30, 8);
    fillAndStroke(isColorFilled ? shirtCol : primaryFill, mainStroke);

    if (opts?.pregnant) {
      ctx.beginPath();
      ctx.arc(10, 8, 12, -Math.PI / 2, Math.PI / 2);
      fillAndStroke(isColorFilled ? shirtCol : primaryFill, mainStroke);
    }

    // Arms
    ctx.beginPath();
    ctx.roundRect(-23, -10, 7, 24, 3.5);
    ctx.roundRect(16, -10, 7, 24, 3.5);
    fillAndStroke(isColorFilled ? shirtCol : primaryFill, mainStroke);

    // Head
    ctx.beginPath();
    ctx.arc(0, -26, 13, 0, Math.PI * 2);
    fillAndStroke(isColorFilled ? skinCol : primaryFill, mainStroke);

    // Hair
    ctx.beginPath();
    ctx.arc(0, -29, 13.5, Math.PI * 1.05, Math.PI * 1.95);
    fillAndStroke(
      isColorFilled
        ? opts?.elderly
          ? '#E2E8F0'
          : opts?.hairCol || '#334155'
        : softFill,
      mainStroke
    );

    if (opts?.hatCol) {
      ctx.beginPath();
      ctx.roundRect(-10, -45, 20, 8, 3);
      fillAndStroke(isColorFilled ? opts.hatCol : softFill, mainStroke);
    }

    if (opts?.mask) {
      ctx.beginPath();
      ctx.roundRect(-8, -25, 16, 9, 3);
      fillAndStroke(isColorFilled ? '#38BDF8' : glassFill, mainStroke);
    }

    if (opts?.elderly) {
      // Walking cane
      ctx.strokeStyle = isColorFilled ? '#B45309' : mainStroke;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(20, 10);
      ctx.lineTo(20, 40);
      ctx.stroke();
    }

    if (opts?.badge && isColorFilled) {
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 8px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(opts.badge, 0, 5);
    }

    ctx.restore();
  };

  switch (objectId) {
    // =========================================================================
    // 6. VACCINATION, HEALTHCARE & PROTECTION (15)
    // =========================================================================
    case 'syringe-needle': {
      ctx.save();
      ctx.rotate(-0.55);
      // Plunger
      const push = (Math.sin(t * 3) + 1) * 4;
      ctx.beginPath();
      ctx.roundRect(-4, -44 + push, 8, 22, 2);
      fillAndStroke(isColorFilled ? '#94A3B8' : softFill, mainStroke);
      ctx.beginPath();
      ctx.roundRect(-12, -46 + push, 24, 5, 2);
      fillAndStroke(isColorFilled ? '#38BDF8' : softFill, mainStroke);
      // Barrel
      ctx.beginPath();
      ctx.roundRect(-9, -24, 18, 46, 3);
      fillAndStroke(isColorFilled ? '#E0F2FE' : glassFill, mainStroke);
      // Liquid inside
      ctx.beginPath();
      ctx.roundRect(-7, -8 + push * 0.5, 14, 28 - push * 0.5, 2);
      fillAndStroke(isColorFilled ? '#10B981' : primaryFill, mainStroke);
      // Metal needle
      ctx.strokeStyle = mainStroke;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, 22);
      ctx.lineTo(0, 46);
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'hypodermic-needle': {
      ctx.save();
      ctx.rotate(-0.4);
      ctx.beginPath();
      ctx.roundRect(-6, 12, 12, 18, 3);
      fillAndStroke(isColorFilled ? '#38BDF8' : primaryFill, mainStroke);
      ctx.beginPath();
      ctx.moveTo(-2, 12);
      ctx.lineTo(0, -40);
      ctx.lineTo(2, 12);
      ctx.closePath();
      fillAndStroke(isColorFilled ? '#CBD5E1' : softFill, mainStroke);
      // Shining fluid droplet at needle tip
      ctx.beginPath();
      ctx.arc(0, -42 + Math.sin(t * 4) * 2, 3.5, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#22D3EE' : glassFill, mainStroke);
      ctx.restore();
      return true;
    }

    case 'vaccine-vial':
    case 'mmr-vaccine': {
      ctx.beginPath();
      ctx.roundRect(-20, -18, 40, 56, 8);
      fillAndStroke(isColorFilled ? '#E0F2FE' : glassFill, mainStroke);
      ctx.beginPath();
      ctx.roundRect(-14, -32, 28, 14, 4);
      fillAndStroke(isColorFilled ? '#3B82F6' : primaryFill, mainStroke);
      // Liquid & label
      ctx.beginPath();
      ctx.roundRect(-18, -2, 36, 26, 3);
      fillAndStroke('#FFFFFF', mainStroke);
      ctx.fillStyle = isColorFilled ? '#0F172A' : mainStroke;
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(objectId === 'mmr-vaccine' ? 'MMR' : 'VAC', 0, 14);
      return true;
    }

    case 'doctor-character': {
      drawPersonCharacter(0, 4, 1.05, '#FFFFFF', '#FDBA74', {
        mask: true,
        badge: '+',
      });
      // Stethoscope loop
      ctx.strokeStyle = isColorFilled ? '#0284C7' : mainStroke;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, -6, 10, 0, Math.PI);
      ctx.stroke();
      return true;
    }

    case 'nurse-character': {
      drawPersonCharacter(0, 4, 1.05, '#38BDF8', '#FDBA74', {
        hatCol: '#FFFFFF',
        mask: true,
        badge: '+',
      });
      return true;
    }

    case 'child-patient': {
      drawPersonCharacter(0, 8, 0.88, '#FACC15', '#FDBA74', {});
      return true;
    }

    case 'vaccination-scene': {
      drawPersonCharacter(-22, 6, 0.85, '#FFFFFF', '#FDBA74', { mask: true });
      drawPersonCharacter(20, 10, 0.78, '#38BDF8', '#FDBA74', {});
      // Small syringe between them
      ctx.strokeStyle = isColorFilled ? '#10B981' : mainStroke;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-4, 4);
      ctx.lineTo(10, 8);
      ctx.stroke();
      return true;
    }

    case 'vaccination-card':
    case 'medical-record': {
      ctx.beginPath();
      ctx.roundRect(-42, -28, 84, 56, 6);
      fillAndStroke('#FFFFFF', mainStroke);
      ctx.beginPath();
      ctx.roundRect(-42, -28, 84, 14, 5);
      fillAndStroke(
        isColorFilled
          ? objectId === 'vaccination-card'
            ? '#10B981'
            : '#3B82F6'
          : primaryFill,
        mainStroke
      );
      // Lines & checkmark
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-28, -2);
      ctx.lineTo(14, -2);
      ctx.moveTo(-28, 10);
      ctx.lineTo(8, 10);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(24, 6, 9 * pulse, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#22C55E' : softFill, mainStroke);
      return true;
    }

    case 'medical-gloves': {
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.translate(side * 18, 2);
        ctx.rotate(side * 0.12);
        ctx.beginPath();
        ctx.roundRect(-12, -16, 24, 38, 8);
        fillAndStroke(isColorFilled ? '#38BDF8' : primaryFill, mainStroke);
        for (let f = -8; f <= 8; f += 5.3) {
          ctx.beginPath();
          ctx.roundRect(f - 2.2, -30, 4.4, 16, 2.2);
          fillAndStroke(isColorFilled ? '#38BDF8' : primaryFill, mainStroke);
        }
        ctx.restore();
      }
      return true;
    }

    case 'medical-mask': {
      ctx.strokeStyle = mainStroke;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(-34, 0, 12, 16, 0, 0, Math.PI * 2);
      ctx.ellipse(34, 0, 12, 16, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(-30, -20, 60, 40, 10);
      fillAndStroke(isColorFilled ? '#38BDF8' : primaryFill, mainStroke);
      // Pleats
      ctx.strokeStyle = isColorFilled ? '#0284C7' : mainStroke;
      ctx.lineWidth = 2;
      for (const py of [-7, 0, 7]) {
        ctx.beginPath();
        ctx.moveTo(-22, py);
        ctx.lineTo(22, py);
        ctx.stroke();
      }
      return true;
    }

    case 'protection-shield': {
      ctx.save();
      ctx.scale(pulse, pulse);
      ctx.beginPath();
      ctx.moveTo(0, -38);
      ctx.lineTo(32, -24);
      ctx.lineTo(28, 16);
      ctx.lineTo(0, 38);
      ctx.lineTo(-28, 16);
      ctx.lineTo(-32, -24);
      ctx.closePath();
      fillAndStroke(isColorFilled ? '#10B981' : primaryFill, mainStroke);

      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-12, 2);
      ctx.lineTo(-3, 12);
      ctx.lineTo(15, -10);
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'effectiveness-97': {
      ctx.beginPath();
      ctx.arc(0, 0, 36, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#0F172A' : primaryFill, mainStroke);
      ctx.strokeStyle = isColorFilled ? '#22C55E' : mainStroke;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(0, 0, 30, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * 0.97);
      ctx.stroke();
      ctx.fillStyle = isColorFilled ? '#FFFFFF' : mainStroke;
      ctx.font = 'bold 20px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('97%', 0, 7);
      return true;
    }

    case 'two-dose-graphic': {
      // Dose 1 + Dose 2 progression vials
      for (const [dx, lbl] of [
        [-22, '1'],
        [22, '2'],
      ] as [number, string][]) {
        ctx.beginPath();
        ctx.roundRect(dx - 14, -22, 28, 44, 6);
        fillAndStroke(isColorFilled ? '#10B981' : primaryFill, mainStroke);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 16px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(lbl, dx, 6);
      }
      ctx.strokeStyle = isColorFilled ? '#FACC15' : mainStroke;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-5, 0);
      ctx.lineTo(6, 0);
      ctx.stroke();
      return true;
    }

    // =========================================================================
    // 7. COMMUNITY, HERD IMMUNITY & EPIDEMIOLOGY CHARTS (16)
    // =========================================================================
    case 'town-scene':
    case 'houses-neighborhood': {
      const houses = [
        [-30, 8, '#F97316'],
        [0, 2, '#38BDF8'],
        [30, 10, '#10B981'],
      ] as [number, number, string][];
      houses.forEach(([hx, hy, col]) => {
        ctx.beginPath();
        ctx.roundRect(hx - 13, hy, 26, 22, 2);
        fillAndStroke(isColorFilled ? col : primaryFill, mainStroke);
        ctx.beginPath();
        ctx.moveTo(hx - 16, hy);
        ctx.lineTo(hx, hy - 15);
        ctx.lineTo(hx + 16, hy);
        ctx.closePath();
        fillAndStroke(isColorFilled ? '#DC2626' : softFill, mainStroke);
      });
      return true;
    }

    case 'city-skyline': {
      const towers = [
        [-38, -14, 18, 48, '#3B82F6'],
        [-16, -34, 22, 68, '#0EA5E9'],
        [10, -24, 20, 58, '#6366F1'],
        [32, -8, 16, 42, '#14B8A6'],
      ] as [number, number, number, number, string][];
      towers.forEach(([bx, by, bw, bh, col]) => {
        ctx.beginPath();
        ctx.roundRect(bx, by, bw, bh, 2);
        fillAndStroke(isColorFilled ? col : primaryFill, mainStroke);
      });
      return true;
    }

    case 'school-building': {
      ctx.beginPath();
      ctx.roundRect(-42, -6, 84, 40, 4);
      fillAndStroke(isColorFilled ? '#F59E0B' : primaryFill, mainStroke);
      ctx.beginPath();
      ctx.moveTo(-20, -6);
      ctx.lineTo(0, -26);
      ctx.lineTo(20, -6);
      ctx.closePath();
      fillAndStroke(isColorFilled ? '#DC2626' : softFill, mainStroke);
      ctx.beginPath();
      ctx.arc(0, -13, 5, 0, Math.PI * 2);
      fillAndStroke('#FFFFFF', mainStroke);
      return true;
    }

    case 'classroom-scene': {
      // Green chalkboard + rows of student desks
      ctx.beginPath();
      ctx.roundRect(-42, -32, 84, 34, 4);
      fillAndStroke(isColorFilled ? '#166534' : primaryFill, mainStroke);
      for (const dx of [-26, 0, 26]) {
        ctx.beginPath();
        ctx.roundRect(dx - 10, 12, 20, 16, 3);
        fillAndStroke(isColorFilled ? '#D97706' : softFill, mainStroke);
      }
      return true;
    }

    case 'school-gym': {
      // Arched gymnasium roof + basketball hoop court lines
      ctx.beginPath();
      ctx.arc(0, 18, 42, Math.PI, 0);
      ctx.lineTo(42, 34);
      ctx.lineTo(-42, 34);
      ctx.closePath();
      fillAndStroke(isColorFilled ? '#F97316' : primaryFill, mainStroke);
      ctx.beginPath();
      ctx.roundRect(-14, 10, 28, 24, 3);
      fillAndStroke('#FFFFFF', mainStroke);
      return true;
    }

    case 'human-crowd': {
      for (let i = -2; i <= 2; i++) {
        const yOff = Math.abs(i) % 2 === 0 ? 4 : -4;
        drawPersonCharacter(
          i * 18,
          yOff,
          0.55,
          i % 2 === 0 ? '#38BDF8' : '#F59E0B',
          '#FDBA74'
        );
      }
      return true;
    }

    case 'population-10000': {
      // Population density dot matrix + "10,000" badge
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 6; c++) {
          ctx.beginPath();
          ctx.arc(-32 + c * 13, -20 + r * 12, 4, 0, Math.PI * 2);
          fillAndStroke(
            isColorFilled ? (c < 5 ? '#10B981' : '#EF4444') : primaryFill,
            mainStroke
          );
        }
      }
      ctx.beginPath();
      ctx.roundRect(-40, 16, 80, 20, 6);
      fillAndStroke(isColorFilled ? '#0F172A' : softFill, mainStroke);
      ctx.fillStyle = isColorFilled ? '#FACC15' : mainStroke;
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('10,000', 0, 30);
      return true;
    }

    case 'vaccinated-people': {
      for (const px of [-24, 0, 24]) {
        drawPersonCharacter(px, 6, 0.65, '#10B981', '#FDBA74', {});
      }
      return true;
    }

    case 'unvaccinated-people': {
      for (const px of [-24, 0, 24]) {
        drawPersonCharacter(px, 6, 0.65, '#EF4444', '#FDBA74', {});
      }
      return true;
    }

    case 'vulnerable-people': {
      drawPersonCharacter(-18, 12, 0.6, '#FACC15', '#FDBA74', {});
      drawPersonCharacter(18, 6, 0.72, '#EC4899', '#FDBA74', {
        pregnant: true,
      });
      return true;
    }

    case 'immunity-wall': {
      // Solid emerald brick shield wall blocking incoming red virus
      for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 3; col++) {
          ctx.beginPath();
          ctx.roundRect(-24 + col * 16, -28 + row * 14, 15, 13, 2);
          fillAndStroke(isColorFilled ? '#10B981' : primaryFill, mainStroke);
        }
      }
      // Bouncing red virus stopped at wall
      const vx = -38 + Math.abs(Math.sin(t * 4)) * 8;
      ctx.beginPath();
      ctx.arc(vx, 0, 9, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#EF4444' : softFill, mainStroke);
      return true;
    }

    case 'broken-wall': {
      // Breached brick wall with missing center bricks + virus passing through gap
      const bricks = [
        [-24, -28],
        [-8, -28],
        [8, -28],
        [-24, -14],
        [8, -14],
        [-24, 14],
        [-8, 14],
        [8, 14],
      ];
      bricks.forEach(([bx, by]) => {
        ctx.beginPath();
        ctx.roundRect(bx, by, 15, 13, 2);
        fillAndStroke(isColorFilled ? '#F59E0B' : primaryFill, mainStroke);
      });
      const passX = -32 + ((t * 45) % 68);
      ctx.beginPath();
      ctx.arc(passX, 2, 8, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#EF4444' : softFill, mainStroke);
      return true;
    }

    case 'chart-95-percent':
    case 'chart-85-percent': {
      const pct = objectId === 'chart-95-percent' ? 0.95 : 0.85;
      const col = objectId === 'chart-95-percent' ? '#10B981' : '#F59E0B';
      ctx.beginPath();
      ctx.arc(0, 0, 35, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#1E293B' : primaryFill, mainStroke);

      ctx.strokeStyle = isColorFilled ? col : mainStroke;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(0, 0, 28, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct);
      ctx.stroke();

      ctx.fillStyle = isColorFilled ? '#FFFFFF' : mainStroke;
      ctx.font = 'bold 18px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(objectId === 'chart-95-percent' ? '95%' : '85%', 0, 6);
      return true;
    }

    case 'infection-curve': {
      // Epidemic exponential curve rising & flattening
      ctx.strokeStyle = mainStroke;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-40, -30);
      ctx.lineTo(-40, 28);
      ctx.lineTo(42, 28);
      ctx.stroke();

      ctx.strokeStyle = isColorFilled ? '#EF4444' : mainStroke;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-36, 24);
      ctx.bezierCurveTo(-10, 22, -4, -24, 14, -22);
      ctx.bezierCurveTo(26, -20, 32, 16, 40, 22);
      ctx.stroke();
      return true;
    }

    // =========================================================================
    // 8. GLOBAL MAPS, TRAVEL, MEDIA & AGENCIES (16)
    // =========================================================================
    case 'world-map': {
      ctx.beginPath();
      ctx.roundRect(-48, -30, 96, 60, 8);
      fillAndStroke(isColorFilled ? '#0284C7' : primaryFill, mainStroke);
      // Continents
      ctx.beginPath();
      ctx.ellipse(-24, -6, 13, 16, -0.3, 0, Math.PI * 2);
      ctx.ellipse(8, -10, 18, 12, 0.2, 0, Math.PI * 2);
      ctx.ellipse(24, 12, 10, 10, 0, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#22C55E' : softFill, mainStroke);
      return true;
    }

    case 'globe-earth': {
      ctx.beginPath();
      ctx.arc(0, 0, 34, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#0EA5E9' : primaryFill, mainStroke);
      const shift = Math.sin(t * 1.4) * 10;
      ctx.beginPath();
      ctx.ellipse(-8 + shift, -6, 12, 16, 0.2, 0, Math.PI * 2);
      ctx.ellipse(14 + shift, 8, 9, 12, -0.2, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#22C55E' : softFill, mainStroke);
      return true;
    }

    case 'usa-map': {
      // Stylized United States silhouette + Alaska/Florida contour
      ctx.beginPath();
      ctx.moveTo(-42, -18);
      ctx.lineTo(32, -20);
      ctx.lineTo(44, -8);
      ctx.lineTo(36, 12);
      ctx.lineTo(38, 24);
      ctx.lineTo(28, 22);
      ctx.lineTo(14, 14);
      ctx.lineTo(-4, 24);
      ctx.lineTo(-22, 16);
      ctx.lineTo(-40, 10);
      ctx.closePath();
      fillAndStroke(isColorFilled ? '#3B82F6' : primaryFill, mainStroke);
      return true;
    }

    case 'canada-map': {
      // Stylized Canada silhouette with maple red tone
      ctx.beginPath();
      ctx.moveTo(-40, -10);
      ctx.lineTo(-22, -28);
      ctx.lineTo(12, -30);
      ctx.lineTo(38, -12);
      ctx.lineTo(42, 14);
      ctx.lineTo(18, 24);
      ctx.lineTo(-34, 20);
      ctx.closePath();
      fillAndStroke(isColorFilled ? '#EF4444' : primaryFill, mainStroke);
      return true;
    }

    case 'uk-map': {
      // Great Britain + Northern Ireland stylized silhouette
      ctx.beginPath();
      ctx.moveTo(-4, -34);
      ctx.lineTo(14, -22);
      ctx.lineTo(18, 6);
      ctx.lineTo(26, 26);
      ctx.lineTo(-8, 28);
      ctx.lineTo(-4, 6);
      ctx.lineTo(-14, -10);
      ctx.closePath();
      fillAndStroke(isColorFilled ? '#6366F1' : primaryFill, mainStroke);
      ctx.beginPath();
      ctx.arc(-22, 4, 8, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#6366F1' : primaryFill, mainStroke);
      return true;
    }

    case 'country-flags': {
      const wave = Math.sin(t * 4) * 2;
      const flags = [
        [-28, '#3B82F6'],
        [0, '#EF4444'],
        [28, '#10B981'],
      ] as [number, string][];
      flags.forEach(([fx, col]) => {
        ctx.strokeStyle = mainStroke;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(fx - 10, -24);
        ctx.lineTo(fx - 10, 28);
        ctx.stroke();

        ctx.beginPath();
        ctx.roundRect(fx - 10, -24 + wave, 24, 16, 2);
        fillAndStroke(isColorFilled ? col : primaryFill, mainStroke);
      });
      return true;
    }

    case 'airport-terminal': {
      // Control tower + arched airport terminal
      ctx.beginPath();
      ctx.roundRect(-42, 0, 62, 30, 5);
      fillAndStroke(isColorFilled ? '#38BDF8' : primaryFill, mainStroke);
      ctx.beginPath();
      ctx.roundRect(22, -26, 12, 56, 3);
      fillAndStroke(isColorFilled ? '#64748B' : softFill, mainStroke);
      ctx.beginPath();
      ctx.roundRect(14, -34, 28, 12, 4);
      fillAndStroke(isColorFilled ? '#7DD3FC' : glassFill, mainStroke);
      return true;
    }

    case 'commercial-airplane': {
      ctx.save();
      ctx.translate(0, Math.sin(t * 2.5) * 4);
      ctx.beginPath();
      ctx.ellipse(0, 0, 44, 11, 0, 0, Math.PI * 2);
      fillAndStroke('#F8FAFC', mainStroke);
      // Swept wings
      ctx.beginPath();
      ctx.moveTo(-6, -4);
      ctx.lineTo(-18, -32);
      ctx.lineTo(4, -32);
      ctx.lineTo(14, -4);
      ctx.closePath();
      fillAndStroke(isColorFilled ? '#38BDF8' : primaryFill, mainStroke);
      ctx.beginPath();
      ctx.moveTo(-6, 4);
      ctx.lineTo(-18, 32);
      ctx.lineTo(4, 32);
      ctx.lineTo(14, 4);
      ctx.closePath();
      fillAndStroke(isColorFilled ? '#0284C7' : primaryFill, mainStroke);
      return true;
    }

    case 'passengers-travelers': {
      drawPersonCharacter(-18, 4, 0.72, '#38BDF8', '#FDBA74', {});
      drawPersonCharacter(16, 4, 0.72, '#F59E0B', '#FDBA74', {});
      // Rolling suitcase beside them
      ctx.beginPath();
      ctx.roundRect(28, 10, 14, 22, 3);
      fillAndStroke(isColorFilled ? '#6366F1' : softFill, mainStroke);
      return true;
    }

    case 'news-studio': {
      // Broadcast desk + giant backdrop screen
      ctx.beginPath();
      ctx.roundRect(-44, -32, 88, 44, 6);
      fillAndStroke(isColorFilled ? '#1E3A8A' : primaryFill, mainStroke);
      ctx.beginPath();
      ctx.roundRect(-36, 8, 72, 22, 5);
      fillAndStroke(isColorFilled ? '#DC2626' : softFill, mainStroke);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('NEWS LIVE', 0, 23);
      return true;
    }

    case 'news-reporter': {
      drawPersonCharacter(0, 6, 0.95, '#3B82F6', '#FDBA74', {});
      // Handheld broadcast microphone
      ctx.strokeStyle = mainStroke;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(18, 6);
      ctx.lineTo(24, -10);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(24, -14, 5.5, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#EF4444' : softFill, mainStroke);
      return true;
    }

    case 'breaking-news-banner': {
      ctx.beginPath();
      ctx.roundRect(-50, -18, 100, 36, 6);
      fillAndStroke(isColorFilled ? '#DC2626' : primaryFill, mainStroke);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('BREAKING NEWS', 0, 5);
      return true;
    }

    case 'newspaper-headline': {
      ctx.beginPath();
      ctx.roundRect(-38, -34, 76, 68, 5);
      fillAndStroke('#F8FAFC', mainStroke);
      ctx.beginPath();
      ctx.roundRect(-32, -26, 64, 16, 3);
      fillAndStroke(isColorFilled ? '#1E293B' : primaryFill, mainStroke);
      ctx.strokeStyle = '#64748B';
      ctx.lineWidth = 3;
      for (const y of [0, 10, 20]) {
        ctx.beginPath();
        ctx.moveTo(-30, y);
        ctx.lineTo(30, y);
        ctx.stroke();
      }
      return true;
    }

    case 'cdc-logo':
    case 'who-logo':
    case 'ukhsa-logo': {
      const cfg =
        objectId === 'cdc-logo'
          ? { bg: '#1D4ED8', txt: 'CDC' }
          : objectId === 'who-logo'
            ? { bg: '#0284C7', txt: 'WHO' }
            : { bg: '#0F766E', txt: 'UKHSA' };
      ctx.beginPath();
      ctx.roundRect(-42, -26, 84, 52, 10);
      fillAndStroke(isColorFilled ? cfg.bg : primaryFill, mainStroke);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 20px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(cfg.txt, 0, 7);
      return true;
    }

    case 'global-cases-chart': {
      // Bar chart showing rising annual global cases
      ctx.strokeStyle = mainStroke;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-40, -28);
      ctx.lineTo(-40, 28);
      ctx.lineTo(42, 28);
      ctx.stroke();

      const bars = [18, 28, 36, 48];
      bars.forEach((bh, i) => {
        const animH = bh * (0.85 + Math.sin(t * 3 + i) * 0.15);
        ctx.beginPath();
        ctx.roundRect(-30 + i * 18, 26 - animH, 12, animH, 2);
        fillAndStroke(
          isColorFilled ? (i === 3 ? '#EF4444' : '#38BDF8') : primaryFill,
          mainStroke
        );
      });
      return true;
    }

    // =========================================================================
    // 9. DEMOGRAPHICS & PEOPLE (8)
    // =========================================================================
    case 'baby-infant': {
      // Swaddled baby with pacifier & gentle bounce
      ctx.beginPath();
      ctx.roundRect(-16, -2, 32, 34, 14);
      fillAndStroke(isColorFilled ? '#FBCFE8' : primaryFill, mainStroke);
      ctx.beginPath();
      ctx.arc(0, -18, 14, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#FDBA74' : softFill, mainStroke);
      ctx.beginPath();
      ctx.arc(0, -12, 4, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#38BDF8' : glassFill, mainStroke);
      return true;
    }

    case 'child-person': {
      drawPersonCharacter(0, 8, 0.85, '#38BDF8', '#FDBA74', {});
      return true;
    }

    case 'school-boy': {
      drawPersonCharacter(0, 6, 0.92, '#2563EB', '#FDBA74', {
        hairCol: '#1E293B',
      });
      return true;
    }

    case 'school-girl': {
      drawPersonCharacter(0, 6, 0.92, '#EC4899', '#FDBA74', {
        hairCol: '#451A03',
      });
      return true;
    }

    case 'adult-man': {
      drawPersonCharacter(0, 2, 1.05, '#0284C7', '#FDBA74', {});
      return true;
    }

    case 'adult-woman': {
      drawPersonCharacter(0, 2, 1.02, '#A855F7', '#FDBA74', {
        hairCol: '#451A03',
      });
      return true;
    }

    case 'pregnant-woman': {
      drawPersonCharacter(0, 2, 1.02, '#F43F5E', '#FDBA74', {
        pregnant: true,
        hairCol: '#451A03',
      });
      return true;
    }

    case 'elderly-person': {
      drawPersonCharacter(0, 2, 1.0, '#64748B', '#FDBA74', {
        elderly: true,
      });
      return true;
    }

    default:
      return false;
  }
}
