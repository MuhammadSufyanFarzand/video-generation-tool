import { RenderParams } from './helpers';

/**
 * Renders 49 Visual Assets:
 * - Category 6: 15 Software / Digital Elements
 * - Category 7: 20 Business / Financial Graphics
 * - Category 8: 14 Logos / Brands
 */
export function renderTechHistorySoftwareFinanceLogos(
  objectId: string,
  p: RenderParams
): boolean {
  const { ctx, t, mainStroke, primaryFill, isOutlineOnly, fillAndStroke } = p;
  const outlineCol = mainStroke;
  const pulse = Math.sin(t * 4);

  const drawScreenFrame = (headerColor: string, bg: string) => {
    ctx.beginPath();
    ctx.roundRect(-44, -34, 88, 68, 6);
    fillAndStroke(isOutlineOnly ? 'transparent' : bg, outlineCol);
    ctx.beginPath();
    ctx.roundRect(-44, -34, 88, 12, [6, 6, 0, 0]);
    fillAndStroke(isOutlineOnly ? 'transparent' : headerColor, outlineCol);
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = isOutlineOnly
        ? outlineCol
        : ['#EF4444', '#FACC15', '#22C55E'][i];
      ctx.beginPath();
      ctx.arc(-36 + i * 7, -28, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  switch (objectId) {
    // =========================================================================
    // 6. SOFTWARE / DIGITAL ELEMENTS (15)
    // =========================================================================
    case 'th-sw-visicalc':
    case 'th-sw-spreadsheet-ui': {
      const isVisi = objectId === 'th-sw-visicalc';
      ctx.save();
      drawScreenFrame(isVisi ? '#16A34A' : '#15803D', isVisi ? '#052E16' : '#F8FAFC');
      // Grid cells
      ctx.strokeStyle = isOutlineOnly ? outlineCol : isVisi ? '#166534' : '#CBD5E1';
      ctx.lineWidth = 1;
      for (let c = 0; c < 4; c++) {
        ctx.beginPath();
        ctx.moveTo(-24 + c * 17, -22);
        ctx.lineTo(-24 + c * 17, 30);
        ctx.stroke();
      }
      for (let r = 0; r < 5; r++) {
        ctx.beginPath();
        ctx.moveTo(-42, -12 + r * 9);
        ctx.lineTo(42, -12 + r * 9);
        ctx.stroke();
      }
      // Animated active highlight cell
      const cellIdx = Math.floor(t * 2.5) % 4;
      ctx.fillStyle = isOutlineOnly ? outlineCol : '#22C55E';
      ctx.globalAlpha = isOutlineOnly ? 0.3 : 0.4;
      ctx.fillRect(-24 + cellIdx * 17, -3, 17, 9);
      ctx.globalAlpha = 1;
      if (!isOutlineOnly) {
        ctx.fillStyle = isVisi ? '#86EFAC' : '#0F172A';
        ctx.font = 'bold 8px monospace';
        ctx.fillText(isVisi ? 'VISICALC' : 'A1:SUM', -20, -25);
        ctx.fillText('128', -20, 4);
        ctx.fillText('450', -3, 4);
        ctx.fillText('=578', 13, 13);
      }
      ctx.restore();
      return true;
    }

    case 'th-sw-apple-os':
    case 'th-sw-mac-gui': {
      const isOS = objectId === 'th-sw-apple-os';
      ctx.save();
      drawScreenFrame(isOS ? '#0F172A' : '#E2E8F0', isOS ? '#1E293B' : '#38BDF8');
      if (isOS) {
        // OS System Menu + Dock + Activity indicator
        ctx.beginPath();
        ctx.roundRect(-36, -16, 72, 12, 3);
        fillAndStroke(isOutlineOnly ? 'transparent' : '#334155', outlineCol);
        ctx.beginPath();
        ctx.roundRect(-28, 16, 56, 10, 4);
        fillAndStroke(isOutlineOnly ? 'transparent' : '#64748B', outlineCol);
        for (let i = 0; i < 4; i++) {
          ctx.beginPath();
          ctx.arc(-18 + i * 12, 21, 3.2, 0, Math.PI * 2);
          fillAndStroke(isOutlineOnly ? 'transparent' : ['#38BDF8', '#22C55E', '#FACC15', '#EC4899'][i], outlineCol);
        }
        if (!isOutlineOnly) {
          ctx.fillStyle = '#E2E8F0';
          ctx.font = 'bold 9px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('APPLE OS', 0, 5);
        }
      } else {
        // Finder window
        ctx.beginPath();
        ctx.roundRect(-34, -16, 54, 42, 4);
        fillAndStroke(isOutlineOnly ? 'transparent' : '#F8FAFC', outlineCol);
        ctx.beginPath();
        ctx.roundRect(-34, -16, 54, 8, [4, 4, 0, 0]);
        fillAndStroke(isOutlineOnly ? 'transparent' : '#CBD5E1', outlineCol);
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.roundRect(-27 + i * 16, -2, 11, 11, 2);
          fillAndStroke(
            isOutlineOnly ? 'transparent' : ['#3B82F6', '#FACC15', '#EC4899'][i],
            outlineCol
          );
        }
        const cx = -10 + Math.sin(t * 2.5) * 14;
        const cy = 12 + Math.cos(t * 2) * 5;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx, cy + 12);
        ctx.lineTo(cx + 4, cy + 9);
        ctx.lineTo(cx + 9, cy + 9);
        ctx.closePath();
        fillAndStroke(isOutlineOnly ? 'transparent' : '#FFFFFF', outlineCol);
      }
      ctx.restore();
      return true;
    }

    case 'th-sw-command-line': {
      ctx.save();
      drawScreenFrame('#334155', '#020617');
      if (!isOutlineOnly) {
        ctx.fillStyle = '#22C55E';
        ctx.font = 'bold 9px monospace';
        ctx.fillText('$ ./boot_sys', -36, -10);
        ctx.fillText('> OK [100%]', -36, 4);
        ctx.fillText('>_', -36, 18);
      }
      if (Math.floor(t * 3) % 2 === 0) {
        ctx.fillStyle = isOutlineOnly ? outlineCol : '#22C55E';
        ctx.fillRect(-20, 11, 7, 9);
      }
      ctx.restore();
      return true;
    }

    case 'th-sw-desktop-icons':
    case 'th-sw-apps': {
      const isApps = objectId === 'th-sw-apps';
      ctx.save();
      const colors = ['#3B82F6', '#22C55E', '#F97316', '#EC4899', '#A855F7', '#FACC15'];
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 3; c++) {
          const idx = r * 3 + c;
          const x = -28 + c * 28;
          const y = -16 + r * 30 + Math.sin(t * 3 + idx) * 2;
          ctx.beginPath();
          ctx.roundRect(x - 10, y - 10, 20, 20, isApps ? 6 : 2);
          fillAndStroke(isOutlineOnly ? 'transparent' : isApps ? colors[idx] : '#93C5FD', outlineCol);
          ctx.beginPath();
          if (isApps) {
            ctx.arc(x, y, 4.5, 0, Math.PI * 2);
          } else {
            ctx.roundRect(x - 5, y - 4, 10, 8, 1);
          }
          fillAndStroke(isOutlineOnly ? 'transparent' : isApps ? '#FFFFFF' : '#FACC15', outlineCol);
        }
      }
      ctx.restore();
      return true;
    }

    case 'th-sw-mouse-cursor': {
      ctx.save();
      ctx.translate(Math.sin(t * 2.5) * 6, Math.cos(t * 2.5) * 4);
      ctx.beginPath();
      ctx.moveTo(-14, -28);
      ctx.lineTo(-14, 24);
      ctx.lineTo(-2, 13);
      ctx.lineTo(8, 28);
      ctx.lineTo(15, 24);
      ctx.lineTo(5, 9);
      ctx.lineTo(20, 7);
      ctx.closePath();
      fillAndStroke(isOutlineOnly ? 'transparent' : '#F8FAFC', outlineCol);
      ctx.restore();
      return true;
    }

    case 'th-sw-windows-os': {
      ctx.save();
      drawScreenFrame('#0284C7', '#0EA5E9');
      const cols = ['#F97316', '#22C55E', '#38BDF8', '#FACC15'];
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 2; c++) {
          ctx.beginPath();
          ctx.roundRect(-16 + c * 17, -12 + r * 17, 14, 14, 2);
          fillAndStroke(isOutlineOnly ? 'transparent' : cols[r * 2 + c], outlineCol);
        }
      }
      ctx.restore();
      return true;
    }

    case 'th-sw-itunes-store':
    case 'th-sw-music-player-ui': {
      const isStore = objectId === 'th-sw-itunes-store';
      ctx.save();
      drawScreenFrame('#EC4899', '#1E1B4B');
      ctx.beginPath();
      ctx.arc(-14, 6, 14, 0, Math.PI * 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#A855F7', outlineCol);
      // Animated equalizer bars
      for (let i = 0; i < 5; i++) {
        const bh = 6 + Math.abs(Math.sin(t * 5 + i)) * 18;
        ctx.beginPath();
        ctx.roundRect(6 + i * 7, 22 - bh, 5, bh, 1.5);
        fillAndStroke(isOutlineOnly ? 'transparent' : '#EC4899', outlineCol);
      }
      if (!isOutlineOnly) {
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 12px sans-serif';
        ctx.fillText('♫', -19, 10);
        ctx.font = 'bold 8px sans-serif';
        ctx.fillText(isStore ? 'iTunes $0.99' : 'NOW PLAYING', -6, -10);
      }
      ctx.restore();
      return true;
    }

    case 'th-sw-app-store': {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-34, -34, 68, 68, 16);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#2563EB', outlineCol);
      // Iconic "A" triangle of pencils/brushes
      ctx.strokeStyle = isOutlineOnly ? outlineCol : '#FFFFFF';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(0, -18);
      ctx.lineTo(-16, 16);
      ctx.moveTo(0, -18);
      ctx.lineTo(16, 16);
      ctx.moveTo(-20, 6);
      ctx.lineTo(20, 6);
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'th-sw-multitouch': {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-24, -36, 48, 72, 8);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#0F172A', outlineCol);
      ctx.beginPath();
      ctx.roundRect(-20, -28, 40, 56, 3);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#38BDF8', outlineCol);
      // Expanding pinch-to-zoom ripples + finger tips
      const spread = 8 + Math.sin(t * 3) * 4;
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(s * spread, s * -spread * 0.7, 5, 0, Math.PI * 2);
        fillAndStroke(isOutlineOnly ? 'transparent' : '#F8FAFC', outlineCol);
        ctx.strokeStyle = isOutlineOnly ? outlineCol : '#FFFFFF';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(s * spread, s * -spread * 0.7, 9, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
      return true;
    }

    case 'th-sw-silicon-arch': {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-34, -34, 68, 68, 10);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#1E1B4B', outlineCol);
      const blocks = [
        { x: -26, y: -26, w: 24, h: 24, c: '#8B5CF6', l: 'CPU' },
        { x: 2, y: -26, w: 24, h: 24, c: '#38BDF8', l: 'GPU' },
        { x: -26, y: 2, w: 24, h: 24, c: '#EC4899', l: 'NPU' },
        { x: 2, y: 2, w: 24, h: 24, c: '#22C55E', l: 'RAM' },
      ];
      for (const b of blocks) {
        ctx.beginPath();
        ctx.roundRect(b.x, b.y, b.w, b.h, 4);
        fillAndStroke(isOutlineOnly ? 'transparent' : b.c, outlineCol);
        if (!isOutlineOnly) {
          ctx.fillStyle = '#FFFFFF';
          ctx.font = 'bold 8px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(b.l, b.x + b.w / 2, b.y + 15);
        }
      }
      ctx.restore();
      return true;
    }

    case 'th-sw-boot-screen': {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-42, -30, 84, 60, 6);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#0F172A', outlineCol);
      // Logo dot + progress bar
      ctx.beginPath();
      ctx.arc(0, -8, 9, 0, Math.PI * 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#E2E8F0', outlineCol);
      ctx.beginPath();
      ctx.roundRect(-24, 10, 48, 6, 3);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#334155', outlineCol);
      const prog = ((t * 0.45) % 1) * 48;
      ctx.beginPath();
      ctx.roundRect(-24, 10, Math.max(4, prog), 6, 3);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#F8FAFC', outlineCol);
      ctx.restore();
      return true;
    }

    // =========================================================================
    // 7. BUSINESS / FINANCIAL GRAPHICS (20)
    // =========================================================================
    case 'th-fin-growth-graph':
    case 'th-fin-revenue-chart':
    case 'th-fin-stock-graph':
    case 'th-fin-ipo-display':
    case 'th-fin-investment-graph': {
      const col =
        objectId === 'th-fin-revenue-chart'
          ? '#3B82F6'
          : objectId === 'th-fin-investment-graph'
            ? '#0EA5E9'
            : '#22C55E';
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-44, -34, 88, 68, 6);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#0F172A', outlineCol);
      // Grid
      ctx.strokeStyle = isOutlineOnly ? outlineCol : '#334155';
      ctx.lineWidth = 1;
      for (let i = -20; i <= 20; i += 14) {
        ctx.beginPath();
        ctx.moveTo(-38, i);
        ctx.lineTo(38, i);
        ctx.stroke();
      }
      // Rising line
      ctx.strokeStyle = isOutlineOnly ? outlineCol : col;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-34, 20);
      ctx.lineTo(-16, 8);
      ctx.lineTo(0, 12);
      ctx.lineTo(18, -8);
      ctx.lineTo(34, -22 + pulse * 2);
      ctx.stroke();
      if (!isOutlineOnly) {
        ctx.fillStyle = '#FACC15';
        ctx.font = 'bold 8px sans-serif';
        const lbl =
          objectId === 'th-fin-ipo-display'
            ? 'AAPL IPO +100%'
            : objectId === 'th-fin-revenue-chart'
              ? 'REVENUE ↑'
              : 'GROWTH ↑';
        ctx.fillText(lbl, -36, -22);
      }
      ctx.restore();
      return true;
    }

    case 'th-fin-50k':
    case 'th-fin-250k':
    case 'th-fin-7-8m':
    case 'th-fin-117m':
    case 'th-fin-trillion':
    case 'th-fin-valuation': {
      const labelMap: Record<string, string> = {
        'th-fin-50k': '$50,000',
        'th-fin-250k': '$250,000',
        'th-fin-7-8m': '$7.8M',
        'th-fin-117m': '$117M',
        'th-fin-trillion': '$3 TRILLION',
        'th-fin-valuation': 'VALUATION ↑',
      };
      const bgMap: Record<string, string> = {
        'th-fin-50k': '#16A34A',
        'th-fin-250k': '#15803D',
        'th-fin-7-8m': '#2563EB',
        'th-fin-117m': '#0D9488',
        'th-fin-trillion': '#D97706',
        'th-fin-valuation': '#7C3AED',
      };
      ctx.save();
      ctx.scale(1 + pulse * 0.03, 1 + pulse * 0.03);
      ctx.beginPath();
      ctx.roundRect(-44, -22, 88, 44, 10);
      fillAndStroke(isOutlineOnly ? 'transparent' : bgMap[objectId], outlineCol);
      ctx.beginPath();
      ctx.roundRect(-39, -17, 78, 34, 7);
      ctx.strokeStyle = isOutlineOnly ? outlineCol : '#FDE047';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      if (!isOutlineOnly) {
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.font =
          objectId === 'th-fin-trillion'
            ? 'bold 12px sans-serif'
            : 'bold 14px sans-serif';
        ctx.fillText(labelMap[objectId], 0, 5);
      }
      ctx.restore();
      return true;
    }

    case 'th-fin-10k-tag': {
      ctx.save();
      ctx.rotate(-0.12 + pulse * 0.04);
      ctx.beginPath();
      ctx.moveTo(-36, -16);
      ctx.lineTo(22, -16);
      ctx.lineTo(38, 0);
      ctx.lineTo(22, 16);
      ctx.lineTo(-36, 16);
      ctx.closePath();
      fillAndStroke(isOutlineOnly ? 'transparent' : '#F59E0B', outlineCol);
      ctx.beginPath();
      ctx.arc(24, 0, 4, 0, Math.PI * 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#FFFFFF', outlineCol);
      if (!isOutlineOnly) {
        ctx.fillStyle = '#0F172A';
        ctx.font = 'bold 13px sans-serif';
        ctx.fillText('$10,000', -28, 5);
      }
      ctx.restore();
      return true;
    }

    case 'th-fin-falling-stock':
    case 'th-fin-crisis':
    case 'th-fin-bankruptcy': {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-44, -32, 88, 64, 6);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#450A0A', outlineCol);
      ctx.strokeStyle = isOutlineOnly ? outlineCol : '#EF4444';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-34, -20);
      ctx.lineTo(-14, -10);
      ctx.lineTo(0, -16);
      ctx.lineTo(18, 12);
      ctx.lineTo(34, 24);
      ctx.stroke();
      if (!isOutlineOnly) {
        ctx.fillStyle = '#FCA5A5';
        ctx.font = 'bold 9px sans-serif';
        ctx.fillText(
          objectId === 'th-fin-bankruptcy' ? 'BANKRUPT!' : 'CRASH ↓',
          -26,
          -20
        );
      }
      ctx.restore();
      return true;
    }

    case 'th-fin-market-share': {
      ctx.save();
      const slices = [
        { a0: 0, a1: 2.4, c: '#3B82F6' },
        { a0: 2.4, a1: 4.3, c: '#22C55E' },
        { a0: 4.3, a1: Math.PI * 2, c: '#F59E0B' },
      ];
      for (const s of slices) {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, 30, s.a0 + t * 0.3, s.a1 + t * 0.3);
        ctx.closePath();
        fillAndStroke(isOutlineOnly ? 'transparent' : s.c, outlineCol);
      }
      ctx.restore();
      return true;
    }

    case 'th-fin-partnership':
    case 'th-fin-acquisition': {
      const isAcq = objectId === 'th-fin-acquisition';
      ctx.save();
      ctx.beginPath();
      ctx.arc(-18, 0, 18, 0, Math.PI * 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#3B82F6', outlineCol);
      ctx.beginPath();
      ctx.arc(isAcq ? 6 : 18, 0, isAcq ? 22 : 18, 0, Math.PI * 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#A855F7', outlineCol);
      if (!isOutlineOnly) {
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(isAcq ? 'A + B' : '🤝', 0, 4);
      }
      ctx.restore();
      return true;
    }

    case 'th-fin-money-transfer': {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-42, -16, 26, 32, 4);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#334155', outlineCol);
      ctx.beginPath();
      ctx.roundRect(16, -16, 26, 32, 4);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#1E40AF', outlineCol);
      // Moving coin
      const mx = -10 + ((t * 36) % 24);
      ctx.beginPath();
      ctx.arc(mx, -4, 7, 0, Math.PI * 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#22C55E', outlineCol);
      if (!isOutlineOnly) {
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 9px sans-serif';
        ctx.fillText('$', mx - 2.5, -1);
      }
      ctx.restore();
      return true;
    }

    case 'th-fin-30day-credit': {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-44, -22, 88, 44, 6);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#F8FAFC', outlineCol);
      ctx.beginPath();
      ctx.roundRect(-44, -22, 88, 12, [6, 6, 0, 0]);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#F97316', outlineCol);
      if (!isOutlineOnly) {
        ctx.fillStyle = '#0F172A';
        ctx.textAlign = 'center';
        ctx.font = 'bold 13px sans-serif';
        ctx.fillText('30 DAYS', 0, 10);
      }
      ctx.restore();
      return true;
    }

    // =========================================================================
    // 8. LOGOS / BRANDS (14)
    // =========================================================================
    case 'th-logo-apple-1976': {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-28, -36, 56, 72, 6);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#FEF3C7', outlineCol);
      // Tree + Newton + glowing apple
      ctx.beginPath();
      ctx.arc(0, -10, 16, 0, Math.PI * 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#22C55E', outlineCol);
      ctx.beginPath();
      ctx.roundRect(-4, 4, 8, 22, 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#92400E', outlineCol);
      ctx.beginPath();
      ctx.arc(10, -2, 4, 0, Math.PI * 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#EF4444', outlineCol);
      ctx.restore();
      return true;
    }

    case 'th-logo-apple-rainbow':
    case 'th-logo-apple-modern': {
      const isRainbow = objectId === 'th-logo-apple-rainbow';
      ctx.save();
      // Leaf
      ctx.beginPath();
      ctx.ellipse(4, -28, 7, 3.5, -0.6, 0, Math.PI * 2);
      fillAndStroke(
        isOutlineOnly ? 'transparent' : isRainbow ? '#22C55E' : '#94A3B8',
        outlineCol
      );
      if (isRainbow && !isOutlineOnly) {
        const bands = ['#22C55E', '#FACC15', '#F97316', '#EF4444', '#A855F7', '#3B82F6'];
        for (let i = 0; i < 6; i++) {
          ctx.fillStyle = bands[i];
          ctx.beginPath();
          ctx.roundRect(-22, -20 + i * 7.5, 44, 7.6, 3);
          ctx.fill();
        }
      }
      ctx.beginPath();
      ctx.ellipse(-9, 2, 16, 22, 0.12, 0, Math.PI * 2);
      ctx.ellipse(9, 2, 16, 22, -0.12, 0, Math.PI * 2);
      fillAndStroke(
        isOutlineOnly ? 'transparent' : isRainbow ? 'rgba(255,255,255,0.08)' : '#E2E8F0',
        outlineCol
      );
      ctx.restore();
      return true;
    }

    case 'th-logo-hp':
    case 'th-logo-intel':
    case 'th-logo-next': {
      const bg =
        objectId === 'th-logo-hp'
          ? '#0284C7'
          : objectId === 'th-logo-intel'
            ? '#2563EB'
            : '#0F172A';
      const txt =
        objectId === 'th-logo-hp'
          ? 'hp'
          : objectId === 'th-logo-intel'
            ? 'intel'
            : 'NeXT';
      ctx.save();
      if (objectId === 'th-logo-next') {
        ctx.beginPath();
        ctx.roundRect(-28, -28, 56, 56, 6);
        fillAndStroke(isOutlineOnly ? 'transparent' : bg, outlineCol);
      } else {
        ctx.beginPath();
        ctx.ellipse(0, 0, 34, 24, 0, 0, Math.PI * 2);
        fillAndStroke(isOutlineOnly ? 'transparent' : bg, outlineCol);
      }
      if (!isOutlineOnly) {
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.font = 'bold 18px sans-serif';
        ctx.fillText(txt, 0, 6);
      }
      ctx.restore();
      return true;
    }

    case 'th-logo-pepsi': {
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, 28, Math.PI, Math.PI * 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#EF4444', outlineCol);
      ctx.beginPath();
      ctx.arc(0, 0, 28, 0, Math.PI);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#2563EB', outlineCol);
      ctx.beginPath();
      ctx.roundRect(-27, -4, 54, 8, 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#FFFFFF', outlineCol);
      ctx.restore();
      return true;
    }

    case 'th-logo-microsoft':
    case 'th-logo-windows': {
      const isWin = objectId === 'th-logo-windows';
      ctx.save();
      if (isWin) {
        // Perspective wavy flag window panes
        ctx.transform(1, -0.14, 0, 1, 0, 0);
        const winCols = ['#0EA5E9', '#0EA5E9', '#0EA5E9', '#0EA5E9'];
        for (let r = 0; r < 2; r++) {
          for (let c = 0; c < 2; c++) {
            ctx.beginPath();
            ctx.roundRect(-24 + c * 26, -22 + r * 24, 22, 20, 2);
            fillAndStroke(isOutlineOnly ? 'transparent' : winCols[r * 2 + c], outlineCol);
          }
        }
      } else {
        const sqCols = ['#F97316', '#22C55E', '#38BDF8', '#FACC15'];
        for (let r = 0; r < 2; r++) {
          for (let c = 0; c < 2; c++) {
            ctx.beginPath();
            ctx.roundRect(-24 + c * 26, -24 + r * 26, 22, 22, 2);
            fillAndStroke(isOutlineOnly ? 'transparent' : sqCols[r * 2 + c], outlineCol);
          }
        }
      }
      ctx.restore();
      return true;
    }

    case 'th-logo-pixar': {
      ctx.save();
      // Luxo lamp silhouette
      ctx.beginPath();
      ctx.ellipse(-6, 24, 16, 5, 0, 0, Math.PI * 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#CBD5E1', outlineCol);
      ctx.strokeStyle = outlineCol;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-6, 22);
      ctx.lineTo(-16, 0);
      ctx.lineTo(4, -18);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(4, -18);
      ctx.lineTo(24, -10);
      ctx.lineTo(14, -2);
      ctx.closePath();
      fillAndStroke(isOutlineOnly ? 'transparent' : '#E2E8F0', outlineCol);
      ctx.restore();
      return true;
    }

    case 'th-logo-visicalc':
    case 'th-logo-itunes':
    case 'th-logo-macintosh':
    case 'th-logo-apple-silicon': {
      const colMap: Record<string, string> = {
        'th-logo-visicalc': '#16A34A',
        'th-logo-itunes': '#EC4899',
        'th-logo-macintosh': '#38BDF8',
        'th-logo-apple-silicon': '#8B5CF6',
      };
      const lblMap: Record<string, string> = {
        'th-logo-visicalc': 'VC',
        'th-logo-itunes': '♫',
        'th-logo-macintosh': ':)',
        'th-logo-apple-silicon': 'M',
      };
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-30, -30, 60, 60, 12);
      fillAndStroke(isOutlineOnly ? 'transparent' : colMap[objectId], outlineCol);
      if (!isOutlineOnly) {
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.font = 'bold 24px sans-serif';
        ctx.fillText(lblMap[objectId], 0, 9);
      }
      ctx.restore();
      return true;
    }

    default:
      return false;
  }
}
