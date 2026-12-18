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
  ws: Float32Array;
  cols: Uint8Array;
}

const PALETTE_N = 18;
const SPRITE_SIZE = 32;
const MAX_DPR = 2;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const smoothstep = (e0: number, e1: number, x: number) => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
};

type RGB = [number, number, number];
const mix = (c1: RGB, c2: RGB, t: number): RGB => [
  lerp(c1[0], c2[0], t),
  lerp(c1[1], c2[1], t),
  lerp(c1[2], c2[2], t),
];

/**
 * Pre-renders a small palette of soft additive glow sprites (deep blue -> cyan -> amber -> warm white).
 * Drawing these with `globalCompositeOperation = 'lighter'` creates the holographic look
 * much faster than drawing thousands of radial gradients per frame.
 */
function buildSprites(): HTMLCanvasElement[] {
  const sprites: HTMLCanvasElement[] = [];
  const deep: RGB = [14, 68, 150];
  const cyan: RGB = [56, 189, 248];
  const amber: RGB = [251, 191, 36];
  const white: RGB = [255, 247, 224];
  const mint: RGB = [110, 231, 183];

  for (let i = 0; i < PALETTE_N; i++) {
    const l = i / (PALETTE_N - 1);
    let col = mix(deep, cyan, clamp(0.15 + l * 1.35, 0, 1));
    const warm = Math.pow(clamp((l - 0.5) / 0.42, 0, 1), 1.25);
    col = mix(col, amber, warm * 0.82);
    const hot = clamp((l - 0.9) / 0.1, 0, 1);
    col = mix(col, white, hot * 0.6);
    col = mix(col, mint, clamp((0.35 - l) / 0.35, 0, 1) * 0.35);

    const off = document.createElement('canvas');
    off.width = SPRITE_SIZE;
    off.height = SPRITE_SIZE;
    const o = off.getContext('2d');
    if (!o) continue;

    const half = SPRITE_SIZE / 2;
    const g = o.createRadialGradient(half, half, 0, half, half, half);
    const cstr = (c: RGB, a: number) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
    const core = mix(col, [255, 255, 255], 0.55);
    g.addColorStop(0, cstr(core, 1));
    g.addColorStop(0.1, cstr(col, 1));
    g.addColorStop(0.24, cstr(col, 0.5));
    g.addColorStop(0.5, cstr(col, 0.12));
    g.addColorStop(1, cstr(col, 0));
    o.fillStyle = g;
    o.fillRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
    sprites.push(off);
  }
  return sprites;
}

/**
 * Converts the real portrait photo into a 3D point cloud:
 * 1. Draws the photo at low resolution and flood-fills the white studio background from the borders.
 * 2. Cleans the silhouette mask (hole plugging, speck removal, morphological closing on the torso).
 * 3. Gives every foreground pixel a pseudo-3D depth (head/torso ellipsoids + luminance micro-relief)
 *    and stores its luminance-mapped colour palette index.
 */
function buildPoints(img: HTMLImageElement): CloudPoints | null {
  const G = typeof window !== 'undefined' && window.innerWidth < 640 ? 100 : 112;
  const off = document.createElement('canvas');
  off.width = G;
  off.height = G;
  const o = off.getContext('2d', { willReadFrequently: true });
  if (!o) return null;
  o.drawImage(img, 0, 0, G, G);

  let data: Uint8ClampedArray;
  try {
    data = o.getImageData(0, 0, G, G).data;
  } catch {
    // Canvas tainted (should not happen for same-origin assets) — caller falls back to the photo
    return null;
  }

  const lum = new Float32Array(G * G);
  for (let i = 0; i < G * G; i++) {
    const r = data[i * 4] / 255;
    const g = data[i * 4 + 1] / 255;
    const b = data[i * 4 + 2] / 255;
    lum[i] = 0.299 * r + 0.587 * g + 0.114 * b;
  }

  // Flood fill near-white studio background from the borders
  const bg = new Uint8Array(G * G);
  const isWhite = (i: number) => {
    const r = data[i * 4];
    const g = data[i * 4 + 1];
    const b = data[i * 4 + 2];
    const mx = Math.max(r, g, b);
    const mn = Math.min(r, g, b);
    return mn > 246 && mx - mn < 20;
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

  // Cleanup mask: plug small holes & drop isolated specks
  const fg2 = new Uint8Array(G * G);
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
      fg2[i] = !bg[i] || n / tot > 0.8 ? 1 : 0;
    }
  }
  for (let y = 0; y < G; y++) {
    for (let x = 0; x < G; x++) {
      const i = y * G + x;
      if (!fg2[i]) continue;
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
      if (n === 0) fg2[i] = 0;
    }
  }
  for (let i = 0; i < G * G; i++) bg[i] = fg2[i] ? 0 : 1;

  // Morphological closing (dilate then erode) on the torso to seal thin gaps in the silhouette
  const R = 3;
  const dil = new Uint8Array(G * G);
  for (let y = 0; y < G; y++) {
    for (let x = 0; x < G; x++) {
      if (bg[y * G + x]) continue;
      for (let dy = -R; dy <= R; dy++) {
        for (let dx = -R; dx <= R; dx++) {
          const ny = y + dy;
          const nx = x + dx;
          if (ny < 0 || ny >= G || nx < 0 || nx >= G) continue;
          dil[ny * G + nx] = 1;
        }
      }
    }
  }
  const vBody = 0.28;
  for (let y = 0; y < G; y++) {
    const v = (y / (G - 1)) * 2 - 1;
    if (v < vBody) continue;
    for (let x = 0; x < G; x++) {
      const i = y * G + x;
      if (!dil[i]) {
        bg[i] = 1;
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
      bg[i] = all ? 0 : 1;
    }
  }

  // Coarse smoothed luminance field to drive gentle 3D relief
  const B = 4;
  const CS = Math.ceil(G / B);
  const coarse = new Float32Array(CS * CS);
  for (let cy = 0; cy < CS; cy++) {
    for (let cx = 0; cx < CS; cx++) {
      let s = 0;
      let n = 0;
      for (let y = cy * B; y < Math.min(G, (cy + 1) * B); y++) {
        for (let x = cx * B; x < Math.min(G, (cx + 1) * B); x++) {
          const i = y * G + x;
          if (!bg[i]) {
            s += lum[i];
            n++;
          }
        }
      }
      coarse[cy * CS + cx] = n ? s / n : 0;
    }
  }
  const smoothL = (x: number, y: number) => {
    const fx = x / B - 0.5;
    const fy = y / B - 0.5;
    const x0 = clamp(Math.floor(fx), 0, CS - 1);
    const y0 = clamp(Math.floor(fy), 0, CS - 1);
    const x1 = Math.min(CS - 1, x0 + 1);
    const y1 = Math.min(CS - 1, y0 + 1);
    const tx = clamp(fx - x0, 0, 1);
    const ty = clamp(fy - y0, 0, 1);
    const a = coarse[y0 * CS + x0];
    const b = coarse[y0 * CS + x1];
    const c = coarse[y1 * CS + x0];
    const d = coarse[y1 * CS + x1];
    return lerp(lerp(a, b, tx), lerp(c, d, tx), ty);
  };

  const us: number[] = [];
  const vs: number[] = [];
  const zs: number[] = [];
  const ls: number[] = [];
  const ws: number[] = [];
  const cols: number[] = [];

  for (let y = 0; y < G; y++) {
    for (let x = 0; x < G; x++) {
      const i = y * G + x;
      if (bg[i]) continue;
      const u = (x / (G - 1)) * 2 - 1;
      const v = (y / (G - 1)) * 2 - 1;
      const l = lum[i];
      const lsm = smoothL(x, y);

      // Pseudo-3D depth: ellipsoid for the head, broad ellipsoid for the shoulders/torso
      const dH = Math.hypot((u + 0.05) / 0.52, (v + 0.24) / 0.62);
      const zH = dH < 1 ? 0.42 * Math.sqrt(1 - dH * dH) : 0;
      const dT = Math.hypot((u + 0.08) / 1.0, (v - 0.95) / 0.95);
      const zT = (dT < 1 ? 0.24 * Math.sqrt(1 - dT * dT) : 0) + 0.04;
      const w = smoothstep(0.12, 0.34, v);
      const micro = ((lsm - 0.56) * 0.3 + (l - 0.55) * 0.08) * (1 - w * 0.75);
      const z = zH * (1 - w) + zT * w + micro;

      us.push((u - 0.03) * 0.94);
      vs.push(v * 0.95 - 0.02);
      zs.push(z);
      ls.push(l);
      const bodyDim = 1 - 0.36 * smoothstep(0.22, 0.95, v);
      ws.push(bodyDim * clamp(0.62 + 0.38 * (0.5 + 0.5 * Math.cos(u * 1.4)), 0.55, 1));
      cols.push(Math.round(l * (PALETTE_N - 1)));
    }
  }

  if (us.length === 0) return null;
  return {
    us: Float32Array.from(us),
    vs: Float32Array.from(vs),
    zs: Float32Array.from(zs),
    ls: Float32Array.from(ls),
    ws: Float32Array.from(ws),
    cols: Uint8Array.from(cols),
  };
}

/**
 * Interactive holographic 3D point-cloud portrait.
 * - Renders the point cloud on Canvas 2D with additive glow sprites.
 * - Idle 3D rotation + cursor parallax + pointer drag to rotate (touch supports horizontal drag while keeping vertical page scroll).
 * - Respects prefers-reduced-motion (static frame), pauses off-screen / hidden tab, caps DPR for performance.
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
    let sprites: HTMLCanvasElement[] = [];
    let raf = 0;
    let buildTimer = 0;
    let visible = true;
    let isReady = false;
    let lastDraw = 0;

    // Interaction state
    let baseYaw = 0.05;
    let basePitch = 0.02;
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
      if (!points || !sprites.length || size.w === 0 || size.h === 0) return;
      const { w, h, dpr } = size;
      const idle = !reduced;
      const yaw = baseYaw + (idle ? Math.sin(t * 0.00042) * 0.24 : 0) + hoverX * 0.26;
      const pitch = basePitch + (idle ? Math.sin(t * 0.00031) * 0.05 : 0) + hoverY * 0.14;

      const cyw = Math.cos(yaw);
      const syw = Math.sin(yaw);
      const cp = Math.cos(pitch);
      const sp = Math.sin(pitch);
      const D = 3.0;
      const R = Math.min(w, h * 0.8) * 0.4;
      const k = R / 184;
      const cx = w * 0.5;
      const cy = h * 0.435;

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
      ctx.globalCompositeOperation = 'lighter';

      const scanY = idle ? ((t * 0.00018) % 1) * 2.8 - 1.5 : 0.1;

      // Holographic orbit ring around the torso
      for (let i = 0; i < 120; i++) {
        const th = (i / 120) * Math.PI * 2;
        const [x, y, sc] = project(
          Math.cos(th) * 0.8,
          0.84 + Math.sin(th) * 0.13,
          Math.sin(th) * 0.42 - 0.12
        );
        const tw = 0.5 + 0.5 * Math.sin(th * 3 + t * 0.001);
        const sprite = sprites[Math.sin(th) > 0 ? 10 : 16];
        if (!sprite) continue;
        const s = (3.0 + tw * 2.2) * sc * k;
        ctx.globalAlpha = 0.35 + 0.45 * tw;
        ctx.drawImage(sprite, x - s / 2, y - s / 2, s, s);
      }

      // Floating ambient dust particles in 3D space
      for (let i = 0; i < 50; i++) {
        const a = i * 12.9898;
        const bx = Math.sin(a) * 1.15;
        const bz = Math.cos(a * 1.7) * 0.6;
        const by =
          ((((Math.sin(a * 2.3) + 1) * 0.5 + t * 0.00002 * (0.3 + (i % 5) * 0.1)) % 1) * 2) - 1.05;
        const [x, y, sc] = project(bx, by, bz);
        const tw = 0.4 + 0.6 * Math.abs(Math.sin(a + t * 0.0007));
        const sprite = sprites[i % 3 === 0 ? 15 : 8];
        if (!sprite) continue;
        const s = (3.5 + tw * 3) * sc * k;
        ctx.globalAlpha = 0.16 + 0.22 * tw;
        ctx.drawImage(sprite, x - s / 2, y - s / 2, s, s);
      }

      // Main point cloud
      const { us, vs, zs, ls, ws, cols } = points;
      for (let i = 0; i < us.length; i++) {
        const u = us[i];
        const v = vs[i];
        const z = zs[i];
        const l = ls[i];
        const [x, y, sc, z2] = project(u, v, z);
        const depthT = clamp((z2 + 0.35) / 0.85, 0, 1);
        const dv = Math.abs(v - scanY);
        const scan = dv < 0.16 ? 1 - dv / 0.16 : 0;
        const scanB = scan * scan * 0.85;
        const sprite = sprites[cols[i]];
        if (!sprite) continue;
        const wgt = ws[i];
        const s = ((3.9 + 2.1 * l) * sc * (0.74 + 0.26 * depthT) + scanB * 2.5) * (0.86 + 0.14 * wgt) * k;
        ctx.globalAlpha = clamp((0.42 + 0.44 * depthT + 0.2 * l) * wgt + scanB, 0, 1);
        ctx.drawImage(sprite, x - s / 2, y - s / 2, s, s);
      }

      // Horizontal holo scan line
      const scanScreenY = cy + scanY * 0.95 * R + 0.02 * R;
      const grad = ctx.createLinearGradient(cx - R * 0.75, 0, cx + R * 0.75, 0);
      grad.addColorStop(0, 'rgba(56,189,248,0)');
      grad.addColorStop(0.5, 'rgba(125,211,252,0.30)');
      grad.addColorStop(1, 'rgba(56,189,248,0)');
      ctx.globalAlpha = 1;
      ctx.fillStyle = grad;
      ctx.fillRect(cx - R * 0.75, scanScreenY, R * 1.5, Math.max(1, 1.2 * k));

      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
    };

    const frame = (t: number) => {
      if (disposed) return;
      raf = requestAnimationFrame(frame);
      if (!isReady || reduced || !visible || document.hidden) return;
      // Cap the paint rate at ~60fps to save CPU on high-refresh displays
      if (t - lastDraw < 16) return;
      lastDraw = t;
      hoverX += (targetHoverX - hoverX) * 0.08;
      hoverY += (targetHoverY - hoverY) * 0.08;
      draw(t);
    };

    const onMotionChange = (e: MediaQueryListEvent) => {
      reduced = e.matches;
      if (reduced && isReady) draw(6800);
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
        baseYaw = clamp(baseYaw + dx * 0.0075, -1.05, 1.05);
        basePitch = clamp(basePitch + dy * 0.004, -0.35, 0.4);
        if (reduced && isReady) draw(6800);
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
      const step = 0.12;
      if (e.key === 'ArrowLeft') baseYaw = clamp(baseYaw - step, -1.05, 1.05);
      else if (e.key === 'ArrowRight') baseYaw = clamp(baseYaw + step, -1.05, 1.05);
      else if (e.key === 'ArrowUp') basePitch = clamp(basePitch - step * 0.5, -0.35, 0.4);
      else if (e.key === 'ArrowDown') basePitch = clamp(basePitch + step * 0.5, -0.35, 0.4);
      else return;
      e.preventDefault();
      if (reduced && isReady) draw(6800);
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
      if (isReady && reduced) draw(6800);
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
      sprites = buildSprites();
      const cloud = buildPoints(img);
      if (!cloud || sprites.length === 0) {
        setFailed(true);
        return;
      }
      points = cloud;
      applySize();
      isReady = true;
      draw(reduced ? 6800 : 4200);
      // The first frame is already painted on the canvas before React reveals it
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
