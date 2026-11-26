import { RenderParams, posMod, drawSpokedWheel } from './helpers';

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

export function renderColaWarsPack2(
  objectId: string,
  p: RenderParams
): boolean {
  const { ctx, t, fillAndStroke, isColorFilled, mainStroke, subStroke, warmHighlight } = p;

  switch (objectId) {
    // 17. فارماسسٹ جان پیمبرٹن اور کیلب بریڈم: standing behind counter moving arms making syrup & nodding
    case 'cw-pharmacists-syrup': {
      const drawPharmacist = (
        x: number,
        phase: number,
        hasBeard: boolean,
        apronTint: string
      ) => {
        const nod = Math.sin(t * 4 + phase) * 2.5;
        const armWave = Math.sin(t * 5.2 + phase) * 7;

        ctx.save();
        ctx.translate(x, 0);

        // White pharmacist coat & apron
        rr(ctx, -15, -4, 30, 32, 6);
        fillAndStroke(apronTint);

        // Animated stirring arms
        ctx.strokeStyle = isColorFilled ? '#0F172A' : mainStroke;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-13, 2);
        ctx.lineTo(-20 + armWave * 0.4, 16 - armWave * 0.3);
        ctx.moveTo(13, 2);
        ctx.lineTo(18 + armWave * 0.5, 14 + armWave * 0.3);
        ctx.stroke();

        // Nodding head
        ctx.save();
        ctx.translate(0, -18 + nod);
        ctx.beginPath();
        ctx.arc(0, 0, 12, 0, Math.PI * 2);
        fillAndStroke('#FDBA74');

        // Vintage glasses
        ctx.strokeStyle = isColorFilled ? '#1E293B' : mainStroke;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(-4.5, -1, 3.2, 0, Math.PI * 2);
        ctx.arc(4.5, -1, 3.2, 0, Math.PI * 2);
        ctx.stroke();

        // Beard (Pemberton) or mustache (Bradham)
        if (hasBeard) {
          ctx.beginPath();
          ctx.arc(0, 4, 9, 0.15, Math.PI - 0.15);
          fillAndStroke('#CBD5E1');
        } else {
          ctx.beginPath();
          ctx.moveTo(-5, 4);
          ctx.quadraticCurveTo(0, 2, 5, 4);
          ctx.stroke();
        }
        ctx.restore();
        ctx.restore();
      };

      drawPharmacist(-24, 0, true, '#F8FAFC');
      drawPharmacist(24, Math.PI * 0.6, false, '#E0F2FE');

      // Wooden apothecary counter in front
      rr(ctx, -50, 18, 100, 26, 4);
      fillAndStroke('#92400E');
      rr(ctx, -52, 14, 104, 6, 2);
      fillAndStroke('#B45309');

      // Bubbling syrup jars on counter
      for (const jx of [-8, 10]) {
        rr(ctx, jx - 6, 1, 12, 13, 3);
        fillAndStroke(jx < 0 ? '#7C2D12' : '#1E3A8A');
        const bY = -2 - posMod(t * 2 + jx, 1) * 12;
        ctx.beginPath();
        ctx.arc(jx, bY, 2, 0, Math.PI * 2);
        ctx.fillStyle = isColorFilled ? '#FEF08A' : mainStroke;
        ctx.fill();
      }
      return true;
    }

    // 18. دوسری جنگِ عظیم کے امریکی فوجی: smiling, raising glass cola bottle to drink & nodding happily
    case 'cw-wwii-soldiers-coke': {
      const drawSoldier = (x: number, phase: number) => {
        const sip = 0.5 - 0.5 * Math.cos(t * 2.8 + phase);
        const nod = Math.sin(t * 5.6 + phase) * 2.2;

        ctx.save();
        ctx.translate(x, 6);

        // Olive drab uniform torso
        rr(ctx, -16, -2, 32, 38, 6);
        fillAndStroke('#4D7C0F');

        // Head nodding happily
        ctx.save();
        ctx.translate(0, -18 + nod);
        ctx.beginPath();
        ctx.arc(0, 0, 13, 0, Math.PI * 2);
        fillAndStroke('#FDBA74');

        // WWII M1 Helmet
        ctx.beginPath();
        ctx.arc(0, -4, 14.5, Math.PI, Math.PI * 2);
        ctx.closePath();
        fillAndStroke('#3F6212');

        // Happy eyes & smile
        ctx.fillStyle = '#0F172A';
        ctx.beginPath();
        ctx.arc(-4.5, -1, 1.6, 0, Math.PI * 2);
        ctx.arc(4.5, -1, 1.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 3, 4.5, 0.15, Math.PI - 0.15);
        ctx.stroke();
        ctx.restore();

        // Arm raising glass cola bottle toward mouth
        const bx = 12 - sip * 8;
        const by = 4 - sip * 17;
        const brot = -0.25 - sip * 0.85;
        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(brot);
        rr(ctx, -3.5, -14, 7, 22, 2.5);
        fillAndStroke('#3B180B');
        rr(ctx, -2, -19, 4, 6, 1);
        fillAndStroke('#6EE7B7');
        ctx.restore();

        ctx.restore();
      };

      drawSoldier(-22, 0);
      drawSoldier(22, 1.2);
      return true;
    }

    // 19. آنکھوں پر پٹی باندھا گاہک: turning head between two white cups, then pointing finger at one cup
    case 'cw-blindfolded-shopper': {
      const cycle = posMod(t * 0.45, 2.4);
      // 0..1.5 looking left/right between cups, 1.5..2.4 pointing decisively at right cup
      const headLook =
        cycle < 1.5 ? Math.sin(cycle * Math.PI * 2.6) * 5.5 : 5;
      const pointing = cycle >= 1.5;

      // Body torso
      rr(ctx, -20, 4, 40, 38, 8);
      fillAndStroke('#0284C7');

      // Head with white blindfold cloth & knot
      ctx.save();
      ctx.translate(headLook * 0.5, -18);
      ctx.rotate(headLook * 0.03);
      ctx.beginPath();
      ctx.arc(0, 0, 16, 0, Math.PI * 2);
      fillAndStroke('#FDBA74');

      // Blindfold band across eyes
      rr(ctx, -16.5, -7, 33, 9, 2);
      fillAndStroke('#FFFFFF');
      // Smile / pondering expression
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(headLook * 0.4, 6, 4.5, 0.2, Math.PI - 0.2);
      ctx.stroke();
      ctx.restore();

      // Left White Cup (Cup A)
      ctx.save();
      ctx.translate(-30, 14);
      ctx.beginPath();
      ctx.moveTo(-9, -11);
      ctx.lineTo(9, -11);
      ctx.lineTo(6.5, 11);
      ctx.lineTo(-6.5, 11);
      ctx.closePath();
      fillAndStroke('#FFFFFF');
      if (isColorFilled) {
        ctx.fillStyle = '#0F172A';
        ctx.font = 'bold 9px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('A', 0, 3);
      }
      ctx.restore();

      // Right White Cup (Cup B — chosen!)
      ctx.save();
      ctx.translate(30, 14 - (pointing ? 5 : 0));
      ctx.beginPath();
      ctx.moveTo(-9, -11);
      ctx.lineTo(9, -11);
      ctx.lineTo(6.5, 11);
      ctx.lineTo(-6.5, 11);
      ctx.closePath();
      fillAndStroke('#FFFFFF');
      if (isColorFilled) {
        ctx.fillStyle = '#2563EB';
        ctx.font = 'bold 9px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('B', 0, 3);
      }
      ctx.restore();

      // Decisive pointing arm & finger toward Cup B when chosen
      if (pointing) {
        ctx.strokeStyle = isColorFilled ? '#FDBA74' : mainStroke;
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.moveTo(4, 14);
        ctx.lineTo(19, 10);
        ctx.stroke();
        // Sparkle highlight on chosen cup
        ctx.strokeStyle = isColorFilled ? '#FACC15' : mainStroke;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(30, -6);
        ctx.lineTo(30, -14);
        ctx.moveTo(40, -1);
        ctx.lineTo(46, -5);
        ctx.stroke();
      }
      return true;
    }

    // 20. وینڈنگ مشین والا چھوٹا بچہ: stands on 2 cans on tiptoes, presses top button, picks up can & walks off
    case 'cw-vending-machine-kid': {
      const cycle = posMod(t * 0.45, 3.0);
      // 0..1.4 standing on 2 blue cans & stretching to press high red button
      // 1.4..3.0 carrying red can & walking left
      const walking = cycle >= 1.5;
      const walkProg = walking ? (cycle - 1.5) / 1.5 : 0;
      const tiptoe = !walking ? Math.sin((cycle / 1.5) * Math.PI) * 5 : 0;

      // Vending machine on right side
      rr(ctx, 10, -44, 38, 86, 4);
      fillAndStroke('#DC2626');
      rr(ctx, 16, -34, 26, 26, 2);
      fillAndStroke('#FEF3C7');
      // High top red button (glows when pressed)
      const pressed = cycle > 0.5 && cycle < 1.15;
      rr(ctx, 18, -30, 8, 6, 1.5);
      fillAndStroke(pressed ? '#FACC15' : '#EF4444');
      // Dispenser slot at bottom
      rr(ctx, 17, 22, 24, 14, 2);
      fillAndStroke('#0F172A');

      // Two blue cans stacked under the kid's feet!
      for (const cx of [-22, -10]) {
        rr(ctx, cx - 5, 26, 10, 16, 2);
        fillAndStroke('#2563EB');
      }

      // Kid character
      const kidX = walking ? -16 - walkProg * 28 : -16;
      const kidY = walking ? 14 - Math.abs(Math.sin(t * 10)) * 3 : 2 - tiptoe;

      ctx.save();
      ctx.translate(kidX, kidY);

      // Legs
      ctx.strokeStyle = isColorFilled ? '#1E3A8A' : mainStroke;
      ctx.lineWidth = 4;
      const legSwing = walking ? Math.sin(t * 10) * 6 : 0;
      ctx.beginPath();
      ctx.moveTo(-4, 12);
      ctx.lineTo(-5 + legSwing, 24);
      ctx.moveTo(4, 12);
      ctx.lineTo(5 - legSwing, 24);
      ctx.stroke();

      // Shirt torso
      rr(ctx, -9, -6, 18, 20, 4);
      fillAndStroke('#F59E0B');

      // Head + baseball cap
      ctx.beginPath();
      ctx.arc(0, -15, 9, 0, Math.PI * 2);
      fillAndStroke('#FDBA74');
      ctx.beginPath();
      ctx.arc(0, -17, 9.5, Math.PI, Math.PI * 2);
      fillAndStroke('#2563EB');

      // Reaching arm pressing top button OR carrying the red can
      ctx.strokeStyle = isColorFilled ? '#FDBA74' : mainStroke;
      ctx.lineWidth = 3.5;
      if (!walking) {
        ctx.beginPath();
        ctx.moveTo(7, -2);
        ctx.lineTo(34, -30 + tiptoe);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.moveTo(-6, 0);
        ctx.lineTo(-15, 6);
        ctx.stroke();
        // Red can carried in hand
        rr(ctx, -20, -2, 8, 13, 2);
        fillAndStroke('#DC2626');
      }
      ctx.restore();
      return true;
    }

    // 21. مائیکل جیکسن سلہوٹ: iconic stage forward lean dance pose + stage lights & sparks
    case 'cw-pop-star-silhouette': {
      // Sweeping stage spotlight beams behind
      if (isColorFilled) {
        for (let i = -1; i <= 1; i++) {
          const sweep = Math.sin(t * 2.2 + i * 1.4) * 0.25;
          ctx.save();
          ctx.translate(i * 26, -54);
          ctx.rotate(sweep);
          const g = ctx.createLinearGradient(0, 0, 0, 108);
          g.addColorStop(0, i === 0 ? 'rgba(250,204,21,0.55)' : 'rgba(56,189,248,0.45)');
          g.addColorStop(1, 'rgba(250,204,21,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.moveTo(-4, 0);
          ctx.lineTo(4, 0);
          ctx.lineTo(24, 108);
          ctx.lineTo(-24, 108);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      }

      // Stage floor line
      rr(ctx, -50, 38, 100, 7, 3);
      fillAndStroke('#1E293B');

      // Pyrotechnic sparkling stage bursts behind
      for (let i = 0; i < 10; i++) {
        const sp = posMod(t * 2.4 + i * 0.13, 1);
        const sx = -42 + ((i * 19) % 84);
        const sy = 34 - sp * 68;
        ctx.save();
        ctx.globalAlpha = 1 - sp;
        ctx.fillStyle = isColorFilled ? '#FEF08A' : mainStroke;
        ctx.beginPath();
        ctx.arc(sx, sy, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Famous Anti-Gravity Forward Lean Dance Silhouette
      const lean = 0.22 + 0.34 * (0.5 - 0.5 * Math.cos(t * 2.2));
      ctx.save();
      ctx.translate(-6, 38);
      ctx.rotate(lean);

      // Legs + white socks + loafers
      ctx.strokeStyle = isColorFilled ? '#020617' : mainStroke;
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.moveTo(-4, -36);
      ctx.lineTo(-5, -2);
      ctx.moveTo(4, -36);
      ctx.lineTo(5, -2);
      ctx.stroke();

      // White socks glint
      if (isColorFilled) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(-7, -9, 14, 4);
      }

      // Sharp tailored jacket silhouette
      rr(ctx, -10, -64, 20, 30, 5);
      fillAndStroke('#020617');

      // Head + Iconic Fedora Hat tilted low
      ctx.beginPath();
      ctx.arc(0, -72, 8.5, 0, Math.PI * 2);
      fillAndStroke('#020617');
      // Fedora brim & crown
      ctx.beginPath();
      ctx.moveTo(-15, -75);
      ctx.lineTo(16, -77);
      ctx.lineTo(9, -85);
      ctx.lineTo(-9, -84);
      ctx.closePath();
      fillAndStroke('#0F172A');

      // Arm touching fedora brim + sparkling white glove
      ctx.strokeStyle = isColorFilled ? '#020617' : mainStroke;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(8, -58);
      ctx.lineTo(18, -68);
      ctx.lineTo(10, -76);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(10, -76, 3.6, 0, Math.PI * 2);
      fillAndStroke('#FFFFFF');

      ctx.restore();
      return true;
    }

    // 22. ریٹرو وینڈنگ مشین: neon light flickering + can dropping out of bottom dispenser
    case 'cw-retro-vending-machine': {
      const flicker = Math.sin(t * 29) > -0.65 ? 1 : 0.35;
      const dropCycle = posMod(t * 0.75, 1.8);

      // Machine outer steel cabinet
      rr(ctx, -30, -46, 60, 90, 6);
      fillAndStroke('#DC2626');

      // Chrome trim bezel
      rr(ctx, -26, -42, 52, 82, 4);
      ctx.strokeStyle = isColorFilled ? '#E2E8F0' : mainStroke;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Flickering Neon Header Panel ("ICE COLD")
      ctx.save();
      ctx.globalAlpha = isColorFilled ? flicker : 1;
      rr(ctx, -22, -38, 44, 22, 3);
      fillAndStroke('#FEF08A');
      if (isColorFilled) {
        ctx.fillStyle = '#DC2626';
        ctx.font = '900 8px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('ICE COLD', 0, -24);
      }
      ctx.restore();

      // Selection button panel & coin slot
      rr(ctx, -20, -10, 22, 24, 2);
      fillAndStroke('#F8FAFC');
      for (let r = 0; r < 3; r++) {
        rr(ctx, -16, -6 + r * 7, 14, 4.5, 1.5);
        fillAndStroke(r === 0 ? '#EF4444' : r === 1 ? '#2563EB' : '#10B981');
      }
      rr(ctx, 8, -10, 12, 22, 2);
      fillAndStroke('#94A3B8');

      // Bottom dispenser bay
      rr(ctx, -20, 20, 40, 18, 3);
      fillAndStroke('#0F172A');

      // Dropping & rolling soda can emerging from dispenser slot
      if (dropCycle < 1.35) {
        const dropU = Math.min(1, dropCycle / 0.55);
        const cy = 18 + dropU * 14 - Math.abs(Math.sin(dropU * Math.PI * 2)) * 4;
        ctx.save();
        ctx.translate(-4 + dropU * 10, cy);
        ctx.rotate(dropU * 1.4);
        rr(ctx, -7, -4.5, 14, 9, 2);
        fillAndStroke('#EF4444');
        ctx.restore();
      }
      return true;
    }

    // 23. سوویت آبدوزیں اور جنگی جہاز: rocking smoothly up & down on ocean waves
    case 'cw-soviet-subs-warships': {
      const pitch1 = Math.sin(t * 2.2) * 0.08;
      const bob1 = Math.sin(t * 2.2) * 4;
      const pitch2 = Math.sin(t * 2.2 + 1.4) * 0.07;
      const bob2 = Math.sin(t * 2.2 + 1.4) * 4;

      // Background naval warship on right
      ctx.save();
      ctx.translate(18, -6 + bob2);
      ctx.rotate(pitch2);
      ctx.beginPath();
      ctx.moveTo(-26, 8);
      ctx.lineTo(28, 8);
      ctx.lineTo(34, -2);
      ctx.lineTo(-22, -2);
      ctx.closePath();
      fillAndStroke('#64748B');
      rr(ctx, -10, -16, 18, 14, 2);
      fillAndStroke('#475569');
      // Radar mast & deck cannon
      ctx.strokeStyle = isColorFilled ? '#0F172A' : mainStroke;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -16);
      ctx.lineTo(0, -28);
      ctx.moveTo(12, -3);
      ctx.lineTo(24, -8);
      ctx.stroke();
      ctx.restore();

      // Foreground Soviet Submarine on left
      ctx.save();
      ctx.translate(-14, 14 + bob1);
      ctx.rotate(pitch1);
      // Hull
      ctx.beginPath();
      ctx.ellipse(0, 4, 34, 9, 0, 0, Math.PI * 2);
      fillAndStroke('#334155');
      // Conning tower sail
      rr(ctx, -8, -14, 16, 14, 3);
      fillAndStroke('#1E293B');
      // Periscope
      ctx.strokeStyle = isColorFilled ? '#94A3B8' : mainStroke;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.lineTo(0, -22);
      ctx.lineTo(5, -22);
      ctx.stroke();
      // Red Soviet star emblem on sail
      if (isColorFilled) {
        ctx.fillStyle = '#EF4444';
        ctx.beginPath();
        ctx.arc(0, -7, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Rolling ocean waves in foreground (exact 2-cycle periodic curve across [-54, 54] for seamless tiling)
      const waveStartX = -54;
      const waveEndX = 54;
      const waveFreq = (Math.PI * 2 * 2) / (waveEndX - waveStartX);
      ctx.beginPath();
      ctx.moveTo(waveStartX, 46);
      for (let x = waveStartX; x <= waveEndX; x += 3) {
        const wy = 22 + Math.sin((x - waveStartX) * waveFreq - t * 3.5) * 4.5;
        ctx.lineTo(x, wy);
      }
      ctx.lineTo(waveEndX, 46);
      ctx.closePath();
      fillAndStroke('#0284C7');
      return true;
    }

    // 24. ہیریئر جنگی طیارہ: streaking fast through clouds with engine smoke trail
    case 'cw-harrier-fighter-jet': {
      // Drifting clouds rushing backward (creating fast flight illusion)
      for (let i = 0; i < 4; i++) {
        const cx = 62 - posMod(t * 42 + i * 32, 124);
        const cy = -30 + (i % 3) * 26;
        ctx.save();
        ctx.globalAlpha = isColorFilled ? 0.85 : 0.7;
        ctx.beginPath();
        ctx.arc(cx, cy, 9, 0, Math.PI * 2);
        ctx.arc(cx + 9, cy - 3, 11, 0, Math.PI * 2);
        ctx.arc(cx + 18, cy, 8, 0, Math.PI * 2);
        fillAndStroke('#F1F5F9');
        ctx.restore();
      }

      const jetY = Math.sin(t * 4.5) * 4;
      const jetPitch = Math.cos(t * 4.5) * 0.04;

      // Trailing exhaust smoke puffs from Harrier jet engine
      for (let i = 0; i < 6; i++) {
        const su = posMod(t * 2.6 + i * 0.17, 1);
        const sx = -24 - su * 36;
        const sy = jetY + 3 + Math.sin(i * 2) * 3;
        ctx.save();
        ctx.globalAlpha = (1 - su) * 0.65;
        ctx.beginPath();
        ctx.arc(sx, sy, 3 + su * 6, 0, Math.PI * 2);
        ctx.fillStyle = isColorFilled ? '#CBD5E1' : mainStroke;
        ctx.fill();
        ctx.restore();
      }

      // Harrier Jump-Jet fuselage
      ctx.save();
      ctx.translate(4, jetY);
      ctx.rotate(jetPitch);

      // Afterburner flame
      if (isColorFilled) {
        ctx.fillStyle = '#F97316';
        ctx.beginPath();
        ctx.moveTo(-26, 0);
        ctx.lineTo(-38 - Math.sin(t * 40) * 4, 3);
        ctx.lineTo(-26, 6);
        ctx.closePath();
        ctx.fill();
      }

      // Vertical tail fin
      ctx.beginPath();
      ctx.moveTo(-24, 0);
      ctx.lineTo(-32, -16);
      ctx.lineTo(-18, -16);
      ctx.lineTo(-12, 0);
      ctx.closePath();
      fillAndStroke('#64748B');

      // Sleek fuselage nose-to-tail
      ctx.beginPath();
      ctx.moveTo(-28, 2);
      ctx.lineTo(14, -6);
      ctx.lineTo(38, 2);
      ctx.lineTo(14, 9);
      ctx.lineTo(-26, 7);
      ctx.closePath();
      fillAndStroke('#94A3B8');

      // Tinted cockpit canopy
      ctx.beginPath();
      ctx.ellipse(14, -4, 9, 4, 0.1, Math.PI, Math.PI * 2);
      fillAndStroke('#38BDF8');

      // Swept Harrier wing + vectored thrust nozzle
      ctx.beginPath();
      ctx.moveTo(-10, 3);
      ctx.lineTo(8, 3);
      ctx.lineTo(-6, 17);
      ctx.lineTo(-18, 15);
      ctx.closePath();
      fillAndStroke('#475569');
      ctx.restore();
      return true;
    }

    // 25. ڈیلیوری ٹرکوں کا قافلہ اور فیکٹریاں: rolling truck convoy + factory chimneys puffing smoke
    case 'cw-delivery-trucks-factory': {
      // Background Factory Building + Tall Brick Smokestacks
      for (const cx of [-26, -8, 12]) {
        rr(ctx, cx - 4, -42, 8, 26, 1);
        fillAndStroke('#991B1B');
        // Rising smoke puffs from chimney
        for (let s = 0; s < 3; s++) {
          const su = posMod(t * 0.7 + s * 0.33 + cx * 0.05, 1);
          ctx.save();
          ctx.globalAlpha = (1 - su) * 0.65;
          ctx.beginPath();
          ctx.arc(cx + su * 10, -44 - su * 18, 3.5 + su * 4.5, 0, Math.PI * 2);
          ctx.fillStyle = isColorFilled ? '#CBD5E1' : mainStroke;
          ctx.fill();
          ctx.restore();
        }
      }

      // Sawtooth factory roofline
      ctx.beginPath();
      ctx.moveTo(-46, 16);
      ctx.lineTo(-46, -16);
      ctx.lineTo(-24, -4);
      ctx.lineTo(-24, -16);
      ctx.lineTo(0, -4);
      ctx.lineTo(0, -16);
      ctx.lineTo(26, -4);
      ctx.lineTo(26, 16);
      ctx.closePath();
      fillAndStroke('#475569');

      // Road strip (square edges for seamless horizontal tiling)
      ctx.beginPath();
      ctx.rect(-54, 18, 108, 24);
      fillAndStroke('#1E293B');

      // Line of delivery trucks rolling steadily right
      for (let i = 0; i < 3; i++) {
        const tx = -62 + posMod(t * 20 + i * 44, 132);
        const col = i % 2 === 0 ? '#DC2626' : '#2563EB';
        ctx.save();
        ctx.translate(tx, 26);
        // Cargo trailer
        rr(ctx, -16, -13, 22, 13, 2);
        fillAndStroke(col);
        // Truck cab
        rr(ctx, 6, -9, 9, 9, 2);
        fillAndStroke('#F8FAFC');
        // Spinning wheels
        drawSpokedWheel(ctx, -10, 2, 4.5, t * 8, mainStroke, subStroke, isColorFilled, 4);
        drawSpokedWheel(ctx, 10, 2, 4.5, t * 8, mainStroke, subStroke, isColorFilled, 4);
        ctx.restore();
      }
      return true;
    }

    // 26. فوجی جیپ (WWII Military Jeep): parked idle vibrating from running engine
    case 'cw-wwii-military-jeep': {
      const rumbleY = Math.sin(t * 48) * 1.4;
      const rumbleRot = Math.sin(t * 36) * 0.015;

      // Ground shadow
      if (isColorFilled) {
        ctx.fillStyle = 'rgba(15,23,42,0.32)';
        ctx.beginPath();
        ctx.ellipse(0, 32, 42, 5, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Small engine exhaust puffs behind tailpipe
      for (let i = 0; i < 3; i++) {
        const eu = posMod(t * 1.9 + i * 0.33, 1);
        ctx.save();
        ctx.globalAlpha = (1 - eu) * 0.6;
        ctx.beginPath();
        ctx.arc(-44 - eu * 14, 16 - eu * 8, 2.5 + eu * 3.5, 0, Math.PI * 2);
        ctx.fillStyle = isColorFilled ? '#CBD5E1' : mainStroke;
        ctx.fill();
        ctx.restore();
      }

      // Vibrating Jeep chassis
      ctx.save();
      ctx.translate(0, rumbleY);
      ctx.rotate(rumbleRot);

      // Olive drab Jeep body
      ctx.beginPath();
      ctx.moveTo(-38, 16);
      ctx.lineTo(-38, -6);
      ctx.lineTo(-10, -6);
      ctx.lineTo(-4, 2);
      ctx.lineTo(14, 2);
      ctx.lineTo(18, -6);
      ctx.lineTo(40, -6);
      ctx.lineTo(42, 16);
      ctx.closePath();
      fillAndStroke('#4D7C0F');

      // Folded canvas top & front windshield frame
      ctx.strokeStyle = isColorFilled ? '#365314' : mainStroke;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(14, -6);
      ctx.lineTo(10, -24);
      ctx.moveTo(-36, -6);
      ctx.lineTo(-34, -22);
      ctx.lineTo(10, -24);
      ctx.stroke();

      // Rear spare tire
      rr(ctx, -44, -4, 6, 16, 2);
      fillAndStroke('#1E293B');

      // White US military star emblem on side
      if (isColorFilled) {
        ctx.fillStyle = '#F8FAFC';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('★', -22, 8);
      }

      // Front headlight
      ctx.beginPath();
      ctx.arc(41, -1, 3.5, 0, Math.PI * 2);
      fillAndStroke('#FEF08A');
      ctx.restore();

      // Stationary rugged tires
      drawSpokedWheel(ctx, -24, 18, 12, 0, mainStroke, subStroke, isColorFilled, 5);
      drawSpokedWheel(ctx, 26, 18, 12, 0, mainStroke, subStroke, isColorFilled, 5);
      return true;
    }

    // 27. آلو کے چپس اور اسپورٹس ڈرنکس (Lay's, Doritos & Gatorade): sequential pop-up & bouncy hops
    case 'cw-chips-sports-drinks': {
      const cycle = posMod(t * 0.65, 2.6);

      const popScale = (delay: number) => {
        const u = Math.max(0, cycle - delay);
        if (u <= 0) return 0.01;
        const spring = Math.min(1, u * 3.5) + Math.exp(-u * 6) * Math.sin(u * 18) * 0.18;
        return Math.max(0.01, spring);
      };

      const hop = (phase: number) => Math.abs(Math.sin(t * 4.5 + phase)) * 5;

      // 1. Yellow Lay's Chips Bag (Left)
      const s1 = popScale(0.0);
      ctx.save();
      ctx.translate(-30, 6 - hop(0));
      ctx.scale(s1, s1);
      rr(ctx, -16, -24, 32, 46, 5);
      fillAndStroke('#FACC15');
      ctx.beginPath();
      ctx.arc(0, -2, 11, 0, Math.PI * 2);
      fillAndStroke('#DC2626');
      if (isColorFilled) {
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'italic 900 7.5px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText("Lay's", 0, 1);
      }
      ctx.restore();

      // 2. Red/Orange Doritos Bag (Center)
      const s2 = popScale(0.45);
      ctx.save();
      ctx.translate(0, 0 - hop(1.2));
      ctx.scale(s2, s2);
      rr(ctx, -16, -26, 32, 48, 5);
      fillAndStroke('#DC2626');
      // Tortilla chip triangle logo
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.lineTo(12, 8);
      ctx.lineTo(-12, 8);
      ctx.closePath();
      fillAndStroke('#F97316');
      if (isColorFilled) {
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '900 6.5px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('CHIPS', 0, 4);
      }
      ctx.restore();

      // 3. Green/Orange Gatorade Sports Bottle (Right)
      const s3 = popScale(0.9);
      ctx.save();
      ctx.translate(31, 4 - hop(2.4));
      ctx.scale(s3, s3);
      rr(ctx, -12, -16, 24, 38, 6);
      fillAndStroke('#84CC16');
      rr(ctx, -7, -26, 14, 11, 2);
      fillAndStroke('#F97316');
      // Lightning bolt emblem
      ctx.beginPath();
      ctx.moveTo(2, -9);
      ctx.lineTo(-5, 2);
      ctx.lineTo(0, 2);
      ctx.lineTo(-2, 12);
      ctx.lineTo(6, 0);
      ctx.lineTo(1, 0);
      ctx.closePath();
      fillAndStroke('#F97316');
      ctx.restore();

      return true;
    }

    // 28. سرخ سپر ہیرو / ویمپائر کیپ: red cape tied behind blue can billowing vigorously in strong wind
    case 'cw-red-superhero-cape': {
      // Dramatic billowing red cape flowing to the left in strong wind
      const w1 = Math.sin(t * 7.5) * 9;
      const w2 = Math.cos(t * 9.2) * 11;
      const w3 = Math.sin(t * 6.4 + 1.2) * 8;

      ctx.beginPath();
      ctx.moveTo(12, -24);
      ctx.bezierCurveTo(-12, -32 + w1 * 0.5, -32, -14 + w2 * 0.6, -50, -18 + w1);
      ctx.quadraticCurveTo(-40, 6 + w3, -46, 30 + w2 * 0.7);
      ctx.bezierCurveTo(-22, 22 + w1 * 0.5, -4, 28 + w3 * 0.4, 14, 14);
      ctx.closePath();
      fillAndStroke('#DC2626');

      // Inner dark crimson vampire collar fold
      ctx.beginPath();
      ctx.moveTo(12, -24);
      ctx.quadraticCurveTo(2, -36, 18, -32);
      ctx.lineTo(24, -22);
      ctx.closePath();
      fillAndStroke('#991B1B');

      // Wind speed streaks
      ctx.strokeStyle = isColorFilled ? 'rgba(226,232,240,0.65)' : mainStroke;
      ctx.lineWidth = 1.6;
      for (let i = 0; i < 3; i++) {
        const sx = 36 - posMod(t * 50 + i * 32, 92);
        const sy = -28 + i * 24;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx - 14, sy);
        ctx.stroke();
      }

      // Blue soda can wearing the cape proudly
      ctx.save();
      ctx.translate(18, 2);
      ctx.rotate(0.06);
      rr(ctx, -16, -26, 32, 54, 5);
      fillAndStroke('#2563EB');
      rr(ctx, -14, -29, 28, 5, 2);
      fillAndStroke('#CBD5E1');
      // Globe mark
      ctx.beginPath();
      ctx.arc(0, 0, 9, 0, Math.PI * 2);
      fillAndStroke('#FFFFFF');
      ctx.beginPath();
      ctx.arc(0, 0, 9, Math.PI, Math.PI * 2);
      fillAndStroke('#EF4444');
      ctx.restore();

      // Cape gold clasp tie around neck
      rr(ctx, 2, -23, 32, 4, 2);
      fillAndStroke('#FACC15');
      return true;
    }

    // 29. بجلی کی چنگاریاں: high-voltage crackling sparks snapping between red & blue cans
    case 'cw-electric-sparks': {
      // Left Red Can
      ctx.save();
      ctx.translate(-32, 4);
      ctx.rotate(-0.08 + Math.sin(t * 36) * 0.03);
      rr(ctx, -13, -24, 26, 48, 5);
      fillAndStroke('#DC2626');
      rr(ctx, -11, -27, 22, 4, 2);
      fillAndStroke('#CBD5E1');
      ctx.restore();

      // Right Blue Can
      ctx.save();
      ctx.translate(32, 4);
      ctx.rotate(0.08 - Math.sin(t * 36) * 0.03);
      rr(ctx, -13, -24, 26, 48, 5);
      fillAndStroke('#2563EB');
      rr(ctx, -11, -27, 22, 4, 2);
      fillAndStroke('#CBD5E1');
      ctx.restore();

      // Crackling Electric Lightning Bolts between the two cans
      const seed = Math.floor(t * 22);
      for (let b = 0; b < 3; b++) {
        ctx.save();
        ctx.strokeStyle =
          b === 0
            ? isColorFilled
              ? '#38BDF8'
              : mainStroke
            : b === 1
              ? isColorFilled
                ? '#FEF08A'
                : mainStroke
              : '#FFFFFF';
        ctx.lineWidth = b === 2 ? 1.8 : 3.2;
        ctx.beginPath();
        const yBase = (b - 1) * 14;
        ctx.moveTo(-19, yBase);
        for (let s = 1; s <= 5; s++) {
          const px = -19 + (s / 6) * 38;
          const jitter = Math.sin(seed * 3.7 + s * 5.3 + b * 11) * 11;
          ctx.lineTo(px, yBase + jitter);
        }
        ctx.lineTo(19, yBase);
        ctx.stroke();
        ctx.restore();
      }

      // Flying electric spark dots
      for (let i = 0; i < 6; i++) {
        const ang = (i * Math.PI) / 3 + t * 8;
        const r = 6 + posMod(t * 3 + i * 0.2, 1) * 20;
        ctx.beginPath();
        ctx.arc(Math.cos(ang) * r, Math.sin(ang) * r, 2.2, 0, Math.PI * 2);
        ctx.fillStyle = isColorFilled ? warmHighlight : mainStroke;
        ctx.fill();
      }
      return true;
    }

    // 30. سونے کے سکوں کا ڈھیر اور پائپ لائن: raining gold coins piling up + light flowing in golden pipeline
    case 'cw-gold-coins-pipeline': {
      // Golden Pipeline running across top-left to right
      rr(ctx, -50, -34, 100, 14, 4);
      fillAndStroke('#B45309');
      // Pipe flange rings
      for (const fx of [-26, 2, 30]) {
        rr(ctx, fx - 3, -37, 6, 20, 2);
        fillAndStroke('#F59E0B');
      }

      // Luminous golden light pulses flowing continuously through the pipeline
      if (isColorFilled) {
        ctx.save();
        ctx.beginPath();
        rr(ctx, -48, -32, 96, 10, 3);
        ctx.clip();
        for (let pIdx = 0; pIdx < 3; pIdx++) {
          const px = -56 + posMod(t * 58 + pIdx * 42, 126);
          const g = ctx.createLinearGradient(px - 16, 0, px + 16, 0);
          g.addColorStop(0, 'rgba(254,240,138,0)');
          g.addColorStop(0.5, 'rgba(254,249,195,0.95)');
          g.addColorStop(1, 'rgba(254,240,138,0)');
          ctx.fillStyle = g;
          ctx.fillRect(px - 16, -33, 32, 12);
        }
        ctx.restore();
      }

      // Growing pile of gold coins at bottom
      const moundCoins = [
        [-28, 36], [-14, 36], [0, 36], [14, 36], [28, 36],
        [-20, 27], [-6, 27], [8, 27], [22, 27],
        [-12, 18], [2, 18], [15, 18],
        [-4, 9], [8, 9],
      ];
      for (const [mx, my] of moundCoins) {
        ctx.beginPath();
        ctx.ellipse(mx, my, 9, 4.5, 0, 0, Math.PI * 2);
        fillAndStroke('#FACC15');
      }

      // Coins falling continuously from above onto the pile
      for (let i = 0; i < 5; i++) {
        const fu = posMod(t * 1.15 + i * 0.2, 1);
        const cx = -24 + i * 12;
        const cy = -18 + fu * 44;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(Math.max(0.25, Math.abs(Math.cos(t * 6 + i))), 1);
        ctx.beginPath();
        ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
        fillAndStroke('#FDE047');
        ctx.restore();
      }
      return true;
    }

    // 31. مارکیٹ شیئر گراف اور تیر کے نشان: green upward chart surging + red downward chart plunging
    case 'cw-market-share-graph': {
      // Clean chart frame & subtle grid
      rr(ctx, -48, -42, 96, 84, 6);
      fillAndStroke('#0F172A');

      ctx.strokeStyle = isColorFilled ? 'rgba(148,163,184,0.22)' : mainStroke;
      ctx.lineWidth = 1;
      for (let g = -26; g <= 26; g += 13) {
        ctx.beginPath();
        ctx.moveTo(-42, g);
        ctx.lineTo(42, g);
        ctx.stroke();
      }

      const prog = 0.25 + 0.75 * posMod(t * 0.55, 1);

      // Green Upward Market Share Line + Arrowhead
      const greenPts: [number, number][] = [
        [-38, 24],
        [-18, 12],
        [0, 4],
        [18, -14],
        [36, -30],
      ];
      ctx.save();
      ctx.strokeStyle = isColorFilled ? '#22C55E' : mainStroke;
      ctx.lineWidth = 3.6;
      ctx.beginPath();
      const gSteps = Math.max(1, Math.floor(prog * (greenPts.length - 1)));
      const gFrac = prog * (greenPts.length - 1) - gSteps;
      ctx.moveTo(greenPts[0][0], greenPts[0][1]);
      let gx = greenPts[0][0];
      let gy = greenPts[0][1];
      for (let i = 1; i <= gSteps; i++) {
        gx = greenPts[i][0];
        gy = greenPts[i][1];
        ctx.lineTo(gx, gy);
      }
      if (gSteps < greenPts.length - 1) {
        gx = greenPts[gSteps][0] + (greenPts[gSteps + 1][0] - greenPts[gSteps][0]) * gFrac;
        gy = greenPts[gSteps][1] + (greenPts[gSteps + 1][1] - greenPts[gSteps][1]) * gFrac;
        ctx.lineTo(gx, gy);
      }
      ctx.stroke();

      // Green Arrow Tip
      ctx.beginPath();
      ctx.moveTo(gx + 5, gy - 5);
      ctx.lineTo(gx - 6, gy - 4);
      ctx.lineTo(gx + 1, gy + 5);
      ctx.closePath();
      fillAndStroke('#22C55E');
      ctx.restore();

      // Red Downward Market Share Line + Arrowhead
      const redPts: [number, number][] = [
        [-38, -22],
        [-18, -10],
        [0, -2],
        [18, 16],
        [36, 30],
      ];
      ctx.save();
      ctx.strokeStyle = isColorFilled ? '#EF4444' : mainStroke;
      ctx.lineWidth = 3.6;
      ctx.beginPath();
      const rSteps = Math.max(1, Math.floor(prog * (redPts.length - 1)));
      const rFrac = prog * (redPts.length - 1) - rSteps;
      ctx.moveTo(redPts[0][0], redPts[0][1]);
      let rx = redPts[0][0];
      let ry = redPts[0][1];
      for (let i = 1; i <= rSteps; i++) {
        rx = redPts[i][0];
        ry = redPts[i][1];
        ctx.lineTo(rx, ry);
      }
      if (rSteps < redPts.length - 1) {
        rx = redPts[rSteps][0] + (redPts[rSteps + 1][0] - redPts[rSteps][0]) * rFrac;
        ry = redPts[rSteps][1] + (redPts[rSteps + 1][1] - redPts[rSteps][1]) * rFrac;
        ctx.lineTo(rx, ry);
      }
      ctx.stroke();

      // Red Arrow Tip
      ctx.beginPath();
      ctx.moveTo(rx + 5, ry + 5);
      ctx.lineTo(rx - 6, ry + 4);
      ctx.lineTo(rx + 1, ry - 5);
      ctx.closePath();
      fillAndStroke('#EF4444');
      ctx.restore();

      return true;
    }

    default:
      return false;
  }
}
