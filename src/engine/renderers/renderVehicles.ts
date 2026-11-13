import { drawSpokedWheel, posMod, RenderParams } from './helpers';

export function renderVehicleObject(objectId: string, p: RenderParams): boolean {
  const {
    ctx,
    t,
    mainStroke,
    subStroke,
    primaryFill,
    softFill,
    glassFill,
    warmHighlight,
    strokeWidth,
    isColorFilled,
    isOutlineOnly,
    fillAndStroke,
  } = p;

  const wheelAngle = t * 9;
  const bounce = Math.sin(t * 12) * 1.8;

  // Helper to add realistic car details (headlights, red taillight, door handle, wheel wells)
  const drawCarDetails = (frontX: number, rearX: number, yLevel: number, w1X: number, w2X: number, wR: number) => {
    // Dark recessed wheel wells
    if (isColorFilled) {
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.arc(w1X, yLevel + 4, wR + 3, Math.PI, 0);
      ctx.arc(w2X, yLevel + 4, wR + 3, Math.PI, 0);
      ctx.fill();
    }
    // Glowing front headlight
    ctx.beginPath();
    ctx.ellipse(frontX - 3, yLevel - 9, 4.5, 6.5, -0.2, 0, Math.PI * 2);
    fillAndStroke(isColorFilled ? '#FEF08A' : 'transparent', mainStroke);
    // Ruby red rear taillight
    ctx.beginPath();
    ctx.roundRect(rearX - 1, yLevel - 13, 5, 9, 2);
    fillAndStroke(isColorFilled ? '#EF4444' : 'transparent', mainStroke);
    // Metallic bumper accents
    ctx.beginPath();
    ctx.roundRect(frontX - 5, yLevel - 1, 8, 4.5, 2);
    ctx.roundRect(rearX - 3, yLevel - 1, 8, 4.5, 2);
    fillAndStroke(isColorFilled ? '#94A3B8' : 'transparent', mainStroke);
  };

  switch (objectId) {
    case 'sports-car': {
      ctx.save();
      ctx.translate(0, bounce * 0.7);
      // Carbon-fiber rear racing wing
      ctx.beginPath();
      ctx.moveTo(-60, -4);
      ctx.lineTo(-72, -20);
      ctx.lineTo(-50, -20);
      ctx.closePath();
      fillAndStroke(isColorFilled ? '#1E293B' : primaryFill, mainStroke);
      // Aerodynamic low-slung supercar body
      ctx.beginPath();
      ctx.moveTo(-68, 16);
      ctx.lineTo(-65, -5);
      ctx.lineTo(-34, -9);
      ctx.lineTo(-8, -26);
      ctx.lineTo(22, -26);
      ctx.lineTo(48, -6);
      ctx.lineTo(75, 7);
      ctx.lineTo(73, 16);
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      // Side air intake vent
      ctx.beginPath();
      ctx.moveTo(-14, 1);
      ctx.lineTo(12, -2);
      ctx.lineTo(6, 11);
      ctx.lineTo(-18, 11);
      ctx.closePath();
      fillAndStroke(isColorFilled ? '#1E293B' : softFill, mainStroke);
      // Tinted cockpit visor window
      ctx.beginPath();
      ctx.moveTo(-26, -8);
      ctx.lineTo(-5, -22);
      ctx.lineTo(18, -22);
      ctx.lineTo(40, -6);
      ctx.closePath();
      fillAndStroke(glassFill, mainStroke);
      drawCarDetails(73, -66, 16, -38, 42, 16);
      ctx.restore();
      drawSpokedWheel(ctx, -38, 20, 16, wheelAngle * 1.3, mainStroke, subStroke, isColorFilled, 5);
      drawSpokedWheel(ctx, 42, 20, 16, wheelAngle * 1.3, mainStroke, subStroke, isColorFilled, 5);
      return true;
    }

    case 'classic-car': {
      ctx.save();
      ctx.translate(0, bounce);
      // Vintage rounded beetle/classic fenders & cabin
      ctx.beginPath();
      ctx.moveTo(-64, 18);
      ctx.quadraticCurveTo(-64, -10, -38, -12);
      ctx.quadraticCurveTo(-28, -42, 0, -42);
      ctx.quadraticCurveTo(28, -42, 36, -12);
      ctx.quadraticCurveTo(64, -10, 64, 18);
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      // Curved vintage split windows
      ctx.beginPath();
      ctx.arc(-6, -14, 18, Math.PI, Math.PI * 1.5);
      ctx.lineTo(-6, -14);
      ctx.closePath();
      fillAndStroke(glassFill, mainStroke);
      ctx.beginPath();
      ctx.arc(4, -14, 18, Math.PI * 1.5, Math.PI * 2);
      ctx.lineTo(4, -14);
      ctx.closePath();
      fillAndStroke(glassFill, mainStroke);
      // Sculpted vintage fender arches & chrome running board
      ctx.beginPath();
      ctx.roundRect(-24, 13, 48, 5, 2.5);
      fillAndStroke(isColorFilled ? '#CBD5E1' : softFill, mainStroke);
      drawCarDetails(63, -63, 18, -36, 36, 17);
      ctx.restore();
      drawSpokedWheel(ctx, -36, 22, 17, wheelAngle, mainStroke, subStroke, isColorFilled, 8);
      drawSpokedWheel(ctx, 36, 22, 17, wheelAngle, mainStroke, subStroke, isColorFilled, 8);
      return true;
    }

    case 'police-car': {
      ctx.save();
      ctx.translate(0, bounce);
      // Two-door patrol car body
      ctx.beginPath();
      ctx.moveTo(-64, 18);
      ctx.lineTo(-64, -4);
      ctx.lineTo(-42, -12);
      ctx.lineTo(-24, -36);
      ctx.lineTo(20, -36);
      ctx.lineTo(38, -12);
      ctx.lineTo(66, -2);
      ctx.lineTo(66, 18);
      ctx.closePath();
      fillAndStroke(isColorFilled ? '#1E293B' : primaryFill, mainStroke);
      // White patrol door panel & gold sheriff shield badge
      ctx.beginPath();
      ctx.roundRect(-20, -11, 38, 27, 2);
      fillAndStroke(isColorFilled ? '#F8FAFC' : 'transparent', mainStroke);
      ctx.beginPath();
      ctx.arc(-1, 2, 6.5, 0, Math.PI * 2);
      fillAndStroke(warmHighlight, mainStroke);
      // Windows with center pillar
      ctx.beginPath();
      ctx.moveTo(-36, -12);
      ctx.lineTo(-20, -31);
      ctx.lineTo(16, -31);
      ctx.lineTo(32, -12);
      ctx.closePath();
      fillAndStroke(glassFill, mainStroke);
      // Front bullbar & headlights
      drawCarDetails(65, -63, 18, -38, 38, 16);
      // Flashing Red/Blue Siren Bar
      const isRed = Math.sin(t * 25) > 0;
      ctx.beginPath();
      ctx.roundRect(-14, -45, 14, 9, 2);
      fillAndStroke(isColorFilled ? (isRed ? '#EF4444' : '#3B82F6') : 'transparent', mainStroke);
      ctx.beginPath();
      ctx.roundRect(0, -45, 14, 9, 2);
      fillAndStroke(isColorFilled ? (isRed ? '#3B82F6' : '#EF4444') : 'transparent', mainStroke);
      ctx.restore();
      drawSpokedWheel(ctx, -38, 22, 16, wheelAngle, mainStroke, subStroke, isColorFilled, 6);
      drawSpokedWheel(ctx, 38, 22, 16, wheelAngle, mainStroke, subStroke, isColorFilled, 6);
      return true;
    }

    case 'taxi-car': {
      ctx.save();
      ctx.translate(0, bounce);
      ctx.beginPath();
      ctx.moveTo(-62, 18);
      ctx.lineTo(-62, -4);
      ctx.lineTo(-40, -12);
      ctx.lineTo(-24, -36);
      ctx.lineTo(20, -36);
      ctx.lineTo(36, -12);
      ctx.lineTo(62, -2);
      ctx.lineTo(62, 18);
      ctx.closePath();
      fillAndStroke(isColorFilled ? '#FACC15' : primaryFill, mainStroke);
      // Taxi Checkered Stripe across doors
      for (let i = 0; i < 7; i++) {
        ctx.beginPath();
        ctx.rect(-38 + i * 11, 0, 8, 6);
        fillAndStroke(i % 2 === 0 ? '#0F172A' : '#F8FAFC', mainStroke);
      }
      // Glowing TAXI dome sign on roof
      ctx.beginPath();
      ctx.roundRect(-16, -45, 32, 9, 4);
      fillAndStroke(warmHighlight, mainStroke);
      ctx.beginPath();
      ctx.moveTo(-34, -12);
      ctx.lineTo(-20, -31);
      ctx.lineTo(16, -31);
      ctx.lineTo(30, -12);
      ctx.closePath();
      fillAndStroke(glassFill, mainStroke);
      drawCarDetails(61, -61, 18, -36, 36, 16);
      ctx.restore();
      drawSpokedWheel(ctx, -36, 22, 16, wheelAngle, mainStroke, subStroke, isColorFilled, 6);
      drawSpokedWheel(ctx, 36, 22, 16, wheelAngle, mainStroke, subStroke, isColorFilled, 6);
      return true;
    }

    case 'car-sedan': {
      ctx.save();
      ctx.translate(0, bounce);
      ctx.beginPath();
      ctx.moveTo(-64, 18);
      ctx.lineTo(-64, -2);
      ctx.quadraticCurveTo(-58, -11, -42, -13);
      ctx.lineTo(-24, -36);
      ctx.quadraticCurveTo(-18, -40, 14, -40);
      ctx.lineTo(36, -13);
      ctx.quadraticCurveTo(60, -10, 66, 2);
      ctx.lineTo(66, 18);
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.moveTo(-36, -13);
      ctx.lineTo(-20, -33);
      ctx.lineTo(12, -33);
      ctx.lineTo(28, -13);
      ctx.closePath();
      fillAndStroke(glassFill, mainStroke);
      // Center B-pillar & door handles
      ctx.strokeStyle = mainStroke;
      ctx.beginPath();
      ctx.moveTo(-4, -33);
      ctx.lineTo(-4, 14);
      ctx.moveTo(-22, -4);
      ctx.lineTo(-14, -4);
      ctx.moveTo(4, -4);
      ctx.lineTo(12, -4);
      ctx.stroke();
      drawCarDetails(65, -63, 18, -37, 37, 17);
      ctx.restore();
      drawSpokedWheel(ctx, -37, 22, 17, wheelAngle, mainStroke, subStroke, isColorFilled, 6);
      drawSpokedWheel(ctx, 37, 22, 17, wheelAngle, mainStroke, subStroke, isColorFilled, 6);
      return true;
    }

    case 'hatchback-car': {
      ctx.save();
      ctx.translate(0, bounce);
      // Compact sloped-back city hatchback
      ctx.beginPath();
      ctx.moveTo(-52, 18);
      ctx.lineTo(-50, -12);
      ctx.lineTo(-36, -38);
      ctx.lineTo(14, -38);
      ctx.lineTo(34, -12);
      ctx.lineTo(54, -2);
      ctx.lineTo(54, 18);
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.moveTo(-40, -12);
      ctx.lineTo(-30, -32);
      ctx.lineTo(10, -32);
      ctx.lineTo(26, -12);
      ctx.closePath();
      fillAndStroke(glassFill, mainStroke);
      drawCarDetails(53, -51, 18, -32, 32, 16);
      ctx.restore();
      drawSpokedWheel(ctx, -32, 22, 16, wheelAngle, mainStroke, subStroke, isColorFilled, 5);
      drawSpokedWheel(ctx, 32, 22, 16, wheelAngle, mainStroke, subStroke, isColorFilled, 5);
      return true;
    }

    case 'suv-car': {
      ctx.save();
      ctx.translate(0, bounce);
      // Rear mounted spare tire
      ctx.beginPath();
      ctx.roundRect(-63, -12, 10, 24, 4);
      fillAndStroke(isColorFilled ? '#1E293B' : softFill, mainStroke);
      // Tall boxy SUV body
      ctx.beginPath();
      ctx.moveTo(-54, 18);
      ctx.lineTo(-54, -40);
      ctx.lineTo(22, -40);
      ctx.lineTo(38, -14);
      ctx.lineTo(66, -8);
      ctx.lineTo(66, 18);
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      // Roof rack bars
      ctx.strokeStyle = mainStroke;
      ctx.beginPath();
      ctx.moveTo(-46, -45);
      ctx.lineTo(14, -45);
      ctx.moveTo(-38, -45);
      ctx.lineTo(-38, -40);
      ctx.moveTo(4, -45);
      ctx.lineTo(4, -40);
      ctx.stroke();
      // Tinted SUV Windows
      ctx.beginPath();
      ctx.roundRect(-46, -34, 24, 18, 2);
      ctx.roundRect(-16, -34, 34, 18, 2);
      fillAndStroke(glassFill, mainStroke);
      drawCarDetails(65, -53, 18, -34, 38, 19);
      ctx.restore();
      drawSpokedWheel(ctx, -34, 24, 19, wheelAngle, mainStroke, subStroke, isColorFilled, 6);
      drawSpokedWheel(ctx, 38, 24, 19, wheelAngle, mainStroke, subStroke, isColorFilled, 6);
      return true;
    }

    case 'limousine': {
      ctx.save();
      ctx.translate(0, bounce * 0.5);
      // Extra-long stretch limousine with 4 VIP windows
      ctx.beginPath();
      ctx.moveTo(-78, 18);
      ctx.lineTo(-78, -6);
      ctx.lineTo(-62, -12);
      ctx.lineTo(-48, -32);
      ctx.lineTo(34, -32);
      ctx.lineTo(50, -12);
      ctx.lineTo(78, -4);
      ctx.lineTo(78, 18);
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.roundRect(-42 + i * 21, -27, 17, 14, 2);
        fillAndStroke(glassFill, mainStroke);
      }
      drawCarDetails(77, -77, 18, -52, 52, 15);
      ctx.restore();
      drawSpokedWheel(ctx, -52, 22, 15, wheelAngle, mainStroke, subStroke, isColorFilled, 6);
      drawSpokedWheel(ctx, 52, 22, 15, wheelAngle, mainStroke, subStroke, isColorFilled, 6);
      return true;
    }

    case 'delivery-truck': {
      ctx.save();
      ctx.translate(0, bounce);
      ctx.beginPath();
      ctx.roundRect(-68, -38, 86, 54, 4);
      fillAndStroke(primaryFill, mainStroke);
      // Parcel box emblem on cargo side
      ctx.beginPath();
      ctx.roundRect(-42, -24, 28, 22, 2);
      fillAndStroke(warmHighlight, mainStroke);
      // Cab
      ctx.beginPath();
      ctx.moveTo(18, -22);
      ctx.lineTo(46, -22);
      ctx.lineTo(62, -2);
      ctx.lineTo(62, 16);
      ctx.lineTo(18, 16);
      ctx.closePath();
      fillAndStroke(softFill, mainStroke);
      ctx.beginPath();
      ctx.moveTo(24, -16);
      ctx.lineTo(42, -16);
      ctx.lineTo(54, -2);
      ctx.lineTo(24, -2);
      ctx.closePath();
      fillAndStroke(glassFill, mainStroke);
      drawCarDetails(61, -67, 16, -40, 38, 16);
      ctx.restore();
      drawSpokedWheel(ctx, -40, 22, 16, wheelAngle, mainStroke, subStroke, isColorFilled, 6);
      drawSpokedWheel(ctx, 38, 22, 16, wheelAngle, mainStroke, subStroke, isColorFilled, 6);
      return true;
    }

    case 'ambulance': {
      ctx.save();
      ctx.translate(0, bounce);
      ctx.beginPath();
      ctx.roundRect(-66, -38, 92, 54, 6);
      fillAndStroke(isColorFilled ? '#F8FAFC' : 'transparent', mainStroke);
      // Red emergency stripe along lower body
      ctx.beginPath();
      ctx.rect(-65, 2, 90, 7);
      fillAndStroke(isColorFilled ? '#EF4444' : 'transparent', mainStroke);
      ctx.beginPath();
      ctx.moveTo(26, -26);
      ctx.lineTo(50, -26);
      ctx.lineTo(64, -4);
      ctx.lineTo(64, 16);
      ctx.lineTo(26, 16);
      ctx.closePath();
      fillAndStroke(isColorFilled ? '#F8FAFC' : softFill, mainStroke);
      ctx.beginPath();
      ctx.moveTo(31, -20);
      ctx.lineTo(47, -20);
      ctx.lineTo(58, -4);
      ctx.lineTo(31, -4);
      ctx.closePath();
      fillAndStroke(glassFill, mainStroke);
      // Red Cross Medical Emblem
      ctx.fillStyle = isOutlineOnly ? 'transparent' : '#EF4444';
      ctx.strokeStyle = mainStroke;
      ctx.beginPath();
      ctx.rect(-28, -30, 10, 26);
      ctx.rect(-36, -22, 26, 10);
      if (isColorFilled) ctx.fill();
      ctx.stroke();
      // Flashing Red Siren
      ctx.beginPath();
      ctx.arc(34, -32, 6 + Math.sin(t * 25) * 1.5, Math.PI, 0);
      fillAndStroke('#EF4444', mainStroke);
      ctx.restore();
      drawSpokedWheel(ctx, -38, 22, 16, wheelAngle, mainStroke, subStroke, isColorFilled, 6);
      drawSpokedWheel(ctx, 40, 22, 16, wheelAngle, mainStroke, subStroke, isColorFilled, 6);
      return true;
    }

    case 'fire-truck': {
      ctx.save();
      ctx.translate(0, bounce);
      ctx.beginPath();
      ctx.roundRect(-70, -32, 136, 48, 4);
      fillAndStroke(isColorFilled ? '#DC2626' : primaryFill, mainStroke);
      // Metallic silver compartment shutters
      ctx.beginPath();
      ctx.roundRect(-60, -18, 34, 24, 2);
      ctx.roundRect(-18, -18, 34, 24, 2);
      fillAndStroke(isColorFilled ? '#CBD5E1' : softFill, mainStroke);
      ctx.beginPath();
      ctx.roundRect(34, -24, 26, 18, 2);
      fillAndStroke(glassFill, mainStroke);
      // Extending Roof Fire Ladder
      ctx.save();
      ctx.translate(-56, -36);
      ctx.rotate(-0.08 - Math.abs(Math.sin(t * 2)) * 0.12);
      ctx.beginPath();
      ctx.rect(0, -10, 96, 10);
      fillAndStroke(isColorFilled ? '#E2E8F0' : 'transparent', mainStroke);
      ctx.beginPath();
      for (let x = 8; x < 92; x += 12) {
        ctx.moveTo(x, -10);
        ctx.lineTo(x, 0);
      }
      ctx.stroke();
      ctx.restore();
      ctx.restore();
      drawSpokedWheel(ctx, -42, 22, 17, wheelAngle, mainStroke, subStroke, isColorFilled, 6);
      drawSpokedWheel(ctx, 38, 22, 17, wheelAngle, mainStroke, subStroke, isColorFilled, 6);
      return true;
    }

    case 'school-bus': {
      ctx.save();
      ctx.translate(0, bounce);
      ctx.beginPath();
      ctx.roundRect(-72, -38, 126, 54, 6);
      ctx.roundRect(50, -14, 22, 30, 4);
      fillAndStroke(isColorFilled ? '#F59E0B' : primaryFill, mainStroke);
      // Classic black safety rubbing stripe
      ctx.beginPath();
      ctx.rect(-71, -4, 124, 5);
      fillAndStroke(isColorFilled ? '#0F172A' : 'transparent', mainStroke);
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.roundRect(-64 + i * 22, -28, 17, 16, 2);
        fillAndStroke(glassFill, mainStroke);
      }
      // Octagonal red STOP sign on side
      ctx.beginPath();
      ctx.arc(28, 4, 7, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#EF4444' : 'transparent', mainStroke);
      ctx.restore();
      drawSpokedWheel(ctx, -42, 22, 16, wheelAngle, mainStroke, subStroke, isColorFilled, 6);
      drawSpokedWheel(ctx, 42, 22, 16, wheelAngle, mainStroke, subStroke, isColorFilled, 6);
      return true;
    }

    case 'city-bus': {
      ctx.save();
      ctx.translate(0, bounce);
      // Tall double-door modern transit bus
      ctx.beginPath();
      ctx.roundRect(-74, -40, 148, 56, 8);
      fillAndStroke(primaryFill, mainStroke);
      // Panoramic windows + folding doors
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.roundRect(-66 + i * 26, -30, 22, 20, 3);
        fillAndStroke(glassFill, mainStroke);
      }
      // Double passenger door on right
      ctx.beginPath();
      ctx.roundRect(42, -30, 22, 42, 2);
      fillAndStroke(glassFill, mainStroke);
      drawCarDetails(73, -73, 16, -44, 26, 16);
      ctx.restore();
      drawSpokedWheel(ctx, -44, 22, 16, wheelAngle, mainStroke, subStroke, isColorFilled, 6);
      drawSpokedWheel(ctx, 26, 22, 16, wheelAngle, mainStroke, subStroke, isColorFilled, 6);
      return true;
    }

    case 'mini-bus': {
      ctx.save();
      ctx.translate(0, bounce);
      // Rounded compact commuter van/coaster
      ctx.beginPath();
      ctx.moveTo(-56, 16);
      ctx.lineTo(-56, -28);
      ctx.quadraticCurveTo(-56, -36, -44, -36);
      ctx.lineTo(36, -36);
      ctx.quadraticCurveTo(56, -34, 60, 16);
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.roundRect(-46 + i * 30, -26, 24, 16, 3);
        fillAndStroke(glassFill, mainStroke);
      }
      drawCarDetails(59, -55, 16, -34, 34, 15);
      ctx.restore();
      drawSpokedWheel(ctx, -34, 22, 15, wheelAngle, mainStroke, subStroke, isColorFilled, 6);
      drawSpokedWheel(ctx, 34, 22, 15, wheelAngle, mainStroke, subStroke, isColorFilled, 6);
      return true;
    }

    case 'auto-rickshaw': {
      ctx.save();
      ctx.translate(0, bounce);
      // Iconic 3-wheeler green lower cabin + yellow canopy roof (Tuk-Tuk)
      ctx.beginPath();
      ctx.moveTo(-48, 16);
      ctx.lineTo(-48, -10);
      ctx.lineTo(42, -10);
      ctx.lineTo(48, 16);
      ctx.closePath();
      fillAndStroke(isColorFilled ? '#16A34A' : primaryFill, mainStroke);
      // Yellow arched roof canopy
      ctx.beginPath();
      ctx.moveTo(-50, -10);
      ctx.lineTo(-48, -34);
      ctx.quadraticCurveTo(0, -46, 34, -26);
      ctx.lineTo(38, -10);
      ctx.closePath();
      fillAndStroke(isColorFilled ? '#FACC15' : warmHighlight, mainStroke);
      // Dark passenger cabin opening & seat
      ctx.beginPath();
      ctx.roundRect(-38, -24, 34, 28, 3);
      fillAndStroke(isColorFilled ? '#1E293B' : 'transparent', mainStroke);
      // Front glass windshield
      ctx.beginPath();
      ctx.roundRect(6, -24, 22, 18, 2);
      fillAndStroke(glassFill, mainStroke);
      ctx.restore();
      drawSpokedWheel(ctx, -32, 22, 14, wheelAngle, mainStroke, subStroke, isColorFilled, 5);
      drawSpokedWheel(ctx, 38, 22, 14, wheelAngle, mainStroke, subStroke, isColorFilled, 5);
      return true;
    }

    case 'delivery-motorcycle': {
      drawSpokedWheel(ctx, -38, 22, 18, wheelAngle, mainStroke, subStroke, isColorFilled, 6);
      drawSpokedWheel(ctx, 38, 22, 18, wheelAngle, mainStroke, subStroke, isColorFilled, 6);
      ctx.save();
      ctx.translate(0, bounce * 0.6);
      // Metallic exhaust pipe & engine block
      ctx.beginPath();
      ctx.roundRect(-42, 14, 36, 7, 3);
      ctx.roundRect(-10, 2, 20, 16, 3);
      fillAndStroke(isColorFilled ? '#94A3B8' : softFill, mainStroke);
      // Motorcycle frame, fuel tank & front mudguard
      ctx.beginPath();
      ctx.moveTo(-36, 12);
      ctx.lineTo(-14, -8);
      ctx.lineTo(20, -14);
      ctx.lineTo(28, 4);
      ctx.lineTo(-10, 12);
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      // Black leather rider saddle
      ctx.beginPath();
      ctx.roundRect(-24, -13, 24, 8, 4);
      fillAndStroke(isColorFilled ? '#1E293B' : softFill, mainStroke);
      // Large insulated food/parcel delivery box on rear rack
      ctx.beginPath();
      ctx.roundRect(-52, -42, 32, 30, 4);
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.roundRect(-44, -34, 16, 14, 2);
      fillAndStroke(warmHighlight, mainStroke);
      // Telescopic front fork, handlebars & glowing headlight
      ctx.strokeStyle = mainStroke;
      ctx.lineWidth = strokeWidth + 1.5;
      ctx.beginPath();
      ctx.moveTo(38, 22);
      ctx.lineTo(18, -28);
      ctx.lineTo(8, -28);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(27, -14, 6, -Math.PI * 0.5, Math.PI * 0.5);
      fillAndStroke(isColorFilled ? '#FEF08A' : warmHighlight, mainStroke);
      ctx.restore();
      return true;
    }

    case 'sport-bike': {
      drawSpokedWheel(ctx, -40, 22, 19, wheelAngle * 1.4, mainStroke, subStroke, isColorFilled, 5);
      drawSpokedWheel(ctx, 40, 22, 19, wheelAngle * 1.4, mainStroke, subStroke, isColorFilled, 5);
      ctx.save();
      ctx.translate(0, bounce * 0.5);
      // Angled racing exhaust muffler & dark engine casing
      ctx.beginPath();
      ctx.moveTo(-12, 16);
      ctx.lineTo(-42, 4);
      ctx.lineTo(-38, -2);
      ctx.lineTo(-6, 10);
      ctx.closePath();
      fillAndStroke(isColorFilled ? '#64748B' : softFill, mainStroke);
      // Sculpted aerodynamic superbike fairing & high tail
      ctx.beginPath();
      ctx.moveTo(-46, -22);
      ctx.lineTo(-14, -10);
      ctx.lineTo(16, -26);
      ctx.lineTo(44, -6);
      ctx.lineTo(22, 14);
      ctx.lineTo(-18, 14);
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      // Black sculpted racing seat
      ctx.beginPath();
      ctx.moveTo(-26, -16);
      ctx.quadraticCurveTo(-12, -8, 2, -16);
      ctx.lineTo(-4, -8);
      ctx.lineTo(-24, -10);
      ctx.closePath();
      fillAndStroke(isColorFilled ? '#0F172A' : softFill, mainStroke);
      // Gold inverted front racing forks
      ctx.strokeStyle = isColorFilled ? '#F59E0B' : mainStroke;
      ctx.lineWidth = strokeWidth + 1.8;
      ctx.beginPath();
      ctx.moveTo(40, 22);
      ctx.lineTo(22, -18);
      ctx.stroke();
      // Tinted windshield bubble & LED headlight
      ctx.beginPath();
      ctx.moveTo(16, -26);
      ctx.quadraticCurveTo(32, -34, 40, -12);
      ctx.closePath();
      fillAndStroke(glassFill, mainStroke);
      ctx.beginPath();
      ctx.ellipse(40, -7, 5, 3, 0.3, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#FEF08A' : warmHighlight, mainStroke);
      ctx.restore();
      return true;
    }

    case 'scooter': {
      drawSpokedWheel(ctx, -34, 24, 14, wheelAngle, mainStroke, subStroke, isColorFilled, 5);
      drawSpokedWheel(ctx, 34, 24, 14, wheelAngle, mainStroke, subStroke, isColorFilled, 5);
      ctx.save();
      ctx.translate(0, bounce * 0.6);
      // Classic Vespa step-through curved body & front leg shield
      ctx.beginPath();
      ctx.moveTo(-46, 16);
      ctx.quadraticCurveTo(-46, -14, -14, -14);
      ctx.lineTo(-10, 14);
      ctx.lineTo(20, 14);
      ctx.lineTo(28, -28);
      ctx.lineTo(18, -28);
      ctx.lineTo(38, 16);
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      // Cushioned leather Vespa saddle
      ctx.beginPath();
      ctx.roundRect(-36, -21, 26, 9, 4);
      fillAndStroke(isColorFilled ? '#1E293B' : softFill, mainStroke);
      // Chrome round headlight & handlebars
      ctx.beginPath();
      ctx.arc(28, -28, 5.5, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#FEF08A' : warmHighlight, mainStroke);
      ctx.restore();
      return true;
    }

    case 'bicycle': {
      drawSpokedWheel(ctx, -42, 20, 22, wheelAngle, mainStroke, subStroke, isColorFilled, 8);
      drawSpokedWheel(ctx, 42, 20, 22, wheelAngle, mainStroke, subStroke, isColorFilled, 8);
      // Realistic painted tubular diamond frame
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = isColorFilled ? primaryFill : mainStroke;
      ctx.lineWidth = strokeWidth + 2.5;
      ctx.beginPath();
      ctx.moveTo(-42, 20);
      ctx.lineTo(-16, -16);
      ctx.lineTo(26, -16);
      ctx.lineTo(-4, 20);
      ctx.closePath();
      ctx.moveTo(-16, -16);
      ctx.lineTo(-4, 20);
      ctx.moveTo(42, 20);
      ctx.lineTo(22, -28);
      ctx.stroke();
      // Seat post, handlebars & crankset chainring
      ctx.strokeStyle = mainStroke;
      ctx.lineWidth = strokeWidth + 0.5;
      ctx.beginPath();
      ctx.moveTo(-16, -16);
      ctx.lineTo(-20, -26);
      ctx.moveTo(22, -28);
      ctx.lineTo(12, -30);
      ctx.stroke();
      // Contoured black saddle
      ctx.beginPath();
      ctx.roundRect(-29, -30, 18, 6, 3);
      fillAndStroke(isColorFilled ? '#0F172A' : softFill, mainStroke);
      // Center pedal gear crank
      ctx.beginPath();
      ctx.arc(-4, 20, 6.5, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#CBD5E1' : softFill, mainStroke);
      ctx.restore();
      return true;
    }

    case 'bicycle-basket': {
      drawSpokedWheel(ctx, -42, 20, 22, wheelAngle, mainStroke, subStroke, isColorFilled, 8);
      drawSpokedWheel(ctx, 42, 20, 22, wheelAngle, mainStroke, subStroke, isColorFilled, 8);
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = isColorFilled ? primaryFill : mainStroke;
      ctx.lineWidth = strokeWidth + 2.5;
      ctx.beginPath();
      ctx.moveTo(-42, 20);
      ctx.lineTo(-16, -14);
      ctx.lineTo(26, -6);
      ctx.lineTo(-4, 20);
      ctx.closePath();
      ctx.moveTo(42, 20);
      ctx.lineTo(22, -28);
      ctx.stroke();
      // Saddle & handlebars
      ctx.beginPath();
      ctx.roundRect(-27, -24, 18, 6, 3);
      fillAndStroke(isColorFilled ? '#1E293B' : softFill, mainStroke);
      // Woven wicker front basket
      ctx.beginPath();
      ctx.roundRect(24, -26, 22, 18, 3);
      fillAndStroke(isColorFilled ? '#D97706' : warmHighlight, mainStroke);
      ctx.restore();
      return true;
    }

    case 'electric-scooter': {
      drawSpokedWheel(ctx, -34, 24, 13, wheelAngle * 1.2, mainStroke, subStroke, isColorFilled, 5);
      drawSpokedWheel(ctx, 34, 24, 13, wheelAngle * 1.2, mainStroke, subStroke, isColorFilled, 5);
      // Battery deck & rear fender
      ctx.beginPath();
      ctx.roundRect(-32, 17, 64, 9, 4);
      fillAndStroke(primaryFill, mainStroke);
      // Tall Steering Column, Grip & LED headlight
      ctx.strokeStyle = mainStroke;
      ctx.lineWidth = strokeWidth + 2;
      ctx.beginPath();
      ctx.moveTo(30, 20);
      ctx.lineTo(20, -40);
      ctx.moveTo(10, -40);
      ctx.lineTo(28, -40);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(24, -32, 4, 0, Math.PI * 2);
      fillAndStroke(isColorFilled ? '#FEF08A' : warmHighlight, mainStroke);
      return true;
    }

    case 'heavy-truck': {
      ctx.save();
      ctx.translate(0, bounce);
      // Dump truck tilted open bed + heavy cab
      ctx.beginPath();
      ctx.moveTo(-72, -34);
      ctx.lineTo(12, -24);
      ctx.lineTo(12, 14);
      ctx.lineTo(-64, 14);
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.roundRect(16, -28, 48, 42, 4);
      fillAndStroke(softFill, mainStroke);
      ctx.beginPath();
      ctx.rect(32, -20, 26, 16);
      fillAndStroke(glassFill, subStroke);
      ctx.restore();
      drawSpokedWheel(ctx, -46, 22, 17, wheelAngle, mainStroke, subStroke, isColorFilled, 6);
      drawSpokedWheel(ctx, -10, 22, 17, wheelAngle, mainStroke, subStroke, isColorFilled, 6);
      drawSpokedWheel(ctx, 42, 22, 17, wheelAngle, mainStroke, subStroke, isColorFilled, 6);
      return true;
    }

    case 'oil-tanker': {
      ctx.save();
      ctx.translate(0, bounce);
      // Rounded horizontal fuel cylinder + ladder + cab
      ctx.beginPath();
      ctx.roundRect(-74, -36, 94, 46, 23);
      fillAndStroke(primaryFill, mainStroke);
      ctx.strokeStyle = subStroke;
      ctx.beginPath();
      ctx.moveTo(-64, -13);
      ctx.lineTo(10, -13);
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(24, -24, 42, 38, 4);
      fillAndStroke(softFill, mainStroke);
      ctx.restore();
      drawSpokedWheel(ctx, -48, 22, 16, wheelAngle, mainStroke, subStroke, isColorFilled, 6);
      drawSpokedWheel(ctx, -12, 22, 16, wheelAngle, mainStroke, subStroke, isColorFilled, 6);
      drawSpokedWheel(ctx, 44, 22, 16, wheelAngle, mainStroke, subStroke, isColorFilled, 6);
      return true;
    }

    case 'container-truck': {
      ctx.save();
      ctx.translate(0, bounce);
      // Corrugated shipping container with vertical ribs
      ctx.beginPath();
      ctx.rect(-74, -40, 96, 54);
      fillAndStroke(primaryFill, mainStroke);
      ctx.strokeStyle = subStroke;
      for (let x = -60; x <= 10; x += 14) {
        ctx.beginPath();
        ctx.moveTo(x, -36);
        ctx.lineTo(x, 10);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.roundRect(24, -26, 44, 40, 4);
      fillAndStroke(softFill, mainStroke);
      ctx.restore();
      drawSpokedWheel(ctx, -50, 22, 15, wheelAngle, mainStroke, subStroke, isColorFilled, 6);
      drawSpokedWheel(ctx, -18, 22, 15, wheelAngle, mainStroke, subStroke, isColorFilled, 6);
      drawSpokedWheel(ctx, 46, 22, 15, wheelAngle, mainStroke, subStroke, isColorFilled, 6);
      return true;
    }

    case 'tractor': {
      ctx.beginPath();
      ctx.roundRect(-44, -42, 40, 46, 4);
      fillAndStroke(glassFill, mainStroke);
      ctx.beginPath();
      ctx.roundRect(-4, -18, 48, 28, 4);
      fillAndStroke(primaryFill, mainStroke);
      // Exhaust pipe on hood
      ctx.strokeStyle = mainStroke;
      ctx.beginPath();
      ctx.moveTo(28, -18);
      ctx.lineTo(28, -38);
      ctx.lineTo(34, -42);
      ctx.stroke();
      drawSpokedWheel(ctx, -26, 18, 26, wheelAngle * 0.65, mainStroke, subStroke, isColorFilled, 8);
      drawSpokedWheel(ctx, 34, 26, 15, wheelAngle * 1.15, mainStroke, subStroke, isColorFilled, 5);
      return true;
    }

    case 'bulldozer': {
      // Caterpillar tracks
      ctx.beginPath();
      ctx.roundRect(-52, 12, 78, 20, 10);
      fillAndStroke(softFill, mainStroke);
      drawSpokedWheel(ctx, -36, 22, 8, wheelAngle, mainStroke, subStroke, isColorFilled, 4);
      drawSpokedWheel(ctx, -12, 22, 8, wheelAngle, mainStroke, subStroke, isColorFilled, 4);
      drawSpokedWheel(ctx, 12, 22, 8, wheelAngle, mainStroke, subStroke, isColorFilled, 4);
      // Heavy cab
      ctx.beginPath();
      ctx.roundRect(-40, -28, 56, 40, 4);
      fillAndStroke(primaryFill, mainStroke);
      // Curved heavy front blade lifting up & down
      const lift = Math.sin(t * 4) * 7;
      ctx.strokeStyle = subStroke;
      ctx.lineWidth = strokeWidth + 2;
      ctx.beginPath();
      ctx.moveTo(16, 4);
      ctx.lineTo(48, 8 + lift);
      ctx.moveTo(48, -16 + lift);
      ctx.quadraticCurveTo(64, 6 + lift, 48, 26 + lift);
      ctx.stroke();
      return true;
    }

    case 'excavator': {
      ctx.beginPath();
      ctx.roundRect(-52, 14, 74, 18, 9);
      fillAndStroke(softFill, mainStroke);
      ctx.beginPath();
      ctx.roundRect(-42, -24, 52, 38, 4);
      fillAndStroke(primaryFill, mainStroke);
      // Articulated 2-joint digging arm + toothed bucket
      const swing = Math.sin(t * 3) * 0.28;
      ctx.save();
      ctx.translate(10, -10);
      ctx.rotate(swing);
      ctx.strokeStyle = subStroke;
      ctx.lineWidth = strokeWidth + 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(36, -34);
      ctx.lineTo(62, -4);
      ctx.stroke();
      // Digging scoop bucket
      ctx.beginPath();
      ctx.arc(62, 4, 12, 0, Math.PI);
      fillAndStroke(warmHighlight, mainStroke);
      ctx.restore();
      return true;
    }

    case 'crane-truck': {
      ctx.beginPath();
      ctx.roundRect(-64, 4, 110, 16, 3);
      fillAndStroke(primaryFill, mainStroke);
      drawSpokedWheel(ctx, -44, 24, 14, wheelAngle, mainStroke, subStroke, isColorFilled, 5);
      drawSpokedWheel(ctx, 28, 24, 14, wheelAngle, mainStroke, subStroke, isColorFilled, 5);
      // Diagonal telescopic boom + hanging cable + hook
      ctx.strokeStyle = subStroke;
      ctx.lineWidth = strokeWidth + 2;
      ctx.beginPath();
      ctx.moveTo(-36, 4);
      ctx.lineTo(44, -52);
      ctx.stroke();
      ctx.lineWidth = strokeWidth;
      const cableLen = 28 + Math.sin(t * 3.5) * 14;
      ctx.strokeStyle = mainStroke;
      ctx.beginPath();
      ctx.moveTo(44, -52);
      ctx.lineTo(44, -52 + cableLen);
      ctx.arc(44, -46 + cableLen, 6, -Math.PI * 0.5, Math.PI * 0.8);
      ctx.stroke();
      return true;
    }

    case 'forklift': {
      ctx.beginPath();
      ctx.roundRect(-48, -28, 54, 44, 6);
      fillAndStroke(primaryFill, mainStroke);
      drawSpokedWheel(ctx, -32, 22, 14, wheelAngle, mainStroke, subStroke, isColorFilled, 5);
      drawSpokedWheel(ctx, -2, 22, 14, wheelAngle, mainStroke, subStroke, isColorFilled, 5);
      const forkY = Math.sin(t * 3) * 16;
      ctx.strokeStyle = mainStroke;
      ctx.beginPath();
      ctx.moveTo(14, -44);
      ctx.lineTo(14, 22);
      ctx.moveTo(14, forkY);
      ctx.lineTo(54, forkY);
      ctx.stroke();
      ctx.beginPath();
      ctx.rect(22, forkY - 22, 26, 22);
      fillAndStroke(warmHighlight, subStroke);
      return true;
    }

    case 'roller-skates': {
      ctx.beginPath();
      ctx.moveTo(-32, -38);
      ctx.lineTo(-4, -38);
      ctx.lineTo(4, -6);
      ctx.quadraticCurveTo(38, -2, 38, 14);
      ctx.lineTo(-32, 14);
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      for (let i = 0; i < 4; i++) {
        drawSpokedWheel(ctx, -24 + i * 17, 24, 8, wheelAngle * 1.4, mainStroke, subStroke, isColorFilled, 4);
      }
      return true;
    }

    case 'skateboard': {
      const tilt = Math.sin(t * 6) * 0.08;
      ctx.save();
      ctx.rotate(tilt);
      ctx.beginPath();
      ctx.moveTo(-58, -4);
      ctx.lineTo(-44, 6);
      ctx.lineTo(44, 6);
      ctx.lineTo(58, -4);
      ctx.strokeStyle = subStroke;
      ctx.lineWidth = strokeWidth + 3;
      ctx.stroke();
      ctx.lineWidth = strokeWidth;
      drawSpokedWheel(ctx, -30, 16, 9, wheelAngle * 1.5, mainStroke, subStroke, isColorFilled, 4);
      drawSpokedWheel(ctx, 30, 16, 9, wheelAngle * 1.5, mainStroke, subStroke, isColorFilled, 4);
      ctx.restore();
      return true;
    }

    case 'airplane': {
      ctx.save();
      ctx.translate(0, Math.sin(t * 4) * 4);
      ctx.beginPath();
      ctx.moveTo(-64, -4);
      ctx.lineTo(-56, -26);
      ctx.lineTo(-40, -8);
      ctx.lineTo(44, -10);
      ctx.quadraticCurveTo(64, -6, 66, 4);
      ctx.quadraticCurveTo(60, 14, 42, 14);
      ctx.lineTo(-56, 10);
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      // Passenger porthole windows
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.arc(-24 + i * 13, 0, 3, 0, Math.PI * 2);
        fillAndStroke(glassFill, subStroke);
      }
      // Swept wing
      ctx.beginPath();
      ctx.moveTo(-6, 6);
      ctx.lineTo(-26, 30);
      ctx.lineTo(6, 30);
      ctx.lineTo(22, 6);
      ctx.closePath();
      fillAndStroke(softFill, subStroke);
      ctx.restore();
      return true;
    }

    case 'cargo-plane': {
      ctx.save();
      ctx.translate(0, Math.sin(t * 3.5) * 4);
      // Wide-body heavy transport plane with twin wing turbines
      ctx.beginPath();
      ctx.moveTo(-68, -6);
      ctx.lineTo(-58, -32);
      ctx.lineTo(-42, -14);
      ctx.lineTo(42, -16);
      ctx.quadraticCurveTo(68, -10, 68, 8);
      ctx.lineTo(-56, 14);
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.moveTo(-8, 6);
      ctx.lineTo(-26, 32);
      ctx.lineTo(12, 32);
      ctx.lineTo(24, 6);
      ctx.closePath();
      fillAndStroke(softFill, subStroke);
      // Spinning twin propellers
      const prop = Math.sin(t * 30) * 14;
      ctx.strokeStyle = warmHighlight;
      ctx.beginPath();
      ctx.moveTo(68, 4 - prop);
      ctx.lineTo(68, 4 + prop);
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'fighter-jet': {
      ctx.save();
      ctx.translate(0, Math.sin(t * 6) * 3);
      // Afterburner jet flame
      const flame = 18 + Math.sin(t * 32) * 10;
      ctx.beginPath();
      ctx.moveTo(-56, -4);
      ctx.lineTo(-56 - flame, 2);
      ctx.lineTo(-56, 8);
      ctx.closePath();
      fillAndStroke(isColorFilled ? '#F97316' : 'transparent', warmHighlight);
      // Sharp supersonic delta-wing body
      ctx.beginPath();
      ctx.moveTo(-56, -8);
      ctx.lineTo(-48, -26);
      ctx.lineTo(-34, -8);
      ctx.lineTo(26, -8);
      ctx.lineTo(72, 2);
      ctx.lineTo(26, 10);
      ctx.lineTo(-56, 10);
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      // Delta wing
      ctx.beginPath();
      ctx.moveTo(-28, 4);
      ctx.lineTo(-44, 28);
      ctx.lineTo(14, 6);
      ctx.closePath();
      fillAndStroke(softFill, subStroke);
      ctx.restore();
      return true;
    }

    case 'helicopter': {
      ctx.save();
      ctx.translate(0, Math.sin(t * 5) * 5);
      ctx.strokeStyle = mainStroke;
      ctx.beginPath();
      ctx.moveTo(-22, 0);
      ctx.lineTo(-68, -6);
      ctx.lineTo(-74, -20);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(12, 2, 36, 22, 0, 0, Math.PI * 2);
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.arc(20, -2, 15, -Math.PI * 0.45, Math.PI * 0.45);
      fillAndStroke(glassFill, subStroke);
      const bladeSpan = Math.cos(t * 28) * 64;
      ctx.strokeStyle = subStroke;
      ctx.lineWidth = strokeWidth + 1.5;
      ctx.beginPath();
      ctx.moveTo(10, -20);
      ctx.lineTo(10, -32);
      ctx.moveTo(10 - bladeSpan, -32);
      ctx.lineTo(10 + bladeSpan, -32);
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'hot-air-balloon': {
      ctx.save();
      ctx.translate(0, Math.sin(t * 3) * 5);
      ctx.beginPath();
      ctx.arc(0, -16, 38, Math.PI * 0.8, Math.PI * 2.2);
      ctx.lineTo(14, 18);
      ctx.lineTo(-14, 18);
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      // Vertical decorative stripes on balloon
      ctx.strokeStyle = subStroke;
      ctx.beginPath();
      ctx.ellipse(0, -16, 16, 36, 0, 0, Math.PI * 2);
      ctx.stroke();
      // Burner flame & wicker basket
      ctx.beginPath();
      ctx.roundRect(-14, 34, 28, 20, 3);
      fillAndStroke(softFill, mainStroke);
      ctx.strokeStyle = warmHighlight;
      ctx.beginPath();
      ctx.moveTo(-12, 18);
      ctx.lineTo(-10, 34);
      ctx.moveTo(12, 18);
      ctx.lineTo(10, 34);
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'parachute': {
      ctx.save();
      ctx.rotate(Math.sin(t * 2.5) * 0.12);
      // Segmented dome canopy
      ctx.beginPath();
      ctx.arc(0, -10, 46, Math.PI, 0);
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      // Suspension lines converging to payload
      ctx.strokeStyle = subStroke;
      for (let x = -42; x <= 42; x += 21) {
        ctx.beginPath();
        ctx.moveTo(x, -10);
        ctx.lineTo(0, 38);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(0, 44, 8, 0, Math.PI * 2);
      fillAndStroke(warmHighlight, mainStroke);
      ctx.restore();
      return true;
    }

    case 'rocket': {
      const flameLen = 26 + Math.sin(t * 28) * 12;
      ctx.beginPath();
      ctx.moveTo(-14, 34);
      ctx.lineTo(0, 34 + flameLen);
      ctx.lineTo(14, 34);
      ctx.closePath();
      fillAndStroke(isColorFilled ? '#F97316' : 'transparent', subStroke);
      ctx.beginPath();
      ctx.moveTo(0, -58);
      ctx.quadraticCurveTo(26, -24, 22, 34);
      ctx.lineTo(-22, 34);
      ctx.quadraticCurveTo(-26, -24, 0, -58);
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.arc(0, -10, 11, 0, Math.PI * 2);
      fillAndStroke(glassFill, subStroke);
      return true;
    }

    case 'satellite': {
      ctx.save();
      ctx.rotate(Math.sin(t * 2) * 0.18);
      ctx.beginPath();
      ctx.roundRect(-16, -22, 32, 44, 4);
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.rect(-68, -14, 46, 28);
      ctx.rect(22, -14, 46, 28);
      fillAndStroke(glassFill, subStroke);
      ctx.restore();
      return true;
    }

    case 'rowing-boat': {
      const rock = Math.sin(t * 3.5) * 0.08;
      ctx.save();
      ctx.rotate(rock);
      ctx.beginPath();
      ctx.moveTo(-54, 4);
      ctx.lineTo(54, 4);
      ctx.lineTo(36, 26);
      ctx.lineTo(-36, 26);
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      // Swinging wooden oar paddle
      const oarAngle = Math.sin(t * 6) * 0.45;
      ctx.save();
      ctx.translate(0, 6);
      ctx.rotate(oarAngle);
      ctx.strokeStyle = warmHighlight;
      ctx.lineWidth = strokeWidth + 1.5;
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.lineTo(0, 32);
      ctx.stroke();
      ctx.restore();
      ctx.restore();
      return true;
    }

    case 'speedboat': {
      ctx.save();
      ctx.rotate(-0.08 + Math.sin(t * 8) * 0.04);
      ctx.beginPath();
      ctx.moveTo(-58, 12);
      ctx.lineTo(62, 6);
      ctx.lineTo(42, 26);
      ctx.lineTo(-48, 26);
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      // Sleek windshield
      ctx.beginPath();
      ctx.moveTo(-12, 10);
      ctx.lineTo(6, -8);
      ctx.lineTo(28, 8);
      ctx.closePath();
      fillAndStroke(glassFill, subStroke);
      ctx.restore();
      return true;
    }

    case 'cruise-ship': {
      // Multi-deck ocean liner with 2 funnels
      ctx.beginPath();
      ctx.moveTo(-68, 8);
      ctx.lineTo(68, 8);
      ctx.lineTo(52, 32);
      ctx.lineTo(-52, 32);
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      // 2 Passenger cabin decks
      ctx.beginPath();
      ctx.rect(-52, -10, 96, 18);
      ctx.rect(-38, -26, 68, 16);
      fillAndStroke(isColorFilled ? '#F8FAFC' : 'transparent', subStroke);
      // Twin smokestacks
      ctx.beginPath();
      ctx.rect(-20, -42, 12, 16);
      ctx.rect(6, -42, 12, 16);
      fillAndStroke(warmHighlight, mainStroke);
      return true;
    }

    case 'cargo-ship': {
      ctx.beginPath();
      ctx.moveTo(-68, 10);
      ctx.lineTo(68, 10);
      ctx.lineTo(54, 32);
      ctx.lineTo(-54, 32);
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      // Stacked colorful containers on deck
      const cols = ['#EF4444', '#3B82F6', '#10B981', '#F59E0B'];
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.rect(-50 + i * 24, -14, 22, 24);
        fillAndStroke(isColorFilled ? cols[i] : 'transparent', mainStroke);
      }
      return true;
    }

    case 'submarine': {
      ctx.beginPath();
      ctx.ellipse(0, 8, 56, 22, 0, 0, Math.PI * 2);
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.roundRect(-14, -28, 28, 18, 4);
      fillAndStroke(softFill, mainStroke);
      // Periscope + rear spinning propeller
      ctx.strokeStyle = subStroke;
      ctx.beginPath();
      ctx.moveTo(0, -28);
      ctx.lineTo(0, -44);
      ctx.lineTo(12, -44);
      const prop = Math.sin(t * 28) * 16;
      ctx.moveTo(-60, 8 - prop);
      ctx.lineTo(-60, 8 + prop);
      ctx.stroke();
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.arc(i * 22, 8, 6, 0, Math.PI * 2);
        fillAndStroke(glassFill, subStroke);
      }
      return true;
    }

    case 'jet-ski': {
      ctx.save();
      ctx.rotate(-0.08 + Math.sin(t * 10) * 0.05);
      ctx.beginPath();
      ctx.moveTo(-42, 18);
      ctx.lineTo(-24, -6);
      ctx.lineTo(18, -14);
      ctx.lineTo(46, 12);
      ctx.lineTo(32, 24);
      ctx.lineTo(-36, 24);
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      ctx.strokeStyle = subStroke;
      ctx.beginPath();
      ctx.moveTo(14, -14);
      ctx.lineTo(4, -28);
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'sailboat': {
      const rockAngle = Math.sin(t * 3.5) * 0.09;
      ctx.save();
      ctx.rotate(rockAngle);
      ctx.beginPath();
      ctx.moveTo(-48, 12);
      ctx.lineTo(48, 12);
      ctx.lineTo(32, 32);
      ctx.lineTo(-32, 32);
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      const billow = Math.sin(t * 5) * 6;
      ctx.beginPath();
      ctx.moveTo(0, -48);
      ctx.quadraticCurveTo(28 + billow, -20, 36, 8);
      ctx.lineTo(0, 8);
      ctx.closePath();
      fillAndStroke(softFill, subStroke);
      ctx.restore();
      return true;
    }

    case 'hovercraft': {
      // Flexible air cushion skirt + giant rear fan propeller
      ctx.beginPath();
      ctx.roundRect(-58, 10, 116, 20, 10);
      fillAndStroke(softFill, mainStroke);
      ctx.beginPath();
      ctx.roundRect(-36, -16, 76, 26, 6);
      fillAndStroke(primaryFill, mainStroke);
      // Rear air fan duct
      ctx.beginPath();
      ctx.arc(-46, -12, 16, 0, Math.PI * 2);
      ctx.strokeStyle = subStroke;
      ctx.stroke();
      const fanH = Math.sin(t * 28) * 14;
      ctx.beginPath();
      ctx.moveTo(-46, -12 - fanH);
      ctx.lineTo(-46, -12 + fanH);
      ctx.stroke();
      return true;
    }

    case 'locomotive': {
      ctx.beginPath();
      ctx.rect(-64, -36, 42, 50);
      fillAndStroke(primaryFill, mainStroke);
      ctx.beginPath();
      ctx.rect(-22, -20, 74, 34);
      fillAndStroke(softFill, mainStroke);
      ctx.beginPath();
      ctx.moveTo(26, -20);
      ctx.lineTo(22, -40);
      ctx.lineTo(42, -40);
      ctx.lineTo(38, -20);
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      drawSpokedWheel(ctx, -42, 22, 16, wheelAngle, mainStroke, subStroke, isColorFilled, 6);
      drawSpokedWheel(ctx, 0, 22, 16, wheelAngle, mainStroke, subStroke, isColorFilled, 6);
      drawSpokedWheel(ctx, 36, 24, 13, wheelAngle, mainStroke, subStroke, isColorFilled, 6);
      return true;
    }

    case 'train-carriage': {
      ctx.beginPath();
      ctx.roundRect(-68, -32, 136, 46, 4);
      fillAndStroke(primaryFill, mainStroke);
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.roundRect(-56 + i * 30, -22, 22, 18, 2);
        fillAndStroke(glassFill, subStroke);
      }
      drawSpokedWheel(ctx, -44, 22, 13, wheelAngle, mainStroke, subStroke, isColorFilled, 6);
      drawSpokedWheel(ctx, 44, 22, 13, wheelAngle, mainStroke, subStroke, isColorFilled, 6);
      return true;
    }

    case 'metro-train': {
      // Bullet nose modern metro train
      ctx.beginPath();
      ctx.moveTo(-68, 14);
      ctx.lineTo(-68, -30);
      ctx.lineTo(36, -30);
      ctx.quadraticCurveTo(68, -28, 72, 14);
      ctx.closePath();
      fillAndStroke(primaryFill, mainStroke);
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.roundRect(-56 + i * 32, -20, 24, 18, 3);
        fillAndStroke(glassFill, subStroke);
      }
      drawSpokedWheel(ctx, -42, 22, 12, wheelAngle, mainStroke, subStroke, isColorFilled, 5);
      drawSpokedWheel(ctx, 36, 22, 12, wheelAngle, mainStroke, subStroke, isColorFilled, 5);
      return true;
    }

    default:
      return false;
  }
}
