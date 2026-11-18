import { RenderParams } from './helpers';

/**
 * Renders 20 Ultra-High-Resolution Standalone Financial & Business Graphics
 * (Piggy Bank, Cash Stack, Gold Coins, Money Bag, Stock Charts, Wallet, Card, Bank, Safe Vault, Gold Bars, Calculator, Briefcase, Money Tree, Scale, Receipt, Jar, Target, Rocket, Diamond)
 */
export function renderFinanceBusinessObject(
  objectId: string,
  p: RenderParams
): boolean {
  const {
    ctx,
    t,
    mainStroke,
    primaryFill,
    isOutlineOnly,
    fillAndStroke,
  } = p;

  const outlineCol = mainStroke;

  switch (objectId) {
    case 'piggy-bank': {
      const drop = (t * 1.4) % 1;
      ctx.save();
      // Animated falling coin into slot
      ctx.beginPath();
      ctx.arc(0, -44 + drop * 24, 6.5, 0, Math.PI * 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#FACC15', outlineCol);
      ctx.fillStyle = isOutlineOnly ? outlineCol : '#854D0E';
      ctx.font = 'bold 8px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('$', 0, -41.5 + drop * 24);

      // Piggy ears & curly tail
      ctx.beginPath();
      ctx.moveTo(-18, -12);
      ctx.lineTo(-24, -26);
      ctx.lineTo(-8, -18);
      ctx.closePath();
      fillAndStroke(isOutlineOnly ? 'transparent' : '#F472B6', outlineCol);

      // Legs
      ctx.beginPath();
      ctx.roundRect(-20, 18, 9, 14, 3);
      ctx.roundRect(10, 18, 9, 14, 3);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#EC4899', outlineCol);

      // Body
      ctx.beginPath();
      ctx.ellipse(0, 4, 32, 23, 0, 0, Math.PI * 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#F472B6', outlineCol);

      // Snout
      ctx.beginPath();
      ctx.ellipse(31, 4, 7, 10, 0, 0, Math.PI * 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#FBCFE8', outlineCol);

      // Coin slot & eye
      ctx.fillStyle = outlineCol;
      ctx.fillRect(-8, -16, 16, 3);
      ctx.beginPath();
      ctx.arc(16, -4, 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return true;
    }

    case 'cash-stack': {
      const bob = Math.sin(t * 4) * 3;
      ctx.save();
      ctx.translate(0, bob);
      for (let i = 2; i >= 0; i--) {
        ctx.beginPath();
        ctx.roundRect(-34 + i * 3, -14 - i * 5, 68, 32, 4);
        fillAndStroke(isOutlineOnly ? 'transparent' : i === 0 ? '#16A34A' : '#22C55E', outlineCol);
      }
      // Cash strap band
      ctx.beginPath();
      ctx.rect(-8, -24, 16, 32);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#FEF08A', outlineCol);
      ctx.fillStyle = isOutlineOnly ? outlineCol : '#14532D';
      ctx.font = 'bold 16px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('$', 0, -3);
      ctx.restore();
      return true;
    }

    case 'gold-coins-stack': {
      const shine = Math.sin(t * 5) * 2;
      ctx.save();
      for (let c = 0; c < 5; c++) {
        ctx.beginPath();
        ctx.ellipse(-12, 24 - c * 9, 20, 7, 0, 0, Math.PI * 2);
        fillAndStroke(isOutlineOnly ? 'transparent' : '#EAB308', outlineCol);
      }
      for (let c = 0; c < 3; c++) {
        ctx.beginPath();
        ctx.ellipse(18, 24 - c * 9, 18, 6.5, 0, 0, Math.PI * 2);
        fillAndStroke(isOutlineOnly ? 'transparent' : '#FACC15', outlineCol);
      }
      // Front upright coin
      ctx.beginPath();
      ctx.arc(16, -8 + shine, 15, 0, Math.PI * 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#FDE047', outlineCol);
      ctx.fillStyle = isOutlineOnly ? outlineCol : '#854D0E';
      ctx.font = 'bold 16px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('$', 16, -2.5 + shine);
      ctx.restore();
      return true;
    }

    case 'money-bag': {
      const sway = Math.sin(t * 3.5) * 0.06;
      ctx.save();
      ctx.rotate(sway);
      // Tied top frill
      ctx.beginPath();
      ctx.moveTo(-12, -22);
      ctx.lineTo(-18, -36);
      ctx.lineTo(0, -32);
      ctx.lineTo(18, -36);
      ctx.lineTo(12, -22);
      ctx.closePath();
      fillAndStroke(isOutlineOnly ? 'transparent' : '#B45309', outlineCol);
      // Bulging sack body
      ctx.beginPath();
      ctx.ellipse(0, 8, 30, 32, 0, 0, Math.PI * 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#D97706', outlineCol);
      // Rope tie
      ctx.beginPath();
      ctx.roundRect(-14, -23, 28, 6, 3);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#EF4444', outlineCol);
      ctx.fillStyle = isOutlineOnly ? outlineCol : '#FEF08A';
      ctx.font = 'bold 26px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('$', 0, 17);
      ctx.restore();
      return true;
    }

    case 'stock-chart-up': {
      const pulse = Math.sin(t * 5) * 2;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-42, -34, 84, 68, 8);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#0F172A', outlineCol);
      // Bars
      const heights = [16, 24, 20, 34, 42];
      heights.forEach((h, i) => {
        ctx.beginPath();
        ctx.roundRect(-32 + i * 14, 24 - h, 9, h, 2);
        fillAndStroke(isOutlineOnly ? 'transparent' : '#22C55E', outlineCol);
      });
      // Upward Arrow
      ctx.strokeStyle = isOutlineOnly ? outlineCol : '#4ADE80';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-32, 16);
      ctx.lineTo(-6, -2);
      ctx.lineTo(8, 4);
      ctx.lineTo(32, -24 + pulse);
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'stock-chart-down': {
      const pulse = Math.sin(t * 5) * 2;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-42, -34, 84, 68, 8);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#0F172A', outlineCol);
      const heights = [40, 32, 26, 18, 12];
      heights.forEach((h, i) => {
        ctx.beginPath();
        ctx.roundRect(-32 + i * 14, 24 - h, 9, h, 2);
        fillAndStroke(isOutlineOnly ? 'transparent' : '#EF4444', outlineCol);
      });
      ctx.strokeStyle = isOutlineOnly ? outlineCol : '#F87171';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-32, -22);
      ctx.lineTo(-4, -4);
      ctx.lineTo(10, -8);
      ctx.lineTo(32, 18 + pulse);
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'leather-wallet': {
      const cashPeek = Math.sin(t * 3.5) * 3;
      ctx.save();
      // Peeking dollar bills
      ctx.beginPath();
      ctx.roundRect(-24, -28 - cashPeek, 44, 22, 3);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#22C55E', outlineCol);
      // Main Wallet Body
      ctx.beginPath();
      ctx.roundRect(-34, -14, 68, 44, 7);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#92400E', outlineCol);
      // Clasp
      ctx.beginPath();
      ctx.roundRect(14, 0, 22, 16, 4);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#B45309', outlineCol);
      ctx.beginPath();
      ctx.arc(20, 8, 3.2, 0, Math.PI * 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#FACC15', outlineCol);
      ctx.restore();
      return true;
    }

    case 'finance-credit-card': {
      const tilt = Math.sin(t * 3) * 0.08;
      ctx.save();
      ctx.rotate(tilt);
      ctx.beginPath();
      ctx.roundRect(-38, -24, 76, 48, 7);
      fillAndStroke(isOutlineOnly ? 'transparent' : primaryFill === '#F8FAFC' ? '#2563EB' : primaryFill, outlineCol);
      // Magnetic / Gold EMV Chip
      ctx.beginPath();
      ctx.roundRect(-28, -8, 14, 11, 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#FACC15', outlineCol);
      ctx.fillStyle = isOutlineOnly ? outlineCol : '#FFFFFF';
      ctx.fillRect(-28, 12, 46, 4);
      ctx.restore();
      return true;
    }

    case 'bank-building': {
      ctx.save();
      // Roof pediment
      ctx.beginPath();
      ctx.moveTo(-42, -14);
      ctx.lineTo(0, -40);
      ctx.lineTo(42, -14);
      ctx.closePath();
      fillAndStroke(isOutlineOnly ? 'transparent' : '#E2E8F0', outlineCol);
      // Base steps
      ctx.beginPath();
      ctx.roundRect(-42, 26, 84, 10, 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#94A3B8', outlineCol);
      // Pillars
      for (const px of [-28, -10, 10, 28]) {
        ctx.beginPath();
        ctx.roundRect(px - 5, -14, 10, 40, 2);
        fillAndStroke(isOutlineOnly ? 'transparent' : '#CBD5E1', outlineCol);
      }
      ctx.fillStyle = isOutlineOnly ? outlineCol : '#16A34A';
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('$', 0, -20);
      ctx.restore();
      return true;
    }

    case 'safe-vault': {
      const spin = t * 1.8;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-34, -34, 68, 68, 8);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#475569', outlineCol);
      ctx.beginPath();
      ctx.roundRect(-26, -26, 52, 52, 5);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#64748B', outlineCol);
      // Wheel dial
      ctx.save();
      ctx.rotate(spin);
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#FACC15', outlineCol);
      ctx.strokeStyle = outlineCol;
      ctx.lineWidth = 2.5;
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * 13, Math.sin(a) * 13);
        ctx.stroke();
      }
      ctx.restore();
      ctx.restore();
      return true;
    }

    case 'gold-bars': {
      const glint = Math.sin(t * 5) * 0.4 + 0.6;
      ctx.save();
      const drawBar = (bx: number, by: number) => {
        ctx.beginPath();
        ctx.moveTo(bx - 22, by + 10);
        ctx.lineTo(bx - 15, by - 10);
        ctx.lineTo(bx + 15, by - 10);
        ctx.lineTo(bx + 22, by + 10);
        ctx.closePath();
        fillAndStroke(isOutlineOnly ? 'transparent' : '#FACC15', outlineCol);
      };
      drawBar(-16, 16);
      drawBar(16, 16);
      drawBar(0, -4);
      if (!isOutlineOnly) {
        ctx.fillStyle = `rgba(255,255,255,${glint * 0.7})`;
        ctx.beginPath();
        ctx.arc(0, -18, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      return true;
    }

    case 'finance-calculator': {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-26, -38, 52, 76, 7);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#1E293B', outlineCol);
      ctx.beginPath();
      ctx.roundRect(-19, -30, 38, 16, 3);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#86EFAC', outlineCol);
      ctx.fillStyle = outlineCol;
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'right';
      ctx.fillText('$999', 15, -19);
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          ctx.beginPath();
          ctx.roundRect(-18 + c * 13, -6 + r * 13, 10, 10, 2);
          fillAndStroke(isOutlineOnly ? 'transparent' : r === 2 && c === 2 ? '#F59E0B' : '#94A3B8', outlineCol);
        }
      }
      ctx.restore();
      return true;
    }

    case 'business-briefcase': {
      ctx.save();
      // Handle
      ctx.strokeStyle = outlineCol;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(-14, -34, 28, 14, 5);
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(-36, -22, 72, 50, 7);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#78350F', outlineCol);
      ctx.beginPath();
      ctx.roundRect(-8, -4, 16, 10, 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#FACC15', outlineCol);
      ctx.restore();
      return true;
    }

    case 'money-tree': {
      const sway = Math.sin(t * 3) * 3;
      ctx.save();
      // Flower pot
      ctx.beginPath();
      ctx.moveTo(-18, 12);
      ctx.lineTo(18, 12);
      ctx.lineTo(13, 38);
      ctx.lineTo(-13, 38);
      ctx.closePath();
      fillAndStroke(isOutlineOnly ? 'transparent' : '#B45309', outlineCol);
      // Stem
      ctx.strokeStyle = isOutlineOnly ? outlineCol : '#15803D';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 12);
      ctx.quadraticCurveTo(sway, -8, 0, -26);
      ctx.stroke();
      // Gold coin leaves
      for (const [cx, cy] of [[-18, -14], [18, -16], [0, -34]]) {
        ctx.beginPath();
        ctx.arc(cx + sway * 0.4, cy, 11, 0, Math.PI * 2);
        fillAndStroke(isOutlineOnly ? 'transparent' : '#FACC15', outlineCol);
        ctx.fillStyle = isOutlineOnly ? outlineCol : '#854D0E';
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('$', cx + sway * 0.4, cy + 4);
      }
      ctx.restore();
      return true;
    }

    case 'profit-scale': {
      const tilt = Math.sin(t * 2.5) * 0.22;
      ctx.save();
      ctx.strokeStyle = outlineCol;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, -28);
      ctx.lineTo(0, 34);
      ctx.moveTo(-22, 34);
      ctx.lineTo(22, 34);
      ctx.stroke();
      ctx.save();
      ctx.translate(0, -24);
      ctx.rotate(tilt);
      ctx.beginPath();
      ctx.moveTo(-34, 0);
      ctx.lineTo(34, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-34, 18, 10, 0, Math.PI);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#22C55E', outlineCol);
      ctx.beginPath();
      ctx.arc(34, 18, 10, 0, Math.PI);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#EF4444', outlineCol);
      ctx.restore();
      ctx.restore();
      return true;
    }

    case 'tax-receipt': {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-24, -36, 48, 72, 3);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#F8FAFC', outlineCol);
      ctx.fillStyle = isOutlineOnly ? outlineCol : '#0F172A';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('INVOICE', 0, -20);
      ctx.fillStyle = isOutlineOnly ? outlineCol : '#16A34A';
      ctx.font = 'bold 16px sans-serif';
      ctx.fillText('$ PAID', 0, 12);
      ctx.restore();
      return true;
    }

    case 'savings-jar': {
      const level = 12 + ((Math.sin(t * 2.5) + 1) * 0.5) * 14;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-24, -22, 48, 58, 10);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#E0F2FE', outlineCol);
      ctx.beginPath();
      ctx.roundRect(-18, -32, 36, 10, 3);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#94A3B8', outlineCol);
      // Stacked coins inside jar
      ctx.beginPath();
      ctx.roundRect(-20, 32 - level, 40, level, 6);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#FACC15', outlineCol);
      ctx.restore();
      return true;
    }

    case 'financial-target': {
      ctx.save();
      for (const [r, col] of [[34, '#EF4444'], [23, '#FFFFFF'], [12, '#EF4444']] as const) {
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        fillAndStroke(isOutlineOnly ? 'transparent' : col, outlineCol);
      }
      ctx.fillStyle = isOutlineOnly ? outlineCol : '#FACC15';
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('$', 0, 5);
      ctx.restore();
      return true;
    }

    case 'compound-rocket': {
      const hover = Math.sin(t * 8) * 3;
      ctx.save();
      ctx.translate(0, hover);
      ctx.beginPath();
      ctx.moveTo(0, -42);
      ctx.quadraticCurveTo(22, -12, 16, 22);
      ctx.lineTo(-16, 22);
      ctx.quadraticCurveTo(-22, -12, 0, -42);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#16A34A', outlineCol);
      ctx.fillStyle = isOutlineOnly ? outlineCol : '#FACC15';
      ctx.font = 'bold 18px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('$', 0, 2);
      // Exhaust flame
      ctx.beginPath();
      ctx.moveTo(-10, 22);
      ctx.lineTo(0, 40 + Math.sin(t * 20) * 5);
      ctx.lineTo(10, 22);
      ctx.closePath();
      fillAndStroke(isOutlineOnly ? 'transparent' : '#F97316', outlineCol);
      ctx.restore();
      return true;
    }

    case 'wealth-diamond': {
      const pulse = 1 + Math.sin(t * 4) * 0.05;
      ctx.save();
      ctx.scale(pulse, pulse);
      ctx.beginPath();
      ctx.moveTo(-22, -22);
      ctx.lineTo(22, -22);
      ctx.lineTo(36, -4);
      ctx.lineTo(0, 34);
      ctx.lineTo(-36, -4);
      ctx.closePath();
      fillAndStroke(isOutlineOnly ? 'transparent' : '#38BDF8', outlineCol);
      ctx.strokeStyle = outlineCol;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-36, -4);
      ctx.lineTo(36, -4);
      ctx.moveTo(-22, -22);
      ctx.lineTo(-12, -4);
      ctx.lineTo(0, 34);
      ctx.lineTo(12, -4);
      ctx.lineTo(22, -22);
      ctx.stroke();
      ctx.restore();
      return true;
    }

    default:
      return false;
  }
}
