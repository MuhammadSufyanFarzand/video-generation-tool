import { RenderParams } from './helpers';

/**
 * Renders 73 Visual Assets:
 * - Category 9: 13 Entertainment / Media Elements
 * - Category 10: 20 Historical / Timeline Graphics
 * - Category 11: 20 Conceptual / Motion Graphics Elements
 * - Category 12: 20 Background / Environmental Elements
 */
export function renderTechHistoryMediaTimelinesConceptsBg(
  objectId: string,
  p: RenderParams
): boolean {
  const { ctx, t, mainStroke, isOutlineOnly, fillAndStroke } = p;
  const outlineCol = mainStroke;
  const pulse = Math.sin(t * 4);

  switch (objectId) {
    // =========================================================================
    // 9. ENTERTAINMENT / MEDIA ELEMENTS (13)
    // =========================================================================
    case 'th-med-toystory-chars':
    case 'th-med-toystory-poster':
    case 'th-med-pixar-anim': {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-36, -38, 72, 76, 6);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#38BDF8', outlineCol);
      // Clouds
      for (const [cx, cy] of [
        [-16, -16],
        [14, -8],
        [-8, 12],
      ]) {
        ctx.beginPath();
        ctx.arc(cx, cy, 8, 0, Math.PI * 2);
        fillAndStroke(isOutlineOnly ? 'transparent' : '#FFFFFF', outlineCol);
      }
      // Yellow star badge + toy figure
      ctx.beginPath();
      ctx.roundRect(-24, 16, 48, 18, 4);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#FACC15', outlineCol);
      if (!isOutlineOnly) {
        ctx.fillStyle = '#DC2626';
        ctx.textAlign = 'center';
        ctx.font = 'bold 9px sans-serif';
        ctx.fillText(
          objectId === 'th-med-pixar-anim' ? 'PIXAR 3D' : 'TOY STORY',
          0,
          28
        );
      }
      ctx.restore();
      return true;
    }

    case 'th-med-1984-commercial':
    case 'th-med-commercial-screen':
    case 'th-med-giant-screen':
    case 'th-med-hammer-smash': {
      const isSmash = objectId === 'th-med-hammer-smash';
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-44, -34, 88, 60, 4);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#334155', outlineCol);
      ctx.beginPath();
      ctx.roundRect(-38, -28, 76, 48, 3);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#64748B', outlineCol);
      if (isSmash) {
        // Shatter cracks
        ctx.strokeStyle = isOutlineOnly ? outlineCol : '#FACC15';
        ctx.lineWidth = 2.5;
        for (let a = 0; a < 6; a++) {
          const ang = (a / 6) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(0, -4);
          ctx.lineTo(Math.cos(ang) * 26, -4 + Math.sin(ang) * 18);
          ctx.stroke();
        }
        // Impact flash
        ctx.beginPath();
        ctx.arc(0, -4, 7 + Math.abs(pulse) * 4, 0, Math.PI * 2);
        fillAndStroke(isOutlineOnly ? 'transparent' : '#EF4444', outlineCol);
      } else {
        ctx.beginPath();
        ctx.arc(0, -6, 12, 0, Math.PI * 2);
        fillAndStroke(isOutlineOnly ? 'transparent' : '#94A3B8', outlineCol);
      }
      ctx.restore();
      return true;
    }

    case 'th-med-music-cds': {
      ctx.save();
      for (const dx of [-10, 10]) {
        ctx.save();
        ctx.translate(dx, 0);
        ctx.rotate(t * 2.5);
        ctx.beginPath();
        ctx.arc(0, 0, 22, 0, Math.PI * 2);
        fillAndStroke(isOutlineOnly ? 'transparent' : '#38BDF8', outlineCol);
        ctx.beginPath();
        ctx.arc(0, 0, 6, 0, Math.PI * 2);
        fillAndStroke(isOutlineOnly ? 'transparent' : '#0F172A', outlineCol);
        ctx.restore();
      }
      ctx.restore();
      return true;
    }

    case 'th-med-walkman': {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-22, -32, 44, 64, 5);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#2563EB', outlineCol);
      ctx.beginPath();
      ctx.roundRect(-14, -18, 28, 34, 3);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#CBD5E1', outlineCol);
      ctx.restore();
      return true;
    }

    case 'th-med-ipod-ad': {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-38, -32, 76, 64, 6);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#EC4899', outlineCol);
      // Silhouette dancer + white earbuds
      ctx.beginPath();
      ctx.arc(0, -14, 7, 0, Math.PI * 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#0F172A', outlineCol);
      ctx.beginPath();
      ctx.roundRect(-8, -5, 16, 26, 4);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#0F172A', outlineCol);
      // White headphones wire + iPod
      ctx.strokeStyle = isOutlineOnly ? outlineCol : '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.quadraticCurveTo(16, 0, 18, 12);
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(14, 8, 10, 16, 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#FFFFFF', outlineCol);
      ctx.restore();
      return true;
    }

    case 'th-med-iphone-launch':
    case 'th-med-jobs-keynote':
    case 'th-med-apple-ads': {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-44, -34, 88, 60, 5);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#0F172A', outlineCol);
      ctx.beginPath();
      ctx.roundRect(-22, -24, 44, 38, 4);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#38BDF8', outlineCol);
      if (!isOutlineOnly) {
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.font = 'bold 9px sans-serif';
        ctx.fillText(
          objectId === 'th-med-iphone-launch'
            ? 'iPhone'
            : objectId === 'th-med-apple-ads'
              ? 'THINK DIFF'
              : 'KEYNOTE',
          0,
          -2
        );
      }
      ctx.restore();
      return true;
    }

    // =========================================================================
    // 10. HISTORICAL / TIMELINE GRAPHICS (20)
    // =========================================================================
    case 'th-tl-1971':
    case 'th-tl-1976':
    case 'th-tl-1977':
    case 'th-tl-1978':
    case 'th-tl-1979':
    case 'th-tl-1980':
    case 'th-tl-1984':
    case 'th-tl-1985':
    case 'th-tl-1995':
    case 'th-tl-1996':
    case 'th-tl-1997':
    case 'th-tl-1998':
    case 'th-tl-2001':
    case 'th-tl-2007':
    case 'th-tl-2008':
    case 'th-tl-2011':
    case 'th-tl-2014':
    case 'th-tl-2016':
    case 'th-tl-2020':
    case 'th-tl-2026': {
      const year = objectId.replace('th-tl-', '');
      ctx.save();
      // Horizontal timeline bar
      ctx.strokeStyle = isOutlineOnly ? outlineCol : '#64748B';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-44, 18);
      ctx.lineTo(44, 18);
      ctx.stroke();
      // Active glowing milestone node
      ctx.beginPath();
      ctx.arc(0, 18, 7 + Math.abs(pulse) * 2, 0, Math.PI * 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#38BDF8', outlineCol);
      // Year badge pill
      ctx.beginPath();
      ctx.roundRect(-34, -22, 68, 30, 8);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#1E293B', outlineCol);
      if (!isOutlineOnly) {
        ctx.fillStyle = '#FACC15';
        ctx.textAlign = 'center';
        ctx.font = 'bold 16px sans-serif';
        ctx.fillText(year, 0, -2);
      }
      ctx.restore();
      return true;
    }

    // =========================================================================
    // 11. CONCEPTUAL / MOTION GRAPHICS ELEMENTS (20)
    // =========================================================================
    case 'th-con-company-growth':
    case 'th-con-rising-arrow':
    case 'th-con-comeback': {
      ctx.save();
      if (objectId === 'th-con-company-growth') {
        // Ascending bar chart + growth arrow
        const bars = [14, 24, 34, 46];
        for (let i = 0; i < 4; i++) {
          ctx.beginPath();
          ctx.roundRect(-32 + i * 16, 26 - bars[i], 11, bars[i], 2);
          fillAndStroke(isOutlineOnly ? 'transparent' : '#16A34A', outlineCol);
        }
        ctx.strokeStyle = isOutlineOnly ? outlineCol : '#FACC15';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(-34, 10);
        ctx.lineTo(28, -26 + pulse * 2);
        ctx.stroke();
      } else if (objectId === 'th-con-comeback') {
        // U-turn rebound phoenix arrow (dips down then rockets up)
        ctx.strokeStyle = isOutlineOnly ? outlineCol : '#38BDF8';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(-32, -8);
        ctx.quadraticCurveTo(-8, 34, 26, -22 + pulse * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(26, -22 + pulse * 2, 7, 0, Math.PI * 2);
        fillAndStroke(isOutlineOnly ? 'transparent' : '#22C55E', outlineCol);
      } else {
        ctx.translate(0, -Math.abs(pulse) * 4);
        ctx.beginPath();
        ctx.moveTo(-34, 24);
        ctx.lineTo(-8, 4);
        ctx.lineTo(4, 10);
        ctx.lineTo(26, -16);
        ctx.lineTo(14, -22);
        ctx.lineTo(36, -28);
        ctx.lineTo(34, -6);
        ctx.lineTo(26, -12);
        ctx.lineTo(6, 20);
        ctx.lineTo(-8, 12);
        ctx.lineTo(-28, 30);
        ctx.closePath();
        fillAndStroke(isOutlineOnly ? 'transparent' : '#22C55E', outlineCol);
      }
      ctx.restore();
      return true;
    }

    case 'th-con-falling-arrow':
    case 'th-con-collapse':
    case 'th-con-market-crash': {
      ctx.save();
      ctx.translate(0, Math.abs(pulse) * 4);
      ctx.beginPath();
      ctx.moveTo(-34, -24);
      ctx.lineTo(-8, -4);
      ctx.lineTo(4, -10);
      ctx.lineTo(26, 16);
      ctx.lineTo(34, 6);
      ctx.lineTo(36, 28);
      ctx.lineTo(14, 22);
      ctx.lineTo(22, 18);
      ctx.lineTo(2, -2);
      ctx.lineTo(-10, 4);
      ctx.closePath();
      fillAndStroke(isOutlineOnly ? 'transparent' : '#EF4444', outlineCol);
      ctx.restore();
      return true;
    }

    case 'th-con-logo-transform':
    case 'th-con-garage-to-park':
    case 'th-con-comp-evolution':
    case 'th-con-old-to-modern': {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-40, -18, 28, 36, 4);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#A8A29E', outlineCol);
      // Transition arrow
      ctx.beginPath();
      ctx.moveTo(-8, 0);
      ctx.lineTo(8, 0);
      ctx.lineTo(4, -5);
      ctx.moveTo(8, 0);
      ctx.lineTo(4, 5);
      ctx.strokeStyle = isOutlineOnly ? outlineCol : '#FACC15';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(12, -20, 30, 40, 6);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#38BDF8', outlineCol);
      ctx.restore();
      return true;
    }

    case 'th-con-money-flow':
    case 'th-con-invest-flow': {
      ctx.save();
      for (let i = 0; i < 3; i++) {
        const x = -28 + ((i * 26 + t * 24) % 64);
        ctx.beginPath();
        ctx.arc(x, Math.sin(t * 3 + i) * 8, 9, 0, Math.PI * 2);
        fillAndStroke(isOutlineOnly ? 'transparent' : '#22C55E', outlineCol);
        if (!isOutlineOnly) {
          ctx.fillStyle = '#FFFFFF';
          ctx.font = 'bold 10px sans-serif';
          ctx.fillText('$', x - 3, Math.sin(t * 3 + i) * 8 + 3.5);
        }
      }
      ctx.restore();
      return true;
    }

    case 'th-con-acquisition':
    case 'th-con-partnership': {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-36, -18, 32, 36, 6);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#3B82F6', outlineCol);
      ctx.beginPath();
      ctx.roundRect(4, -18, 32, 36, 6);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#A855F7', outlineCol);
      ctx.restore();
      return true;
    }

    case 'th-con-world-map':
    case 'th-con-us-map':
    case 'th-con-sv-map': {
      const col =
        objectId === 'th-con-sv-map'
          ? '#F59E0B'
          : objectId === 'th-con-us-map'
            ? '#2563EB'
            : '#0284C7';
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-44, -30, 88, 60, 8);
      fillAndStroke(isOutlineOnly ? 'transparent' : col, outlineCol);
      // Continents / Land silhouette
      ctx.beginPath();
      ctx.ellipse(-16, -4, 16, 12, 0.2, 0, Math.PI * 2);
      ctx.ellipse(16, 2, 18, 14, -0.2, 0, Math.PI * 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#22C55E', outlineCol);
      // Map pin
      ctx.beginPath();
      ctx.arc(0, -10 + pulse * 2, 5, 0, Math.PI * 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#EF4444', outlineCol);
      ctx.restore();
      return true;
    }

    case 'th-con-global-network':
    case 'th-con-digital-ecosystem':
    case 'th-con-ai-tech-bg': {
      ctx.save();
      if (objectId === 'th-con-ai-tech-bg') {
        // Neural glowing AI chip & orbital rings
        ctx.beginPath();
        ctx.roundRect(-18, -18, 36, 36, 8);
        fillAndStroke(isOutlineOnly ? 'transparent' : '#1E1B4B', outlineCol);
        ctx.strokeStyle = isOutlineOnly ? outlineCol : '#38BDF8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 0, 38, 16, t * 0.4, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(0, 0, 38, 16, -t * 0.4 + 1.2, 0, Math.PI * 2);
        ctx.stroke();
        if (!isOutlineOnly) {
          ctx.fillStyle = '#38BDF8';
          ctx.font = 'bold 13px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('AI', 0, 5);
        }
      } else if (objectId === 'th-con-digital-ecosystem') {
        // Connected device cluster around hub
        const cols = ['#22C55E', '#3B82F6', '#F59E0B', '#EC4899'];
        const pts = [[-26, -18], [26, -18], [-26, 18], [26, 18]];
        ctx.strokeStyle = isOutlineOnly ? outlineCol : '#94A3B8';
        ctx.lineWidth = 2;
        for (let i = 0; i < pts.length; i++) {
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(pts[i][0], pts[i][1]);
          ctx.stroke();
          ctx.beginPath();
          ctx.roundRect(pts[i][0] - 9, pts[i][1] - 9, 18, 18, 4);
          fillAndStroke(isOutlineOnly ? 'transparent' : cols[i], outlineCol);
        }
        ctx.beginPath();
        ctx.arc(0, 0, 12 + pulse, 0, Math.PI * 2);
        fillAndStroke(isOutlineOnly ? 'transparent' : '#0F172A', outlineCol);
      } else {
        const nodes = [
          [0, -24],
          [24, 0],
          [0, 24],
          [-24, 0],
        ];
        ctx.strokeStyle = isOutlineOnly ? outlineCol : '#38BDF8';
        ctx.lineWidth = 2;
        for (let i = 0; i < nodes.length; i++) {
          const [x1, y1] = nodes[i];
          const [x2, y2] = nodes[(i + 1) % nodes.length];
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }
        for (const [nx, ny] of nodes) {
          ctx.beginPath();
          ctx.arc(nx, ny, 7, 0, Math.PI * 2);
          fillAndStroke(isOutlineOnly ? 'transparent' : '#8B5CF6', outlineCol);
        }
        ctx.beginPath();
        ctx.arc(0, 0, 10 + pulse * 1.5, 0, Math.PI * 2);
        fillAndStroke(isOutlineOnly ? 'transparent' : '#06B6D4', outlineCol);
      }
      ctx.restore();
      return true;
    }

    // =========================================================================
    // 12. BACKGROUND / ENVIRONMENTAL ELEMENTS (20)
    // =========================================================================
    case 'th-bg-1970s-retro':
    case 'th-bg-vintage-room':
    case 'th-bg-garage-interior':
    case 'th-bg-wooden-bench':
    case 'th-bg-industrial-workshop':
    case 'th-bg-office-interior':
    case 'th-bg-dark-boardroom':
    case 'th-bg-wall-street':
    case 'th-bg-store-interior':
    case 'th-bg-apple-orchard':
    case 'th-bg-1980s-retro':
    case 'th-bg-1990s-tech':
    case 'th-bg-2000s-tech':
    case 'th-bg-modern-tech':
    case 'th-bg-apple-park-aerial':
    case 'th-bg-dark-dramatic':
    case 'th-bg-stock-market':
    case 'th-bg-product-launch':
    case 'th-bg-circuit':
    case 'th-bg-digital-network': {
      const palette: Record<string, [string, string, string]> = {
        'th-bg-1970s-retro': ['#D97706', '#F59E0B', '#FDE047'],
        'th-bg-vintage-room': ['#475569', '#64748B', '#CBD5E1'],
        'th-bg-garage-interior': ['#78350F', '#92400E', '#F59E0B'],
        'th-bg-wooden-bench': ['#92400E', '#B45309', '#FDE047'],
        'th-bg-industrial-workshop': ['#334155', '#475569', '#F97316'],
        'th-bg-office-interior': ['#1E3A8A', '#3B82F6', '#93C5FD'],
        'th-bg-dark-boardroom': ['#0F172A', '#1E293B', '#64748B'],
        'th-bg-wall-street': ['#14532D', '#16A34A', '#86EFAC'],
        'th-bg-store-interior': ['#0C4A6E', '#0EA5E9', '#E0F2FE'],
        'th-bg-apple-orchard': ['#15803D', '#22C55E', '#EF4444'],
        'th-bg-1980s-retro': ['#4C1D95', '#EC4899', '#22D3EE'],
        'th-bg-1990s-tech': ['#164E63', '#06B6D4', '#A5F3FC'],
        'th-bg-2000s-tech': ['#1E40AF', '#38BDF8', '#F8FAFC'],
        'th-bg-modern-tech': ['#0F172A', '#2563EB', '#38BDF8'],
        'th-bg-apple-park-aerial': ['#15803D', '#22C55E', '#E2E8F0'],
        'th-bg-dark-dramatic': ['#020617', '#0F172A', '#38BDF8'],
        'th-bg-stock-market': ['#052E16', '#22C55E', '#FACC15'],
        'th-bg-product-launch': ['#0F172A', '#1D4ED8', '#60A5FA'],
        'th-bg-circuit': ['#052E16', '#16A34A', '#FACC15'],
        'th-bg-digital-network': ['#082F49', '#0EA5E9', '#38BDF8'],
      };
      const [c1, c2, c3] = palette[objectId];
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-46, -34, 92, 68, 6);
      fillAndStroke(isOutlineOnly ? 'transparent' : c1, outlineCol);
      ctx.beginPath();
      ctx.roundRect(-46, 4, 92, 30, [0, 0, 6, 6]);
      fillAndStroke(isOutlineOnly ? 'transparent' : c2, outlineCol);
      // Perspective grid lines / accent nodes
      ctx.strokeStyle = isOutlineOnly ? outlineCol : c3;
      ctx.lineWidth = 1.5;
      for (let i = -30; i <= 30; i += 15) {
        ctx.beginPath();
        ctx.moveTo(i * 0.4, 4);
        ctx.lineTo(i * 1.4, 34);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(0, -14 + pulse * 2, 10, 0, Math.PI * 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : c3, outlineCol);
      ctx.restore();
      return true;
    }

    default:
      return false;
  }
}
