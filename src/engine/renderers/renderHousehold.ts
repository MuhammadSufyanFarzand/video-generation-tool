import { RenderParams, posMod, drawSpokedWheel } from './helpers';

export function renderHouseholdObject(objectId: string, p: RenderParams): boolean {
  const {
    ctx,
    t,
    mainStroke: stroke,
    subStroke: accent,
    primaryFill: fill,
    isOutlineOnly: isOutline,
  } = p;

  switch (objectId) {
    case 'opening-door': {
      // Door frame + swinging perspective door + brass knob
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 4;
      ctx.strokeRect(-42, -68, 84, 136);
      const swing = 0.35 + Math.abs(Math.sin(t * 2.5)) * 0.65;
      const doorW = 76 * swing;
      const skewY = (1 - swing) * 18;
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.beginPath();
      ctx.moveTo(-38, -64);
      ctx.lineTo(-38 + doorW, -64 + skewY);
      ctx.lineTo(-38 + doorW, 64 - skewY);
      ctx.lineTo(-38, 64);
      ctx.closePath();
      if (!isOutline) ctx.fill();
      ctx.stroke();
      // Door panels
      ctx.lineWidth = 2;
      ctx.strokeRect(-30, -50, doorW * 0.72, 42);
      ctx.strokeRect(-30, 6, doorW * 0.72, 42);
      // Knob
      ctx.fillStyle = isOutline ? 'transparent' : accent;
      ctx.beginPath();
      ctx.arc(-38 + doorW * 0.85, 0, 5, 0, Math.PI * 2);
      if (!isOutline) ctx.fill();
      ctx.stroke();
      return true;
    }

    case 'swinging-window': {
      // Double casement window opening outward + curtains
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      ctx.strokeRect(-58, -52, 116, 104);
      // Window sill
      ctx.fillStyle = isOutline ? 'transparent' : accent;
      ctx.beginPath();
      ctx.roundRect(-64, 52, 128, 10, 3);
      if (!isOutline) ctx.fill();
      ctx.stroke();
      const openW = 22 + Math.abs(Math.sin(t * 2.4)) * 30;
      // Left sash
      ctx.fillStyle = isOutline ? 'transparent' : fill + '44';
      ctx.strokeRect(-54, -48, openW, 96);
      if (!isOutline) ctx.fillRect(-54, -48, openW, 96);
      // Right sash
      ctx.strokeRect(54 - openW, -48, openW, 96);
      if (!isOutline) ctx.fillRect(54 - openW, -48, openW, 96);
      // Cross bars
      ctx.beginPath();
      ctx.moveTo(-54, 0);
      ctx.lineTo(-54 + openW, 0);
      ctx.moveTo(54 - openW, 0);
      ctx.lineTo(54, 0);
      ctx.stroke();
      return true;
    }

    case 'ceiling-fan': {
      // Ceiling mount rod + spinning 4-blade ceiling fan
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-16, -68);
      ctx.lineTo(16, -68);
      ctx.moveTo(0, -68);
      ctx.lineTo(0, -10);
      ctx.stroke();
      ctx.save();
      ctx.translate(0, -6);
      const spin = t * 9;
      for (let i = 0; i < 4; i++) {
        const a = spin + (i * Math.PI) / 2;
        const bx = Math.cos(a) * 62;
        const by = Math.sin(a) * 18;
        ctx.fillStyle = isOutline ? 'transparent' : fill;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(bx - Math.sin(a) * 10, by + Math.cos(a) * 4);
        ctx.lineTo(bx + Math.sin(a) * 10, by - Math.cos(a) * 4);
        ctx.closePath();
        if (!isOutline) ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = isOutline ? 'transparent' : accent;
      ctx.beginPath();
      ctx.ellipse(0, 0, 18, 9, 0, 0, Math.PI * 2);
      if (!isOutline) ctx.fill();
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'desk-lamp': {
      // Articulated architect desk lamp with warm glowing light cone
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      // Base
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.beginPath();
      ctx.roundRect(-48, 48, 52, 12, 5);
      if (!isOutline) ctx.fill();
      ctx.stroke();
      // Articulated arm
      const nod = Math.sin(t * 2.5) * 0.12;
      ctx.beginPath();
      ctx.moveTo(-22, 48);
      ctx.lineTo(-42, -8);
      ctx.lineTo(-6, -46);
      ctx.stroke();
      // Joint circles
      ctx.beginPath();
      ctx.arc(-42, -8, 5, 0, Math.PI * 2);
      ctx.arc(-6, -46, 5, 0, Math.PI * 2);
      ctx.stroke();
      // Shade + light beam
      ctx.save();
      ctx.translate(-6, -46);
      ctx.rotate(nod);
      if (!isOutline) {
        ctx.fillStyle = accent + '35';
        ctx.beginPath();
        ctx.moveTo(16, 12);
        ctx.lineTo(68, 86);
        ctx.lineTo(-12, 86);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = isOutline ? 'transparent' : accent;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(28, -8);
      ctx.lineTo(36, 18);
      ctx.lineTo(6, 16);
      ctx.closePath();
      if (!isOutline) ctx.fill();
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'office-chair': {
      // Swiveling ergonomic office chair on 5 casters
      const swivel = Math.sin(t * 3) * 0.35;
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      // Seat & Backrest
      ctx.save();
      ctx.scale(Math.cos(swivel), 1);
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.beginPath();
      ctx.roundRect(-26, -58, 52, 54, 10);
      if (!isOutline) ctx.fill();
      ctx.stroke();
      ctx.fillStyle = isOutline ? 'transparent' : accent;
      ctx.beginPath();
      ctx.roundRect(-32, 0, 64, 14, 6);
      if (!isOutline) ctx.fill();
      ctx.stroke();
      // Armrests
      ctx.beginPath();
      ctx.moveTo(-32, 4);
      ctx.lineTo(-36, -18);
      ctx.lineTo(-24, -18);
      ctx.moveTo(32, 4);
      ctx.lineTo(36, -18);
      ctx.lineTo(24, -18);
      ctx.stroke();
      ctx.restore();
      // Pedestal + casters
      ctx.beginPath();
      ctx.moveTo(0, 14);
      ctx.lineTo(0, 44);
      ctx.moveTo(-36, 52);
      ctx.lineTo(0, 40);
      ctx.lineTo(36, 52);
      ctx.stroke();
      drawSpokedWheel(ctx, -36, 58, 6, t * 5, stroke, accent, isOutline);
      drawSpokedWheel(ctx, 0, 58, 6, t * 5, stroke, accent, isOutline);
      drawSpokedWheel(ctx, 36, 58, 6, t * 5, stroke, accent, isOutline);
      return true;
    }

    case 'trolley-cart': {
      // Supermarket shopping cart with wire mesh and rolling wheels
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3;
      // Handle & frame
      ctx.beginPath();
      ctx.moveTo(-54, -46);
      ctx.lineTo(-38, -46);
      ctx.lineTo(-22, 26);
      ctx.lineTo(38, 26);
      ctx.stroke();
      // Wire basket
      ctx.fillStyle = isOutline ? 'transparent' : fill + '33';
      ctx.beginPath();
      ctx.moveTo(-38, -36);
      ctx.lineTo(52, -30);
      ctx.lineTo(42, 12);
      ctx.lineTo(-26, 12);
      ctx.closePath();
      if (!isOutline) ctx.fill();
      ctx.stroke();
      // Grid wires
      ctx.lineWidth = 1.8;
      for (let x = -18; x <= 32; x += 16) {
        ctx.beginPath();
        ctx.moveTo(x, -34);
        ctx.lineTo(x - 4, 12);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(-32, -12);
      ctx.lineTo(46, -10);
      ctx.stroke();
      drawSpokedWheel(ctx, -18, 38, 10, t * 8, stroke, accent, isOutline);
      drawSpokedWheel(ctx, 34, 38, 10, t * 8, stroke, accent, isOutline);
      return true;
    }

    case 'dropping-pencil': {
      // Wooden hexagonal pencil bouncing on its eraser/tip
      const bounce = Math.abs(Math.sin(t * 5.5)) * 22;
      const tilt = Math.sin(t * 5.5) * 0.25;
      ctx.save();
      ctx.translate(0, 12 - bounce);
      ctx.rotate(-0.4 + tilt);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3;
      // Body
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.fillRect(-10, -48, 20, 72);
      ctx.strokeRect(-10, -48, 20, 72);
      // Eraser top
      ctx.fillStyle = isOutline ? 'transparent' : accent;
      ctx.fillRect(-10, -64, 20, 16);
      ctx.strokeRect(-10, -64, 20, 16);
      // Wood cone + graphite tip
      ctx.beginPath();
      ctx.moveTo(-10, 24);
      ctx.lineTo(0, 48);
      ctx.lineTo(10, 24);
      ctx.closePath();
      ctx.stroke();
      ctx.fillStyle = stroke;
      ctx.beginPath();
      ctx.moveTo(-4, 38);
      ctx.lineTo(0, 48);
      ctx.lineTo(4, 38);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      return true;
    }

    case 'writing-pen': {
      // Fountain pen drawing a flowing ink wave line
      const penX = Math.sin(t * 3.5) * 32;
      ctx.strokeStyle = accent;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      for (let x = -54; x <= penX; x += 4) {
        const y = 38 + Math.sin(x * 0.12 + t * 4) * 8;
        if (x === -54) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      ctx.save();
      ctx.translate(penX, 38 + Math.sin(penX * 0.12 + t * 4) * 8);
      ctx.rotate(0.55);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3;
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.beginPath();
      ctx.roundRect(-8, -78, 16, 56, 5);
      if (!isOutline) ctx.fill();
      ctx.stroke();
      // Fountain nib
      ctx.fillStyle = isOutline ? 'transparent' : accent;
      ctx.beginPath();
      ctx.moveTo(-7, -22);
      ctx.lineTo(0, 0);
      ctx.lineTo(7, -22);
      ctx.closePath();
      if (!isOutline) ctx.fill();
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'flipping-book': {
      // Open hardcover book with animated flipping pages
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      // Left & right open covers
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.beginPath();
      ctx.moveTo(0, 28);
      ctx.quadraticCurveTo(-32, 16, -64, 24);
      ctx.lineTo(-58, -32);
      ctx.quadraticCurveTo(-28, -40, 0, -26);
      ctx.quadraticCurveTo(28, -40, 58, -32);
      ctx.lineTo(64, 24);
      ctx.quadraticCurveTo(32, 16, 0, 28);
      ctx.closePath();
      if (!isOutline) ctx.fill();
      ctx.stroke();
      // Spine
      ctx.beginPath();
      ctx.moveTo(0, -26);
      ctx.lineTo(0, 28);
      ctx.stroke();
      // Flipping page arc
      const flip = posMod(t * 1.6, 1);
      const angle = -Math.PI * 0.15 - flip * Math.PI * 0.7;
      const px = Math.cos(angle) * 54;
      const py = Math.sin(angle) * 26;
      ctx.fillStyle = isOutline ? 'transparent' : accent;
      ctx.beginPath();
      ctx.moveTo(0, -26);
      ctx.quadraticCurveTo(px * 0.6, py - 28, px, py - 12);
      ctx.lineTo(px, py + 36);
      ctx.quadraticCurveTo(px * 0.6, py + 18, 0, 28);
      ctx.closePath();
      if (!isOutline) ctx.fill();
      ctx.stroke();
      return true;
    }

    case 'scissors-cutting': {
      // Snipping tailor scissors with two blades pivoting
      const snip = 0.18 + Math.abs(Math.sin(t * 7)) * 0.42;
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      for (const dir of [-1, 1]) {
        ctx.save();
        ctx.rotate(dir * snip);
        // Blade
        ctx.fillStyle = isOutline ? 'transparent' : accent;
        ctx.beginPath();
        ctx.moveTo(-8, 0);
        ctx.lineTo(64, -dir * 4);
        ctx.lineTo(54, dir * 8);
        ctx.closePath();
        if (!isOutline) ctx.fill();
        ctx.stroke();
        // Finger loop handle
        ctx.beginPath();
        ctx.moveTo(-8, 0);
        ctx.lineTo(-34, dir * 16);
        ctx.stroke();
        ctx.fillStyle = isOutline ? 'transparent' : fill;
        ctx.beginPath();
        ctx.ellipse(-46, dir * 22, 16, 11, dir * 0.3, 0, Math.PI * 2);
        if (!isOutline) ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      // Pivot screw
      ctx.fillStyle = stroke;
      ctx.beginPath();
      ctx.arc(0, 0, 4, 0, Math.PI * 2);
      ctx.fill();
      return true;
    }

    case 'paper-tape': {
      // Tape dispenser with rotating tape roll and serrated cutter
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.beginPath();
      ctx.moveTo(-54, 32);
      ctx.lineTo(54, 32);
      ctx.lineTo(54, 4);
      ctx.lineTo(24, 4);
      ctx.arc(-14, -4, 34, 0.2, Math.PI, true);
      ctx.closePath();
      if (!isOutline) ctx.fill();
      ctx.stroke();
      // Rotating tape wheel
      drawSpokedWheel(ctx, -14, -4, 22, t * 4, stroke, accent, isOutline);
      // Tape strip pulling out
      const pull = 12 + posMod(t * 28, 28);
      ctx.strokeStyle = accent;
      ctx.beginPath();
      ctx.moveTo(4, -20);
      ctx.lineTo(54, 4);
      ctx.lineTo(54 + pull, -8);
      ctx.stroke();
      return true;
    }

    case 'stapler-punch': {
      // Desktop stapler pressing down to staple
      const press = Math.abs(Math.sin(t * 4.5)) * 0.32;
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      // Base
      ctx.fillStyle = isOutline ? 'transparent' : accent;
      ctx.beginPath();
      ctx.roundRect(-56, 20, 112, 14, 5);
      if (!isOutline) ctx.fill();
      ctx.stroke();
      // Top arm hinged at back (-48, 20)
      ctx.save();
      ctx.translate(-48, 20);
      ctx.rotate(-0.38 + press);
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.beginPath();
      ctx.roundRect(0, -24, 104, 22, 6);
      if (!isOutline) ctx.fill();
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'coffee-cup': {
      // Ceramic coffee mug on saucer with rising wavy steam lines
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      // Saucer
      ctx.fillStyle = isOutline ? 'transparent' : accent;
      ctx.beginPath();
      ctx.ellipse(0, 44, 52, 10, 0, 0, Math.PI * 2);
      if (!isOutline) ctx.fill();
      ctx.stroke();
      // Handle
      ctx.beginPath();
      ctx.arc(34, 12, 16, -Math.PI * 0.45, Math.PI * 0.45);
      ctx.stroke();
      // Cup body
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.beginPath();
      ctx.moveTo(-36, -16);
      ctx.lineTo(36, -16);
      ctx.quadraticCurveTo(32, 42, 0, 42);
      ctx.quadraticCurveTo(-32, 42, -36, -16);
      ctx.closePath();
      if (!isOutline) ctx.fill();
      ctx.stroke();
      // Rising steam
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2.8;
      for (let i = -1; i <= 1; i++) {
        const lift = posMod(t * 26 + i * 12, 28);
        ctx.beginPath();
        ctx.moveTo(i * 16, -24 - lift * 0.3);
        ctx.bezierCurveTo(i * 16 - 8, -36 - lift * 0.5, i * 16 + 8, -48 - lift * 0.7, i * 16, -60 - lift * 0.4);
        ctx.stroke();
      }
      return true;
    }

    case 'plate-spinning': {
      // Acrobat plate spinning rapidly on a vertical wooden stick
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      // Vertical stick
      ctx.beginPath();
      ctx.moveTo(0, -18);
      ctx.lineTo(0, 66);
      ctx.stroke();
      // Tilting & spinning plate
      const wobble = Math.sin(t * 7) * 0.18;
      ctx.save();
      ctx.translate(0, -22);
      ctx.rotate(wobble);
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.beginPath();
      ctx.ellipse(0, 0, 56, 14, 0, 0, Math.PI * 2);
      if (!isOutline) ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = accent;
      ctx.beginPath();
      ctx.ellipse(0, 0, 38, 8, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'fork-knife': {
      // Crossed fork and table knife clinking together
      const clink = Math.sin(t * 5) * 0.22;
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      // Fork
      ctx.save();
      ctx.translate(-22, 0);
      ctx.rotate(-0.35 + clink);
      ctx.beginPath();
      ctx.moveTo(0, 54);
      ctx.lineTo(0, -14);
      ctx.moveTo(-12, -14);
      ctx.lineTo(12, -14);
      for (let x = -12; x <= 12; x += 8) {
        ctx.moveTo(x, -14);
        ctx.lineTo(x, -48);
      }
      ctx.stroke();
      ctx.restore();
      // Knife
      ctx.save();
      ctx.translate(22, 0);
      ctx.rotate(0.35 - clink);
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.beginPath();
      ctx.moveTo(0, 54);
      ctx.lineTo(0, -48);
      ctx.quadraticCurveTo(16, -28, 12, 8);
      ctx.lineTo(0, 8);
      if (!isOutline) ctx.fill();
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'boiling-kettle': {
      // Whistling stove kettle vibrating with steam puffing from spout
      const rattle = Math.sin(t * 24) * 2;
      ctx.save();
      ctx.translate(rattle, 0);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      // Handle arch
      ctx.beginPath();
      ctx.arc(0, -12, 34, Math.PI, 0);
      ctx.stroke();
      // Spout
      ctx.fillStyle = isOutline ? 'transparent' : accent;
      ctx.beginPath();
      ctx.moveTo(32, 6);
      ctx.lineTo(54, -18);
      ctx.lineTo(44, -24);
      ctx.lineTo(24, -4);
      ctx.closePath();
      if (!isOutline) ctx.fill();
      ctx.stroke();
      // Kettle dome
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.beginPath();
      ctx.arc(0, 26, 38, Math.PI, 0);
      ctx.closePath();
      if (!isOutline) ctx.fill();
      ctx.stroke();
      // Steam puffs from spout
      const puff = posMod(t * 28, 26);
      ctx.strokeStyle = accent;
      ctx.beginPath();
      ctx.arc(56 + puff * 0.6, -26 - puff * 0.5, 5 + puff * 0.25, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'blender-whirring': {
      // Kitchen blender with swirling vortex inside glass pitcher
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      // Base motor housing
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.beginPath();
      ctx.moveTo(-32, 20);
      ctx.lineTo(32, 20);
      ctx.lineTo(38, 60);
      ctx.lineTo(-38, 60);
      ctx.closePath();
      if (!isOutline) ctx.fill();
      ctx.stroke();
      // Dial
      ctx.beginPath();
      ctx.arc(0, 42, 9, 0, Math.PI * 2);
      ctx.stroke();
      // Pitcher + lid + handle
      ctx.beginPath();
      ctx.moveTo(-36, -50);
      ctx.lineTo(36, -50);
      ctx.lineTo(28, 20);
      ctx.lineTo(-28, 20);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(-40, -60, 80, 10, 4);
      ctx.stroke();
      // Swirling smoothie inside
      ctx.strokeStyle = accent;
      ctx.lineWidth = 3;
      const wave = Math.sin(t * 12) * 8;
      ctx.beginPath();
      ctx.moveTo(-30, -14);
      ctx.bezierCurveTo(-10, -14 + wave, 10, -14 - wave, 30, -14);
      ctx.stroke();
      return true;
    }

    case 'washing-machine': {
      // Front-load washing machine with rotating drum window
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.beginPath();
      ctx.roundRect(-48, -60, 96, 120, 8);
      if (!isOutline) ctx.fill();
      ctx.stroke();
      // Control panel line & buttons
      ctx.beginPath();
      ctx.moveTo(-48, -34);
      ctx.lineTo(48, -34);
      ctx.arc(26, -47, 7, 0, Math.PI * 2);
      ctx.stroke();
      // Porthole drum
      ctx.fillStyle = isOutline ? 'transparent' : '#ffffff44';
      ctx.beginPath();
      ctx.arc(0, 12, 32, 0, Math.PI * 2);
      if (!isOutline) ctx.fill();
      ctx.stroke();
      // Spinning laundry wave inside drum
      ctx.save();
      ctx.translate(0, 12);
      ctx.rotate(t * 6);
      ctx.fillStyle = isOutline ? 'transparent' : accent;
      ctx.beginPath();
      ctx.arc(0, 0, 24, 0, Math.PI);
      ctx.closePath();
      if (!isOutline) ctx.fill();
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'iron-sliding': {
      // Steam clothes iron gliding back and forth with steam bursts
      const slide = Math.sin(t * 4) * 20;
      ctx.save();
      ctx.translate(slide, 0);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.beginPath();
      ctx.moveTo(-54, 24);
      ctx.lineTo(46, 24);
      ctx.quadraticCurveTo(30, -12, -24, -14);
      ctx.lineTo(-46, -14);
      ctx.closePath();
      if (!isOutline) ctx.fill();
      ctx.stroke();
      // Handle arch
      ctx.beginPath();
      ctx.moveTo(-42, -14);
      ctx.lineTo(-34, -34);
      ctx.lineTo(14, -34);
      ctx.lineTo(18, -8);
      ctx.stroke();
      // Steam puffs underneath
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2.5;
      for (let x = -30; x <= 30; x += 20) {
        ctx.beginPath();
        ctx.moveTo(x, 28);
        ctx.lineTo(x - 6, 42);
        ctx.stroke();
      }
      ctx.restore();
      return true;
    }

    case 'broom-sweeping': {
      // Long-handle broom sweeping left and right with dust specks
      const sweep = Math.sin(t * 5) * 0.35;
      ctx.save();
      ctx.translate(0, -45);
      ctx.rotate(sweep);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 4;
      // Handle
      ctx.beginPath();
      ctx.moveTo(0, -15);
      ctx.lineTo(0, 62);
      ctx.stroke();
      // Bristle fan head
      ctx.fillStyle = isOutline ? 'transparent' : accent;
      ctx.beginPath();
      ctx.moveTo(-14, 62);
      ctx.lineTo(14, 62);
      ctx.lineTo(30, 102);
      ctx.lineTo(-30, 102);
      ctx.closePath();
      if (!isOutline) ctx.fill();
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'mop-wiping': {
      // Wet string mop swishing across a shiny floor puddle
      const wipe = Math.sin(t * 4.5) * 24;
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(0, 48, 54, 10, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.save();
      ctx.translate(wipe, 0);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-12, -56);
      ctx.lineTo(0, 26);
      ctx.stroke();
      // Mop strands
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.beginPath();
      ctx.moveTo(-16, 26);
      ctx.lineTo(16, 26);
      ctx.quadraticCurveTo(32, 48, 22, 50);
      ctx.lineTo(-22, 50);
      ctx.quadraticCurveTo(-32, 48, -16, 26);
      if (!isOutline) ctx.fill();
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'vacuum-cleaner': {
      // Canister vacuum cleaner with flexible hose and suction nozzle
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      // Canister body
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.beginPath();
      ctx.roundRect(-56, 4, 58, 38, 16);
      if (!isOutline) ctx.fill();
      ctx.stroke();
      drawSpokedWheel(ctx, -42, 44, 12, t * 5, stroke, accent, isOutline);
      // Curved hose + wand nozzle moving back & forth
      const wandX = 24 + Math.sin(t * 5) * 16;
      ctx.beginPath();
      ctx.moveTo(2, 18);
      ctx.bezierCurveTo(18, -32, wandX - 18, -32, wandX, 46);
      ctx.stroke();
      // Floor nozzle
      ctx.fillStyle = isOutline ? 'transparent' : accent;
      ctx.beginPath();
      ctx.roundRect(wandX - 14, 44, 28, 10, 4);
      if (!isOutline) ctx.fill();
      ctx.stroke();
      return true;
    }

    case 'tossing-pillow': {
      // Fluffy pinched-corner cushion tossing and rotating softly
      const floatY = Math.sin(t * 4) * 12;
      const rot = Math.sin(t * 2.5) * 0.25;
      ctx.save();
      ctx.translate(0, floatY);
      ctx.rotate(rot);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.beginPath();
      ctx.moveTo(-46, -34);
      ctx.quadraticCurveTo(0, -24, 46, -34);
      ctx.quadraticCurveTo(36, 0, 46, 34);
      ctx.quadraticCurveTo(0, 24, -46, 34);
      ctx.quadraticCurveTo(-36, 0, -46, -34);
      ctx.closePath();
      if (!isOutline) ctx.fill();
      ctx.stroke();
      // Center button tuft
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return true;
    }

    case 'blankets-folding': {
      // Stack of folded cozy blankets with top layer folding over
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      for (let i = 0; i < 3; i++) {
        const y = 26 - i * 18;
        ctx.fillStyle = isOutline ? 'transparent' : i % 2 === 0 ? fill : accent;
        ctx.beginPath();
        ctx.roundRect(-48, y, 96, 18, 9);
        if (!isOutline) ctx.fill();
        ctx.stroke();
      }
      // Top flap folding
      const fold = Math.sin(t * 3.5) * 28;
      ctx.fillStyle = isOutline ? 'transparent' : accent;
      ctx.beginPath();
      ctx.moveTo(-48, -10);
      ctx.quadraticCurveTo(0, -36 - fold, 48, -10);
      ctx.closePath();
      if (!isOutline) ctx.fill();
      ctx.stroke();
      return true;
    }

    case 'gift-box': {
      // Ribbon-wrapped gift box with lid popping open in excitement
      const pop = Math.abs(Math.sin(t * 4.5)) * 18;
      const tilt = Math.sin(t * 4.5) * 0.16;
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      // Box base
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.fillRect(-40, -6, 80, 58);
      ctx.strokeRect(-40, -6, 80, 58);
      // Vertical ribbon
      ctx.fillStyle = isOutline ? 'transparent' : accent;
      ctx.fillRect(-10, -6, 20, 58);
      ctx.strokeRect(-10, -6, 20, 58);
      // Popping Lid + Bow
      ctx.save();
      ctx.translate(0, -12 - pop);
      ctx.rotate(tilt);
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.fillRect(-46, -14, 92, 16);
      ctx.strokeRect(-46, -14, 92, 16);
      // Bow loops
      ctx.strokeStyle = accent;
      ctx.beginPath();
      ctx.ellipse(-16, -24, 16, 9, -0.4, 0, Math.PI * 2);
      ctx.ellipse(16, -24, 16, 9, 0.4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'burning-candle': {
      // Pillar candle on holder with flickering teardrop flame and wax drip
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      // Holder dish
      ctx.beginPath();
      ctx.ellipse(0, 56, 38, 8, 0, 0, Math.PI * 2);
      ctx.stroke();
      // Candle pillar
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.beginPath();
      ctx.roundRect(-20, -12, 40, 68, 4);
      if (!isOutline) ctx.fill();
      ctx.stroke();
      // Wick
      ctx.beginPath();
      ctx.moveTo(0, -12);
      ctx.lineTo(0, -22);
      ctx.stroke();
      // Flickering flame
      const sway = Math.sin(t * 10) * 5;
      ctx.fillStyle = isOutline ? 'transparent' : accent;
      ctx.beginPath();
      ctx.moveTo(0, -22);
      ctx.quadraticCurveTo(-16, -38, sway, -62);
      ctx.quadraticCurveTo(16, -38, 0, -22);
      if (!isOutline) ctx.fill();
      ctx.stroke();
      return true;
    }

    case 'picture-frame': {
      // Hanging wall frame swinging gently on a nail cord with mountain landscape
      const swing = Math.sin(t * 2.8) * 0.14;
      ctx.save();
      ctx.translate(0, -56);
      ctx.rotate(swing);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3;
      // Nail & wire
      ctx.beginPath();
      ctx.arc(0, 0, 4, 0, Math.PI * 2);
      ctx.moveTo(-36, 26);
      ctx.lineTo(0, 0);
      ctx.lineTo(36, 26);
      ctx.stroke();
      // Outer & inner frame
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.strokeRect(-48, 26, 96, 76);
      ctx.strokeRect(-38, 36, 76, 56);
      // Mountain & sun art inside
      ctx.beginPath();
      ctx.moveTo(-38, 82);
      ctx.lineTo(-14, 54);
      ctx.lineTo(8, 76);
      ctx.lineTo(22, 60);
      ctx.lineTo(38, 82);
      ctx.stroke();
      ctx.fillStyle = isOutline ? 'transparent' : accent;
      ctx.beginPath();
      ctx.arc(20, 48, 7, 0, Math.PI * 2);
      if (!isOutline) ctx.fill();
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'hanging-mirror': {
      // Oval vanity mirror with moving diagonal light glint reflection
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 4;
      ctx.fillStyle = isOutline ? 'transparent' : fill + '44';
      ctx.beginPath();
      ctx.ellipse(0, 0, 40, 56, 0, 0, Math.PI * 2);
      if (!isOutline) ctx.fill();
      ctx.stroke();
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, 33, 48, 0, 0, Math.PI * 2);
      ctx.stroke();
      // Shimmering diagonal glare lines
      const glint = Math.sin(t * 3) * 18;
      ctx.strokeStyle = accent;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-18 + glint, -26);
      ctx.lineTo(10 + glint, 24);
      ctx.moveTo(-8 + glint, -32);
      ctx.lineTo(18 + glint, 14);
      ctx.stroke();
      return true;
    }

    case 'key-keyhole': {
      // Vintage ornate key rotating inside an escutcheon keyhole plate
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      // Escutcheon plate on right
      ctx.fillStyle = isOutline ? 'transparent' : accent;
      ctx.beginPath();
      ctx.roundRect(18, -36, 36, 72, 16);
      if (!isOutline) ctx.fill();
      ctx.stroke();
      // Key turning
      const slide = Math.sin(t * 3) * 8;
      ctx.save();
      ctx.translate(slide, 0);
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.beginPath();
      ctx.arc(-36, 0, 18, 0, Math.PI * 2);
      if (!isOutline) ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-18, 0);
      ctx.lineTo(34, 0);
      ctx.moveTo(16, 0);
      ctx.lineTo(16, 14);
      ctx.moveTo(26, 0);
      ctx.lineTo(26, 18);
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'umbrella-opening': {
      // Rain umbrella canopy expanding and contracting on a J-handle shaft
      const open = 0.45 + Math.abs(Math.sin(t * 2.8)) * 0.55;
      const w = 62 * open;
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      // Shaft & J-hook handle
      ctx.beginPath();
      ctx.moveTo(0, -58);
      ctx.lineTo(0, 48);
      ctx.arc(-10, 48, 10, 0, Math.PI);
      ctx.stroke();
      // Canopy dome
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.beginPath();
      ctx.arc(0, -8, w, Math.PI, 0);
      ctx.closePath();
      if (!isOutline) ctx.fill();
      ctx.stroke();
      return true;
    }

    case 'rolling-suitcase': {
      // Travel spinner suitcase rolling on wheels with telescoping handle
      const handleH = 26 + Math.abs(Math.sin(t * 3)) * 22;
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      // Telescoping handle
      ctx.beginPath();
      ctx.moveTo(-14, -28);
      ctx.lineTo(-14, -28 - handleH);
      ctx.lineTo(14, -28 - handleH);
      ctx.lineTo(14, -28);
      ctx.stroke();
      // Hardshell body
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.beginPath();
      ctx.roundRect(-34, -28, 68, 76, 10);
      if (!isOutline) ctx.fill();
      ctx.stroke();
      // Ribbed grooves
      ctx.lineWidth = 2;
      for (let x = -18; x <= 18; x += 18) {
        ctx.beginPath();
        ctx.moveTo(x, -18);
        ctx.lineTo(x, 38);
        ctx.stroke();
      }
      drawSpokedWheel(ctx, -22, 56, 8, t * 7, stroke, accent, isOutline);
      drawSpokedWheel(ctx, 22, 56, 8, t * 7, stroke, accent, isOutline);
      return true;
    }

    case 'backpack-zipper': {
      // School backpack with front pocket and zipper pull sliding across
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      // Top loop
      ctx.beginPath();
      ctx.arc(0, -50, 14, Math.PI, 0);
      ctx.stroke();
      // Main pack
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.beginPath();
      ctx.roundRect(-40, -48, 80, 98, [28, 28, 10, 10]);
      if (!isOutline) ctx.fill();
      ctx.stroke();
      // Front pocket
      ctx.fillStyle = isOutline ? 'transparent' : accent;
      ctx.beginPath();
      ctx.roundRect(-28, 2, 56, 36, 8);
      if (!isOutline) ctx.fill();
      ctx.stroke();
      // Sliding zipper tab along top arch
      const zipX = Math.sin(t * 3.5) * 28;
      ctx.beginPath();
      ctx.moveTo(-32, -16);
      ctx.lineTo(32, -16);
      ctx.stroke();
      ctx.fillStyle = stroke;
      ctx.fillRect(zipX - 4, -20, 8, 14);
      return true;
    }

    case 'hanging-clothes': {
      // Wire coat hanger with a t-shirt swaying on a closet rod
      const sway = Math.sin(t * 3) * 0.16;
      ctx.save();
      ctx.translate(0, -54);
      ctx.rotate(sway);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      // Hanger hook & triangle
      ctx.beginPath();
      ctx.arc(0, -6, 8, Math.PI, Math.PI * 0.2);
      ctx.moveTo(0, 2);
      ctx.lineTo(-34, 22);
      ctx.lineTo(34, 22);
      ctx.closePath();
      ctx.stroke();
      // T-shirt hanging on it
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.beginPath();
      ctx.moveTo(-24, 18);
      ctx.lineTo(-52, 38);
      ctx.lineTo(-40, 54);
      ctx.lineTo(-28, 44);
      ctx.lineTo(-28, 104);
      ctx.lineTo(28, 104);
      ctx.lineTo(28, 44);
      ctx.lineTo(40, 54);
      ctx.lineTo(52, 38);
      ctx.lineTo(24, 18);
      ctx.closePath();
      if (!isOutline) ctx.fill();
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'toothbrush-scrub': {
      // Toothbrush scrubbing horizontally with foamy bubbles
      const scrub = Math.sin(t * 9) * 18;
      ctx.save();
      ctx.translate(scrub, 0);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      // Handle
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.beginPath();
      ctx.roundRect(-62, 4, 124, 12, 6);
      if (!isOutline) ctx.fill();
      ctx.stroke();
      // Bristles
      ctx.fillStyle = isOutline ? 'transparent' : accent;
      ctx.fillRect(24, -14, 34, 18);
      ctx.strokeRect(24, -14, 34, 18);
      // Foam bubbles
      ctx.beginPath();
      ctx.arc(32, -22, 6, 0, Math.PI * 2);
      ctx.arc(46, -24, 8, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'toothpaste-tube': {
      // Squeezed toothpaste tube extruding a swirl of paste from nozzle
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.beginPath();
      ctx.moveTo(-56, -26);
      ctx.lineTo(-56, 26);
      ctx.lineTo(18, 12);
      ctx.lineTo(18, -12);
      ctx.closePath();
      if (!isOutline) ctx.fill();
      ctx.stroke();
      // Nozzle neck
      ctx.strokeRect(18, -6, 12, 12);
      // Extruding paste ribbon
      const ribbon = 12 + Math.abs(Math.sin(t * 3.5)) * 24;
      ctx.strokeStyle = accent;
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(32, 0);
      ctx.quadraticCurveTo(32 + ribbon * 0.5, -14, 32 + ribbon, 4);
      ctx.stroke();
      return true;
    }

    case 'toilet-paper': {
      // Hanging toilet paper roll unrolling a perforated sheet downward
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      const drop = 24 + Math.abs(Math.sin(t * 3)) * 28;
      // Hanging sheet
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.fillRect(10, -14, 34, drop + 28);
      ctx.strokeRect(10, -14, 34, drop + 28);
      // Roll cylinder
      ctx.beginPath();
      ctx.roundRect(-36, -34, 66, 44, 18);
      if (!isOutline) ctx.fill();
      ctx.stroke();
      // Side core ellipse
      ctx.fillStyle = isOutline ? 'transparent' : accent;
      ctx.beginPath();
      ctx.ellipse(-20, -12, 14, 22, 0, 0, Math.PI * 2);
      if (!isOutline) ctx.fill();
      ctx.stroke();
      return true;
    }

    case 'shower-water': {
      // Overhead shower head spraying animated streams of water droplets
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      // Pipe & angled shower head
      ctx.beginPath();
      ctx.moveTo(-48, -56);
      ctx.lineTo(-10, -56);
      ctx.lineTo(4, -40);
      ctx.stroke();
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.beginPath();
      ctx.ellipse(6, -36, 28, 10, 0.35, 0, Math.PI * 2);
      if (!isOutline) ctx.fill();
      ctx.stroke();
      // Falling water streams
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2.8;
      ctx.setLineDash([8, 8]);
      ctx.lineDashOffset = -t * 48;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(6 + i * 9, -26);
        ctx.lineTo(-8 + i * 16, 56);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      return true;
    }

    case 'flushing-water': {
      // Swirling drain vortex with lever handle pressing down
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, 8, 44, 0, Math.PI * 2);
      ctx.stroke();
      // Flushing handle at top left
      const press = Math.abs(Math.sin(t * 4)) * 0.4;
      ctx.save();
      ctx.translate(-38, -42);
      ctx.rotate(press);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(24, 0);
      ctx.arc(26, 0, 5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      // Swirling water spiral inside bowl
      ctx.save();
      ctx.translate(0, 8);
      ctx.rotate(t * 7);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let a = 0; a < Math.PI * 4.5; a += 0.2) {
        const r = a * 2.4;
        const x = Math.cos(a) * r;
        const y = Math.sin(a) * r;
        if (a === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'alarm-clock-ring': {
      // Twin-bell bedside alarm clock violently ringing and jumping
      const shake = Math.sin(t * 28) * 0.14;
      ctx.save();
      ctx.rotate(shake);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      // Legs
      ctx.beginPath();
      ctx.moveTo(-24, 34);
      ctx.lineTo(-34, 54);
      ctx.moveTo(24, 34);
      ctx.lineTo(34, 54);
      ctx.stroke();
      // Twin top bells
      ctx.fillStyle = isOutline ? 'transparent' : accent;
      ctx.beginPath();
      ctx.arc(-28, -34, 16, Math.PI * 0.8, Math.PI * 2.1);
      ctx.closePath();
      if (!isOutline) ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(28, -34, 16, Math.PI * 0.9, Math.PI * 2.2);
      ctx.closePath();
      if (!isOutline) ctx.fill();
      ctx.stroke();
      // Clock face
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.beginPath();
      ctx.arc(0, 4, 38, 0, Math.PI * 2);
      if (!isOutline) ctx.fill();
      ctx.stroke();
      // Hands
      ctx.beginPath();
      ctx.moveTo(0, 4);
      ctx.lineTo(0, -18);
      ctx.moveTo(0, 4);
      ctx.lineTo(18, 4);
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'slippers-pair': {
      // Pair of cozy house slippers walking in alternating steps
      const step = Math.sin(t * 4) * 14;
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      for (const dir of [-1, 1]) {
        ctx.save();
        ctx.translate(dir * 24, dir * step);
        // Sole
        ctx.fillStyle = isOutline ? 'transparent' : fill;
        ctx.beginPath();
        ctx.roundRect(-16, -42, 32, 84, 16);
        if (!isOutline) ctx.fill();
        ctx.stroke();
        // Upper strap
        ctx.fillStyle = isOutline ? 'transparent' : accent;
        ctx.beginPath();
        ctx.roundRect(-16, -24, 32, 34, 10);
        if (!isOutline) ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      return true;
    }

    default:
      return false;
  }
}
