import React, { useEffect, useRef, useState } from 'react';

interface PointCloudPortraitProps {
  /** Source portrait photo used to generate the 3D point cloud */
  src: string;
  /** Alt text for the photo fallback / accessible label */
  alt: string;
  /** Accessible description of the interactive 3D portrait */
  ariaLabel: string;
  /** Label shown while the point cloud is being computed */
  loadingLabel: string;
  /** Called once the cloud is ready with the number of rendered points */
  onReady?: (pointCount: number) => void;
}

interface CloudPoints {
  us: Float32Array;
  vs: Float32Array;
  zs: Float32Array;
  ls: Float32Array;
  /** Bottom dissolve factor 0..1 (shrinks & dims points toward the crop edge) */
  ds: Float32Array;
  /** Rim light strength 0..1 (silhouette edge × horizontal gradient) */
  rims: Float32Array;
  /** Index into the graded colour palette */
  palIdx: Uint16Array;
  /** Graded colour palette (RGB triplets 0..255) */
  palette: RGB[];
  /** Indices of bright points that receive a subtle additive sparkle */
  sparkles: Uint32Array;
}

type RGB = [number, number, number];

const CRISP_SIZE = 16;
// Fraction of the sprite that stays fully solid (stops are fractions of gradient radius)
const CRISP_SOLID_STOP = 0.7;
// Solid core radius of a crisp dot sprite as a fraction of its drawn size (~0.3325)
const CRISP_CORE_FRACTION = CRISP_SOLID_STOP * (CRISP_SIZE / 2 - 0.4) / CRISP_SIZE;
const GLOW_SIZE = 32;
const MAX_DPR = 2;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const smoothstep = (e0: number, e1: number, x: number) => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
};

const mix = (c1: RGB, c2: RGB, t: number): RGB => [
  lerp(c1[0], c2[0], t),
  lerp(c1[1], c2[1], t),
  lerp(c1[2], c2[2], t),
];

const rgba = (c: RGB, a: number) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;

/** Crisp anti-aliased round dot used for the base point cloud (drawn with source-over). */
function makeCrispSprite(col: RGB): HTMLCanvasElement {
  const off = document.createElement('canvas');
  off.width = CRISP_SIZE;
  off.height = CRISP_SIZE;
  const o = off.getContext('2d');
  if (!o) return off;
  const h = CRISP_SIZE / 2;
  const grad = o.createRadialGradient(h, h, 0, h, h, h - 0.4);
  grad.addColorStop(0, rgba(col, 1));
  grad.addColorStop(CRISP_SOLID_STOP, rgba(col, 1));
  grad.addColorStop(0.86, rgba(col, 0.9));
  grad.addColorStop(1, rgba(col, 0));
  o.fillStyle = grad;
  o.fillRect(0, 0, CRISP_SIZE, CRISP_SIZE);
  return off;
}

/** Soft additive glow sprite used for rim light, sparkles, ring and dust (drawn with lighter). */
function makeGlowSprite(col: RGB): HTMLCanvasElement {
  const off = document.createElement('canvas');
  off.width = GLOW_SIZE;
  off.height = GLOW_SIZE;
  const o = off.getContext('2d');
  if (!o) return off;
  const h = GLOW_SIZE / 2;
  const grad = o.createRadialGradient(h, h, 0, h, h, h);
  const core = mix(col, [255, 255, 255], 0.55);
  grad.addColorStop(0, rgba(core, 1));
  grad.addColorStop(0.1, rgba(col, 1));
  grad.addColorStop(0.24, rgba(col, 0.5));
  grad.addColorStop(0.5, rgba(col, 0.13));
  grad.addColorStop(1, rgba(col, 0));
  o.fillStyle = grad;
  o.fillRect(0, 0, GLOW_SIZE, GLOW_SIZE);
  return off;
}

const CYAN: RGB = [56, 189, 248];
const AMBER: RGB = [251, 191, 36];
const ICE: RGB = [186, 230, 253];

/**
 * Converts the real portrait photo into a 3D point cloud that stays faithful to the face:
 * 1. Draws the photo at low resolution and flood-fills the white studio background from the borders.
 * 2. Cleans the silhouette mask (hole plugging, speck removal, morphological closing on the torso).
 * 3. Gives every foreground pixel a gentle pseudo-3D depth (head/torso ellipsoids + micro relief)
 *    and keeps the real photo colours (slight cinematic grade, cool shadow lift, soft form shading).
 */
function buildPoints(img: HTMLImageElement): CloudPoints | null {
  const small = typeof window !== 'undefined' && window.innerWidth < 640;
  const G = small ? 102 : 122;
  const off = document.createElement('canvas');
  off.width = G;
  off.height = G;
  const o = off.getContext('2d', { willReadFrequently: true });
  if (!o) return null;

  // Progressive anti-aliased downscale (halving steps) — a single big drawImage from the
  // 693px photo aliases skin/hair texture into colour speckles, while halving keeps it clean.
  let sw = img.naturalWidth || img.width || G;
  let sh = img.naturalHeight || img.height || G;
  let srcCanvas: HTMLImageElement | HTMLCanvasElement = img;
  while (Math.max(sw, sh) > G * 2) {
    const nw = Math.max(G, Math.round(sw / 2));
    const nh = Math.max(G, Math.round(sh / 2));
    const tmp = document.createElement('canvas');
    tmp.width = nw;
    tmp.height = nh;
    const tc = tmp.getContext('2d');
    if (!tc) return null;
    tc.imageSmoothingEnabled = true;
    tc.imageSmoothingQuality = 'high';
    tc.drawImage(srcCanvas, 0, 0, nw, nh);
    srcCanvas = tmp;
    sw = nw;
    sh = nh;
  }
  o.imageSmoothingEnabled = true;
  o.imageSmoothingQuality = 'high';
  o.drawImage(srcCanvas, 0, 0, sw, sh, 0, 0, G, G);

  let data: Uint8ClampedArray;
  try {
    data = o.getImageData(0, 0, G, G).data;
  } catch {
    // Canvas tainted (should not happen for same-origin assets) — caller falls back to the photo
    return null;
  }

  const lum = new Float32Array(G * G);
  for (let i = 0; i < G * G; i++) {
    lum[i] = (0.299 * data[i * 4] + 0.587 * data[i * 4 + 1] + 0.114 * data[i * 4 + 2]) / 255;
  }

  // Flood fill near-white studio background from the borders
  const bg = new Uint8Array(G * G);
  const isWhite = (i: number) => {
    const r = data[i * 4];
    const g = data[i * 4 + 1];
    const b = data[i * 4 + 2];
    const mx = Math.max(r, g, b);
    const mn = Math.min(r, g, b);
    return mn > 250 && mx - mn < 8;
  };
  const queue: number[] = [];
  const push = (i: number) => {
    if (!bg[i] && isWhite(i)) {
      bg[i] = 1;
      queue.push(i);
    }
  };
  for (let x = 0; x < G; x++) {
    push(x);
    push((G - 1) * G + x);
  }
  for (let y = 0; y < G; y++) {
    push(y * G);
    push(y * G + G - 1);
  }
  let qi = 0;
  while (qi < queue.length) {
    const i = queue[qi++];
    const y = (i / G) | 0;
    const x = i % G;
    if (x > 0) push(i - 1);
    if (x < G - 1) push(i + 1);
    if (y > 0) push(i - G);
    if (y < G - 1) push(i + G);
  }

  // Hysteresis: expand the background by up to 2 cells into very bright, neutral AA fringe pixels
  {
    const nearWhite = (i: number) => {
      const r = data[i * 4];
      const g = data[i * 4 + 1];
      const b = data[i * 4 + 2];
      const mx = Math.max(r, g, b);
      const mn = Math.min(r, g, b);
      return mn > 232 && mx - mn < 16;
    };
    const add: number[] = [];
    for (let pass = 0; pass < 2; pass++) {
      add.length = 0;
      for (let i = 0; i < G * G; i++) {
        if (bg[i] || !nearWhite(i)) continue;
        const y = (i / G) | 0;
        const x = i % G;
        let adj = false;
        if (x > 0 && bg[i - 1]) adj = true;
        else if (x < G - 1 && bg[i + 1]) adj = true;
        else if (y > 0 && bg[i - G]) adj = true;
        else if (y < G - 1 && bg[i + G]) adj = true;
        if (adj) add.push(i);
      }
      for (let k = 0; k < add.length; k++) bg[add[k]] = 1;
    }
  }

  // Cleanup mask: plug small holes & drop isolated specks
  const fg = new Uint8Array(G * G);
  for (let y = 0; y < G; y++) {
    for (let x = 0; x < G; x++) {
      const i = y * G + x;
      let n = 0;
      let tot = 0;
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const ny = y + dy;
          const nx = x + dx;
          if (ny < 0 || ny >= G || nx < 0 || nx >= G) continue;
          tot++;
          if (!bg[ny * G + nx]) n++;
        }
      }
      fg[i] = !bg[i] || n / tot > 0.8 ? 1 : 0;
    }
  }
  for (let y = 0; y < G; y++) {
    for (let x = 0; x < G; x++) {
      const i = y * G + x;
      if (!fg[i]) continue;
      let n = 0;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (!dx && !dy) continue;
          const ny = y + dy;
          const nx = x + dx;
          if (ny < 0 || ny >= G || nx < 0 || nx >= G) continue;
          if (!bg[ny * G + nx]) n++;
        }
      }
      if (n === 0) fg[i] = 0;
    }
  }

  // Morphological closing (dilate then erode) on the torso to seal gaps in the white hoodie edge
  const R = 2;
  const dil = new Uint8Array(G * G);
  for (let y = 0; y < G; y++) {
    for (let x = 0; x < G; x++) {
      if (!fg[y * G + x]) continue;
      const y0 = Math.max(0, y - R);
      const y1 = Math.min(G - 1, y + R);
      const x0 = Math.max(0, x - R);
      const x1 = Math.min(G - 1, x + R);
      for (let ny = y0; ny <= y1; ny++) {
        for (let nx = x0; nx <= x1; nx++) dil[ny * G + nx] = 1;
      }
    }
  }
  const mask = new Uint8Array(fg);
  for (let y = 0; y < G; y++) {
    const vRaw = (y / (G - 1)) * 2 - 1;
    if (vRaw < 0.24) continue;
    for (let x = 0; x < G; x++) {
      const i = y * G + x;
      if (!dil[i]) {
        mask[i] = 0;
        continue;
      }
      let all = true;
      for (let dy = -R; dy <= R && all; dy++) {
        for (let dx = -R; dx <= R; dx++) {
          const ny = y + dy;
          const nx = x + dx;
          if (ny < 0 || ny >= G || nx < 0 || nx >= G) continue;
          if (!dil[ny * G + nx]) {
            all = false;
            break;
          }
        }
      }
      mask[i] = all ? 1 : 0;
    }
  }

  // Silhouette edge detection for the rim light
  const edge = new Uint8Array(G * G);
  for (let y = 0; y < G; y++) {
    for (let x = 0; x < G; x++) {
      const i = y * G + x;
      if (!mask[i]) continue;
      if (x > 0 && !mask[i - 1]) edge[i] = 1;
      else if (x < G - 1 && !mask[i + 1]) edge[i] = 1;
      else if (y > 0 && !mask[i - G]) edge[i] = 1;
      else if (y < G - 1 && !mask[i + G]) edge[i] = 1;
    }
  }

  // Edge-preserving (bilateral-ish) colour smoothing at grid resolution — removes photo/skin noise
  // before quantization so the dot-matrix reads clean instead of confetti-like.
  const sr = new Float32Array(G * G);
  const sg = new Float32Array(G * G);
  const sb = new Float32Array(G * G);
  const sigma2 = 2 * 0.13 * 0.13;
  for (let y = 0; y < G; y++) {
    for (let x = 0; x < G; x++) {
      const i = y * G + x;
      if (!mask[i]) continue;
      const l0 = lum[i];
      let tw = 0;
      let tr = 0;
      let tg = 0;
      let tb = 0;
      for (let dy = -2; dy <= 2; dy++) {
        const ny = y + dy;
        for (let dx = -2; dx <= 2; dx++) {
          const nx = x + dx;
          if (ny < 0 || ny >= G || nx < 0 || nx >= G) continue;
          const j = ny * G + nx;
          if (!mask[j]) continue;
          const dl = lum[j] - l0;
          let wgt = Math.exp(-(dl * dl) / sigma2);
          if (dx === 0 && dy === 0) wgt *= 1.6;
          tw += wgt;
          tr += data[j * 4] * wgt;
          tg += data[j * 4 + 1] * wgt;
          tb += data[j * 4 + 2] * wgt;
        }
      }
      if (tw > 0) {
        sr[i] = tr / tw / 255;
        sg[i] = tg / tw / 255;
        sb[i] = tb / tw / 255;
      } else {
        sr[i] = data[i * 4] / 255;
        sg[i] = data[i * 4 + 1] / 255;
        sb[i] = data[i * 4 + 2] / 255;
      }
    }
  }

  const us: number[] = [];
  const vs: number[] = [];
  const zs: number[] = [];
  const ls: number[] = [];
  const ds: number[] = [];
  const rims: number[] = [];
  const rawR: number[] = [];
  const rawG: number[] = [];
  const rawB: number[] = [];
  const sparkles: number[] = [];

  for (let y = 0; y < G; y++) {
    for (let x = 0; x < G; x++) {
      const i = y * G + x;
      if (!mask[i]) continue;

      const xn = x / (G - 1);
      const yn = y / (G - 1);
      const u = xn * 2 - 1;
      const v = yn * 2 - 1;
      const l = clamp(0.299 * sr[i] + 0.587 * sg[i] + 0.114 * sb[i], 0, 1);

      // Pseudo-3D depth: head ellipsoid (matches the face in the photo) + gentle torso ellipsoid
      const hx = (xn - 0.455) / 0.255;
      const hy = (yn - 0.295) / 0.335;
      const dH = Math.hypot(hx, hy);
      const zH = dH < 1 ? 0.175 * Math.sqrt(1 - dH * dH) : 0;
      const tx = (xn - 0.46) / 0.5;
      const ty = (yn - 0.98) / 0.55;
      const dT = Math.hypot(tx, ty);
      const zT = dT < 1 ? 0.07 * Math.sqrt(1 - dT * dT) : 0;
      const w = smoothstep(0.33, 0.58, yn);
      const z = zH * (1 - w) + zT * w + 0.016 * (l - 0.5);

      // Soft form shading from the ellipsoid normals (light from upper-left)
      const hz = Math.sqrt(Math.max(0, 1 - Math.min(0.999, dH * dH)));
      const shH = Math.max(0, -hx * 0.38 - hy * 0.5 + hz * 0.78);
      const tz = Math.sqrt(Math.max(0, 1 - Math.min(0.999, dT * dT)));
      const shT = Math.max(0, -tx * 0.38 - ty * 0.5 + tz * 0.78);
      const shade = clamp(0.9 + 0.2 * (shH * (1 - w) + shT * w), 0.84, 1.1);

      // Natural, noise-free colours from the edge-preserving bilateral pass:
      // gentle saturation, a touch of cool lift in the deepest shadows, soft highlight knee,
      // plus soft torso dimming so the face stays the focus.
      let cr = l + (sr[i] - l) * 1.1;
      let cg = l + (sg[i] - l) * 1.1;
      let cb = l + (sb[i] - l) * 1.1;
      cr = (cr - 0.5) * 1.05 + 0.5;
      cg = (cg - 0.5) * 1.05 + 0.5;
      cb = (cb - 0.5) * 1.05 + 0.5;
      const dim = (1 - 0.18 * smoothstep(0.18, 0.85, v)) * shade;
      const soft = (x: number) => (x > 0.86 ? 0.86 + (x - 0.86) * 0.8 : x);
      cr = clamp(soft(clamp(cr * dim, 0, 1)), 0, 1);
      cg = clamp(soft(clamp(cg * dim, 0, 1)), 0, 1);
      cb = clamp(soft(clamp(cb * dim, 0, 1)), 0, 1);

      // Deterministic tiny jitter (less on the face so likeness stays sharp)
      const hsh = (Math.imul(x + 1, 374761393) + Math.imul(y + 1, 668265263)) | 0;
      const jx = ((hsh & 1023) / 1023 - 0.5) * 2;
      const jy = (((hsh >> 10) & 1023) / 1023 - 0.5) * 2;
      const cell = 2 / (G - 1);
      const jit = yn < 0.38 ? 0.04 : 0.14;
      const pu = (u + jx * cell * jit) * 0.95;
      const pv = (v + jy * cell * jit) * 0.95;

      // Bottom dissolve so the cropped photo edge fades into particles instead of a hard box
      const fade = smoothstep(0.84, 1, yn);
      const dis = 1 - 0.85 * fade;
      // Sparse deterministic dropout in the dissolve zone creates a particle-dissolve edge
      const dropHash = ((hsh >>> 12) & 1023) / 1023;
      if (fade > 0.02 && dropHash < fade * 0.5) continue;

      // Rim light amount (stronger toward the left/right silhouette)
      const rim = edge[i] ? clamp((Math.abs(u) - 0.25) / 0.75, 0, 1) : 0;

      const idx = us.length;
      us.push(pu);
      vs.push(pv);
      zs.push(z);
      ls.push(l);
      ds.push(dis);
      rims.push(rim);
      rawR.push(cr);
      rawG.push(cg);
      rawB.push(cb);

      if (l > 0.8 && dis > 0.5 && (hsh & 31) === 0) sparkles.push(idx);
    }
  }

  const n = us.length;
  if (n === 0) return null;

  // Adaptive k-means colour palette (smooth gradients, no coarse per-channel quantization banding)
  const K = Math.min(n, small ? 80 : 144);
  const order = Array.from({ length: n }, (_, i) => i);
  const lumArr = new Float32Array(n);
  for (let i = 0; i < n; i++) lumArr[i] = 0.299 * rawR[i] + 0.587 * rawG[i] + 0.114 * rawB[i];
  order.sort((a, b) => lumArr[a] - lumArr[b]);
  const centR = new Float32Array(K);
  const centG = new Float32Array(K);
  const centB = new Float32Array(K);
  for (let k = 0; k < K; k++) {
    const idx = order[Math.min(n - 1, Math.floor(((k + 0.5) / K) * n))];
    centR[k] = rawR[idx];
    centG[k] = rawG[idx];
    centB[k] = rawB[idx];
  }
  const palIdxArr = new Uint16Array(n);
  const sumR = new Float64Array(K);
  const sumG = new Float64Array(K);
  const sumB = new Float64Array(K);
  const cnt = new Uint32Array(K);
  const ITERS = 6;
  for (let iter = 0; iter < ITERS; iter++) {
    sumR.fill(0);
    sumG.fill(0);
    sumB.fill(0);
    cnt.fill(0);
    for (let i = 0; i < n; i++) {
      const r = rawR[i];
      const g = rawG[i];
      const b = rawB[i];
      let best = 0;
      let bestD = Infinity;
      for (let k = 0; k < K; k++) {
        const dr = r - centR[k];
        const dg = g - centG[k];
        const db = b - centB[k];
        const d = dr * dr * 0.3 + dg * dg * 0.59 + db * db * 0.11;
        if (d < bestD) {
          bestD = d;
          best = k;
        }
      }
      palIdxArr[i] = best;
      sumR[best] += r;
      sumG[best] += g;
      sumB[best] += b;
      cnt[best]++;
    }
    for (let k = 0; k < K; k++) {
      const c = cnt[k];
      if (c > 0) {
        centR[k] = sumR[k] / c;
        centG[k] = sumG[k] / c;
        centB[k] = sumB[k] / c;
      }
    }
  }
  const palette: RGB[] = [];
  for (let k = 0; k < K; k++) {
    palette.push([
      Math.round(clamp(centR[k], 0, 1) * 255),
      Math.round(clamp(centG[k], 0, 1) * 255),
      Math.round(clamp(centB[k], 0, 1) * 255),
    ]);
  }

  return {
    us: Float32Array.from(us),
    vs: Float32Array.from(vs),
    zs: Float32Array.from(zs),
    ls: Float32Array.from(ls),
    ds: Float32Array.from(ds),
    rims: Float32Array.from(rims),
    palIdx: palIdxArr,
    palette,
    sparkles: Uint32Array.from(sparkles),
  };
}

/**
 * Interactive holographic 3D point-cloud portrait.
 * - Renders crisp graded photo-coloured points (source-over) + additive rim/sparkle glow.
 * - Gentle 3D depth + idle sway + cursor parallax + pointer drag + arrow keys.
 * - Respects prefers-reduced-motion (static frame), pauses off-screen / hidden tab, caps DPR.
 * - Falls back to the real photo if canvas/pixel access is unavailable.
 */
export const PointCloudPortrait: React.FC<PointCloudPortraitProps> = ({
  src,
  alt,
  ariaLabel,
  loadingLabel,
  onReady,
}) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setFailed(true);
      return;
    }

    let disposed = false;
    let points: CloudPoints | null = null;
    let crispSprites: HTMLCanvasElement[] = [];
    let glowCyan: HTMLCanvasElement | null = null;
    let glowAmber: HTMLCanvasElement | null = null;
    let glowIce: HTMLCanvasElement | null = null;
    let raf = 0;
    let buildTimer = 0;
    let visible = true;
    let isReady = false;
    let lastDraw = 0;
    let lastTime = 4200;
    // Reusable per-frame projection scratch buffers (allocated once the cloud exists)
    let projX: Float32Array | null = null;
    let projY: Float32Array | null = null;
    let projSc: Float32Array | null = null;

    const isSmall = window.innerWidth < 640;
    const frameGap = isSmall ? 30 : 16;

    // Interaction state
    let baseYaw = 0;
    let basePitch = 0;
    let targetHoverX = 0;
    let targetHoverY = 0;
    let hoverX = 0;
    let hoverY = 0;
    let dragging = false;
    let dragPointerId: number | null = null;
    let lastX = 0;
    let lastY = 0;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reduced = motionQuery.matches;

    const size = { w: 0, h: 0, dpr: 1 };

    const applySize = () => {
      const rect = wrap.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return false;
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      const pw = Math.round(rect.width * dpr);
      const ph = Math.round(rect.height * dpr);
      size.w = rect.width;
      size.h = rect.height;
      size.dpr = dpr;
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw;
        canvas.height = ph;
      }
      return true;
    };

    const draw = (t: number) => {
      if (!points || !crispSprites.length || !glowCyan || !glowAmber || !glowIce) return;
      if (size.w === 0 || size.h === 0) return;
      const { w, h, dpr } = size;
      const idle = !reduced;
      const yaw = baseYaw + (idle ? Math.sin(t * 0.00033) * 0.085 : 0) + hoverX * 0.1;
      const pitch = basePitch + (idle ? Math.sin(t * 0.00027) * 0.03 : 0) + hoverY * 0.06;

      const cyw = Math.cos(yaw);
      const syw = Math.sin(yaw);
      const cp = Math.cos(pitch);
      const sp = Math.sin(pitch);
      const D = 3.2;
      const R = Math.min(w, h * 0.8) * 0.46;
      const uScale = R / 194;
      const cx = w * 0.5;
      const cy = h * 0.45;

      const project = (x: number, y: number, z: number) => {
        const x1 = x * cyw + z * syw;
        const z1 = -x * syw + z * cyw;
        const y1 = y * cp - z1 * sp;
        const z2 = y * sp + z1 * cp;
        const sc = D / (D - z2);
        return [cx + x1 * sc * R, cy + y1 * sc * R, sc, z2] as const;
      };

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // 1) Ambient holographic aura behind the figure
      ctx.globalCompositeOperation = 'lighter';
      const aura = ctx.createRadialGradient(cx, cy - 0.12 * R, 0, cx, cy - 0.12 * R, 1.35 * R);
      aura.addColorStop(0, 'rgba(56,189,248,0.11)');
      aura.addColorStop(0.55, 'rgba(56,189,248,0.04)');
      aura.addColorStop(1, 'rgba(56,189,248,0)');
      ctx.globalAlpha = 1;
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, w, h);
      const auraWarm = ctx.createRadialGradient(
        cx + 0.4 * R,
        cy + 0.32 * R,
        0,
        cx + 0.4 * R,
        cy + 0.32 * R,
        0.9 * R
      );
      auraWarm.addColorStop(0, 'rgba(251,191,36,0.06)');
      auraWarm.addColorStop(1, 'rgba(251,191,36,0)');
      ctx.fillStyle = auraWarm;
      ctx.fillRect(0, 0, w, h);

      // 2) Holographic orbit ring around the bust
      for (let i = 0; i < 100; i++) {
        const th = (i / 100) * Math.PI * 2;
        const front = Math.sin(th) > 0;
        const [x, y, sc] = project(
          Math.cos(th) * 0.8,
          0.88 + Math.sin(th) * 0.1,
          Math.sin(th) * 0.36
        );
        const tw = 0.5 + 0.5 * Math.sin(th * 3 + (idle ? t * 0.001 : 0));
        const sprite = front ? glowCyan : glowAmber;
        const s = (11 + tw * 6) * sc * uScale;
        ctx.globalAlpha = (front ? 0.5 : 0.42) + 0.35 * tw;
        ctx.drawImage(sprite, x - s / 2, y - s / 2, s, s);
      }

      // 3) Floating ambient dust particles in 3D space
      for (let i = 0; i < 40; i++) {
        const a = i * 12.9898;
        const bx = Math.sin(a) * 1.12;
        const bz = Math.cos(a * 1.7) * 0.55;
        const drift = idle ? t * 0.000018 * (0.3 + (i % 5) * 0.1) : 0;
        const by = ((((Math.sin(a * 2.3) + 1) * 0.5 + drift) % 1) * 2) - 1.05;
        const [x, y, sc] = project(bx, by, bz);
        const tw = 0.4 + 0.6 * Math.abs(Math.sin(a + (idle ? t * 0.0007 : 0)));
        const sprite = i % 3 === 0 ? glowAmber : glowCyan;
        const s = (7 + tw * 5) * sc * uScale;
        ctx.globalAlpha = 0.14 + 0.2 * tw;
        ctx.drawImage(sprite, x - s / 2, y - s / 2, s, s);
      }

      // 4) Base point cloud — crisp photo-coloured dots (source-over keeps facial features readable)
      const { us, vs, zs, ls, ds, rims, palIdx, sparkles } = points;
      const count = us.length;
      const scanY = idle ? ((t * 0.00014) % 1) * 2.6 - 1.3 : 0;
      const scanBand = 0.14;
      if (!projX || !projY || !projSc) return;
      const px = projX;
      const py = projY;
      const ps = projSc;

      ctx.globalCompositeOperation = 'source-over';
      for (let i = 0; i < count; i++) {
        const u = us[i];
        const v = vs[i];
        const z = zs[i];
        const l = ls[i];
        const dis = ds[i];
        const [x, y, sc, z2] = project(u, v, z);
        px[i] = x;
        py[i] = y;
        ps[i] = sc;

        const depthT = clamp((z2 + 0.25) / 0.5, 0, 1);
        const dv = Math.abs(v - scanY);
        const scan = idle && dv < scanBand ? (1 - dv / scanBand) : 0;
        const scanB = scan * scan;
        const rad = (0.94 + 0.62 * l) * sc * 0.68 * (0.5 + 0.5 * dis) * (1 + scanB * 0.1);
        const sprite = crispSprites[palIdx[i]];
        if (!sprite) continue;
        ctx.globalAlpha = clamp((0.48 + 0.52 * dis) * (0.93 + 0.07 * depthT) + scanB * 0.16, 0, 1);
        const drawSize = rad / CRISP_CORE_FRACTION;
        ctx.drawImage(sprite, x - drawSize / 2, y - drawSize / 2, drawSize, drawSize);
      }

      // 5) Additive accents: rim light, sparkles, scan beam
      ctx.globalCompositeOperation = 'lighter';

      for (let i = 0; i < count; i++) {
        const rim = rims[i];
        if (rim <= 0) continue;
        const dis = ds[i];
        if (dis < 0.3) continue;
        const x = px[i];
        const y = py[i];
        const sc = ps[i];
        const l = ls[i];
        const rad = (0.94 + 0.62 * l) * sc * 0.68 * (0.5 + 0.5 * dis);
        const cyanSide = us[i] < 0;
        const sprite = cyanSide ? glowCyan : glowAmber;
        const s = rad * 17 * uScale;
        ctx.globalAlpha = clamp(rim * 0.36 * dis, 0, 1);
        ctx.drawImage(sprite, x - s / 2, y - s / 2, s, s);
      }

      for (let k = 0; k < sparkles.length; k++) {
        const i = sparkles[k];
        const x = px[i];
        const y = py[i];
        const sc = ps[i];
        const twinkle = idle ? 0.5 + 0.5 * Math.sin(t * 0.0016 + k * 1.73) : 0.6;
        const s = (14 + twinkle * 8) * sc * uScale;
        ctx.globalAlpha = (0.1 + 0.18 * twinkle) * ds[i];
        ctx.drawImage(glowIce, x - s / 2, y - s / 2, s, s);
      }

      if (idle) {
        const scanScreenY = cy + scanY * 0.95 * R;
        const edgeFade = 1 - smoothstep(0.92, 1.25, Math.abs(scanY));
        if (edgeFade > 0.01) {
          const grad = ctx.createLinearGradient(cx - R * 0.82, 0, cx + R * 0.82, 0);
          grad.addColorStop(0, 'rgba(56,189,248,0)');
          grad.addColorStop(0.5, `rgba(125,211,252,${0.34 * edgeFade})`);
          grad.addColorStop(1, 'rgba(56,189,248,0)');
          ctx.globalAlpha = 1;
          ctx.fillStyle = grad;
          ctx.fillRect(cx - R * 0.82, scanScreenY - 0.9, R * 1.64, 1.8);
          // soft band glow
          const band = ctx.createLinearGradient(0, scanScreenY - 12 * uScale, 0, scanScreenY + 12 * uScale);
          band.addColorStop(0, 'rgba(56,189,248,0)');
          band.addColorStop(0.5, `rgba(56,189,248,${0.07 * edgeFade})`);
          band.addColorStop(1, 'rgba(56,189,248,0)');
          ctx.fillStyle = band;
          ctx.fillRect(cx - R * 0.82, scanScreenY - 12 * uScale, R * 1.64, 24 * uScale);
        }
      }

      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
    };

    const frame = (t: number) => {
      if (disposed) return;
      raf = requestAnimationFrame(frame);
      if (!isReady || reduced || !visible || document.hidden) return;
      // Cap the paint rate to save CPU/battery on high-refresh displays and mobile
      if (t - lastDraw < frameGap) return;
      lastDraw = t;
      lastTime = t;
      hoverX += (targetHoverX - hoverX) * 0.08;
      hoverY += (targetHoverY - hoverY) * 0.08;
      draw(t);
    };

    const onMotionChange = (e: MediaQueryListEvent) => {
      reduced = e.matches;
      if (reduced && isReady) draw(0);
    };

    const onVisibility = () => {
      if (!document.hidden && !reduced) hoverX = targetHoverX = hoverY = targetHoverY = 0;
    };

    // --- Pointer / drag / hover interaction ---
    const onPointerMove = (e: PointerEvent) => {
      if (dragging && e.pointerId === dragPointerId) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        lastX = e.clientX;
        lastY = e.clientY;
        baseYaw = clamp(baseYaw + dx * 0.0065, -0.55, 0.55);
        basePitch = clamp(basePitch + dy * 0.0035, -0.22, 0.26);
        if (reduced && isReady) draw(0);
        return;
      }
      if (e.pointerType === 'touch') return;
      const rect = wrap.getBoundingClientRect();
      targetHoverX = clamp(((e.clientX - rect.left) / rect.width) * 2 - 1, -1, 1) * 0.85;
      targetHoverY = clamp(((e.clientY - rect.top) / rect.height) * 2 - 1, -1, 1) * 0.85;
    };
    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      dragging = true;
      dragPointerId = e.pointerId;
      lastX = e.clientX;
      lastY = e.clientY;
      try {
        wrap.setPointerCapture(e.pointerId);
      } catch {
        // ignore
      }
      wrap.dataset.dragging = 'true';
    };
    const endDrag = (e: PointerEvent) => {
      if (!dragging || (e.pointerId !== undefined && e.pointerId !== dragPointerId)) return;
      dragging = false;
      dragPointerId = null;
      delete wrap.dataset.dragging;
      if (e.pointerType !== 'touch') {
        const rect = wrap.getBoundingClientRect();
        targetHoverX = clamp(((e.clientX - rect.left) / rect.width) * 2 - 1, -1, 1) * 0.85;
        targetHoverY = clamp(((e.clientY - rect.top) / rect.height) * 2 - 1, -1, 1) * 0.85;
      }
    };
    const onPointerLeave = () => {
      if (dragging) return;
      targetHoverX = 0;
      targetHoverY = 0;
    };
    const onKeyDown = (e: KeyboardEvent) => {
      const step = 0.14;
      if (e.key === 'ArrowLeft') baseYaw = clamp(baseYaw - step, -0.55, 0.55);
      else if (e.key === 'ArrowRight') baseYaw = clamp(baseYaw + step, -0.55, 0.55);
      else if (e.key === 'ArrowUp') basePitch = clamp(basePitch - step * 0.5, -0.22, 0.26);
      else if (e.key === 'ArrowDown') basePitch = clamp(basePitch + step * 0.5, -0.22, 0.26);
      else return;
      e.preventDefault();
      if (reduced && isReady) draw(0);
    };

    wrap.addEventListener('pointermove', onPointerMove);
    wrap.addEventListener('pointerdown', onPointerDown);
    wrap.addEventListener('pointerup', endDrag);
    wrap.addEventListener('pointercancel', endDrag);
    wrap.addEventListener('lostpointercapture', endDrag);
    wrap.addEventListener('pointerleave', onPointerLeave);
    wrap.addEventListener('keydown', onKeyDown);
    document.addEventListener('visibilitychange', onVisibility);
    motionQuery.addEventListener?.('change', onMotionChange);

    const ro = new ResizeObserver(() => {
      if (!applySize()) return;
      // Resizing clears the canvas backing store — repaint immediately
      if (isReady) draw(reduced ? 0 : lastTime);
    });
    ro.observe(wrap);

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(wrap);

    // Start animation loop immediately; it stays cheap until the cloud is ready.
    raf = requestAnimationFrame(frame);

    const img = new Image();
    let started = false;

    const start = () => {
      if (disposed || started) return;
      started = true;
      const cloud = buildPoints(img);
      if (!cloud) {
        setFailed(true);
        return;
      }
      crispSprites = cloud.palette.map(makeCrispSprite);
      glowCyan = makeGlowSprite(CYAN);
      glowAmber = makeGlowSprite(AMBER);
      glowIce = makeGlowSprite(ICE);
      points = cloud;
      projX = new Float32Array(cloud.us.length);
      projY = new Float32Array(cloud.us.length);
      projSc = new Float32Array(cloud.us.length);
      applySize();
      isReady = true;
      draw(reduced ? 0 : lastTime);
      setReady(true);
      onReadyRef.current?.(cloud.us.length);
    };

    const scheduleStart = () => {
      if (disposed || started || buildTimer) return;
      // Small delay lets the fallback paint happen before we compute the cloud
      buildTimer = window.setTimeout(() => {
        buildTimer = 0;
        start();
      }, 60);
    };

    img.decoding = 'async';
    const onLoad = () => scheduleStart();
    const onError = () => {
      if (!disposed) setFailed(true);
    };
    img.addEventListener('load', onLoad);
    img.addEventListener('error', onError);
    img.src = src;
    if (img.complete && img.naturalWidth > 0) {
      scheduleStart();
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      window.clearTimeout(buildTimer);
      ro.disconnect();
      io.disconnect();
      wrap.removeEventListener('pointermove', onPointerMove);
      wrap.removeEventListener('pointerdown', onPointerDown);
      wrap.removeEventListener('pointerup', endDrag);
      wrap.removeEventListener('pointercancel', endDrag);
      wrap.removeEventListener('lostpointercapture', endDrag);
      wrap.removeEventListener('pointerleave', onPointerLeave);
      wrap.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('visibilitychange', onVisibility);
      motionQuery.removeEventListener?.('change', onMotionChange);
      if (onLoad) img.removeEventListener('load', onLoad);
      if (onError) img.removeEventListener('error', onError);
      delete wrap.dataset.dragging;
    };
  }, [src]);

  return (
    <div
      ref={wrapRef}
      tabIndex={0}
      role="img"
      aria-label={ariaLabel}
      className="holo-stage-bg group/cloud relative h-full w-full cursor-grab touch-pan-y overflow-hidden rounded-2xl outline-none select-none focus-visible:ring-2 focus-visible:ring-cyan-400/70 data-[dragging=true]:cursor-grabbing"
    >
      {/* Subtle holo grid + radial spotlight */}
      <div className="holo-grid pointer-events-none absolute inset-0" aria-hidden="true" />
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_38%,rgba(56,189,248,0.10),transparent_62%)]"
        aria-hidden="true"
      />

      {/* Fallback / loading photo (kept in prerendered HTML, fades away once the cloud is drawn) */}
      <img
        src={src}
        alt={alt}
        data-pointcloud-fallback
        aria-hidden={ready ? true : undefined}
        referrerPolicy="no-referrer"
        draggable={false}
        onError={() => setFailed(true)}
        className={`absolute inset-0 h-full w-full object-cover object-top ${
          ready
            ? 'invisible opacity-0'
            : failed
              ? 'opacity-100 saturate-100'
              : 'scale-105 opacity-35 blur-[2px] saturate-50'
        }`}
      />

      {/* The 3D point cloud canvas */}
      {!failed && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className={`absolute inset-0 h-full w-full ${ready ? 'opacity-100' : 'opacity-0'}`}
        />
      )}

      {/* Loading beacon */}
      {!ready && !failed && (
        <div data-pointcloud-loading className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center px-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-[#050914]/80 px-3 py-1.5 text-center font-mono-code text-[10px] tracking-wide text-cyan-200/90 backdrop-blur-md">
            <span className="h-1.5 w-1.5 shrink-0 animate-ping rounded-full bg-cyan-300" />
            <span>{loadingLabel}</span>
          </div>
        </div>
      )}

      {/* HUD corner brackets */}
      <div className="pointer-events-none absolute inset-3 z-10" aria-hidden="true">
        <span className="absolute top-0 left-0 h-5 w-5 rounded-tl-md border-t border-l border-cyan-300/60" />
        <span className="absolute top-0 right-0 h-5 w-5 rounded-tr-md border-t border-r border-amber-300/60" />
        <span className="absolute bottom-0 left-0 h-5 w-5 rounded-bl-md border-b border-l border-amber-300/50" />
        <span className="absolute right-0 bottom-0 h-5 w-5 rounded-br-md border-r border-b border-cyan-300/50" />
      </div>
    </div>
  );
};
