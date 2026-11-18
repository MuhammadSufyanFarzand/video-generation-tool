import { RenderParams } from './helpers';

/**
 * Renders 70 Visual Assets:
 * - Category 3: 26 Computers / Hardware
 * - Category 4: 14 Apple Products / Devices
 * - Category 5: 30 Personal Objects / Props
 */
export function renderTechHistoryHardwareProducts(
  objectId: string,
  p: RenderParams
): boolean {
  const { ctx, t, mainStroke, primaryFill, isOutlineOnly, fillAndStroke } = p;
  const outlineCol = mainStroke;
  const pulse = Math.sin(t * 4);

  switch (objectId) {
    // =========================================================================
    // 3. COMPUTERS / HARDWARE (26)
    // =========================================================================
    case 'th-hw-mainframe': {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-42, -32, 84, 66, 5);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#475569', outlineCol);
      for (const rx of [-22, 22]) {
        ctx.beginPath();
        ctx.arc(rx, -12, 11, 0, Math.PI * 2);
        fillAndStroke(isOutlineOnly ? 'transparent' : '#E2E8F0', outlineCol);
        ctx.save();
        ctx.translate(rx, -12);
        ctx.rotate(t * 3 * (rx < 0 ? 1 : -1));
        ctx.strokeStyle = outlineCol;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-7, 0);
        ctx.lineTo(7, 0);
        ctx.stroke();
        ctx.restore();
      }
      // Blinking indicator lights
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = isOutlineOnly ? outlineCol : (Math.floor(t * 5 + i) % 2 === 0 ? '#22C55E' : '#EF4444');
        ctx.beginPath();
        ctx.arc(-28 + i * 11, 16, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      return true;
    }

    case 'th-hw-vintage-desktop':
    case 'th-hw-crt-monitor':
    case 'th-hw-vintage-monitor': {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-34, -32, 68, 52, 6);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#D6D3D1', outlineCol);
      ctx.beginPath();
      ctx.roundRect(-26, -24, 52, 34, 4);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#0F172A', outlineCol);
      if (!isOutlineOnly) {
        ctx.fillStyle = '#22C55E';
        ctx.font = 'bold 10px monospace';
        ctx.fillText('>_ OK', -18, -6);
      }
      if (objectId === 'th-hw-vintage-desktop') {
        ctx.beginPath();
        ctx.roundRect(-38, 22, 76, 14, 3);
        fillAndStroke(isOutlineOnly ? 'transparent' : '#A8A29E', outlineCol);
      } else {
        ctx.beginPath();
        ctx.roundRect(-16, 20, 32, 10, 2);
        fillAndStroke(isOutlineOnly ? 'transparent' : '#A8A29E', outlineCol);
      }
      ctx.restore();
      return true;
    }

    case 'th-hw-keyboard': {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-42, -16, 84, 34, 5);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#CBD5E1', outlineCol);
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 8; c++) {
          ctx.beginPath();
          ctx.roundRect(-36 + c * 9.2, -10 + r * 8, 7, 6, 1);
          fillAndStroke(isOutlineOnly ? 'transparent' : '#F8FAFC', outlineCol);
        }
      }
      ctx.restore();
      return true;
    }

    case 'th-hw-mouse': {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-18, -26, 36, 52, 16);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#E2E8F0', outlineCol);
      ctx.strokeStyle = outlineCol;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -26);
      ctx.lineTo(0, -4);
      ctx.moveTo(-18, -4);
      ctx.lineTo(18, -4);
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'th-hw-circuit-board': {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-38, -30, 76, 60, 5);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#15803D', outlineCol);
      ctx.strokeStyle = isOutlineOnly ? outlineCol : '#FACC15';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-28, -14);
      ctx.lineTo(-6, -14);
      ctx.lineTo(6, 0);
      ctx.lineTo(28, 0);
      ctx.moveTo(-28, 12);
      ctx.lineTo(24, 12);
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(-12, -12, 22, 22, 3);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#1E293B', outlineCol);
      ctx.restore();
      return true;
    }

    case 'th-hw-motherboard': {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-36, -34, 72, 68, 5);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#064E3B', outlineCol);
      // CPU socket + RAM DIMM slots + PCIe slots
      ctx.beginPath();
      ctx.roundRect(-24, -22, 24, 24, 3);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#CBD5E1', outlineCol);
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.roundRect(8 + i * 6, -24, 4, 28, 1);
        fillAndStroke(isOutlineOnly ? 'transparent' : '#38BDF8', outlineCol);
      }
      for (let r = 0; r < 2; r++) {
        ctx.beginPath();
        ctx.roundRect(-24, 12 + r * 9, 50, 5, 1);
        fillAndStroke(isOutlineOnly ? 'transparent' : '#FACC15', outlineCol);
      }
      ctx.restore();
      return true;
    }

    case 'th-hw-components': {
      ctx.save();
      // Capacitor, Resistor & LED Trio
      ctx.beginPath();
      ctx.roundRect(-30, -14, 14, 24, 3);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#2563EB', outlineCol);
      ctx.beginPath();
      ctx.roundRect(-8, -8, 22, 12, 5);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#F59E0B', outlineCol);
      ctx.beginPath();
      ctx.arc(26, -6, 9, 0, Math.PI * 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#EF4444', outlineCol);
      ctx.strokeStyle = outlineCol;
      ctx.lineWidth = 2.5;
      for (const lx of [-23, 3, 26]) {
        ctx.beginPath();
        ctx.moveTo(lx, 10);
        ctx.lineTo(lx, 28);
        ctx.stroke();
      }
      ctx.restore();
      return true;
    }

    case 'th-hw-microchips':
    case 'th-hw-processor':
    case 'th-prod-apple-silicon': {
      ctx.save();
      ctx.scale(1 + pulse * 0.03, 1 + pulse * 0.03);
      // Pins
      ctx.strokeStyle = isOutlineOnly ? outlineCol : '#FACC15';
      ctx.lineWidth = 2.6;
      for (let i = -20; i <= 20; i += 8) {
        ctx.beginPath();
        ctx.moveTo(i, -34);
        ctx.lineTo(i, 34);
        ctx.moveTo(-34, i);
        ctx.lineTo(34, i);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.roundRect(-24, -24, 48, 48, 6);
      fillAndStroke(
        isOutlineOnly ? 'transparent' : objectId === 'th-prod-apple-silicon' ? '#3B0764' : '#1E293B',
        outlineCol
      );
      ctx.fillStyle = isOutlineOnly ? outlineCol : '#F8FAFC';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(objectId === 'th-prod-apple-silicon' ? 'M-CHIP' : 'CPU', 0, 4);
      ctx.restore();
      return true;
    }

    case 'th-hw-transistors': {
      ctx.save();
      for (const tx of [-18, 18]) {
        ctx.strokeStyle = outlineCol;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(tx - 6, 4);
        ctx.lineTo(tx - 6, 28);
        ctx.moveTo(tx, 4);
        ctx.lineTo(tx, 28);
        ctx.moveTo(tx + 6, 4);
        ctx.lineTo(tx + 6, 28);
        ctx.stroke();
        ctx.beginPath();
        ctx.roundRect(tx - 10, -20, 20, 24, 5);
        fillAndStroke(isOutlineOnly ? 'transparent' : '#334155', outlineCol);
      }
      ctx.restore();
      return true;
    }

    case 'th-hw-apple-1': {
      // Bare Wooden Kit Frame Apple I Hardware
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-40, -24, 80, 52, 4);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#78350F', outlineCol);
      ctx.beginPath();
      ctx.roundRect(-32, -18, 64, 24, 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#15803D', outlineCol);
      ctx.beginPath();
      ctx.roundRect(-32, 10, 64, 12, 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#94A3B8', outlineCol);
      ctx.restore();
      return true;
    }

    case 'th-prod-apple-1': {
      // Complete Wooden-Cased Apple I Product w/ CRT Screen
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-30, -36, 60, 38, 5);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#92400E', outlineCol);
      ctx.beginPath();
      ctx.roundRect(-22, -30, 44, 26, 3);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#052E16', outlineCol);
      if (!isOutlineOnly) {
        ctx.fillStyle = '#4ADE80';
        ctx.font = 'bold 9px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('APPLE I', 0, -14);
      }
      ctx.beginPath();
      ctx.roundRect(-38, 6, 76, 24, 4);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#B45309', outlineCol);
      ctx.restore();
      return true;
    }

    case 'th-hw-apple-2': {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-34, -34, 68, 36, 4);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#E7E5E4', outlineCol);
      ctx.beginPath();
      ctx.roundRect(-26, -28, 52, 24, 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#0F172A', outlineCol);
      ctx.beginPath();
      ctx.roundRect(-38, 6, 76, 26, 4);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#D6D3D1', outlineCol);
      ctx.restore();
      return true;
    }

    case 'th-prod-apple-2': {
      // Studio Apple II Complete Unit with Disk II drives & rainbow stripe
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-32, -36, 64, 34, 5);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#F5F5F4', outlineCol);
      ctx.beginPath();
      ctx.roundRect(-24, -30, 48, 22, 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#052E16', outlineCol);
      ctx.beginPath();
      ctx.roundRect(-38, 0, 76, 12, 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#D6D3D1', outlineCol);
      ctx.beginPath();
      ctx.roundRect(-38, 14, 76, 20, 3);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#E7E5E4', outlineCol);
      if (!isOutlineOnly) {
        ctx.fillStyle = '#EF4444';
        ctx.fillRect(-32, 18, 6, 6);
        ctx.fillStyle = '#22C55E';
        ctx.fillRect(-26, 18, 6, 6);
      }
      ctx.restore();
      return true;
    }

    case 'th-hw-apple-lisa': {
      // Apple Lisa Hardware with Dual Twiggy 5.25" Drives
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-36, -34, 72, 56, 5);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#D6D3D1', outlineCol);
      ctx.beginPath();
      ctx.roundRect(-28, -26, 32, 28, 3);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#1E293B', outlineCol);
      for (const dy of [-20, -6]) {
        ctx.beginPath();
        ctx.roundRect(10, dy, 20, 8, 1);
        fillAndStroke(isOutlineOnly ? 'transparent' : '#475569', outlineCol);
      }
      ctx.beginPath();
      ctx.roundRect(-38, 22, 76, 12, 3);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#A8A29E', outlineCol);
      ctx.restore();
      return true;
    }

    case 'th-prod-apple-lisa': {
      // Apple Lisa Product Showcase w/ Desktop GUI
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-34, -34, 68, 56, 6);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#E7E5E4', outlineCol);
      ctx.beginPath();
      ctx.roundRect(-26, -26, 36, 30, 3);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#38BDF8', outlineCol);
      if (!isOutlineOnly) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(-20, -20, 16, 14);
      }
      ctx.beginPath();
      ctx.roundRect(14, -18, 14, 16, 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#64748B', outlineCol);
      ctx.restore();
      return true;
    }

    case 'th-hw-mac-128k': {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-28, -36, 56, 72, 6);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#E7E5E4', outlineCol);
      ctx.beginPath();
      ctx.roundRect(-20, -28, 40, 28, 3);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#1E293B', outlineCol);
      if (!isOutlineOnly) {
        ctx.fillStyle = '#38BDF8';
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('hello', 0, -10);
      }
      ctx.fillStyle = outlineCol;
      ctx.fillRect(4, 10, 16, 3);
      ctx.restore();
      return true;
    }

    case 'th-prod-macintosh': {
      // Macintosh Classic Product Showcase with Keyboard & Mouse
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-26, -38, 52, 60, 6);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#F5F5F4', outlineCol);
      ctx.beginPath();
      ctx.roundRect(-18, -30, 36, 26, 3);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#F8FAFC', outlineCol);
      if (!isOutlineOnly) {
        ctx.fillStyle = '#0F172A';
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(':)', 0, -13);
      }
      ctx.beginPath();
      ctx.roundRect(-34, 24, 52, 10, 3);
      ctx.roundRect(22, 24, 12, 10, 3);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#D6D3D1', outlineCol);
      ctx.restore();
      return true;
    }

    case 'th-hw-next-computer': {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-28, -28, 56, 56, 4);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#0F172A', outlineCol);
      ctx.fillStyle = isOutlineOnly ? outlineCol : '#22C55E';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('NeXT', 0, 4);
      ctx.restore();
      return true;
    }

    case 'th-hw-imac-g3': {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-32, -32, 64, 60, 18);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#06B6D4', outlineCol);
      ctx.beginPath();
      ctx.roundRect(-22, -22, 44, 34, 8);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#F8FAFC', outlineCol);
      ctx.beginPath();
      ctx.roundRect(-18, -18, 36, 26, 5);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#0EA5E9', outlineCol);
      ctx.restore();
      return true;
    }

    case 'th-prod-imac-g3': {
      // Iconic Candy Tangerine / Bondi iMac G3 w/ Round Puck Mouse
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-30, -36, 60, 54, 18);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#F97316', outlineCol);
      ctx.beginPath();
      ctx.roundRect(-20, -26, 40, 30, 7);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#38BDF8', outlineCol);
      ctx.beginPath();
      ctx.roundRect(-34, 22, 46, 10, 3);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#FB923C', outlineCol);
      ctx.beginPath();
      ctx.arc(24, 26, 7, 0, Math.PI * 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#F97316', outlineCol);
      ctx.restore();
      return true;
    }

    case 'th-hw-modern-imac':
    case 'th-hw-mac-desktop':
    case 'th-prod-modern-mac':
    case 'th-hw-color-display': {
      const screenCol =
        objectId === 'th-hw-color-display'
          ? '#EC4899'
          : objectId === 'th-prod-modern-mac'
            ? '#8B5CF6'
            : objectId === 'th-hw-mac-desktop'
              ? '#22C55E'
              : '#38BDF8';
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-40, -32, 80, 48, 5);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#E2E8F0', outlineCol);
      ctx.beginPath();
      ctx.roundRect(-35, -27, 70, 38, 3);
      fillAndStroke(isOutlineOnly ? 'transparent' : screenCol, outlineCol);
      ctx.beginPath();
      ctx.roundRect(-10, 16, 20, 14, 2);
      ctx.roundRect(-20, 28, 40, 5, 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#94A3B8', outlineCol);
      ctx.restore();
      return true;
    }

    case 'th-hw-macbook': {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-34, -28, 68, 42, 4);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#1E293B', outlineCol);
      ctx.beginPath();
      ctx.roundRect(-30, -24, 60, 34, 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#38BDF8', outlineCol);
      ctx.beginPath();
      ctx.roundRect(-42, 14, 84, 8, 3);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#CBD5E1', outlineCol);
      ctx.restore();
      return true;
    }

    case 'th-prod-macbook': {
      // MacBook Pro Showcase with glowing Apple Wallpaper
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-36, -30, 72, 44, 5);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#0F172A', outlineCol);
      ctx.beginPath();
      ctx.roundRect(-31, -25, 62, 34, 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#6366F1', outlineCol);
      ctx.beginPath();
      ctx.roundRect(-44, 14, 88, 9, 4);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#94A3B8', outlineCol);
      ctx.restore();
      return true;
    }

    case 'th-hw-casing': {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-22, -36, 44, 72, 5);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#475569', outlineCol);
      ctx.beginPath();
      ctx.roundRect(-14, -26, 28, 10, 2);
      ctx.roundRect(-14, -10, 28, 10, 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#94A3B8', outlineCol);
      ctx.beginPath();
      ctx.arc(0, 18, 4, 0, Math.PI * 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#22C55E', outlineCol);
      ctx.restore();
      return true;
    }

    case 'th-hw-power-supply': {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-32, -26, 64, 52, 5);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#334155', outlineCol);
      ctx.beginPath();
      ctx.arc(-6, 0, 16, 0, Math.PI * 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#94A3B8', outlineCol);
      // Colored ATX cables coming out
      for (const [cy, cc] of [[-12, '#EF4444'], [0, '#FACC15'], [12, '#F97316']] as const) {
        ctx.strokeStyle = isOutlineOnly ? outlineCol : cc;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(32, cy);
        ctx.lineTo(44, cy);
        ctx.stroke();
      }
      ctx.restore();
      return true;
    }

    case 'th-hw-floppy-disk': {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-28, -28, 56, 56, 4);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#2563EB', outlineCol);
      ctx.beginPath();
      ctx.roundRect(-16, -28, 32, 20, 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#CBD5E1', outlineCol);
      ctx.beginPath();
      ctx.roundRect(-18, 2, 36, 22, 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#F8FAFC', outlineCol);
      ctx.restore();
      return true;
    }

    case 'th-hw-disk-drive': {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-38, -20, 76, 40, 4);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#D6D3D1', outlineCol);
      ctx.beginPath();
      ctx.roundRect(-26, -4, 52, 8, 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#0F172A', outlineCol);
      ctx.beginPath();
      ctx.arc(26, -11, 3, 0, Math.PI * 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#EF4444', outlineCol);
      ctx.restore();
      return true;
    }

    // =========================================================================
    // 4. APPLE PRODUCTS / DEVICES (remaining unique products)
    // =========================================================================
    case 'th-prod-ipod-classic': {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-20, -34, 40, 68, 7);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#F8FAFC', outlineCol);
      ctx.beginPath();
      ctx.roundRect(-15, -28, 30, 22, 3);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#38BDF8', outlineCol);
      // Click wheel
      ctx.beginPath();
      ctx.arc(0, 14, 14, 0, Math.PI * 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#CBD5E1', outlineCol);
      ctx.beginPath();
      ctx.arc(0, 14, 5, 0, Math.PI * 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#F8FAFC', outlineCol);
      ctx.restore();
      return true;
    }

    case 'th-prod-iphone-1':
    case 'th-prod-modern-iphone': {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-20, -36, 40, 72, 7);
      fillAndStroke(
        isOutlineOnly ? 'transparent' : objectId === 'th-prod-iphone-1' ? '#475569' : '#1E293B',
        outlineCol
      );
      ctx.beginPath();
      ctx.roundRect(-16, -29, 32, objectId === 'th-prod-iphone-1' ? 50 : 58, 4);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#38BDF8', outlineCol);
      if (objectId === 'th-prod-iphone-1') {
        ctx.beginPath();
        ctx.arc(0, 28, 3.5, 0, Math.PI * 2);
        fillAndStroke(isOutlineOnly ? 'transparent' : '#0F172A', outlineCol);
      } else {
        ctx.fillStyle = outlineCol;
        ctx.beginPath();
        ctx.roundRect(-7, -27, 14, 4, 2);
        ctx.fill();
      }
      ctx.restore();
      return true;
    }

    case 'th-prod-apple-watch': {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-12, -38, 24, 76, 5);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#334155', outlineCol);
      ctx.beginPath();
      ctx.roundRect(-18, -20, 36, 40, 8);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#0F172A', outlineCol);
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 1.6);
      ctx.strokeStyle = isOutlineOnly ? outlineCol : '#22C55E';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'th-prod-airpods': {
      ctx.save();
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.translate(side * 14, Math.sin(t * 3 + side) * 2);
        ctx.beginPath();
        ctx.roundRect(-3, -6, 6, 30, 3);
        fillAndStroke(isOutlineOnly ? 'transparent' : '#F8FAFC', outlineCol);
        ctx.beginPath();
        ctx.ellipse(side * 3, -10, 9, 8, 0, 0, Math.PI * 2);
        fillAndStroke(isOutlineOnly ? 'transparent' : '#FFFFFF', outlineCol);
        ctx.restore();
      }
      ctx.restore();
      return true;
    }

    case 'th-prod-ecosystem': {
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, 28, 0, Math.PI * 2);
      ctx.strokeStyle = isOutlineOnly ? outlineCol : '#38BDF8';
      ctx.setLineDash([4, 4]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.roundRect(-14, -12, 28, 22, 3);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#3B82F6', outlineCol);
      for (let i = 0; i < 4; i++) {
        const a = t * 1.2 + (i * Math.PI) / 2;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * 28, Math.sin(a) * 28, 7, 0, Math.PI * 2);
        fillAndStroke(isOutlineOnly ? 'transparent' : '#22C55E', outlineCol);
      }
      ctx.restore();
      return true;
    }

    // =========================================================================
    // 5. PERSONAL OBJECTS / PROPS (30)
    // =========================================================================
    case 'th-prop-vw-van': {
      ctx.save();
      ctx.translate(0, Math.sin(t * 10) * 1.2);
      ctx.beginPath();
      ctx.roundRect(-40, -24, 80, 40, 10);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#F97316', outlineCol);
      ctx.beginPath();
      ctx.roundRect(-34, -18, 68, 16, 4);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#BAE6FD', outlineCol);
      for (const wx of [-22, 22]) {
        ctx.beginPath();
        ctx.arc(wx, 18, 10, 0, Math.PI * 2);
        fillAndStroke(isOutlineOnly ? 'transparent' : '#0F172A', outlineCol);
      }
      ctx.restore();
      return true;
    }

    case 'th-prop-hp-calc': {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-22, -34, 44, 68, 5);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#334155', outlineCol);
      ctx.beginPath();
      ctx.roundRect(-16, -27, 32, 14, 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#86EFAC', outlineCol);
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          ctx.beginPath();
          ctx.roundRect(-15 + c * 11, -6 + r * 11, 8, 8, 1.5);
          fillAndStroke(isOutlineOnly ? 'transparent' : '#CBD5E1', outlineCol);
        }
      }
      ctx.restore();
      return true;
    }

    case 'th-prop-apple-fruit': {
      ctx.save();
      ctx.beginPath();
      ctx.arc(-8, 4, 18, 0, Math.PI * 2);
      ctx.arc(8, 4, 18, 0, Math.PI * 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#EF4444', outlineCol);
      ctx.strokeStyle = isOutlineOnly ? outlineCol : '#78350F';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.lineTo(2, -24);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(10, -18, 9, 4.5, -0.4, 0, Math.PI * 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#22C55E', outlineCol);
      ctx.restore();
      return true;
    }

    case 'th-prop-apple-tree': {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-7, 2, 14, 34, 3);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#78350F', outlineCol);
      ctx.beginPath();
      ctx.arc(0, -14, 26, 0, Math.PI * 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#22C55E', outlineCol);
      for (const [ax, ay] of [[-12, -16], [10, -20], [4, -4]]) {
        ctx.beginPath();
        ctx.arc(ax, ay, 4.5, 0, Math.PI * 2);
        fillAndStroke(isOutlineOnly ? 'transparent' : '#EF4444', outlineCol);
      }
      ctx.restore();
      return true;
    }

    case 'th-prop-apple-basket': {
      ctx.save();
      for (const [ax, ay] of [[-12, -10], [0, -14], [12, -10]]) {
        ctx.beginPath();
        ctx.arc(ax, ay, 9, 0, Math.PI * 2);
        fillAndStroke(isOutlineOnly ? 'transparent' : '#EF4444', outlineCol);
      }
      ctx.beginPath();
      ctx.moveTo(-26, -4);
      ctx.lineTo(26, -4);
      ctx.lineTo(18, 24);
      ctx.lineTo(-18, 24);
      ctx.closePath();
      fillAndStroke(isOutlineOnly ? 'transparent' : '#D97706', outlineCol);
      ctx.restore();
      return true;
    }

    case 'th-prop-office-desk': {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-42, -10, 84, 12, 3);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#92400E', outlineCol);
      ctx.beginPath();
      ctx.roundRect(-36, 2, 14, 28, 2);
      ctx.roundRect(22, 2, 14, 28, 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#78350F', outlineCol);
      ctx.restore();
      return true;
    }

    case 'th-prop-office-chair': {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-16, -32, 32, 28, 6);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#1E293B', outlineCol);
      ctx.beginPath();
      ctx.roundRect(-20, -2, 40, 10, 4);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#334155', outlineCol);
      ctx.strokeStyle = outlineCol;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(0, 8);
      ctx.lineTo(0, 26);
      ctx.moveTo(-18, 26);
      ctx.lineTo(18, 26);
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'th-prop-business-docs':
    case 'th-prop-financial-papers':
    case 'th-prop-investment-contracts':
    case 'th-prop-credit-agreement': {
      const col =
        objectId === 'th-prop-financial-papers'
          ? '#DCFCE7'
          : objectId === 'th-prop-investment-contracts'
            ? '#FEF9C3'
            : '#F8FAFC';
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-24, -32, 48, 64, 4);
      fillAndStroke(isOutlineOnly ? 'transparent' : col, outlineCol);
      ctx.strokeStyle = outlineCol;
      ctx.lineWidth = 2;
      for (let y = -16; y <= 14; y += 9) {
        ctx.beginPath();
        ctx.moveTo(-14, y);
        ctx.lineTo(14, y);
        ctx.stroke();
      }
      ctx.restore();
      return true;
    }

    case 'th-prop-newspaper': {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-34, -26, 68, 52, 4);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#E2E8F0', outlineCol);
      ctx.fillStyle = isOutlineOnly ? outlineCol : '#0F172A';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('DAILY PAPER', 0, -11);
      ctx.fillStyle = isOutlineOnly ? outlineCol : '#3B82F6';
      ctx.fillRect(-26, -3, 22, 18);
      ctx.fillStyle = isOutlineOnly ? outlineCol : '#64748B';
      for (let ly = -1; ly <= 13; ly += 6) {
        ctx.fillRect(2, ly, 24, 3);
      }
      ctx.restore();
      return true;
    }

    case 'th-prop-newspaper-headlines': {
      ctx.save();
      ctx.rotate(-0.06);
      ctx.beginPath();
      ctx.roundRect(-36, -28, 72, 56, 4);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#FEF9C3', outlineCol);
      ctx.beginPath();
      ctx.roundRect(-32, -23, 64, 15, 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#DC2626', outlineCol);
      if (!isOutlineOnly) {
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 9px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('BREAKING NEWS', 0, -12);
        ctx.fillStyle = '#0F172A';
        ctx.font = 'bold 10px sans-serif';
        ctx.fillText('APPLE IPO!', 0, 5);
      }
      ctx.fillStyle = isOutlineOnly ? outlineCol : '#94A3B8';
      ctx.fillRect(-26, 12, 52, 4);
      ctx.fillRect(-26, 19, 36, 4);
      ctx.restore();
      return true;
    }

    case 'th-prop-phone-book':
    case 'th-prop-notebook': {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-24, -30, 48, 60, 4);
      fillAndStroke(
        isOutlineOnly ? 'transparent' : objectId === 'th-prop-phone-book' ? '#FACC15' : '#3B82F6',
        outlineCol
      );
      ctx.fillStyle = outlineCol;
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(objectId === 'th-prop-phone-book' ? 'DIRECTORY' : 'NOTES', 0, 2);
      ctx.restore();
      return true;
    }

    case 'th-prop-pen': {
      ctx.save();
      ctx.rotate(-0.6);
      ctx.beginPath();
      ctx.roundRect(-5, -28, 10, 48, 3);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#2563EB', outlineCol);
      ctx.beginPath();
      ctx.moveTo(-5, 20);
      ctx.lineTo(0, 32);
      ctx.lineTo(5, 20);
      ctx.closePath();
      fillAndStroke(isOutlineOnly ? 'transparent' : '#FACC15', outlineCol);
      ctx.restore();
      return true;
    }

    case 'th-prop-money-bundles':
    case 'th-prop-cash': {
      ctx.save();
      for (let i = 0; i < (objectId === 'th-prop-money-bundles' ? 3 : 1); i++) {
        ctx.beginPath();
        ctx.roundRect(-30 + i * 3, -12 - i * 6, 56, 26, 4);
        fillAndStroke(isOutlineOnly ? 'transparent' : '#22C55E', outlineCol);
      }
      ctx.fillStyle = isOutlineOnly ? outlineCol : '#14532D';
      ctx.font = 'bold 16px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('$', 0, 2);
      ctx.restore();
      return true;
    }

    case 'th-prop-toolbox': {
      ctx.save();
      ctx.strokeStyle = outlineCol;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(-12, -30, 24, 12, 4);
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(-34, -20, 68, 44, 5);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#DC2626', outlineCol);
      ctx.beginPath();
      ctx.roundRect(-8, -2, 16, 8, 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#FACC15', outlineCol);
      ctx.restore();
      return true;
    }

    case 'th-prop-screwdriver': {
      ctx.save();
      ctx.rotate(0.6);
      ctx.beginPath();
      ctx.roundRect(-6, -32, 12, 26, 4);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#F59E0B', outlineCol);
      ctx.strokeStyle = outlineCol;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, -6);
      ctx.lineTo(0, 30);
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'th-prop-soldering-iron': {
      ctx.save();
      ctx.rotate(-0.6);
      ctx.beginPath();
      ctx.roundRect(-7, -32, 14, 28, 4);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#EA580C', outlineCol);
      ctx.beginPath();
      ctx.roundRect(-3, -4, 6, 26, 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#94A3B8', outlineCol);
      ctx.beginPath();
      ctx.arc(0, 26, 4 + pulse * 0.6, 0, Math.PI * 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#FACC15', outlineCol);
      ctx.restore();
      return true;
    }

    case 'th-prop-wires': {
      ctx.save();
      for (const [wy, col] of [[-14, '#EF4444'], [0, '#22C55E'], [14, '#3B82F6']] as const) {
        ctx.strokeStyle = isOutlineOnly ? outlineCol : col;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(-34, wy);
        ctx.bezierCurveTo(-12, wy - 12, 12, wy + 12, 34, wy);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(34, wy, 3, 0, Math.PI * 2);
        fillAndStroke(isOutlineOnly ? 'transparent' : '#FACC15', outlineCol);
      }
      ctx.restore();
      return true;
    }

    case 'th-prop-computer-parts': {
      ctx.save();
      // RAM stick + Capacitor + Fan + Connector laid out
      ctx.beginPath();
      ctx.roundRect(-34, -22, 42, 16, 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#15803D', outlineCol);
      ctx.beginPath();
      ctx.roundRect(-28, -19, 10, 10, 1);
      ctx.roundRect(-14, -19, 10, 10, 1);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#0F172A', outlineCol);
      // Cooling fan
      ctx.beginPath();
      ctx.roundRect(10, -24, 26, 26, 4);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#475569', outlineCol);
      ctx.beginPath();
      ctx.arc(23, -11, 9, 0, Math.PI * 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#1E293B', outlineCol);
      // Connector & capacitor
      ctx.beginPath();
      ctx.roundRect(-30, 4, 24, 18, 3);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#2563EB', outlineCol);
      ctx.beginPath();
      ctx.roundRect(4, 6, 30, 14, 3);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#F59E0B', outlineCol);
      ctx.restore();
      return true;
    }

    case 'th-prop-hammer': {
      ctx.save();
      ctx.rotate(-0.4 + Math.sin(t * 5) * 0.15);
      ctx.beginPath();
      ctx.roundRect(-4, -10, 8, 42, 3);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#92400E', outlineCol);
      ctx.beginPath();
      ctx.roundRect(-20, -28, 40, 18, 4);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#94A3B8', outlineCol);
      ctx.restore();
      return true;
    }

    case 'th-prop-cds':
    case 'th-prop-music-collection': {
      ctx.save();
      ctx.rotate(t * 1.6);
      ctx.beginPath();
      ctx.arc(0, 0, 28, 0, Math.PI * 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#38BDF8', outlineCol);
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#0F172A', outlineCol);
      ctx.restore();
      return true;
    }

    case 'th-prop-cd-player':
    case 'th-prop-walkman': {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-26, -28, 52, 56, 8);
      fillAndStroke(
        isOutlineOnly ? 'transparent' : objectId === 'th-prop-walkman' ? '#2563EB' : '#475569',
        outlineCol
      );
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#CBD5E1', outlineCol);
      ctx.restore();
      return true;
    }

    case 'th-prop-packaging': {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-28, -28, 56, 56, 4);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#F8FAFC', outlineCol);
      ctx.beginPath();
      ctx.roundRect(-14, -14, 28, 28, 4);
      fillAndStroke(isOutlineOnly ? 'transparent' : primaryFill === '#F8FAFC' ? '#38BDF8' : primaryFill, outlineCol);
      ctx.restore();
      return true;
    }

    case 'th-prop-clicker': {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-12, -32, 24, 64, 10);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#1E293B', outlineCol);
      ctx.beginPath();
      ctx.arc(0, -14, 5.5, 0, Math.PI * 2);
      fillAndStroke(isOutlineOnly ? 'transparent' : '#22C55E', outlineCol);
      ctx.restore();
      return true;
    }

    default:
      return false;
  }
}
