import { DownloadPreset, ProceduralArtId, ProceduralParams, WallpaperItem } from '../types/wallx';
import { renderExtraSceneEngine } from './extraSceneEngines';
import { renderAiSceneToCanvas } from './aiSceneRenderer';

export const DOWNLOAD_PRESETS: DownloadPreset[] = [
  {
    id: 'phone_4k',
    label: 'Phone 4K',
    dimensions: '2160 × 3840',
    width: 2160,
    height: 3840,
  },
  {
    id: 'phone_hd',
    label: 'Phone Full HD',
    dimensions: '1080 × 1920',
    width: 1080,
    height: 1920,
  },
  {
    id: 'desktop_4k',
    label: 'Laptop / PC 4K',
    dimensions: '3840 × 2160',
    width: 3840,
    height: 2160,
  },
];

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

// Deterministic PRNG for crisp procedural film grain & composition variation
function mulberry32(seed: number) {
  let a = seed;
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function addFineGrain(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  intensity = 10,
  seed = 42
) {
  const step = Math.max(1, Math.floor(Math.min(width, height) / 360));
  const rand = mulberry32(seed);
  ctx.save();
  for (let y = 0; y < height; y += step * 2) {
    for (let x = 0; x < width; x += step * 2) {
      const v = rand();
      if (v > 0.56) {
        const alpha = ((v - 0.56) * intensity) / 255;
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
        ctx.fillRect(x, y, step, step);
      } else if (v < 0.16) {
        const alpha = ((0.16 - v) * intensity) / 255;
        ctx.fillStyle = `rgba(0, 0, 0, ${alpha.toFixed(3)})`;
        ctx.fillRect(x, y, step, step);
      }
    }
  }
  ctx.restore();
}

export function renderProceduralArtworkToCanvas(
  ctx: CanvasRenderingContext2D,
  artId: ProceduralArtId,
  width: number,
  height: number,
  params?: ProceduralParams
) {
  const minDim = Math.min(width, height);
  const cx = width / 2;
  const cy = height / 2;
  const seed = params?.seed ?? 101;
  const variant = params?.variant ?? 0;
  const rand = mulberry32(seed);

  const p0 = params?.palette[0] ?? '#0D0E12';
  const p1 = params?.palette[1] ?? '#E8A825';
  const p2 = params?.palette[2] ?? '#2A2F3A';

  ctx.clearRect(0, 0, width, height);

  if (renderExtraSceneEngine(ctx, artId, width, height, p0, p1, p2, seed, variant)) {
    addFineGrain(ctx, width, height, 10, seed);
    return;
  }

  switch (artId) {
    case 'bauhaus_arch': {
      const bg = ctx.createLinearGradient(0, 0, width, height);
      bg.addColorStop(0, params ? p0 : '#0D0E12');
      bg.addColorStop(0.55, params ? p2 : '#171920');
      bg.addColorStop(1, '#070709');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      const flip = variant % 2 === 1;
      const arcX = flip ? width * 0.62 : cx * 0.85;
      const arcY = cy * (0.9 + (variant % 3) * 0.12);

      const arcGrad = ctx.createLinearGradient(0, height * 0.15, width, height * 0.85);
      arcGrad.addColorStop(0, params ? p1 : '#E8A825');
      arcGrad.addColorStop(0.55, hexToRgba(params ? p1 : '#C86D28', 0.65));
      arcGrad.addColorStop(1, hexToRgba(p0, 0.9));
      ctx.fillStyle = arcGrad;
      ctx.beginPath();
      ctx.arc(
        arcX,
        arcY,
        minDim * (0.44 + (variant % 3) * 0.04),
        flip ? Math.PI * 0.04 : Math.PI * 0.88,
        flip ? Math.PI * 1.12 : Math.PI * 1.96
      );
      ctx.lineTo(arcX, arcY);
      ctx.closePath();
      ctx.fill();

      const colGrad = ctx.createLinearGradient(width * 0.35, 0, width * 0.85, height);
      colGrad.addColorStop(0, params ? p2 : '#2A2F3A');
      colGrad.addColorStop(0.6, hexToRgba(p0, 0.95));
      colGrad.addColorStop(1, '#08090B');
      ctx.fillStyle = colGrad;
      const colX = flip ? width * 0.22 : width * 0.48;
      ctx.fillRect(colX, height * 0.13, width * 0.28, height * 0.74);

      ctx.strokeStyle = 'rgba(244, 244, 245, 0.28)';
      ctx.lineWidth = Math.max(1.2, minDim * 0.0024);
      const sunX = flip ? cx * 0.82 : cx * 1.08;
      const sunY = cy * (0.68 + (variant % 4) * 0.07);
      ctx.beginPath();
      ctx.arc(sunX, sunY, minDim * 0.24, 0, Math.PI * 2);
      ctx.stroke();

      const sunGrad = ctx.createRadialGradient(
        sunX - minDim * 0.04,
        sunY - minDim * 0.04,
        minDim * 0.01,
        sunX,
        sunY,
        minDim * 0.12
      );
      sunGrad.addColorStop(0, '#FFFFFF');
      sunGrad.addColorStop(0.35, params ? p1 : '#F7D26A');
      sunGrad.addColorStop(1, hexToRgba(params ? p1 : '#B86E14', 0.55));
      ctx.fillStyle = sunGrad;
      ctx.beginPath();
      ctx.arc(sunX, sunY, minDim * 0.11, 0, Math.PI * 2);
      ctx.fill();

      addFineGrain(ctx, width, height, 12, seed);
      break;
    }

    case 'topo_contours': {
      const bg = ctx.createRadialGradient(
        cx * (0.65 + (variant % 3) * 0.15),
        cy * (0.4 + (variant % 2) * 0.2),
        0,
        cx,
        cy,
        Math.max(width, height)
      );
      bg.addColorStop(0, params ? p2 : '#16211F');
      bg.addColorStop(0.55, params ? p0 : '#0B1111');
      bg.addColorStop(1, '#040506');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      const rings = 26 + (variant % 8);
      const lobesA = 2 + (variant % 4);
      const lobesB = 4 + (variant % 3);
      const phase = rand() * Math.PI * 2;
      const centerX = cx * (0.85 + (rand() - 0.5) * 0.25);
      const centerY = cy * (0.95 + (rand() - 0.5) * 0.25);

      for (let i = 0; i < rings; i++) {
        const t = i / rings;
        const baseR = minDim * (0.07 + t * 0.94);
        ctx.beginPath();
        const steps = 140;
        for (let s = 0; s <= steps; s++) {
          const angle = (s / steps) * Math.PI * 2;
          const wave1 = Math.sin(angle * lobesA + t * 4.2 + phase) * (minDim * 0.045 * (0.4 + t));
          const wave2 = Math.cos(angle * lobesB - t * 2.5) * (minDim * 0.025 * (1 - t * 0.3));
          const r = baseR + wave1 + wave2;
          const px = centerX + Math.cos(angle) * r;
          const py = centerY + Math.sin(angle) * r * (height > width ? 1.18 : 0.88);
          if (s === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        const isMajor = i % 5 === 0;
        ctx.strokeStyle = isMajor
          ? hexToRgba(params ? p1 : '#F2B705', Number((0.55 - t * 0.28).toFixed(2)))
          : `rgba(220, 230, 235, ${(0.22 - t * 0.12).toFixed(2)})`;
        ctx.lineWidth = isMajor ? Math.max(1.4, minDim * 0.0026) : Math.max(0.7, minDim * 0.0013);
        ctx.stroke();
      }
      addFineGrain(ctx, width, height, 10, seed);
      break;
    }

    case 'chromatic_horizon': {
      const angleShift = (variant % 3) * 0.15;
      const bg = ctx.createLinearGradient(
        width * angleShift,
        0,
        width * (1 - angleShift),
        height
      );
      bg.addColorStop(0, '#06070B');
      bg.addColorStop(0.28, params ? p0 : '#101B36');
      bg.addColorStop(0.52, params ? p2 : '#2A233A');
      bg.addColorStop(0.68, params ? p1 : '#E8A838');
      bg.addColorStop(0.82, hexToRgba(params ? p2 : '#2C1814', 0.85));
      bg.addColorStop(1, '#050507');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      for (let i = 0; i < 4; i++) {
        const bandY = height * (0.28 + i * 0.15 + (variant % 2) * 0.04);
        const rad = ctx.createRadialGradient(
          cx * (0.85 + rand() * 0.3),
          bandY,
          0,
          cx,
          bandY,
          width * 0.88
        );
        rad.addColorStop(
          0,
          i === 2 ? hexToRgba(params ? p1 : '#F5BE5A', 0.28) : 'rgba(255, 255, 255, 0.06)'
        );
        rad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = rad;
        ctx.fillRect(0, bandY - height * 0.3, width, height * 0.6);
      }

      addFineGrain(ctx, width, height, 14, seed);
      break;
    }

    case 'nordic_strata': {
      const bg = ctx.createLinearGradient(0, 0, 0, height);
      bg.addColorStop(0, params ? p0 : '#0B0E13');
      bg.addColorStop(1, params ? p2 : '#121720');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      const layers = 7 + (variant % 3);
      for (let i = 0; i < layers; i++) {
        const t = i / (layers - 1);
        const yBase = height * (0.16 + (i / layers) * 0.74);
        const grad = ctx.createLinearGradient(0, yBase - height * 0.08, 0, height);
        grad.addColorStop(0, i % 2 === 0 ? p2 : hexToRgba(p0, 0.92));
        grad.addColorStop(1, '#040507');

        const freq = 1.6 + (variant % 3) * 0.4 + i * 0.28;
        const phase = variant * 1.1 + i * 1.35;

        ctx.beginPath();
        ctx.moveTo(0, height);
        ctx.lineTo(0, yBase);
        const pts = 72;
        for (let p = 0; p <= pts; p++) {
          const x = (p / pts) * width;
          const nx = p / pts;
          const dy =
            Math.sin(nx * Math.PI * freq + phase) * (height * 0.048) +
            Math.cos(nx * Math.PI * 3.1 - i * 0.8) * (height * 0.02);
          ctx.lineTo(x, yBase + dy);
        }
        ctx.lineTo(width, height);
        ctx.closePath();
        ctx.fillStyle = grad;
        ctx.fill();

        ctx.beginPath();
        for (let p = 0; p <= pts; p++) {
          const x = (p / pts) * width;
          const nx = p / pts;
          const dy =
            Math.sin(nx * Math.PI * freq + phase) * (height * 0.048) +
            Math.cos(nx * Math.PI * 3.1 - i * 0.8) * (height * 0.02);
          if (p === 0) ctx.moveTo(x, yBase + dy);
          else ctx.lineTo(x, yBase + dy);
        }
        ctx.strokeStyle =
          i === Math.floor(layers / 2)
            ? hexToRgba(params ? p1 : '#F2B705', 0.45)
            : `rgba(255, 255, 255, ${(0.06 + t * 0.08).toFixed(2)})`;
        ctx.lineWidth = Math.max(1, minDim * 0.0018);
        ctx.stroke();
      }
      addFineGrain(ctx, width, height, 11, seed);
      break;
    }

    case 'wave_interference': {
      ctx.fillStyle = params ? p0 : '#050506';
      ctx.fillRect(0, 0, width, height);

      const bgGlow = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(width, height) * 0.6);
      bgGlow.addColorStop(0, hexToRgba(p2, 0.28));
      bgGlow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = bgGlow;
      ctx.fillRect(0, 0, width, height);

      const lines = 48 + (variant % 16);
      const freq1 = 2.4 + (variant % 4) * 0.7;
      const freq2 = 1.4 + (variant % 3) * 0.5;
      for (let i = 0; i < lines; i++) {
        const t = i / (lines - 1);
        ctx.beginPath();
        const segs = 100;
        for (let s = 0; s <= segs; s++) {
          const u = s / segs;
          const x = u * width;
          const envelope = Math.sin(u * Math.PI);
          const yOffset =
            Math.sin(u * Math.PI * freq1 + t * 5.2 + variant) * (height * 0.14 * envelope) +
            Math.cos(u * Math.PI * freq2 - t * 3.1) * (height * 0.065);
          const y = cy + (t - 0.5) * (height * 0.56) + yOffset;
          if (s === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        const highlight = Math.sin(t * Math.PI);
        ctx.strokeStyle =
          i % 8 === 0
            ? hexToRgba(params ? p1 : '#F2B705', Number((0.62 * highlight).toFixed(2)))
            : `rgba(235, 238, 245, ${(0.32 * highlight + 0.04).toFixed(2)})`;
        ctx.lineWidth = Math.max(0.8, minDim * (i % 8 === 0 ? 0.0022 : 0.0012));
        ctx.stroke();
      }
      addFineGrain(ctx, width, height, 8, seed);
      break;
    }

    case 'solar_eclipse': {
      ctx.fillStyle = params ? p0 : '#040406';
      ctx.fillRect(0, 0, width, height);

      const discX = cx + (variant % 2 === 0 ? 0 : (rand() - 0.5) * width * 0.12);
      const discY = cy * (0.88 + (variant % 3) * 0.06);
      const discRadius = minDim * (0.21 + (variant % 3) * 0.025);
      const coronaOuter = minDim * 0.68;

      const glow = ctx.createRadialGradient(
        discX,
        discY,
        discRadius * 0.9,
        discX,
        discY,
        coronaOuter
      );
      glow.addColorStop(0, 'rgba(255, 240, 210, 0.92)');
      glow.addColorStop(0.07, hexToRgba(params ? p1 : '#F2A526', 0.62));
      glow.addColorStop(0.28, hexToRgba(params ? p2 : '#823E12', 0.28));
      glow.addColorStop(0.65, hexToRgba(p2, 0.08));
      glow.addColorStop(1, 'rgba(4, 4, 6, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      // Subtle pinpoint stars
      for (let s = 0; s < 45; s++) {
        const sx = rand() * width;
        const sy = rand() * height;
        const dist = Math.hypot(sx - discX, sy - discY);
        if (dist > discRadius * 1.15) {
          ctx.fillStyle = `rgba(255, 255, 255, ${(0.18 + rand() * 0.45).toFixed(2)})`;
          ctx.fillRect(sx, sy, Math.max(1, minDim * 0.0018), Math.max(1, minDim * 0.0018));
        }
      }

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.09)';
      ctx.lineWidth = Math.max(1, minDim * 0.0014);
      [1.42, 1.92].forEach((mult) => {
        ctx.beginPath();
        ctx.arc(discX, discY, discRadius * mult, 0, Math.PI * 2);
        ctx.stroke();
      });

      ctx.fillStyle = '#040405';
      ctx.beginPath();
      ctx.arc(discX, discY, discRadius, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = hexToRgba(params ? p1 : '#FFECBC', 0.78);
      ctx.lineWidth = Math.max(1.5, minDim * 0.0026);
      const startAngle = Math.PI * (0.95 + (variant % 4) * 0.25);
      ctx.beginPath();
      ctx.arc(discX, discY, discRadius, startAngle, startAngle + Math.PI * 0.78);
      ctx.stroke();

      addFineGrain(ctx, width, height, 9, seed);
      break;
    }

    case 'prismatic_refraction': {
      const bg = ctx.createLinearGradient(0, 0, width, height);
      bg.addColorStop(0, p0);
      bg.addColorStop(1, '#040406');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      const beams = 5 + (variant % 4);
      ctx.save();
      for (let i = 0; i < beams; i++) {
        const bx = width * (0.1 + (i / beams) * 0.85);
        const angle = -0.35 + (variant % 3) * 0.22;
        ctx.save();
        ctx.translate(bx, cy);
        ctx.rotate(angle);
        const beamW = width * (0.12 + rand() * 0.14);
        const beamGrad = ctx.createLinearGradient(-beamW / 2, 0, beamW / 2, 0);
        beamGrad.addColorStop(0, 'rgba(255,255,255,0)');
        beamGrad.addColorStop(0.25, hexToRgba(p2, 0.32));
        beamGrad.addColorStop(0.55, hexToRgba(p1, 0.55));
        beamGrad.addColorStop(0.85, 'rgba(255,255,255,0.18)');
        beamGrad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = beamGrad;
        ctx.fillRect(-beamW / 2, -height, beamW, height * 2);
        ctx.restore();
      }
      ctx.restore();

      // Frosted architectural glass divider line
      ctx.strokeStyle = 'rgba(255,255,255,0.18)';
      ctx.lineWidth = Math.max(1, minDim * 0.0018);
      const splitY = height * (0.42 + (variant % 3) * 0.12);
      ctx.beginPath();
      ctx.moveTo(0, splitY);
      ctx.lineTo(width, splitY);
      ctx.stroke();

      addFineGrain(ctx, width, height, 11, seed);
      break;
    }

    case 'liquid_silk_folds': {
      ctx.fillStyle = p0;
      ctx.fillRect(0, 0, width, height);

      const folds = 6 + (variant % 3);
      for (let i = 0; i < folds; i++) {
        const t = i / folds;
        const startX = width * (t * 1.15 - 0.1);
        const foldGrad = ctx.createLinearGradient(startX, 0, startX + width * 0.45, height);
        foldGrad.addColorStop(0, hexToRgba(p0, 0.95));
        foldGrad.addColorStop(0.42, hexToRgba(p2, 0.85));
        foldGrad.addColorStop(0.58, hexToRgba(p1, 0.72));
        foldGrad.addColorStop(0.72, 'rgba(255, 255, 255, 0.18)');
        foldGrad.addColorStop(1, hexToRgba(p0, 0.98));

        ctx.beginPath();
        ctx.moveTo(startX, 0);
        const cp1x = startX + Math.sin(i + variant) * width * 0.25;
        const cp2x = startX + Math.cos(i * 1.4 + variant) * width * 0.25;
        ctx.bezierCurveTo(cp1x, height * 0.33, cp2x, height * 0.66, startX + width * 0.12, height);
        ctx.lineTo(width, height);
        ctx.lineTo(width, 0);
        ctx.closePath();
        ctx.fillStyle = foldGrad;
        ctx.fill();
      }
      addFineGrain(ctx, width, height, 9, seed);
      break;
    }

    case 'orbital_astrolabe': {
      const bg = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(width, height) * 0.8);
      bg.addColorStop(0, p2);
      bg.addColorStop(0.55, p0);
      bg.addColorStop(1, '#030305');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      // Crosshairs
      ctx.strokeStyle = 'rgba(255,255,255,0.07)';
      ctx.lineWidth = Math.max(1, minDim * 0.0014);
      ctx.beginPath();
      ctx.moveTo(cx, height * 0.08);
      ctx.lineTo(cx, height * 0.92);
      ctx.moveTo(width * 0.08, cy);
      ctx.lineTo(width * 0.92, cy);
      ctx.stroke();

      const ringCount = 5 + (variant % 4);
      for (let i = 0; i < ringCount; i++) {
        const r = minDim * (0.12 + i * 0.085);
        const offsetX = (rand() - 0.5) * minDim * 0.06;
        const offsetY = (rand() - 0.5) * minDim * 0.06;
        ctx.beginPath();
        ctx.arc(cx + offsetX, cy + offsetY, r, 0, Math.PI * 2);
        ctx.strokeStyle =
          i === ringCount - 2
            ? hexToRgba(p1, 0.72)
            : `rgba(255, 255, 255, ${(0.12 + (i % 3) * 0.08).toFixed(2)})`;
        ctx.lineWidth = i === ringCount - 2 ? Math.max(2, minDim * 0.003) : Math.max(1, minDim * 0.0016);
        if (i % 2 === 1) ctx.setLineDash([minDim * 0.012, minDim * 0.012]);
        else ctx.setLineDash([]);
        ctx.stroke();
        ctx.setLineDash([]);

        // Orbital node
        const angle = rand() * Math.PI * 2;
        const nx = cx + offsetX + Math.cos(angle) * r;
        const ny = cy + offsetY + Math.sin(angle) * r;
        ctx.fillStyle = i % 2 === 0 ? p1 : '#FFFFFF';
        ctx.beginPath();
        ctx.arc(nx, ny, minDim * (i === 1 ? 0.018 : 0.009), 0, Math.PI * 2);
        ctx.fill();
      }
      addFineGrain(ctx, width, height, 10, seed);
      break;
    }

    case 'botanical_canopy': {
      // Moody warm or deep plaster backdrop with crisp botanical leaf silhouettes
      const bg = ctx.createLinearGradient(0, 0, width, height);
      bg.addColorStop(0, p2);
      bg.addColorStop(0.5, p0);
      bg.addColorStop(1, '#050606');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      // Diagonal sunbeam shaft
      const sunGrad = ctx.createRadialGradient(width * 0.25, height * 0.22, 0, cx, cy, Math.max(width, height) * 0.7);
      sunGrad.addColorStop(0, hexToRgba(p1, 0.38));
      sunGrad.addColorStop(0.6, hexToRgba(p1, 0.08));
      sunGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sunGrad;
      ctx.fillRect(0, 0, width, height);

      // Draw graceful frond stems + leaflets
      const stems = 3 + (variant % 2);
      for (let s = 0; s < stems; s++) {
        const baseX = s % 2 === 0 ? width * (0.15 + s * 0.25) : width * (0.85 - s * 0.15);
        const baseY = height * 1.05;
        const tipX = cx + (rand() - 0.5) * width * 0.5;
        const tipY = height * (0.14 + rand() * 0.25);

        ctx.strokeStyle = 'rgba(8, 10, 9, 0.72)';
        ctx.lineWidth = Math.max(2, minDim * 0.005);
        ctx.beginPath();
        ctx.moveTo(baseX, baseY);
        ctx.quadraticCurveTo(cx, cy, tipX, tipY);
        ctx.stroke();

        const pairs = 14;
        for (let l = 2; l <= pairs; l++) {
          const t = l / pairs;
          const px = (1 - t) * (1 - t) * baseX + 2 * (1 - t) * t * cx + t * t * tipX;
          const py = (1 - t) * (1 - t) * baseY + 2 * (1 - t) * t * cy + t * t * tipY;
          const leafLen = minDim * (0.24 * Math.sin(t * Math.PI) + 0.04);

          [-1, 1].forEach((dir) => {
            ctx.save();
            ctx.translate(px, py);
            ctx.rotate(dir * (0.65 + t * 0.35) + (s % 2 === 0 ? -0.2 : 0.2));
            ctx.fillStyle = l % 3 === 0 ? 'rgba(6, 7, 6, 0.76)' : 'rgba(10, 12, 10, 0.58)';
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.quadraticCurveTo(leafLen * 0.5, -leafLen * 0.14, leafLen, 0);
            ctx.quadraticCurveTo(leafLen * 0.5, leafLen * 0.14, 0, 0);
            ctx.fill();
            ctx.restore();
          });
        }
      }
      addFineGrain(ctx, width, height, 15, seed);
      break;
    }

    case 'brutalist_colonnade': {
      const bg = ctx.createLinearGradient(0, 0, 0, height);
      bg.addColorStop(0, p0);
      bg.addColorStop(0.6, p2);
      bg.addColorStop(1, '#050506');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      // Slanted dramatic sun aperture
      ctx.fillStyle = hexToRgba(p1, 0.85);
      ctx.beginPath();
      const slitTop = width * (0.35 + (variant % 3) * 0.1);
      ctx.moveTo(slitTop, height * 0.12);
      ctx.lineTo(slitTop + width * 0.16, height * 0.12);
      ctx.lineTo(width * 0.78, height * 0.88);
      ctx.lineTo(width * 0.42, height * 0.88);
      ctx.closePath();
      ctx.fill();

      // Monumental perspective concrete pillars
      const pillars = 4 + (variant % 3);
      for (let i = 0; i < pillars; i++) {
        const px = width * (0.06 + (i / pillars) * 0.9);
        const pw = width * (0.09 + (i % 2) * 0.04);
        const pGrad = ctx.createLinearGradient(px, 0, px + pw, 0);
        pGrad.addColorStop(0, '#090A0D');
        pGrad.addColorStop(0.85, hexToRgba(p2, 0.95));
        pGrad.addColorStop(1, hexToRgba(p1, 0.45));
        ctx.fillStyle = pGrad;
        ctx.fillRect(px, 0, pw, height);
      }

      // Floor horizon plane
      const floorGrad = ctx.createLinearGradient(0, height * 0.72, 0, height);
      floorGrad.addColorStop(0, 'rgba(6,6,8,0.85)');
      floorGrad.addColorStop(1, '#040405');
      ctx.fillStyle = floorGrad;
      ctx.fillRect(0, height * 0.72, width, height * 0.28);

      addFineGrain(ctx, width, height, 14, seed);
      break;
    }

    case 'agate_flow': {
      ctx.fillStyle = p0;
      ctx.fillRect(0, 0, width, height);

      const bands = 22 + (variant % 8);
      const focalX = width * (0.35 + rand() * 0.3);
      const focalY = height * (0.35 + rand() * 0.3);
      for (let i = bands; i >= 1; i--) {
        const t = i / bands;
        const r = minDim * (0.08 + t * 0.95);
        ctx.beginPath();
        const segs = 90;
        for (let s = 0; s <= segs; s++) {
          const a = (s / segs) * Math.PI * 2;
          const warp =
            Math.sin(a * 3 + t * 4 + variant) * minDim * 0.06 +
            Math.cos(a * 5 - t * 2) * minDim * 0.03;
          const px = focalX + Math.cos(a) * (r + warp);
          const py = focalY + Math.sin(a) * (r + warp) * 1.15;
          if (s === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fillStyle =
          i % 4 === 0
            ? hexToRgba(p1, 0.25)
            : i % 2 === 0
            ? hexToRgba(p2, 0.42)
            : hexToRgba(p0, 0.85);
        ctx.fill();
        ctx.strokeStyle = i % 5 === 0 ? hexToRgba(p1, 0.65) : 'rgba(255,255,255,0.08)';
        ctx.lineWidth = i % 5 === 0 ? Math.max(1.5, minDim * 0.0025) : Math.max(0.8, minDim * 0.0012);
        ctx.stroke();
      }
      addFineGrain(ctx, width, height, 10, seed);
      break;
    }
  }
}

const previewCache = new Map<string, string>();

export function getProceduralPreviewDataUrl(
  artId: ProceduralArtId,
  width = 480,
  height = 840,
  params?: ProceduralParams
): string {
  const paramKey = params ? `${params.seed}_${params.variant}_${params.palette.join('')}` : 'default';
  const key = `${artId}_${paramKey}_${width}x${height}`;
  const cached = previewCache.get(key);
  if (cached) return cached;

  if (typeof document === 'undefined') return '';
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  renderProceduralArtworkToCanvas(ctx, artId, width, height, params);
  const url = canvas.toDataURL('image/jpeg', 0.9);
  previewCache.set(key, url);
  return url;
}

export async function exportWallpaperDownload(
  wallpaper: WallpaperItem,
  preset: DownloadPreset
): Promise<void> {
  const canvas = document.createElement('canvas');
  canvas.width = preset.width;
  canvas.height = preset.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  if (wallpaper.sourceType === 'ai_scene' && wallpaper.aiScene) {
    renderAiSceneToCanvas(ctx, wallpaper.aiScene, preset.width, preset.height);
  } else if (wallpaper.sourceType === 'procedural' && wallpaper.proceduralId) {
    renderProceduralArtworkToCanvas(
      ctx,
      wallpaper.proceduralId,
      preset.width,
      preset.height,
      wallpaper.proceduralParams
    );
  } else if (wallpaper.imageUrl) {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.crossOrigin = 'anonymous';
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Failed to load wallpaper image for export'));
      image.src = wallpaper.imageUrl!;
    });

    const targetRatio = preset.width / preset.height;
    const sourceRatio = img.naturalWidth / img.naturalHeight;
    let sx = 0;
    let sy = 0;
    let sWidth = img.naturalWidth;
    let sHeight = img.naturalHeight;

    if (sourceRatio > targetRatio) {
      sWidth = img.naturalHeight * targetRatio;
      sx = (img.naturalWidth - sWidth) / 2;
    } else {
      sHeight = img.naturalWidth / targetRatio;
      sy = (img.naturalHeight - sHeight) / 2;
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, sx, sy, sWidth, sHeight, 0, 0, preset.width, preset.height);
  }

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((b) => resolve(b), 'image/png', 1.0)
  );
  if (!blob) throw new Error('Failed to encode high-resolution wallpaper');

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const slug = wallpaper.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  a.href = url;
  a.download = `wallx-${slug}-${preset.width}x${preset.height}.png`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
