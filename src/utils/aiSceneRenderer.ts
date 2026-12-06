import { AiWallpaperScene } from '../types/aiScene';

function safeHex(hex: string | undefined, fallback = '#0B0B0F'): string {
  if (!hex || !/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(hex.trim())) {
    return fallback;
  }
  return hex.trim();
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = safeHex(hex).replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = parseInt(full, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, alpha))})`;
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

export function renderAiSceneToCanvas(
  ctx: CanvasRenderingContext2D,
  scene: AiWallpaperScene,
  width: number,
  height: number
) {
  const minDim = Math.min(width, height);
  const rand = mulberry32(1337);

  // 1. Directional Background Gradient
  const radAngle = ((scene.gradientAngleDeg ?? 180) * Math.PI) / 180;
  const gx = Math.cos(radAngle) * width * 0.5;
  const gy = Math.sin(radAngle) * height * 0.5;
  const bg = ctx.createLinearGradient(
    width * 0.5 - gx,
    height * 0.5 - gy,
    width * 0.5 + gx,
    height * 0.5 + gy
  );
  bg.addColorStop(0, safeHex(scene.bgTop, '#080A10'));
  bg.addColorStop(0.5, safeHex(scene.bgMid, '#141824'));
  bg.addColorStop(1, safeHex(scene.bgBottom, '#050507'));
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // 2. Atmospheric Radial Glow
  const glowX = Math.max(0, Math.min(1, scene.glowX ?? 0.5)) * width;
  const glowY = Math.max(0, Math.min(1, scene.glowY ?? 0.4)) * height;
  const glowR = Math.max(0.15, Math.min(1.5, scene.glowRadius ?? 0.6)) * Math.max(width, height);
  const glowGrad = ctx.createRadialGradient(glowX, glowY, 0, glowX, glowY, glowR);
  glowGrad.addColorStop(0, hexToRgba(scene.glowColor, scene.glowOpacity ?? 0.35));
  glowGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glowGrad;
  ctx.fillRect(0, 0, width, height);

  // 3. Optional Starfield
  const stars = Math.max(0, Math.min(200, Math.round(scene.starCount ?? 0)));
  for (let i = 0; i < stars; i++) {
    const sx = rand() * width;
    const sy = rand() * height * 0.85;
    const sr = (0.5 + rand() * 1.4) * Math.max(1, minDim / 700);
    ctx.fillStyle = `rgba(255,255,255,${(0.2 + rand() * 0.7).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  // 4. Celestial Body
  if (scene.celestial && scene.celestial.type !== 'none') {
    const cx = scene.celestial.x * width;
    const cy = scene.celestial.y * height;
    const cr = Math.max(0.03, Math.min(0.42, scene.celestial.radius)) * minDim;
    const cColor = safeHex(scene.celestial.color, '#F5D08A');
    const cGlow = safeHex(scene.celestial.glowColor, '#F2B705');

    const halo = ctx.createRadialGradient(cx, cy, cr * 0.6, cx, cy, cr * 2.8);
    halo.addColorStop(0, hexToRgba(cGlow, 0.52));
    halo.addColorStop(0.4, hexToRgba(cGlow, 0.14));
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, cr * 2.8, 0, Math.PI * 2);
    ctx.fill();

    if (scene.celestial.type === 'eclipse') {
      ctx.fillStyle = '#040406';
      ctx.beginPath();
      ctx.arc(cx, cy, cr, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = cColor;
      ctx.lineWidth = Math.max(1.5, minDim * 0.004);
      ctx.stroke();
    } else if (scene.celestial.type === 'crescent') {
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, cr, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = cColor;
      ctx.fillRect(cx - cr, cy - cr, cr * 2, cr * 2);
      ctx.fillStyle = safeHex(scene.bgTop, '#080A10');
      ctx.beginPath();
      ctx.arc(cx + cr * 0.42, cy - cr * 0.16, cr * 0.92, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (scene.celestial.type === 'planet_ringed') {
      ctx.fillStyle = cColor;
      ctx.beginPath();
      ctx.arc(cx, cy, cr, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.32);
      ctx.strokeStyle = hexToRgba(cGlow, 0.78);
      ctx.lineWidth = Math.max(2, cr * 0.12);
      ctx.beginPath();
      ctx.ellipse(0, 0, cr * 1.95, cr * 0.42, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else if (scene.celestial.type === 'nebula') {
      for (let n = 0; n < 4; n++) {
        const nx = cx + (rand() - 0.5) * cr * 1.6;
        const ny = cy + (rand() - 0.5) * cr * 1.6;
        const nr = cr * (1.2 + rand() * 1.4);
        const ng = ctx.createRadialGradient(nx, ny, 0, nx, ny, nr);
        ng.addColorStop(0, hexToRgba(n % 2 === 0 ? cColor : cGlow, 0.35));
        ng.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = ng;
        ctx.beginPath();
        ctx.arc(nx, ny, nr, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      const sunG = ctx.createRadialGradient(cx - cr * 0.2, cy - cr * 0.2, 0, cx, cy, cr);
      sunG.addColorStop(0, '#FFFFFF');
      sunG.addColorStop(0.35, cColor);
      sunG.addColorStop(1, hexToRgba(cGlow, 0.88));
      ctx.fillStyle = sunG;
      ctx.beginPath();
      ctx.arc(cx, cy, cr, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 5. Layered Vector / Painterly Shapes
  for (const shape of scene.shapes ?? []) {
    ctx.save();
    const sx = shape.x * width;
    const sy = shape.y * height;
    const sw = Math.max(4, shape.width * width);
    const sh = Math.max(4, shape.height * height);
    const color = safeHex(shape.color, '#E5E7EB');
    const secColor = safeHex(shape.secondaryColor, color);
    const alpha = Math.max(0.05, Math.min(1, shape.opacity ?? 0.85));

    if (shape.blurPx && shape.blurPx > 0) {
      ctx.filter = `blur(${Math.min(40, shape.blurPx) * (minDim / 720)}px)`;
    }

    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(1, (shape.strokeWidth ?? 2) * (minDim / 500));

    switch (shape.type) {
      case 'mountain_ridge': {
        const grad = ctx.createLinearGradient(0, sy - sh * 0.5, 0, height);
        grad.addColorStop(0, color);
        grad.addColorStop(1, secColor);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(0, height);
        ctx.lineTo(0, sy);
        const segs = 28;
        for (let i = 0; i <= segs; i++) {
          const u = i / segs;
          const ridgeY =
            sy -
            Math.sin(u * Math.PI) * sh * 0.36 -
            Math.sin(u * 13 + sx) * sh * 0.08 +
            Math.cos(u * 23) * sh * 0.04;
          ctx.lineTo(u * width, ridgeY);
        }
        ctx.lineTo(width, height);
        ctx.closePath();
        ctx.fill();
        break;
      }

      case 'wave_ribbon': {
        ctx.beginPath();
        const segs = 60;
        for (let i = 0; i <= segs; i++) {
          const u = i / segs;
          const px = u * width;
          const py = sy + Math.sin(u * Math.PI * 3 + sx) * sh * 0.25;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        if (shape.strokeOnly) {
          ctx.stroke();
        } else {
          ctx.lineTo(width, height);
          ctx.lineTo(0, height);
          ctx.closePath();
          ctx.fill();
        }
        break;
      }

      case 'arch': {
        ctx.translate(sx, sy);
        ctx.rotate((shape.rotationDeg * Math.PI) / 180);
        ctx.beginPath();
        const r = Math.min(sw, sh) * 0.5;
        ctx.arc(0, 0, r, Math.PI, 0, false);
        ctx.lineTo(r, sh * 0.5);
        ctx.lineTo(-r, sh * 0.5);
        ctx.closePath();
        if (shape.strokeOnly) ctx.stroke();
        else ctx.fill();
        break;
      }

      case 'pillar': {
        ctx.translate(sx, sy);
        ctx.rotate((shape.rotationDeg * Math.PI) / 180);
        const grad = ctx.createLinearGradient(-sw / 2, 0, sw / 2, 0);
        grad.addColorStop(0, color);
        grad.addColorStop(1, secColor);
        ctx.fillStyle = grad;
        if (shape.strokeOnly) ctx.strokeRect(-sw / 2, -sh / 2, sw, sh);
        else ctx.fillRect(-sw / 2, -sh / 2, sw, sh);
        break;
      }

      case 'sphere':
      case 'ring':
      case 'contour_ring': {
        const r = Math.min(sw, sh) * 0.5;
        if (shape.type === 'sphere' && !shape.strokeOnly) {
          const sg = ctx.createRadialGradient(sx - r * 0.3, sy - r * 0.3, r * 0.05, sx, sy, r);
          sg.addColorStop(0, secColor);
          sg.addColorStop(1, color);
          ctx.fillStyle = sg;
          ctx.beginPath();
          ctx.arc(sx, sy, r, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(sx, sy, r, 0, Math.PI * 2);
          ctx.stroke();
        }
        break;
      }

      case 'beam': {
        ctx.translate(sx, sy);
        ctx.rotate((shape.rotationDeg * Math.PI) / 180);
        const bgBeam = ctx.createLinearGradient(-sw / 2, 0, sw / 2, 0);
        bgBeam.addColorStop(0, 'rgba(255,255,255,0)');
        bgBeam.addColorStop(0.5, color);
        bgBeam.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = bgBeam;
        ctx.fillRect(-sw / 2, -sh, sw, sh * 2);
        break;
      }

      case 'torii_gate': {
        const gw = sw * 0.65;
        const gh = sh * 0.65;
        ctx.fillStyle = color;
        ctx.fillRect(sx - gw * 0.32, sy - gh * 0.4, gw * 0.08, gh * 0.9);
        ctx.fillRect(sx + gw * 0.24, sy - gh * 0.4, gw * 0.08, gh * 0.9);
        // Top curved lintel
        ctx.beginPath();
        ctx.moveTo(sx - gw * 0.55, sy - gh * 0.48);
        ctx.quadraticCurveTo(sx, sy - gh * 0.38, sx + gw * 0.55, sy - gh * 0.48);
        ctx.lineTo(sx + gw * 0.5, sy - gh * 0.36);
        ctx.quadraticCurveTo(sx, sy - gh * 0.28, sx - gw * 0.5, sy - gh * 0.36);
        ctx.closePath();
        ctx.fill();
        ctx.fillRect(sx - gw * 0.42, sy - gh * 0.22, gw * 0.84, gh * 0.06);
        break;
      }

      case 'tree_silhouette': {
        ctx.fillStyle = color;
        const trunkW = Math.max(3, sw * 0.06);
        ctx.fillRect(sx - trunkW / 2, sy - sh * 0.25, trunkW, sh * 0.75);
        for (let b = 0; b < 5; b++) {
          ctx.beginPath();
          ctx.ellipse(
            sx + (b - 2) * sw * 0.14,
            sy - sh * (0.25 + (b % 2) * 0.12),
            sw * 0.22,
            sh * 0.14,
            (b - 2) * 0.25,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }
        break;
      }

      case 'horizon_line': {
        ctx.fillStyle = color;
        ctx.fillRect(0, sy, width, Math.max(1.5, minDim * 0.004));
        break;
      }

      case 'polygon':
      case 'organic_blob':
      default: {
        if (shape.points && shape.points.length >= 3) {
          ctx.beginPath();
          shape.points.forEach((pt, idx) => {
            const px = pt.x * width;
            const py = pt.y * height;
            if (idx === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          });
          ctx.closePath();
          if (shape.strokeOnly) ctx.stroke();
          else ctx.fill();
        } else {
          ctx.translate(sx, sy);
          ctx.rotate((shape.rotationDeg * Math.PI) / 180);
          ctx.beginPath();
          ctx.ellipse(0, 0, sw * 0.5, sh * 0.5, 0, 0, Math.PI * 2);
          if (shape.strokeOnly) ctx.stroke();
          else ctx.fill();
        }
        break;
      }
    }
    ctx.restore();
  }

  // 6. Optional Mist Bands
  const mistCount = Math.max(0, Math.min(5, Math.round(scene.mistBands ?? 1)));
  for (let m = 0; m < mistCount; m++) {
    const my = height * (0.35 + (m / Math.max(1, mistCount)) * 0.5);
    const mg = ctx.createLinearGradient(0, my - height * 0.12, 0, my + height * 0.12);
    mg.addColorStop(0, 'rgba(255,255,255,0)');
    mg.addColorStop(0.5, 'rgba(255,255,255,0.08)');
    mg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = mg;
    ctx.fillRect(0, my - height * 0.12, width, height * 0.24);
  }

  // 7. Subtle Archival Grain
  const grain = Math.max(4, Math.min(18, scene.grainIntensity ?? 9));
  const step = Math.max(1, Math.floor(minDim / 360));
  for (let y = 0; y < height; y += step * 3) {
    for (let x = 0; x < width; x += step * 3) {
      const v = rand();
      if (v > 0.65) {
        ctx.fillStyle = `rgba(255,255,255,${(((v - 0.65) * grain) / 255).toFixed(3)})`;
        ctx.fillRect(x, y, step, step);
      }
    }
  }
}

const aiCache = new Map<string, string>();

export function getAiScenePreviewDataUrl(
  id: string,
  scene: AiWallpaperScene,
  width = 480,
  height = 840
): string {
  const key = `${id}_${width}x${height}`;
  const cached = aiCache.get(key);
  if (cached) return cached;

  if (typeof document === 'undefined') return '';
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  renderAiSceneToCanvas(ctx, scene, width, height);
  const url = canvas.toDataURL('image/jpeg', 0.92);
  aiCache.set(key, url);
  return url;
}
