import { RenderParams } from './helpers';

/**
 * Renders 50 Visual Assets:
 * - Category 1: 26 Characters / Human Elements (Steve Jobs across 6 eras, Wozniak, Ronald Wayne, Markkula, Terrell, Sculley, Tim Cook, John Ternus, teams, 1984 Hammer Woman & Workers)
 * - Category 2: 24 Locations / Environments (Garages, Silicon Valley, Orchard, Byte Shop, Apple HQ, Apple Park, Boardroom, Pixar Studio, Wall Street, San Francisco, Stage, etc.)
 */
export function renderTechHistoryPeopleLocs(
  objectId: string,
  p: RenderParams
): boolean {
  const { ctx, t, mainStroke, isOutlineOnly, fillAndStroke } = p;
  const outlineCol = mainStroke;

  // Helper to draw a realistic stylized character figure with customizable era wardrobe, hair, beard, glasses & prop
  const drawPerson = (opts: {
    shirt: string;
    pants: string;
    hair: string;
    skin?: string;
    beard?: boolean;
    glasses?: boolean;
    longHair?: boolean;
    suit?: boolean;
    tie?: string;
    bowtie?: boolean;
    turtleneck?: boolean;
    prop?: 'none' | 'iphone' | 'mac' | 'circuit' | 'blueprint' | 'money' | 'laptop' | 'hammer' | 'book' | 'bag';
    pose?: 'wave' | 'present' | 'stand' | 'run';
  }) => {
    const skin = isOutlineOnly ? 'transparent' : opts.skin || '#F7C29B';
    const shirt = isOutlineOnly ? 'transparent' : opts.shirt;
    const pants = isOutlineOnly ? 'transparent' : opts.pants;
    const hair = isOutlineOnly ? 'transparent' : opts.hair;
    const bob = Math.sin(t * 3) * 1.6;
    const armWave = Math.sin(t * 5) * 6;

    ctx.save();
    ctx.translate(0, bob);

    // Legs
    ctx.beginPath();
    ctx.roundRect(-11, 14, 9, 32, 4);
    ctx.roundRect(2, 14, 9, 32, 4);
    fillAndStroke(pants, outlineCol);

    // Shoes
    ctx.beginPath();
    ctx.roundRect(-13, 43, 12, 6, 3);
    ctx.roundRect(1, 43, 12, 6, 3);
    fillAndStroke(isOutlineOnly ? 'transparent' : '#0F172A', outlineCol);

    // Back arm
    ctx.beginPath();
    ctx.roundRect(-22, -16, 8, 28, 4);
    fillAndStroke(shirt, outlineCol);

    // Torso
    ctx.beginPath();
    ctx.roundRect(-15, -20, 30, 38, 8);
    fillAndStroke(shirt, outlineCol);

    if (opts.suit && !isOutlineOnly) {
      // Suit lapels & inner shirt V
      ctx.fillStyle = '#F8FAFC';
      ctx.beginPath();
      ctx.moveTo(-6, -20);
      ctx.lineTo(0, -4);
      ctx.lineTo(6, -20);
      ctx.closePath();
      ctx.fill();
      if (opts.tie) {
        ctx.fillStyle = opts.tie;
        ctx.beginPath();
        ctx.moveTo(-2, -17);
        ctx.lineTo(2, -17);
        ctx.lineTo(1.5, 4);
        ctx.lineTo(0, 7);
        ctx.lineTo(-1.5, 4);
        ctx.closePath();
        ctx.fill();
      }
      if (opts.bowtie) {
        ctx.fillStyle = '#DC2626';
        ctx.beginPath();
        ctx.moveTo(-6, -18);
        ctx.lineTo(0, -15);
        ctx.lineTo(6, -18);
        ctx.lineTo(6, -12);
        ctx.lineTo(0, -15);
        ctx.lineTo(-6, -12);
        ctx.closePath();
        ctx.fill();
      }
    }

    if (opts.turtleneck && !isOutlineOnly) {
      ctx.beginPath();
      ctx.roundRect(-6, -24, 12, 6, 2);
      fillAndStroke(shirt, outlineCol);
    }

    // Front arm (with pose/prop)
    ctx.save();
    if (opts.pose === 'present' || opts.pose === 'wave') {
      ctx.translate(15, -14);
      ctx.rotate(-0.6 + armWave * 0.04);
      ctx.beginPath();
      ctx.roundRect(-3, -3, 24, 8, 4);
      fillAndStroke(shirt, outlineCol);
      ctx.beginPath();
      ctx.arc(22, 1, 4.2, 0, Math.PI * 2);
      fillAndStroke(skin, outlineCol);
      if (opts.prop === 'iphone') {
        ctx.beginPath();
        ctx.roundRect(19, -12, 9, 16, 2);
        fillAndStroke(isOutlineOnly ? 'transparent' : '#1E293B', outlineCol);
        if (!isOutlineOnly) {
          ctx.fillStyle = '#38BDF8';
          ctx.fillRect(20.5, -10, 6, 11);
        }
      }
    } else {
      ctx.beginPath();
      ctx.roundRect(14, -16, 8, 28, 4);
      fillAndStroke(shirt, outlineCol);
    }
    ctx.restore();

    // Optional held props at chest/side
    if (opts.prop === 'mac') {
      ctx.beginPath();
      ctx.roundRect(-24, -4, 22, 24, 3);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#E7E5E4', outlineCol);
      if (!isOutlineOnly) {
        ctx.fillStyle = '#0F172A';
        ctx.fillRect(-20, 0, 14, 10);
      }
    } else if (opts.prop === 'circuit') {
      ctx.beginPath();
      ctx.roundRect(10, -8, 22, 18, 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#16A34A', outlineCol);
      if (!isOutlineOnly) {
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(14, -4, 5, 5);
        ctx.fillRect(22, 2, 6, 4);
      }
    } else if (opts.prop === 'money') {
      ctx.beginPath();
      ctx.roundRect(12, -6, 18, 11, 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#22C55E', outlineCol);
    } else if (opts.prop === 'laptop') {
      ctx.beginPath();
      ctx.roundRect(-14, -2, 28, 16, 3);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#CBD5E1', outlineCol);
    } else if (opts.prop === 'book') {
      ctx.beginPath();
      ctx.roundRect(10, -4, 15, 18, 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#3B82F6', outlineCol);
    } else if (opts.prop === 'bag') {
      ctx.beginPath();
      ctx.roundRect(14, 2, 16, 18, 3);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#EC4899', outlineCol);
    } else if (opts.prop === 'hammer') {
      ctx.save();
      ctx.translate(18, -22);
      ctx.rotate(-0.4 + Math.sin(t * 7) * 0.25);
      ctx.beginPath();
      ctx.roundRect(-2, -16, 4, 26, 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#92400E', outlineCol);
      ctx.beginPath();
      ctx.roundRect(-10, -24, 20, 10, 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#94A3B8', outlineCol);
      ctx.restore();
    }

    // Back long hair if applicable
    if (opts.longHair) {
      ctx.beginPath();
      ctx.roundRect(-16, -48, 32, 26, 12);
      fillAndStroke(hair, outlineCol);
    }

    // Head
    ctx.beginPath();
    ctx.arc(0, -35, 13.5, 0, Math.PI * 2);
    fillAndStroke(skin, outlineCol);

    // Hair top
    if (!isOutlineOnly) {
      ctx.fillStyle = hair;
      ctx.beginPath();
      ctx.arc(0, -38, 13.8, Math.PI * 0.92, Math.PI * 2.08);
      ctx.fill();
    }

    // Beard
    if (opts.beard && !isOutlineOnly) {
      ctx.fillStyle = hair;
      ctx.beginPath();
      ctx.arc(0, -32, 11.5, 0.2, Math.PI - 0.2);
      ctx.fill();
    }

    // Eyes & Smile
    ctx.fillStyle = outlineCol;
    ctx.beginPath();
    ctx.arc(-4.2, -35, 1.7, 0, Math.PI * 2);
    ctx.arc(4.2, -35, 1.7, 0, Math.PI * 2);
    ctx.fill();

    if (opts.glasses) {
      ctx.strokeStyle = outlineCol;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(-4.5, -35, 3.6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(4.5, -35, 3.6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-0.9, -35);
      ctx.lineTo(0.9, -35);
      ctx.stroke();
    }

    ctx.strokeStyle = isOutlineOnly ? outlineCol : '#7C2D12';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, -29.5, 3.5, 0.15, Math.PI - 0.15);
    ctx.stroke();

    ctx.restore();
  };

  // Helper to draw multi-person group silhouette/portraits
  const drawGroup = (c1: string, c2: string, c3: string, propIcon?: string) => {
    ctx.save();
    for (const [ox, oy, sc, col] of [
      [-22, 6, 0.68, c1],
      [22, 6, 0.68, c3],
      [0, 0, 0.8, c2],
    ] as const) {
      ctx.save();
      ctx.translate(ox, oy);
      ctx.scale(sc, sc);
      drawPerson({
        shirt: col,
        pants: '#1E293B',
        hair: '#334155',
        pose: 'stand',
      });
      ctx.restore();
    }
    if (propIcon && !isOutlineOnly) {
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.roundRect(-22, -48, 44, 15, 7);
      ctx.fill();
      ctx.fillStyle = '#FACC15';
      ctx.font = 'bold 9px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(propIcon, 0, -38);
    }
    ctx.restore();
  };

  // Helper to draw scenic building/location card
  const drawLocationCard = (
    skyTop: string,
    skyBot: string,
    ground: string,
    badge: string,
    drawContent: () => void
  ) => {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(-46, -38, 92, 76, 8);
    if (!isOutlineOnly) {
      const grad = ctx.createLinearGradient(0, -38, 0, 18);
      grad.addColorStop(0, skyTop);
      grad.addColorStop(1, skyBot);
      ctx.fillStyle = grad;
      ctx.fill();
    }
    ctx.strokeStyle = outlineCol;
    ctx.lineWidth = 2.4;
    ctx.stroke();

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(-45, -37, 90, 74, 7);
    ctx.clip();

    // Ground strip
    if (!isOutlineOnly) {
      ctx.fillStyle = ground;
      ctx.fillRect(-46, 16, 92, 24);
    }
    drawContent();
    ctx.restore();

    if (badge && !isOutlineOnly) {
      ctx.beginPath();
      ctx.roundRect(-34, -44, 68, 13, 6);
      fillAndStroke('#0F172A', '#38BDF8');
      ctx.fillStyle = '#F8FAFC';
      ctx.font = 'bold 8px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(badge, 0, -35);
    }
    ctx.restore();
  };

  switch (objectId) {
    // =========================================================================
    // 1. CHARACTERS / HUMAN ELEMENTS (26)
    // =========================================================================
    case 'th-steve-16':
      drawPerson({ shirt: '#3B82F6', pants: '#1E3A8A', hair: '#451A03', longHair: true, pose: 'wave' });
      return true;
    case 'th-steve-1976':
      drawPerson({ shirt: '#D97706', pants: '#1E3A8A', hair: '#291709', beard: true, longHair: true, prop: 'circuit' });
      return true;
    case 'th-steve-1984':
      drawPerson({ shirt: '#1E293B', pants: '#1E293B', hair: '#291709', suit: true, bowtie: true, prop: 'mac' });
      return true;
    case 'th-steve-1997':
      drawPerson({ shirt: '#0F172A', pants: '#2563EB', hair: '#334155', beard: true, glasses: true, turtleneck: true, pose: 'present' });
      return true;
    case 'th-steve-2007':
      drawPerson({ shirt: '#0F172A', pants: '#1D4ED8', hair: '#64748B', glasses: true, turtleneck: true, pose: 'present', prop: 'iphone' });
      return true;
    case 'th-steve-older':
      drawPerson({ shirt: '#0F172A', pants: '#1E293B', hair: '#94A3B8', beard: true, glasses: true, turtleneck: true, pose: 'stand' });
      return true;
    case 'th-wozniak':
      drawPerson({ shirt: '#F59E0B', pants: '#475569', hair: '#451A03', beard: true, glasses: true, prop: 'circuit' });
      return true;
    case 'th-ronald-wayne':
      drawPerson({ shirt: '#64748B', pants: '#334155', hair: '#94A3B8', glasses: true, suit: true, tie: '#0F172A', prop: 'book' });
      return true;
    case 'th-mike-markkula':
      drawPerson({ shirt: '#1E3A8A', pants: '#0F172A', hair: '#78716C', suit: true, tie: '#EF4444', prop: 'money' });
      return true;
    case 'th-paul-terrell':
      drawPerson({ shirt: '#059669', pants: '#334155', hair: '#451A03', glasses: true, prop: 'mac' });
      return true;
    case 'th-john-sculley':
      drawPerson({ shirt: '#1D4ED8', pants: '#0F172A', hair: '#475569', suit: true, tie: '#EF4444', pose: 'present' });
      return true;
    case 'th-tim-cook':
      drawPerson({ shirt: '#334155', pants: '#1E293B', hair: '#E2E8F0', glasses: true, pose: 'present', prop: 'iphone' });
      return true;
    case 'th-john-ternus':
      drawPerson({ shirt: '#1E293B', pants: '#334155', hair: '#475569', prop: 'laptop', pose: 'stand' });
      return true;
    case 'th-apple-engineers':
      drawGroup('#38BDF8', '#0284C7', '#0EA5E9', 'ENGINEERS');
      return true;
    case 'th-computer-engineers':
      drawGroup('#10B981', '#059669', '#34D399', 'HARDWARE');
      return true;
    case 'th-business-investors':
      drawGroup('#16A34A', '#1E293B', '#0F172A', 'INVESTORS');
      return true;
    case 'th-factory-workers':
      drawGroup('#F97316', '#EA580C', '#F59E0B', 'FACTORY');
      return true;
    case 'th-office-employees':
      drawGroup('#6366F1', '#4F46E5', '#818CF8', 'OFFICE');
      return true;
    case 'th-students':
      drawGroup('#EC4899', '#3B82F6', '#F59E0B', 'STUDENTS');
      return true;
    case 'th-families':
      drawGroup('#F59E0B', '#38BDF8', '#EC4899', 'FAMILY');
      return true;
    case 'th-business-owners':
      drawGroup('#0EA5E9', '#1E293B', '#334155', 'BUSINESS');
      return true;
    case 'th-customers':
      drawGroup('#14B8A6', '#06B6D4', '#38BDF8', 'CUSTOMERS');
      return true;
    case 'th-crowd-audience': {
      ctx.save();
      for (let row = 0; row < 2; row++) {
        for (let col = -3; col <= 3; col++) {
          const cx = col * 13 + (row % 2) * 5;
          const cy = -4 + row * 16 + Math.sin(t * 5 + col) * 1.8;
          ctx.beginPath();
          ctx.arc(cx, cy - 8, 5.2, 0, Math.PI * 2);
          fillAndStroke(isOutlineOnly ? 'transparent' : '#F6B88A', outlineCol);
          ctx.beginPath();
          ctx.roundRect(cx - 5, cy - 2, 10, 14, 4);
          fillAndStroke(isOutlineOnly ? 'transparent' : ['#3B82F6', '#EC4899', '#22C55E', '#F59E0B'][Math.abs(col + row) % 4], outlineCol);
        }
      }
      ctx.restore();
      return true;
    }
    case 'th-woman-hammer-1984':
      drawPerson({ shirt: '#F8FAFC', pants: '#EF4444', hair: '#FACC15', longHair: true, prop: 'hammer', pose: 'present' });
      return true;
    case 'th-office-workers-1984':
      drawGroup('#475569', '#334155', '#64748B', '1984');
      return true;
    case 'th-jobs-woz-together': {
      ctx.save();
      ctx.save();
      ctx.translate(-17, 2);
      ctx.scale(0.84, 0.84);
      drawPerson({ shirt: '#0F172A', pants: '#2563EB', hair: '#291709', beard: true, longHair: true });
      ctx.restore();
      ctx.save();
      ctx.translate(17, 2);
      ctx.scale(0.84, 0.84);
      drawPerson({ shirt: '#F59E0B', pants: '#475569', hair: '#451A03', beard: true, glasses: true, prop: 'circuit' });
      ctx.restore();
      ctx.restore();
      return true;
    }

    // =========================================================================
    // 2. LOCATIONS / ENVIRONMENTS (24)
    // =========================================================================
    case 'th-loc-1970s-garage':
    case 'th-loc-jobs-garage':
      drawLocationCard('#FDE68A', '#F59E0B', '#78716C', objectId === 'th-loc-jobs-garage' ? "JOBS' GARAGE" : '1970s GARAGE', () => {
        ctx.beginPath();
        ctx.moveTo(-36, 18);
        ctx.lineTo(-36, -12);
        ctx.lineTo(0, -28);
        ctx.lineTo(36, -12);
        ctx.lineTo(36, 18);
        ctx.closePath();
        fillAndStroke(isOutlineOnly ? 'transparent' : '#D97706', outlineCol);
        ctx.beginPath();
        ctx.roundRect(-22, -6, 44, 24, 2);
        fillAndStroke(isOutlineOnly ? 'transparent' : '#F8FAFC', outlineCol);
        // Garage slats
        ctx.strokeStyle = outlineCol;
        ctx.lineWidth = 1.4;
        for (let y = 0; y <= 12; y += 6) {
          ctx.beginPath();
          ctx.moveTo(-22, y);
          ctx.lineTo(22, y);
          ctx.stroke();
        }
      });
      return true;

    case 'th-loc-silicon-valley':
      drawLocationCard('#38BDF8', '#BAE6FD', '#22C55E', 'SILICON VALLEY', () => {
        ctx.beginPath();
        ctx.moveTo(-46, 16);
        ctx.quadraticCurveTo(-18, -14, 6, 16);
        ctx.quadraticCurveTo(26, -10, 46, 16);
        fillAndStroke(isOutlineOnly ? 'transparent' : '#16A34A', outlineCol);
        // Tech hub glass buildings + sun
        ctx.beginPath();
        ctx.arc(28, -22, 7, 0, Math.PI * 2);
        fillAndStroke(isOutlineOnly ? 'transparent' : '#FACC15', outlineCol);
        ctx.beginPath();
        ctx.roundRect(-24, -4, 18, 22, 2);
        ctx.roundRect(0, 0, 22, 18, 2);
        fillAndStroke(isOutlineOnly ? 'transparent' : '#0284C7', outlineCol);
      });
      return true;

    case 'th-loc-1970s-street':
      drawLocationCard('#FB923C', '#FED7AA', '#475569', '1970s STREET', () => {
        ctx.beginPath();
        ctx.roundRect(-38, -12, 20, 30, 2);
        ctx.roundRect(-14, -18, 22, 36, 2);
        ctx.roundRect(14, -10, 22, 28, 2);
        fillAndStroke(isOutlineOnly ? 'transparent' : '#B45309', outlineCol);
        ctx.fillStyle = isOutlineOnly ? outlineCol : '#FACC15';
        ctx.fillRect(-30, 25, 16, 3);
        ctx.fillRect(10, 25, 16, 3);
      });
      return true;

    case 'th-loc-apple-orchard':
      drawLocationCard('#7DD3FC', '#E0F2FE', '#16A34A', 'APPLE ORCHARD', () => {
        for (const tx of [-24, 0, 24]) {
          ctx.beginPath();
          ctx.roundRect(tx - 3, 2, 6, 18, 2);
          fillAndStroke(isOutlineOnly ? 'transparent' : '#78350F', outlineCol);
          ctx.beginPath();
          ctx.arc(tx, -6, 13, 0, Math.PI * 2);
          fillAndStroke(isOutlineOnly ? 'transparent' : '#22C55E', outlineCol);
          if (!isOutlineOnly) {
            ctx.fillStyle = '#EF4444';
            ctx.beginPath();
            ctx.arc(tx - 4, -8, 2.5, 0, Math.PI * 2);
            ctx.arc(tx + 4, -4, 2.5, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      });
      return true;

    case 'th-loc-computer-store':
      drawLocationCard('#1E293B', '#334155', '#64748B', 'BYTE SHOP', () => {
        ctx.beginPath();
        ctx.roundRect(-36, -16, 72, 36, 3);
        fillAndStroke(isOutlineOnly ? 'transparent' : '#3B82F6', outlineCol);
        ctx.beginPath();
        ctx.roundRect(-28, -4, 56, 20, 2);
        fillAndStroke(isOutlineOnly ? 'transparent' : '#FEF08A', outlineCol);
        ctx.fillStyle = outlineCol;
        ctx.font = 'bold 8px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('COMPUTERS', 0, -8);
      });
      return true;

    case 'th-loc-electronics-workshop':
    case 'th-loc-computer-lab':
      drawLocationCard('#0F172A', '#1E293B', '#334155', objectId === 'th-loc-computer-lab' ? 'COMPUTER LAB' : 'WORKSHOP', () => {
        ctx.beginPath();
        ctx.roundRect(-36, 4, 72, 16, 3);
        fillAndStroke(isOutlineOnly ? 'transparent' : '#92400E', outlineCol);
        ctx.beginPath();
        ctx.roundRect(-26, -16, 22, 18, 2);
        ctx.roundRect(6, -14, 20, 16, 2);
        fillAndStroke(isOutlineOnly ? 'transparent' : '#38BDF8', outlineCol);
      });
      return true;

    case 'th-loc-small-office':
    case 'th-loc-business-office':
    case 'th-loc-empty-office':
    case 'th-loc-next-office':
      drawLocationCard('#1E293B', '#334155', '#475569',
        objectId === 'th-loc-empty-office'
          ? 'EMPTY OFFICE'
          : objectId === 'th-loc-next-office'
            ? 'NeXT OFFICE'
            : 'OFFICE',
        () => {
          // Window
          ctx.beginPath();
          ctx.roundRect(-32, -24, 64, 28, 2);
          fillAndStroke(isOutlineOnly ? 'transparent' : '#7DD3FC', outlineCol);
          // Desk
          ctx.beginPath();
          ctx.roundRect(-26, 8, 52, 14, 2);
          fillAndStroke(isOutlineOnly ? 'transparent' : objectId === 'th-loc-next-office' ? '#0F172A' : '#92400E', outlineCol);
        }
      );
      return true;

    case 'th-loc-apple-hq':
      drawLocationCard('#38BDF8', '#E0F2FE', '#22C55E', 'APPLE HQ', () => {
        ctx.beginPath();
        ctx.roundRect(-34, -18, 68, 36, 5);
        fillAndStroke(isOutlineOnly ? 'transparent' : '#E2E8F0', outlineCol);
        for (let wx = -24; wx <= 16; wx += 14) {
          ctx.beginPath();
          ctx.roundRect(wx, -10, 10, 18, 1);
          fillAndStroke(isOutlineOnly ? 'transparent' : '#0EA5E9', outlineCol);
        }
      });
      return true;

    case 'th-loc-modern-apple-hq':
      drawLocationCard('#0EA5E9', '#BAE6FD', '#16A34A', 'MODERN HQ', () => {
        // Futuristic glass atrium campus
        ctx.beginPath();
        ctx.roundRect(-38, -20, 76, 38, 12);
        fillAndStroke(isOutlineOnly ? 'transparent' : '#F8FAFC', outlineCol);
        ctx.beginPath();
        ctx.roundRect(-30, -14, 60, 26, 8);
        fillAndStroke(isOutlineOnly ? 'transparent' : '#38BDF8', outlineCol);
        ctx.beginPath();
        ctx.arc(0, -1, 8, 0, Math.PI * 2);
        fillAndStroke(isOutlineOnly ? 'transparent' : '#22C55E', outlineCol);
      });
      return true;

    case 'th-loc-apple-factory':
      drawLocationCard('#F97316', '#FED7AA', '#475569', 'APPLE FACTORY', () => {
        ctx.beginPath();
        ctx.moveTo(-36, 18);
        ctx.lineTo(-36, -8);
        ctx.lineTo(-18, -20);
        ctx.lineTo(-18, -8);
        ctx.lineTo(0, -20);
        ctx.lineTo(0, -8);
        ctx.lineTo(18, -20);
        ctx.lineTo(36, -8);
        ctx.lineTo(36, 18);
        ctx.closePath();
        fillAndStroke(isOutlineOnly ? 'transparent' : '#64748B', outlineCol);
      });
      return true;

    case 'th-loc-investor-room':
    case 'th-loc-boardroom':
      drawLocationCard('#0F172A', '#1E293B', '#334155', objectId === 'th-loc-boardroom' ? 'BOARDROOM' : 'INVESTOR ROOM', () => {
        // Long conference table
        ctx.beginPath();
        ctx.ellipse(0, 10, 34, 10, 0, 0, Math.PI * 2);
        fillAndStroke(isOutlineOnly ? 'transparent' : '#78350F', outlineCol);
        // Presentation screen
        ctx.beginPath();
        ctx.roundRect(-24, -22, 48, 22, 2);
        fillAndStroke(isOutlineOnly ? 'transparent' : '#22C55E', outlineCol);
      });
      return true;

    case 'th-loc-pixar-studio':
      drawLocationCard('#38BDF8', '#93C5FD', '#22C55E', 'PIXAR STUDIO', () => {
        ctx.beginPath();
        ctx.roundRect(-36, -12, 72, 30, 3);
        fillAndStroke(isOutlineOnly ? 'transparent' : '#B45309', outlineCol);
        // Classic Pixar ball icon
        ctx.beginPath();
        ctx.arc(0, -20, 9, 0, Math.PI * 2);
        fillAndStroke(isOutlineOnly ? 'transparent' : '#FACC15', outlineCol);
        ctx.fillStyle = isOutlineOnly ? outlineCol : '#EF4444';
        ctx.beginPath();
        ctx.arc(0, -20, 3.5, 0, Math.PI * 2);
        ctx.fill();
      });
      return true;

    case 'th-loc-wall-street':
      drawLocationCard('#1E293B', '#334155', '#475569', 'WALL STREET', () => {
        ctx.beginPath();
        ctx.moveTo(-34, -14);
        ctx.lineTo(0, -30);
        ctx.lineTo(34, -14);
        ctx.closePath();
        fillAndStroke(isOutlineOnly ? 'transparent' : '#CBD5E1', outlineCol);
        for (const px of [-24, -8, 8, 24]) {
          ctx.beginPath();
          ctx.roundRect(px - 4, -14, 8, 32, 1);
          fillAndStroke(isOutlineOnly ? 'transparent' : '#E2E8F0', outlineCol);
        }
      });
      return true;

    case 'th-loc-san-francisco':
      drawLocationCard('#F97316', '#FDE68A', '#0284C7', 'SAN FRANCISCO', () => {
        // Golden Gate Bridge
        ctx.strokeStyle = isOutlineOnly ? outlineCol : '#DC2626';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-20, 20);
        ctx.lineTo(-20, -22);
        ctx.moveTo(20, 20);
        ctx.lineTo(20, -22);
        ctx.moveTo(-42, 6);
        ctx.lineTo(42, 6);
        ctx.stroke();
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-42, -6);
        ctx.quadraticCurveTo(-20, 4, -20, -22);
        ctx.quadraticCurveTo(0, 6, 20, -22);
        ctx.quadraticCurveTo(20, 4, 42, -6);
        ctx.stroke();
      });
      return true;

    case 'th-loc-launch-stage':
    case 'th-loc-exhibition-hall':
      drawLocationCard('#020617', '#1E293B', '#0F172A', objectId === 'th-loc-exhibition-hall' ? 'EXPO HALL' : 'LAUNCH STAGE', () => {
        // Stage spotlight beam
        if (!isOutlineOnly) {
          ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
          ctx.beginPath();
          ctx.moveTo(-8, -36);
          ctx.lineTo(-34, 18);
          ctx.lineTo(34, 18);
          ctx.lineTo(8, -36);
          ctx.closePath();
          ctx.fill();
        }
        ctx.beginPath();
        ctx.roundRect(-24, -20, 48, 28, 3);
        fillAndStroke(isOutlineOnly ? 'transparent' : '#38BDF8', outlineCol);
      });
      return true;

    case 'th-loc-1984-env':
      drawLocationCard('#0F172A', '#334155', '#1E293B', '1984 AUDITORIUM', () => {
        ctx.beginPath();
        ctx.roundRect(-24, -26, 48, 30, 3);
        fillAndStroke(isOutlineOnly ? 'transparent' : '#38BDF8', outlineCol);
        ctx.fillStyle = isOutlineOnly ? outlineCol : '#DC2626';
        ctx.beginPath();
        ctx.arc(0, -11, 8, 0, Math.PI * 2);
        ctx.fill();
      });
      return true;

    case 'th-loc-apple-park':
      drawLocationCard('#38BDF8', '#BAE6FD', '#16A34A', 'APPLE PARK', () => {
        // Iconic Spaceship Ring Campus
        ctx.beginPath();
        ctx.ellipse(0, 2, 34, 18, 0, 0, Math.PI * 2);
        fillAndStroke(isOutlineOnly ? 'transparent' : '#E2E8F0', outlineCol);
        ctx.beginPath();
        ctx.ellipse(0, 2, 18, 9, 0, 0, Math.PI * 2);
        fillAndStroke(isOutlineOnly ? 'transparent' : '#22C55E', outlineCol);
      });
      return true;

    default:
      return false;
  }
}
