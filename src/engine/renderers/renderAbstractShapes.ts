import { RenderParams, posMod } from './helpers';

export function renderAbstractShapeObject(objectId: string, p: RenderParams): boolean {
  const {
    ctx,
    t,
    mainStroke: stroke,
    subStroke: accent,
    primaryFill: fill,
    isOutlineOnly: isOutline,
  } = p;

  switch (objectId) {
    case 'cube-3d': {
      // Rotating 3D wireframe + shaded cube around Y and X axes
      const ay = t * 2.2;
      const ax = 0.45;
      const s = 38;
      const verts = [
        [-s, -s, -s], [s, -s, -s], [s, s, -s], [-s, s, -s],
        [-s, -s, s],  [s, -s, s],  [s, s, s],  [-s, s, s],
      ].map(([x, y, z]) => {
        const x1 = x * Math.cos(ay) - z * Math.sin(ay);
        const z1 = x * Math.sin(ay) + z * Math.cos(ay);
        const y2 = y * Math.cos(ax) - z1 * Math.sin(ax);
        return [x1, y2] as const;
      });
      const edges = [
        [0, 1], [1, 2], [2, 3], [3, 0],
        [4, 5], [5, 6], [6, 7], [7, 4],
        [0, 4], [1, 5], [2, 6], [3, 7],
      ];
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.2;
      if (!isOutline) {
        ctx.fillStyle = fill + '55';
        ctx.beginPath();
        ctx.moveTo(verts[4][0], verts[4][1]);
        ctx.lineTo(verts[5][0], verts[5][1]);
        ctx.lineTo(verts[6][0], verts[6][1]);
        ctx.lineTo(verts[7][0], verts[7][1]);
        ctx.closePath();
        ctx.fill();
      }
      for (const [i, j] of edges) {
        ctx.beginPath();
        ctx.moveTo(verts[i][0], verts[i][1]);
        ctx.lineTo(verts[j][0], verts[j][1]);
        ctx.stroke();
      }
      return true;
    }

    case 'sphere-wireframe': {
      // Rotating 3D latitude & longitude wireframe globe sphere
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2.8;
      ctx.fillStyle = isOutline ? 'transparent' : fill + '35';
      ctx.beginPath();
      ctx.arc(0, 0, 50, 0, Math.PI * 2);
      if (!isOutline) ctx.fill();
      ctx.stroke();
      // Rotating meridian ellipses
      for (let i = 0; i < 3; i++) {
        const rx = Math.max(2, Math.abs(Math.cos(t * 2 + (i * Math.PI) / 3)) * 50);
        ctx.strokeStyle = i === 0 ? accent : stroke;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, 50, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      // Latitude rings
      for (const y of [-24, 0, 24]) {
        const w = Math.sqrt(Math.max(4, 50 * 50 - y * y));
        ctx.beginPath();
        ctx.ellipse(0, y, w, 9, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      return true;
    }

    case 'pyramid-3d': {
      // Rotating 4-sided 3D pyramid with apex at top
      const ay = t * 2.4;
      const apex = [0, -52] as const;
      const base = [0, 1, 2, 3].map((i) => {
        const a = ay + (i * Math.PI) / 2;
        return [Math.cos(a) * 52, 26 + Math.sin(a) * 20] as const;
      });
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.2;
      if (!isOutline) {
        ctx.fillStyle = fill + '66';
        ctx.beginPath();
        ctx.moveTo(apex[0], apex[1]);
        ctx.lineTo(base[0][0], base[0][1]);
        ctx.lineTo(base[1][0], base[1][1]);
        ctx.closePath();
        ctx.fill();
      }
      // Base polygon
      ctx.beginPath();
      base.forEach(([x, y], idx) => (idx === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.closePath();
      ctx.stroke();
      // Edges to apex
      base.forEach(([x, y]) => {
        ctx.beginPath();
        ctx.moveTo(apex[0], apex[1]);
        ctx.lineTo(x, y);
        ctx.stroke();
      });
      return true;
    }

    case 'cylinder-roll': {
      // Tumbling 3D geometric cylinder with top and bottom caps
      const tilt = Math.sin(t * 3) * 0.35;
      ctx.save();
      ctx.rotate(tilt);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.beginPath();
      ctx.moveTo(-36, -34);
      ctx.lineTo(-36, 34);
      ctx.ellipse(0, 34, 36, 14, 0, Math.PI, 0, true);
      ctx.lineTo(36, -34);
      ctx.closePath();
      if (!isOutline) ctx.fill();
      ctx.stroke();
      // Top ellipse
      ctx.fillStyle = isOutline ? 'transparent' : accent;
      ctx.beginPath();
      ctx.ellipse(0, -34, 36, 14, 0, 0, Math.PI * 2);
      if (!isOutline) ctx.fill();
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'cone-rotate': {
      // Rotating 3D geometric cone with elliptical base and radial generators
      const rock = Math.sin(t * 3.5) * 0.25;
      ctx.save();
      ctx.rotate(rock);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.beginPath();
      ctx.moveTo(0, -54);
      ctx.lineTo(-44, 34);
      ctx.lineTo(44, 34);
      ctx.closePath();
      if (!isOutline) ctx.fill();
      ctx.stroke();
      ctx.fillStyle = isOutline ? 'transparent' : accent;
      ctx.beginPath();
      ctx.ellipse(0, 34, 44, 15, 0, 0, Math.PI * 2);
      if (!isOutline) ctx.fill();
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'torus-ring': {
      // 3D Donut Torus ring tilting in perspective with inner hole
      const tiltY = 0.55 + Math.sin(t * 3) * 0.25;
      ctx.save();
      ctx.rotate(t * 1.8);
      ctx.scale(1, tiltY);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 4;
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.beginPath();
      ctx.arc(0, 0, 52, 0, Math.PI * 2);
      ctx.arc(0, 0, 22, 0, Math.PI * 2, true);
      if (!isOutline) ctx.fill();
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'sine-wave': {
      // Dual harmonic sine & cosine waves oscillating smoothly
      ctx.lineWidth = 4;
      for (const [phase, col] of [[0, fill], [Math.PI, accent]] as const) {
        ctx.strokeStyle = isOutline ? stroke : col;
        ctx.beginPath();
        for (let x = -60; x <= 60; x += 4) {
          const y = Math.sin(x * 0.08 + t * 6 + phase) * 34;
          if (x === -60) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      return true;
    }

    case 'pulsing-circle': {
      // Breathing concentric circle with orbiting satellite dot
      const r = 34 + Math.sin(t * 5) * 14;
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 4;
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      if (!isOutline) ctx.fill();
      ctx.stroke();
      // Outer dashed halo
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2.5;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.arc(0, 0, r + 12, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      return true;
    }

    case 'square-grid': {
      // 4x4 geometric matrix grid with cells scaling in a traveling wave
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2.5;
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          const x = -42 + c * 28;
          const y = -42 + r * 28;
          const s = 8 + Math.abs(Math.sin(t * 4 + (r + c) * 0.6)) * 12;
          ctx.fillStyle = isOutline ? 'transparent' : (r + c) % 2 === 0 ? fill : accent;
          ctx.strokeRect(x - s / 2, y - s / 2, s, s);
          if (!isOutline) ctx.fillRect(x - s / 2, y - s / 2, s, s);
        }
      }
      return true;
    }

    case 'triangle-mesh': {
      // Low-poly Delaunay-style triangulated mesh with breathing vertices
      const dy = Math.sin(t * 4) * 10;
      const pts = [
        [0, -54], [-52, -12], [52, -12],
        [0, 6 + dy], [-36, 48], [36, 48],
      ] as const;
      const tris = [
        [0, 1, 3], [0, 2, 3], [1, 4, 3], [2, 5, 3], [3, 4, 5],
      ];
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3;
      tris.forEach(([a, b, c], idx) => {
        ctx.fillStyle = isOutline ? 'transparent' : idx % 2 === 0 ? fill : accent;
        ctx.beginPath();
        ctx.moveTo(pts[a][0], pts[a][1]);
        ctx.lineTo(pts[b][0], pts[b][1]);
        ctx.lineTo(pts[c][0], pts[c][1]);
        ctx.closePath();
        if (!isOutline) ctx.fill();
        ctx.stroke();
      });
      return true;
    }

    case 'morph-polygon': {
      // Polygon whose vertex radius oscillates smoothly between star & octagon
      const morph = Math.sin(t * 4) * 16;
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = t * 1.5 + (i * Math.PI) / 5;
        const r = 42 + (i % 2 === 0 ? morph : -morph);
        const x = Math.cos(a) * r;
        const y = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      if (!isOutline) ctx.fill();
      ctx.stroke();
      return true;
    }

    case 'spiral-swirl': {
      // Hypnotic Archimedean spiral rotating continuously
      ctx.save();
      ctx.rotate(-t * 5);
      ctx.strokeStyle = isOutline ? stroke : fill;
      ctx.lineWidth = 4.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let a = 0; a < Math.PI * 6; a += 0.15) {
        const r = a * 2.9;
        const x = Math.cos(a) * r;
        const y = Math.sin(a) * r;
        if (a === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'concentric-rings': {
      // 4 Concentric segmented rings counter-rotating like a sci-fi HUD
      for (let i = 1; i <= 4; i++) {
        ctx.save();
        ctx.rotate(t * (i % 2 === 0 ? 3 : -3) * (0.6 + i * 0.2));
        ctx.strokeStyle = i % 2 === 0 ? accent : fill;
        if (isOutline) ctx.strokeStyle = stroke;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 0, i * 13, 0, Math.PI * 1.45);
        ctx.stroke();
        ctx.restore();
      }
      return true;
    }

    case 'floating-hexagon': {
      // Nested double hexagon floating and rotating in opposite directions
      for (const [r, dir, col] of [[50, 1, fill], [28, -1.5, accent]] as const) {
        ctx.save();
        ctx.rotate(t * dir);
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 3.5;
        ctx.fillStyle = isOutline ? 'transparent' : col;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3;
          const x = Math.cos(a) * r;
          const y = Math.sin(a) * r;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        if (!isOutline) ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      return true;
    }

    case 'star-burst': {
      // 12-Point geometric starburst badge pulsing outward
      const scale = 0.88 + Math.sin(t * 6) * 0.14;
      ctx.save();
      ctx.scale(scale, scale);
      ctx.rotate(t * 1.5);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3;
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.beginPath();
      for (let i = 0; i < 24; i++) {
        const a = (i * Math.PI) / 12;
        const r = i % 2 === 0 ? 54 : 28;
        const x = Math.cos(a) * r;
        const y = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      if (!isOutline) ctx.fill();
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'zigzag-path': {
      // Sharp electric sawtooth chevron lines marching upward
      ctx.strokeStyle = isOutline ? stroke : fill;
      ctx.lineWidth = 4.5;
      for (let row = -1; row <= 1; row++) {
        const yOff = row * 24 + Math.sin(t * 5 + row) * 6;
        ctx.beginPath();
        for (let i = -3; i <= 3; i++) {
          const x = i * 18;
          const y = yOff + (i % 2 === 0 ? -12 : 12);
          if (i === -3) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      return true;
    }

    case 'flow-streamlines': {
      // 4 Aerodynamic flowing streamlines with traveling dash particles
      ctx.lineWidth = 3.5;
      for (let i = -1.5; i <= 1.5; i += 1) {
        const y0 = i * 20;
        ctx.strokeStyle = isOutline ? stroke : Math.abs(i) < 1 ? accent : fill;
        ctx.setLineDash([28, 12]);
        ctx.lineDashOffset = -t * 60 - i * 15;
        ctx.beginPath();
        ctx.moveTo(-60, y0);
        ctx.bezierCurveTo(-20, y0 - 22, 20, y0 + 22, 60, y0);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      return true;
    }

    case 'dot-matrix': {
      // 5x5 Circular halftone dot matrix with radial ripple wave
      for (let r = -2; r <= 2; r++) {
        for (let c = -2; c <= 2; c++) {
          const dist = Math.hypot(r, c);
          const rad = 3 + Math.abs(Math.sin(t * 5 - dist * 0.9)) * 6;
          ctx.fillStyle = isOutline ? stroke : (r + c) % 2 === 0 ? fill : accent;
          ctx.beginPath();
          ctx.arc(c * 22, r * 22, rad, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      return true;
    }

    case 'color-wave-shift': {
      // Layered undulating ribbon bands shifting vertically
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3;
      for (let i = 0; i < 3; i++) {
        const yBase = -22 + i * 22;
        ctx.fillStyle = isOutline ? 'transparent' : i % 2 === 0 ? fill : accent;
        ctx.beginPath();
        ctx.moveTo(-58, yBase);
        ctx.quadraticCurveTo(0, yBase + Math.sin(t * 4 + i) * 26, 58, yBase);
        ctx.lineTo(58, yBase + 16);
        ctx.quadraticCurveTo(0, yBase + 16 + Math.sin(t * 4 + i) * 26, -58, yBase + 16);
        ctx.closePath();
        if (!isOutline) ctx.fill();
        ctx.stroke();
      }
      return true;
    }

    case 'neon-glow-ring': {
      // Luminous double neon portal ring with orbiting energy sparks
      const pulse = 42 + Math.sin(t * 6) * 5;
      ctx.strokeStyle = isOutline ? stroke : fill;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(0, 0, pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, pulse - 10, 0, Math.PI * 2);
      ctx.stroke();
      // Orbiting nodes
      for (let i = 0; i < 3; i++) {
        const a = t * 5 + (i * Math.PI * 2) / 3;
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * pulse, Math.sin(a) * pulse, 6, 0, Math.PI * 2);
        ctx.fill();
      }
      return true;
    }

    case 'interlocking-rings': {
      // Venn / Olympic-style 3 interlocking rings oscillating gently
      const rings = [
        [-22, -12, fill],
        [22, -12, accent],
        [0, 20, fill],
      ] as const;
      ctx.lineWidth = 5;
      rings.forEach(([x, y, col], i) => {
        const ox = Math.cos(t * 4 + i * 2) * 4;
        const oy = Math.sin(t * 4 + i * 2) * 4;
        ctx.strokeStyle = isOutline ? stroke : col;
        ctx.beginPath();
        ctx.arc(x + ox, y + oy, 28, 0, Math.PI * 2);
        ctx.stroke();
      });
      return true;
    }

    case 'geometric-rain': {
      // Falling diagonal geometric capsules and diamonds
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3;
      for (let i = -2; i <= 2; i++) {
        const drop = posMod(t * 55 + i * 23, 96) - 48;
        const x = i * 22;
        ctx.fillStyle = isOutline ? 'transparent' : i % 2 === 0 ? fill : accent;
        ctx.beginPath();
        ctx.roundRect(x - 5, drop - 18, 10, 32, 5);
        if (!isOutline) ctx.fill();
        ctx.stroke();
      }
      return true;
    }

    case 'fractal-pattern': {
      // Sierpinski-inspired recursive nested triangles rotating
      ctx.save();
      ctx.rotate(t * 1.2);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3;
      for (const [r, inv, col] of [[56, 1, fill], [28, -1, accent], [14, 1, fill]] as const) {
        ctx.fillStyle = isOutline ? 'transparent' : col;
        ctx.beginPath();
        for (let i = 0; i < 3; i++) {
          const a = (i * Math.PI * 2) / 3 - (Math.PI / 2) * inv;
          const x = Math.cos(a) * r;
          const y = Math.sin(a) * r;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        if (!isOutline) ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
      return true;
    }

    case 'burst-rays': {
      // High-energy comic sun-burst rays expanding from center
      const offset = posMod(t * 28, 20);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      for (let i = 0; i < 16; i++) {
        const a = (i * Math.PI) / 8 + t * 0.8;
        const r1 = 12 + (i % 2) * 8;
        const r2 = 38 + offset + (i % 2) * 12;
        ctx.strokeStyle = isOutline ? stroke : i % 2 === 0 ? fill : accent;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
        ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
        ctx.stroke();
      }
      return true;
    }

    case 'morphing-blob': {
      // Organic liquid metaball blob morphing smoothly
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.beginPath();
      const steps = 36;
      for (let i = 0; i <= steps; i++) {
        const a = (i * Math.PI * 2) / steps;
        const r =
          42 +
          Math.sin(a * 3 + t * 4) * 8 +
          Math.cos(a * 2 - t * 5) * 6;
        const x = Math.cos(a) * r;
        const y = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      if (!isOutline) ctx.fill();
      ctx.stroke();
      return true;
    }

    case 'diamond-gem': {
      // Faceted brilliant-cut diamond crystal floating and glinting
      const bob = Math.sin(t * 4) * 6;
      ctx.save();
      ctx.translate(0, bob);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.2;
      ctx.fillStyle = isOutline ? 'transparent' : fill;
      ctx.beginPath();
      ctx.moveTo(-28, -38);
      ctx.lineTo(28, -38);
      ctx.lineTo(52, -12);
      ctx.lineTo(0, 52);
      ctx.lineTo(-52, -12);
      ctx.closePath();
      if (!isOutline) ctx.fill();
      ctx.stroke();
      // Facet lines
      ctx.beginPath();
      ctx.moveTo(-52, -12);
      ctx.lineTo(52, -12);
      ctx.moveTo(-28, -38);
      ctx.lineTo(-18, -12);
      ctx.lineTo(0, 52);
      ctx.moveTo(28, -38);
      ctx.lineTo(18, -12);
      ctx.lineTo(0, 52);
      ctx.stroke();
      ctx.restore();
      return true;
    }

    case 'rotating-crescents': {
      // Triple yin-yang style crescent blades chasing each other in a circle
      ctx.save();
      ctx.rotate(t * 4);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3;
      for (let i = 0; i < 3; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI * 2) / 3);
        ctx.fillStyle = isOutline ? 'transparent' : i % 2 === 0 ? fill : accent;
        ctx.beginPath();
        ctx.arc(0, -18, 28, -Math.PI * 0.5, Math.PI * 0.5);
        ctx.arc(0, -18, 18, Math.PI * 0.5, -Math.PI * 0.5, true);
        ctx.closePath();
        if (!isOutline) ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
      return true;
    }

    case 'vortex-tunnel': {
      // Perspective square tunnel zooming continuously toward viewer
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3;
      const offset = posMod(t * 1.5, 1);
      for (let i = 0; i < 4; i++) {
        const prog = (i + offset) / 4;
        const size = 16 + prog * 92;
        ctx.strokeStyle = isOutline ? stroke : i % 2 === 0 ? fill : accent;
        ctx.save();
        ctx.rotate(prog * 0.4);
        ctx.strokeRect(-size / 2, -size / 2, size, size);
        ctx.restore();
      }
      return true;
    }

    case 'pulsing-grid-waves': {
      // Isometric wave grid where horizontal lines ripple in 3D perspective
      ctx.lineWidth = 3;
      for (let row = -3; row <= 3; row++) {
        ctx.strokeStyle = isOutline ? stroke : row % 2 === 0 ? fill : accent;
        ctx.beginPath();
        for (let x = -56; x <= 56; x += 8) {
          const y =
            row * 14 +
            Math.sin(x * 0.08 + t * 5 + row * 0.7) * 10;
          if (x === -56) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      return true;
    }

    case 'cube-matrix': {
      // Isometric cluster of 3D hexagonal cubes levitating at different phases
      const cubes = [
        [0, -24, fill],
        [-24, 16, accent],
        [24, 16, fill],
      ] as const;
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2.8;
      cubes.forEach(([cx, cy, col], idx) => {
        const hover = Math.sin(t * 4 + idx * 2) * 8;
        ctx.save();
        ctx.translate(cx, cy + hover);
        ctx.fillStyle = isOutline ? 'transparent' : col;
        const r = 22;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3 - Math.PI / 6;
          const x = Math.cos(a) * r;
          const y = Math.sin(a) * r;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        if (!isOutline) ctx.fill();
        ctx.stroke();
        // Inner cube Y-edges
        ctx.beginPath();
        for (let i = 0; i < 3; i++) {
          const a = (i * Math.PI * 2) / 3 - Math.PI / 6;
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.stroke();
        ctx.restore();
      });
      return true;
    }

    default:
      return false;
  }
}
