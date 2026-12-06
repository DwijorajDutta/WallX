import { ProceduralArtId } from '../types/wallx';

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return `rgba(242, 183, 5, ${alpha})`;
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function mulberry32(seed: number) {
  let a = seed;
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function renderExtraSceneEngine(
  ctx: CanvasRenderingContext2D,
  artId: ProceduralArtId,
  width: number,
  height: number,
  p0: string,
  p1: string,
  p2: string,
  seed: number,
  variant: number
): boolean {
  const minDim = Math.min(width, height);
  const cx = width / 2;
  const cy = height / 2;
  const rand = mulberry32(seed);

  switch (artId) {
    case 'stained_glass_rose': {
      ctx.fillStyle = '#070709';
      ctx.fillRect(0, 0, width, height);
      const petals = 12 + (variant % 3) * 4;
      const rings = 5;
      const maxR = minDim * 0.44;
      for (let r = rings; r >= 1; r--) {
        const radius = (r / rings) * maxR;
        for (let i = 0; i < petals; i++) {
          const a0 = (i / petals) * Math.PI * 2;
          const a1 = ((i + 1) / petals) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.arc(cx, cy, radius, a0, a1);
          ctx.closePath();
          ctx.fillStyle =
            (i + r) % 3 === 0
              ? hexToRgba(p1, 0.72)
              : (i + r) % 2 === 0
              ? hexToRgba(p2, 0.85)
              : hexToRgba(p0, 0.92);
          ctx.fill();
          ctx.strokeStyle = '#050507';
          ctx.lineWidth = Math.max(2, minDim * 0.004);
          ctx.stroke();
        }
      }
      ctx.fillStyle = p1;
      ctx.beginPath();
      ctx.arc(cx, cy, minDim * 0.055, 0, Math.PI * 2);
      ctx.fill();
      return true;
    }

    case 'desert_star_trails': {
      const bg = ctx.createLinearGradient(0, 0, 0, height);
      bg.addColorStop(0, '#04060C');
      bg.addColorStop(0.65, p0);
      bg.addColorStop(1, p2);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      const poleX = cx * (0.8 + (variant % 3) * 0.2);
      const poleY = height * 0.28;
      for (let i = 0; i < 65; i++) {
        const r = minDim * (0.06 + rand() * 0.75);
        const startA = rand() * Math.PI * 2;
        const arcLen = 0.4 + rand() * 1.1;
        ctx.strokeStyle =
          i % 7 === 0
            ? hexToRgba(p1, 0.65)
            : `rgba(235, 242, 255, ${(0.18 + rand() * 0.45).toFixed(2)})`;
        ctx.lineWidth = Math.max(1, minDim * (0.0012 + rand() * 0.0018));
        ctx.beginPath();
        ctx.arc(poleX, poleY, r, startA, startA + arcLen);
        ctx.stroke();
      }
      // Canyon mesa silhouette
      ctx.fillStyle = '#050507';
      ctx.beginPath();
      ctx.moveTo(0, height);
      ctx.lineTo(0, height * 0.76);
      ctx.lineTo(width * 0.24, height * 0.73);
      ctx.lineTo(width * 0.34, height * 0.64);
      ctx.lineTo(width * 0.62, height * 0.64);
      ctx.lineTo(width * 0.72, height * 0.75);
      ctx.lineTo(width, height * 0.72);
      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fill();
      return true;
    }

    case 'ukiyoe_wave': {
      const bg = ctx.createLinearGradient(0, 0, 0, height);
      bg.addColorStop(0, p2);
      bg.addColorStop(0.45, p0);
      bg.addColorStop(1, '#05070B');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      // Woodblock sun/moon
      ctx.fillStyle = p1;
      ctx.beginPath();
      ctx.arc(width * 0.72, height * 0.26, minDim * 0.14, 0, Math.PI * 2);
      ctx.fill();

      // Layered cresting swells
      const swells = 6;
      for (let s = 0; s < swells; s++) {
        const y0 = height * (0.42 + s * 0.095);
        ctx.beginPath();
        ctx.moveTo(0, height);
        ctx.lineTo(0, y0);
        for (let x = 0; x <= width; x += width / 40) {
          const u = x / width;
          const crest = Math.sin(u * Math.PI * (2.2 + s * 0.3) + s * 1.5 + variant) * (height * 0.055);
          ctx.lineTo(x, y0 + crest);
        }
        ctx.lineTo(width, height);
        ctx.closePath();
        ctx.fillStyle = s % 2 === 0 ? p0 : p2;
        ctx.fill();
        ctx.strokeStyle = s === 2 ? p1 : 'rgba(245, 245, 240, 0.55)';
        ctx.lineWidth = Math.max(1.8, minDim * 0.0035);
        ctx.stroke();
      }
      return true;
    }

    case 'origami_poly_peaks': {
      ctx.fillStyle = p0;
      ctx.fillRect(0, 0, width, height);
      const cols = 6;
      const rows = 9;
      const pts: Array<Array<{ x: number; y: number }>> = [];
      for (let r = 0; r <= rows; r++) {
        const rowPts: Array<{ x: number; y: number }> = [];
        for (let c = 0; c <= cols; c++) {
          const jx = c === 0 || c === cols ? 0 : (rand() - 0.5) * (width / cols) * 0.65;
          const jy = r === 0 || r === rows ? 0 : (rand() - 0.5) * (height / rows) * 0.65;
          rowPts.push({ x: (c / cols) * width + jx, y: (r / rows) * height + jy });
        }
        pts.push(rowPts);
      }
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const a = pts[r][c];
          const b = pts[r][c + 1];
          const d = pts[r + 1][c];
          const e = pts[r + 1][c + 1];
          const tris = [
            [a, b, e],
            [a, e, d],
          ];
          tris.forEach((tri, idx) => {
            ctx.beginPath();
            ctx.moveTo(tri[0].x, tri[0].y);
            ctx.lineTo(tri[1].x, tri[1].y);
            ctx.lineTo(tri[2].x, tri[2].y);
            ctx.closePath();
            const shade = (r / rows) * 0.6 + idx * 0.15 + rand() * 0.2;
            ctx.fillStyle =
              shade > 0.72
                ? hexToRgba(p1, 0.78)
                : shade > 0.42
                ? hexToRgba(p2, 0.9)
                : hexToRgba(p0, 0.95);
            ctx.fill();
            ctx.strokeStyle = 'rgba(255,255,255,0.08)';
            ctx.lineWidth = 1;
            ctx.stroke();
          });
        }
      }
      return true;
    }

    case 'spiral_stairwell': {
      ctx.fillStyle = '#050507';
      ctx.fillRect(0, 0, width, height);
      const steps = 42;
      for (let i = steps; i >= 1; i--) {
        const t = i / steps;
        const rOuter = minDim * (0.06 + t * 0.56);
        const rInner = rOuter * 0.62;
        const a0 = t * Math.PI * 3.4 + variant;
        const a1 = a0 + 0.34;
        ctx.beginPath();
        ctx.arc(cx, cy, rOuter, a0, a1);
        ctx.arc(cx, cy, rInner, a1, a0, true);
        ctx.closePath();
        ctx.fillStyle =
          i < 8 ? hexToRgba(p1, 0.9) : i % 2 === 0 ? hexToRgba(p2, 0.85) : hexToRgba(p0, 0.95);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.12)';
        ctx.lineWidth = Math.max(1, minDim * 0.0016);
        ctx.stroke();
      }
      ctx.fillStyle = p1;
      ctx.beginPath();
      ctx.arc(cx, cy, minDim * 0.045, 0, Math.PI * 2);
      ctx.fill();
      return true;
    }

    case 'kintsugi_ceramic': {
      const bg = ctx.createRadialGradient(cx * 0.8, cy * 0.7, 0, cx, cy, Math.max(width, height));
      bg.addColorStop(0, p2);
      bg.addColorStop(0.55, p0);
      bg.addColorStop(1, '#040406');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      const cracks = 6 + (variant % 3);
      for (let c = 0; c < cracks; c++) {
        let px = rand() * width;
        let py = rand() * height * 0.3;
        ctx.beginPath();
        ctx.moveTo(px, py);
        for (let s = 0; s < 14; s++) {
          px += (rand() - 0.5) * width * 0.22;
          py += height * 0.075;
          ctx.lineTo(px, py);
        }
        ctx.strokeStyle = hexToRgba(p1, 0.35);
        ctx.lineWidth = Math.max(4, minDim * 0.01);
        ctx.stroke();

        ctx.strokeStyle = p1;
        ctx.lineWidth = Math.max(1.6, minDim * 0.0036);
        ctx.stroke();
      }
      return true;
    }

    case 'canyon_slot_sunbeam': {
      ctx.fillStyle = '#060507';
      ctx.fillRect(0, 0, width, height);
      const beam = ctx.createLinearGradient(width * 0.4, 0, width * 0.6, height);
      beam.addColorStop(0, p1);
      beam.addColorStop(0.6, hexToRgba(p2, 0.5));
      beam.addColorStop(1, '#060507');
      ctx.fillStyle = beam;
      ctx.fillRect(width * 0.25, 0, width * 0.5, height);

      // Left & right winding canyon walls
      [-1, 1].forEach((side) => {
        for (let layer = 0; layer < 4; layer++) {
          ctx.beginPath();
          ctx.moveTo(side < 0 ? 0 : width, 0);
          for (let y = 0; y <= height; y += height / 30) {
            const u = y / height;
            const curve =
              Math.sin(u * Math.PI * 2.4 + layer + variant) * width * 0.08 +
              width * (0.28 - layer * 0.045);
            const x = side < 0 ? curve : width - curve;
            ctx.lineTo(x, y);
          }
          ctx.lineTo(side < 0 ? 0 : width, height);
          ctx.closePath();
          ctx.fillStyle =
            layer === 0 ? hexToRgba(p1, 0.42) : layer === 1 ? p2 : layer === 2 ? p0 : '#050507';
          ctx.fill();
        }
      });
      return true;
    }

    case 'lunar_phases': {
      const bg = ctx.createLinearGradient(0, 0, 0, height);
      bg.addColorStop(0, '#040508');
      bg.addColorStop(0.5, p0);
      bg.addColorStop(1, '#040508');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      // Vertical meridian line
      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.lineWidth = Math.max(1, minDim * 0.0015);
      ctx.beginPath();
      ctx.moveTo(cx, height * 0.08);
      ctx.lineTo(cx, height * 0.92);
      ctx.stroke();

      const count = 7;
      const r = minDim * 0.055;
      for (let i = 0; i < count; i++) {
        const py = height * (0.14 + (i / (count - 1)) * 0.72);
        const phase = i - 3; // -3 to +3
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, py, r, 0, Math.PI * 2);
        ctx.clip();
        ctx.fillStyle = i === 3 ? p1 : '#EFECE6';
        ctx.fillRect(cx - r, py - r, r * 2, r * 2);
        if (phase !== 0) {
          ctx.fillStyle = '#07080B';
          ctx.beginPath();
          ctx.arc(cx + phase * r * 0.48, py, r * 1.02, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      return true;
    }

    case 'art_deco_fan': {
      ctx.fillStyle = p0;
      ctx.fillRect(0, 0, width, height);
      const rows = 7;
      const cols = 4;
      const cellW = width / cols;
      const cellH = height / rows;
      for (let r = rows + 1; r >= 0; r--) {
        for (let c = 0; c <= cols; c++) {
          const fx = (c + (r % 2) * 0.5) * cellW;
          const fy = r * cellH;
          for (let ring = 4; ring >= 1; ring--) {
            ctx.beginPath();
            ctx.arc(fx, fy, (cellW * 0.68 * ring) / 4, Math.PI, 0);
            ctx.closePath();
            ctx.fillStyle = ring % 2 === 0 ? p0 : p2;
            ctx.fill();
            ctx.strokeStyle = hexToRgba(p1, ring === 4 ? 0.78 : 0.35);
            ctx.lineWidth = Math.max(1.2, minDim * 0.0022);
            ctx.stroke();
          }
        }
      }
      return true;
    }

    case 'bamboo_mist': {
      const bg = ctx.createLinearGradient(0, 0, 0, height);
      bg.addColorStop(0, p2);
      bg.addColorStop(0.55, p0);
      bg.addColorStop(1, '#040506');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      const stalks = 9;
      for (let i = 0; i < stalks; i++) {
        const bx = width * (0.08 + rand() * 0.84);
        const bw = minDim * (0.012 + (i / stalks) * 0.025);
        const alpha = 0.25 + (i / stalks) * 0.65;
        ctx.fillStyle = hexToRgba('#050706', alpha);
        ctx.fillRect(bx, 0, bw, height);
        // Bamboo nodes
        ctx.fillStyle = hexToRgba(p1, alpha * 0.55);
        for (let ny = height * 0.1; ny < height; ny += height * 0.16) {
          ctx.fillRect(bx - 2, ny, bw + 4, Math.max(2, minDim * 0.004));
        }
      }
      return true;
    }

    case 'voronoi_basalt': {
      ctx.fillStyle = '#050507';
      ctx.fillRect(0, 0, width, height);
      const cols = 7;
      const hexW = width / cols;
      for (let c = 0; c < cols; c++) {
        const colH = height * (0.28 + rand() * 0.55);
        const x = c * hexW;
        const y = height - colH;
        const grad = ctx.createLinearGradient(x, y, x + hexW, height);
        grad.addColorStop(0, c % 3 === 0 ? p1 : p2);
        grad.addColorStop(0.35, p0);
        grad.addColorStop(1, '#040406');
        ctx.fillStyle = grad;
        ctx.fillRect(x + 2, y, hexW - 4, colH);
        // Top bevel highlight
        ctx.fillStyle = c % 2 === 0 ? hexToRgba(p1, 0.72) : 'rgba(255,255,255,0.22)';
        ctx.beginPath();
        ctx.moveTo(x + 2, y);
        ctx.lineTo(x + hexW * 0.5, y - hexW * 0.18);
        ctx.lineTo(x + hexW - 2, y);
        ctx.lineTo(x + hexW * 0.5, y + hexW * 0.14);
        ctx.closePath();
        ctx.fill();
      }
      return true;
    }

    case 'constellation_sphere': {
      const bg = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(width, height));
      bg.addColorStop(0, p2);
      bg.addColorStop(0.55, p0);
      bg.addColorStop(1, '#030407');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      const stars: Array<{ x: number; y: number }> = [];
      for (let i = 0; i < 24; i++) {
        stars.push({
          x: width * (0.12 + rand() * 0.76),
          y: height * (0.12 + rand() * 0.76),
        });
      }
      ctx.strokeStyle = hexToRgba(p1, 0.45);
      ctx.lineWidth = Math.max(1, minDim * 0.0018);
      for (let i = 0; i < stars.length - 1; i += 2) {
        ctx.beginPath();
        ctx.moveTo(stars[i].x, stars[i].y);
        ctx.lineTo(stars[i + 1].x, stars[i + 1].y);
        if (i + 2 < stars.length && rand() > 0.4) {
          ctx.lineTo(stars[i + 2].x, stars[i + 2].y);
        }
        ctx.stroke();
      }
      stars.forEach((st, idx) => {
        ctx.fillStyle = idx % 4 === 0 ? p1 : '#FFFFFF';
        ctx.beginPath();
        ctx.arc(st.x, st.y, minDim * (idx % 4 === 0 ? 0.008 : 0.004), 0, Math.PI * 2);
        ctx.fill();
      });
      return true;
    }

    case 'lissajous_ribbon': {
      ctx.fillStyle = p0;
      ctx.fillRect(0, 0, width, height);
      const ax = 3 + (variant % 3);
      const by = 4 + (variant % 2);
      const layers = 18;
      for (let l = 0; l < layers; l++) {
        const tShift = l * 0.05;
        ctx.beginPath();
        for (let s = 0; s <= 240; s++) {
          const u = (s / 240) * Math.PI * 2;
          const x = cx + Math.sin(u * ax + tShift) * minDim * 0.38;
          const y = cy + Math.sin(u * by) * (height * 0.34);
          if (s === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle =
          l % 4 === 0 ? hexToRgba(p1, 0.55) : hexToRgba(p2, 0.32);
        ctx.lineWidth = Math.max(1.2, minDim * 0.0022);
        ctx.stroke();
      }
      return true;
    }

    case 'underwater_caustics': {
      const bg = ctx.createLinearGradient(0, 0, 0, height);
      bg.addColorStop(0, p2);
      bg.addColorStop(0.45, p0);
      bg.addColorStop(1, '#020508');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      for (let r = 0; r < 7; r++) {
        const rx = width * (0.1 + r * 0.13);
        const rayGrad = ctx.createLinearGradient(rx, 0, rx + width * 0.22, height * 0.85);
        rayGrad.addColorStop(0, hexToRgba(p1, 0.34));
        rayGrad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = rayGrad;
        ctx.beginPath();
        ctx.moveTo(rx, 0);
        ctx.lineTo(rx + width * 0.08, 0);
        ctx.lineTo(rx + width * 0.3, height);
        ctx.lineTo(rx + width * 0.1, height);
        ctx.closePath();
        ctx.fill();
      }
      return true;
    }

    case 'torii_twilight': {
      const bg = ctx.createLinearGradient(0, 0, 0, height);
      bg.addColorStop(0, p0);
      bg.addColorStop(0.55, p2);
      bg.addColorStop(0.62, hexToRgba(p1, 0.55));
      bg.addColorStop(0.66, p0);
      bg.addColorStop(1, '#040507');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      const gw = minDim * 0.46;
      const gh = minDim * 0.42;
      const baseLine = height * 0.63;
      ctx.fillStyle = p1;
      // Pillars
      ctx.fillRect(cx - gw * 0.32, baseLine - gh, gw * 0.075, gh);
      ctx.fillRect(cx + gw * 0.245, baseLine - gh, gw * 0.075, gh);
      // Curved Kasagi top beam
      ctx.beginPath();
      ctx.moveTo(cx - gw * 0.55, baseLine - gh * 1.05);
      ctx.quadraticCurveTo(cx, baseLine - gh * 0.9, cx + gw * 0.55, baseLine - gh * 1.05);
      ctx.lineTo(cx + gw * 0.48, baseLine - gh * 0.91);
      ctx.quadraticCurveTo(cx, baseLine - gh * 0.78, cx - gw * 0.48, baseLine - gh * 0.91);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(cx - gw * 0.42, baseLine - gh * 0.74, gw * 0.84, gh * 0.06);

      // Subtle water reflection lines
      for (let i = 0; i < 16; i++) {
        const ry = baseLine + 12 + i * (height * 0.018);
        ctx.fillStyle = hexToRgba(p1, 0.35 - i * 0.02);
        ctx.fillRect(cx - gw * 0.32, ry, gw * 0.075, 2);
        ctx.fillRect(cx + gw * 0.245, ry, gw * 0.075, 2);
      }
      return true;
    }

    case 'isometric_cubes': {
      ctx.fillStyle = p0;
      ctx.fillRect(0, 0, width, height);
      const size = minDim * 0.14;
      const dx = size * 0.866;
      const dy = size * 0.5;
      for (let row = -1; row < 10; row++) {
        for (let col = -1; col < 7; col++) {
          if ((row + col + variant) % 3 === 0) continue;
          const x = col * dx * 2 + (row % 2) * dx;
          const y = row * size * 1.5;
          // Top face
          ctx.fillStyle = hexToRgba(p1, 0.85);
          ctx.beginPath();
          ctx.moveTo(x, y - size);
          ctx.lineTo(x + dx, y - dy);
          ctx.lineTo(x, y);
          ctx.lineTo(x - dx, y - dy);
          ctx.closePath();
          ctx.fill();
          // Left face
          ctx.fillStyle = p2;
          ctx.beginPath();
          ctx.moveTo(x - dx, y - dy);
          ctx.lineTo(x, y);
          ctx.lineTo(x, y + size);
          ctx.lineTo(x - dx, y + dy);
          ctx.closePath();
          ctx.fill();
          // Right face
          ctx.fillStyle = '#090A0D';
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + dx, y - dy);
          ctx.lineTo(x + dx, y + dy);
          ctx.lineTo(x, y + size);
          ctx.closePath();
          ctx.fill();
        }
      }
      return true;
    }

    case 'zen_sand_garden': {
      ctx.fillStyle = p0;
      ctx.fillRect(0, 0, width, height);
      // Horizontal raked sand grooves
      for (let y = 0; y < height; y += minDim * 0.022) {
        ctx.strokeStyle = 'rgba(255,255,255,0.08)';
        ctx.lineWidth = Math.max(1, minDim * 0.002);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      // Stone concentric rings
      const stones = [
        { x: cx * 0.8, y: cy * 0.72, r: minDim * 0.08 },
        { x: cx * 1.28, y: cy * 1.24, r: minDim * 0.055 },
      ];
      stones.forEach((st) => {
        for (let r = 1; r <= 7; r++) {
          ctx.strokeStyle = r === 1 ? hexToRgba(p1, 0.45) : 'rgba(255,255,255,0.14)';
          ctx.beginPath();
          ctx.arc(st.x, st.y, st.r + r * minDim * 0.024, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.fillStyle = p2;
        ctx.beginPath();
        ctx.ellipse(st.x, st.y, st.r, st.r * 0.82, 0.3, 0, Math.PI * 2);
        ctx.fill();
      });
      return true;
    }

    case 'volcanic_fissure': {
      ctx.fillStyle = '#060506';
      ctx.fillRect(0, 0, width, height);
      const glow = ctx.createLinearGradient(0, 0, width, height);
      glow.addColorStop(0, p1);
      glow.addColorStop(0.5, p2);
      glow.addColorStop(1, p1);
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      // Dark basalt slabs separated by magma fissures
      for (let i = 0; i < 18; i++) {
        const bx = rand() * width;
        const by = rand() * height;
        const bw = minDim * (0.18 + rand() * 0.32);
        const bh = minDim * (0.18 + rand() * 0.32);
        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(rand() * Math.PI);
        ctx.fillStyle = i % 2 === 0 ? '#070709' : p0;
        ctx.fillRect(-bw / 2, -bh / 2, bw, bh);
        ctx.restore();
      }
      return true;
    }

    case 'aurora_curtains': {
      const bg = ctx.createLinearGradient(0, 0, 0, height);
      bg.addColorStop(0, '#030509');
      bg.addColorStop(0.7, p0);
      bg.addColorStop(1, '#040507');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      for (let c = 0; c < 18; c++) {
        const x = width * (0.05 + (c / 18) * 0.9);
        const h = height * (0.45 + Math.sin(c * 0.8 + variant) * 0.18);
        const g = ctx.createLinearGradient(x, height * 0.1, x, h);
        g.addColorStop(0, 'rgba(0,0,0,0)');
        g.addColorStop(0.45, hexToRgba(c % 2 === 0 ? p1 : p2, 0.38));
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(x, height * 0.08, width * 0.09, h);
      }
      // Jagged dark ridge at bottom
      ctx.fillStyle = '#040406';
      ctx.beginPath();
      ctx.moveTo(0, height);
      for (let x = 0; x <= width; x += width / 20) {
        ctx.lineTo(x, height * (0.82 - Math.abs(Math.sin(x * 0.02 + variant)) * 0.08));
      }
      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fill();
      return true;
    }

    case 'terrazzo_slate': {
      ctx.fillStyle = p0;
      ctx.fillRect(0, 0, width, height);
      for (let i = 0; i < 85; i++) {
        const x = rand() * width;
        const y = rand() * height;
        const r = minDim * (0.015 + rand() * 0.055);
        const sides = 3 + Math.floor(rand() * 3);
        ctx.beginPath();
        for (let s = 0; s < sides; s++) {
          const a = (s / sides) * Math.PI * 2 + rand() * 0.6;
          const px = x + Math.cos(a) * r;
          const py = y + Math.sin(a) * r;
          if (s === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fillStyle = i % 5 === 0 ? p1 : i % 2 === 0 ? p2 : 'rgba(255,255,255,0.14)';
        ctx.fill();
      }
      return true;
    }

    case 'soundwave_totem': {
      ctx.fillStyle = p0;
      ctx.fillRect(0, 0, width, height);
      const bars = 46;
      for (let i = 0; i < bars; i++) {
        const t = i / (bars - 1);
        const y = height * (0.14 + t * 0.72);
        const env = Math.sin(t * Math.PI);
        const w =
          minDim * 0.62 * env * (0.35 + 0.65 * Math.abs(Math.sin(i * 0.7 + variant)));
        ctx.fillStyle = i % 6 === 0 ? p1 : hexToRgba(p2, 0.85);
        ctx.fillRect(cx - w / 2, y, w, Math.max(2, (height * 0.5) / bars));
      }
      return true;
    }

    case 'shattered_glacier': {
      const bg = ctx.createLinearGradient(0, 0, 0, height);
      bg.addColorStop(0, p2);
      bg.addColorStop(0.55, p0);
      bg.addColorStop(1, '#040609');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      for (let i = 0; i < 14; i++) {
        const sx = rand() * width;
        const sy = height * (0.2 + rand() * 0.65);
        const sw = minDim * (0.12 + rand() * 0.22);
        const sh = minDim * (0.16 + rand() * 0.28);
        ctx.beginPath();
        ctx.moveTo(sx, sy - sh * 0.5);
        ctx.lineTo(sx + sw * 0.5, sy);
        ctx.lineTo(sx + sw * 0.2, sy + sh * 0.5);
        ctx.lineTo(sx - sw * 0.4, sy + sh * 0.3);
        ctx.closePath();
        ctx.fillStyle = i % 3 === 0 ? hexToRgba(p1, 0.55) : hexToRgba(p2, 0.75);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.22)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      return true;
    }

    case 'pendulum_spirograph': {
      ctx.fillStyle = p0;
      ctx.fillRect(0, 0, width, height);
      const R = minDim * 0.26;
      const r = minDim * (0.09 + (variant % 3) * 0.03);
      const d = minDim * 0.16;
      ctx.beginPath();
      for (let t = 0; t <= Math.PI * 16; t += 0.04) {
        const x = cx + (R - r) * Math.cos(t) + d * Math.cos(((R - r) / r) * t);
        const y = cy + (R - r) * Math.sin(t) - d * Math.sin(((R - r) / r) * t);
        if (t === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = hexToRgba(p1, 0.72);
      ctx.lineWidth = Math.max(1, minDim * 0.0018);
      ctx.stroke();
      return true;
    }

    case 'pine_valley_fog': {
      const bg = ctx.createLinearGradient(0, 0, 0, height);
      bg.addColorStop(0, p2);
      bg.addColorStop(0.55, hexToRgba(p1, 0.35));
      bg.addColorStop(1, p0);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      for (let layer = 0; layer < 6; layer++) {
        const yBase = height * (0.36 + layer * 0.11);
        ctx.fillStyle = hexToRgba(p0, 0.35 + layer * 0.12);
        ctx.beginPath();
        ctx.moveTo(0, height);
        for (let x = 0; x <= width; x += width / 32) {
          const ridge = Math.sin(x * 0.015 + layer * 2 + variant) * height * 0.04;
          const tree = (x % 3 === 0 ? -1 : 0) * height * 0.025;
          ctx.lineTo(x, yBase + ridge + tree);
        }
        ctx.lineTo(width, height);
        ctx.closePath();
        ctx.fill();
      }
      return true;
    }

    case 'glass_labyrinth': {
      ctx.fillStyle = p0;
      ctx.fillRect(0, 0, width, height);
      for (let i = 0; i < 9; i++) {
        const x = width * (0.08 + rand() * 0.55);
        const y = height * (0.1 + rand() * 0.55);
        const w = minDim * (0.28 + rand() * 0.32);
        const h = minDim * (0.35 + rand() * 0.38);
        ctx.fillStyle = i % 3 === 0 ? hexToRgba(p1, 0.2) : 'rgba(255,255,255,0.06)';
        ctx.fillRect(x, y, w, h);
        ctx.strokeStyle = i % 3 === 0 ? hexToRgba(p1, 0.6) : 'rgba(255,255,255,0.22)';
        ctx.lineWidth = Math.max(1.2, minDim * 0.002);
        ctx.strokeRect(x, y, w, h);
      }
      return true;
    }

    case 'comet_arc': {
      ctx.fillStyle = '#030407';
      ctx.fillRect(0, 0, width, height);
      for (let s = 0; s < 90; s++) {
        ctx.fillStyle = `rgba(255,255,255,${(0.2 + rand() * 0.6).toFixed(2)})`;
        ctx.fillRect(rand() * width, rand() * height, 2, 2);
      }
      const headX = width * 0.28;
      const headY = height * 0.34;
      const tailGrad = ctx.createLinearGradient(headX, headY, width * 0.95, height * 0.85);
      tailGrad.addColorStop(0, '#FFFFFF');
      tailGrad.addColorStop(0.25, p1);
      tailGrad.addColorStop(0.65, hexToRgba(p2, 0.3));
      tailGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = tailGrad;
      ctx.beginPath();
      ctx.moveTo(headX, headY);
      ctx.lineTo(width, height * 0.65);
      ctx.lineTo(width * 0.82, height);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(headX, headY, minDim * 0.025, 0, Math.PI * 2);
      ctx.fill();
      return true;
    }

    case 'ginkgo_canopy': {
      ctx.fillStyle = p0;
      ctx.fillRect(0, 0, width, height);
      for (let i = 0; i < 22; i++) {
        const lx = rand() * width;
        const ly = rand() * height;
        const lr = minDim * (0.06 + rand() * 0.08);
        const rot = rand() * Math.PI * 2;
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(rot);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, lr, -0.7, 0.7);
        ctx.closePath();
        ctx.fillStyle = i % 3 === 0 ? hexToRgba(p1, 0.72) : hexToRgba(p2, 0.62);
        ctx.fill();
        ctx.restore();
      }
      return true;
    }

    case 'ink_wash_summit': {
      const bg = ctx.createLinearGradient(0, 0, 0, height);
      bg.addColorStop(0, p2);
      bg.addColorStop(0.55, p0);
      bg.addColorStop(1, '#040405');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      // Sun stamp seal
      ctx.fillStyle = p1;
      ctx.beginPath();
      ctx.arc(width * 0.74, height * 0.22, minDim * 0.055, 0, Math.PI * 2);
      ctx.fill();

      // Sumi-e peaks
      [0.45, 0.62, 0.78].forEach((yFrac, idx) => {
        ctx.fillStyle = hexToRgba('#050507', 0.38 + idx * 0.28);
        ctx.beginPath();
        ctx.moveTo(0, height);
        ctx.lineTo(0, height * yFrac);
        ctx.quadraticCurveTo(width * 0.35, height * (yFrac - 0.18), width * 0.65, height * yFrac);
        ctx.quadraticCurveTo(width * 0.85, height * (yFrac - 0.08), width, height * (yFrac + 0.05));
        ctx.lineTo(width, height);
        ctx.closePath();
        ctx.fill();
      });
      return true;
    }

    case 'moire_lattice': {
      ctx.fillStyle = p0;
      ctx.fillRect(0, 0, width, height);
      [0, 1].forEach((set) => {
        const ox = cx + (set === 0 ? -minDim * 0.06 : minDim * 0.06);
        const oy = cy + (set === 0 ? -minDim * 0.04 : minDim * 0.04);
        ctx.strokeStyle = set === 0 ? hexToRgba(p1, 0.38) : 'rgba(255,255,255,0.22)';
        ctx.lineWidth = Math.max(1, minDim * 0.0018);
        for (let r = 10; r < Math.max(width, height); r += minDim * 0.022) {
          ctx.beginPath();
          ctx.arc(ox, oy, r, 0, Math.PI * 2);
          ctx.stroke();
        }
      });
      return true;
    }

    case 'iris_aperture': {
      ctx.fillStyle = p0;
      ctx.fillRect(0, 0, width, height);
      const blades = 9;
      for (let i = 0; i < blades; i++) {
        const a = (i / blades) * Math.PI * 2;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(a);
        ctx.beginPath();
        ctx.moveTo(minDim * 0.09, -minDim * 0.03);
        ctx.lineTo(minDim * 0.55, -minDim * 0.25);
        ctx.lineTo(minDim * 0.55, minDim * 0.22);
        ctx.closePath();
        ctx.fillStyle = i % 2 === 0 ? p2 : '#0C0D12';
        ctx.fill();
        ctx.strokeStyle = hexToRgba(p1, 0.55);
        ctx.lineWidth = Math.max(1.5, minDim * 0.0025);
        ctx.stroke();
        ctx.restore();
      }
      const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, minDim * 0.14);
      core.addColorStop(0, '#FFFFFF');
      core.addColorStop(0.5, p1);
      core.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.arc(cx, cy, minDim * 0.14, 0, Math.PI * 2);
      ctx.fill();
      return true;
    }

    case 'skyscraper_zenith': {
      const sky = ctx.createRadialGradient(cx, cy * 0.85, 0, cx, cy * 0.85, minDim * 0.6);
      sky.addColorStop(0, p1);
      sky.addColorStop(0.45, p2);
      sky.addColorStop(1, '#040508');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, width, height);

      // 4 converging brutalist towers from corners toward center sky
      const corners = [
        [0, 0],
        [width, 0],
        [width, height],
        [0, height],
      ];
      corners.forEach(([kx, ky], idx) => {
        ctx.fillStyle = idx % 2 === 0 ? p0 : '#08090D';
        ctx.beginPath();
        ctx.moveTo(kx, ky);
        ctx.lineTo(cx + (kx === 0 ? -minDim * 0.12 : minDim * 0.12), cy * 0.85);
        ctx.lineTo(cx, cy * 0.85 + (ky === 0 ? -minDim * 0.14 : minDim * 0.14));
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.12)';
        ctx.stroke();
      });
      return true;
    }

    case 'biolum_spores': {
      ctx.fillStyle = '#030508';
      ctx.fillRect(0, 0, width, height);
      for (let i = 0; i < 36; i++) {
        const bx = rand() * width;
        const by = rand() * height;
        const br = minDim * (0.02 + rand() * 0.1);
        const g = ctx.createRadialGradient(bx, by, 0, bx, by, br);
        g.addColorStop(0, i % 3 === 0 ? p1 : p2);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.fill();
      }
      return true;
    }

    case 'stepped_ziggurat': {
      const bg = ctx.createLinearGradient(0, 0, 0, height);
      bg.addColorStop(0, p2);
      bg.addColorStop(0.55, p1);
      bg.addColorStop(1, '#060507');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      const steps = 8;
      for (let s = 0; s < steps; s++) {
        const w = width * (0.24 + (s / steps) * 0.72);
        const h = height * 0.065;
        const y = height * 0.48 + s * h;
        ctx.fillStyle = s % 2 === 0 ? p0 : '#08080A';
        ctx.fillRect(cx - w / 2, y, w, h + 1);
      }
      return true;
    }

    case 'vinyl_grooves': {
      ctx.fillStyle = '#050507';
      ctx.fillRect(0, 0, width, height);
      const flare = ctx.createConicGradient(0.4, cx, cy);
      flare.addColorStop(0, 'rgba(0,0,0,0)');
      flare.addColorStop(0.12, hexToRgba(p1, 0.35));
      flare.addColorStop(0.25, 'rgba(0,0,0,0)');
      flare.addColorStop(0.62, hexToRgba(p2, 0.45));
      flare.addColorStop(0.75, 'rgba(0,0,0,0)');
      ctx.fillStyle = flare;
      ctx.fillRect(0, 0, width, height);

      for (let r = minDim * 0.08; r < Math.max(width, height); r += minDim * 0.012) {
        ctx.strokeStyle = 'rgba(255,255,255,0.08)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = p1;
      ctx.beginPath();
      ctx.arc(cx, cy, minDim * 0.075, 0, Math.PI * 2);
      ctx.fill();
      return true;
    }

    case 'rain_window_bokeh': {
      const bg = ctx.createLinearGradient(0, 0, 0, height);
      bg.addColorStop(0, '#07090F');
      bg.addColorStop(1, p0);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      for (let b = 0; b < 22; b++) {
        const bx = rand() * width;
        const by = rand() * height;
        const br = minDim * (0.04 + rand() * 0.09);
        const g = ctx.createRadialGradient(bx, by, 0, bx, by, br);
        g.addColorStop(0, hexToRgba(b % 2 === 0 ? p1 : p2, 0.42));
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.fill();
      }
      // Crisp vertical rain droplets
      for (let d = 0; d < 40; d++) {
        const dx = rand() * width;
        const dy = rand() * height;
        ctx.strokeStyle = 'rgba(255,255,255,0.22)';
        ctx.lineWidth = Math.max(1, minDim * 0.002);
        ctx.beginPath();
        ctx.moveTo(dx, dy);
        ctx.lineTo(dx, dy + minDim * (0.02 + rand() * 0.06));
        ctx.stroke();
      }
      return true;
    }

    case 'desert_mesa_moon': {
      const bg = ctx.createLinearGradient(0, 0, 0, height);
      bg.addColorStop(0, p0);
      bg.addColorStop(0.55, p2);
      bg.addColorStop(1, '#070506');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      ctx.fillStyle = p1;
      ctx.beginPath();
      ctx.arc(cx, height * 0.44, minDim * 0.25, 0, Math.PI * 2);
      ctx.fill();

      // Twin flat-top mesas
      ctx.fillStyle = '#060507';
      ctx.beginPath();
      ctx.moveTo(0, height);
      ctx.lineTo(0, height * 0.62);
      ctx.lineTo(width * 0.34, height * 0.62);
      ctx.lineTo(width * 0.44, height * 0.76);
      ctx.lineTo(width * 0.58, height * 0.76);
      ctx.lineTo(width * 0.68, height * 0.58);
      ctx.lineTo(width, height * 0.58);
      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fill();
      return true;
    }

    case 'dendritic_veins': {
      ctx.fillStyle = p0;
      ctx.fillRect(0, 0, width, height);
      const drawBranch = (x: number, y: number, angle: number, len: number, depth: number) => {
        if (depth <= 0 || len < 4) return;
        const nx = x + Math.cos(angle) * len;
        const ny = y + Math.sin(angle) * len;
        ctx.strokeStyle = depth > 3 ? hexToRgba(p1, 0.8) : hexToRgba(p2, 0.65);
        ctx.lineWidth = Math.max(1, depth * (minDim / 700));
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(nx, ny);
        ctx.stroke();
        drawBranch(nx, ny, angle - 0.32 - rand() * 0.25, len * 0.74, depth - 1);
        drawBranch(nx, ny, angle + 0.32 + rand() * 0.25, len * 0.74, depth - 1);
      };
      drawBranch(cx, height * 0.92, -Math.PI / 2, height * 0.2, 6);
      return true;
    }

    default:
      return false;
  }
}
