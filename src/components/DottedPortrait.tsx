"use client";

import { useEffect, useRef, type RefObject } from "react";

/**
 * Dotted portrait: a photo stippled into thousands of theme-coloured dots that fly in,
 * gather from across the whole hero, spread out again
 * on a loop, react to the cursor and scatter as the page scrolls. Ported from the
 * previous portfolio with the same motion settings. Dots are tinted by tone.
 */
const CONFIG = {
  imageScale: 0.9,
  imageOffsetX: 0,
  imageOffsetY: 0,
  spacing: 1.8,
  jitter: 0.85,
  dotDensity: 1.0,
  densityFloor: 0,
  gamma: 0.9,
  localContrast: 1.8,
  localRadius: 6,
  levelsLow: 0.22,
  levelsHigh: 0.88,
  contrast: 3.2,
  autoLevels: true,
  invert: false,
  alphaCutoff: 0.2,
  seed: 7,
  dotSizeMin: 0.45,
  dotSizeMax: 1.2,
  dotOpacity: 1.0,
  dotShape: "round" as "round" | "square",
  introDuration: 4.5,    // seconds to gather
  introStagger: 2.0,
  holdDuration: 5.0,     // seconds the portrait stays formed
  outDuration: 4.0,      // seconds to spread back over the page
  restDuration: 1.0,
  looseAlpha: 0.3,       // dot strength while spread out, so text stays readable
  introSpread: 1.0,
  introSwirl: 140,
  scrollRangeVh: 0.9, // hero sits at the top, so scatter completes within one screen of scrolling
  scrollSmoothing: 1.4,
  scatterSpread: 0.85,
  scatterRandomness: 0.8,
  scatterStagger: 0.55,
  scatterFade: 0.8,
  scatterDrift: 60,
  scatterShrink: 0.35,
  pointerMode: "repel" as "repel" | "attract" | "off",
  pointerRadius: 55,
  pointerForce: 2.8,
  pointerScrollFade: 0.6,
  spring: 0.14,
  damping: 0.80,
  parallax: 0,
  pointerEase: 40,
  speed: 1.0,
  maxDPR: 3,
  // shadows -> midtones -> highlights
  dotColors: ["#cf9a80", "#e6b794", "#ffe2cb"],
};

const TAU = Math.PI * 2;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const damp = (rate: number, dt: number) => 1 - Math.exp(-rate * dt);

function mulberry32(a: number) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Box = { x: number; y: number; w: number; h: number };
type View = { w: number; h: number; dpr: number; diag: number; box: Box };
type Sample = { x: number; y: number; cellW: number; cellH: number; tone: number; a: number; sp: number };

function boxBlurWeighted(L: Float32Array, A: Float32Array, w: number, h: number, r: number) {
  const tmpV = new Float32Array(w * h), tmpW = new Float32Array(w * h);
  const outV = new Float32Array(w * h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let sv = 0, sw = 0;
      for (let k = -r; k <= r; k++) {
        const xx = x + k;
        if (xx < 0 || xx >= w) continue;
        const i = y * w + xx;
        sv += L[i] * A[i];
        sw += A[i];
      }
      tmpV[y * w + x] = sv;
      tmpW[y * w + x] = sw;
    }
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let sv = 0, sw = 0;
      for (let k = -r; k <= r; k++) {
        const yy = y + k;
        if (yy < 0 || yy >= h) continue;
        const i = yy * w + x;
        sv += tmpV[i];
        sw += tmpW[i];
      }
      outV[y * w + x] = sw > 1e-6 ? sv / sw : L[y * w + x];
    }
  return outV;
}

const TOP_MARGIN = 8;  // px of breathing room between the metadata row and the top of the head

/** Vertical extent (0..1) of the non-transparent part of the photo, measured once. */
const bandCache = new WeakMap<HTMLImageElement, [number, number]>();
function opaqueBand(img: HTMLImageElement): [number, number] {
  const hit = bandCache.get(img);
  if (hit) return hit;
  const W = 96, H = Math.max(8, Math.round((96 * img.height) / img.width));
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const x = c.getContext("2d", { willReadFrequently: true })!;
  x.drawImage(img, 0, 0, W, H);
  const d = x.getImageData(0, 0, W, H).data;
  let first = -1, last = -1;
  for (let y = 0; y < H; y++) {
    let any = false;
    for (let xx = 0; xx < W; xx++) if (d[(y * W + xx) * 4 + 3] > 40) { any = true; break; }
    if (any) { if (first < 0) first = y; last = y; }
  }
  const band: [number, number] = first < 0 ? [0, 1] : [first / H, (last + 1) / H];
  bandCache.set(img, band);
  return band;
}

/** Head top sits TOP_MARGIN below the top of the box; bottom is clipped by the box. Aspect ratio locked, centred. */
function layoutImage(img: HTMLImageElement, view: View) {
  const C = CONFIG;
  const [t0, t1] = opaqueBand(img);
  const { box } = view;
  const fit = Math.min(box.w / img.width, (box.h - TOP_MARGIN) / (Math.max(0.05, t1 - t0) * img.height));
  const drawW = img.width * fit, drawH = img.height * fit;
  const left = box.x + (box.w - drawW) / 2 + C.imageOffsetX;
  const top = box.y + TOP_MARGIN - t0 * drawH + C.imageOffsetY;
  return { fit, drawW, drawH, left, top };
}

function sampleImage(img: HTMLImageElement, view: View): Sample[] {
  const C = CONFIG;
  const { drawW, drawH, left, top } = layoutImage(img, view);
  const spacing = clamp(Math.sqrt((drawW * drawH) / 90000), 1.1, 2.4);
  const cols = Math.max(8, Math.round(drawW / spacing));
  const rows = Math.max(8, Math.round(drawH / spacing));
  const SS = 2;

  const off = document.createElement("canvas");
  off.width = cols * SS;
  off.height = rows * SS;
  const octx = off.getContext("2d", { willReadFrequently: true })!;
  octx.imageSmoothingQuality = "high";
  octx.drawImage(img, 0, 0, off.width, off.height);
  const data = octx.getImageData(0, 0, off.width, off.height).data;

  const A = new Float32Array(cols * rows), L = new Float32Array(cols * rows);
  for (let cy = 0; cy < rows; cy++)
    for (let cx = 0; cx < cols; cx++) {
      let sumA = 0, sumL = 0;
      for (let sy = 0; sy < SS; sy++)
        for (let sx = 0; sx < SS; sx++) {
          const i = ((cy * SS + sy) * off.width + (cx * SS + sx)) * 4;
          const a = data[i + 3] / 255;
          sumA += a;
          sumL += (a * (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2])) / 255;
        }
      A[cy * cols + cx] = sumA / (SS * SS);
      L[cy * cols + cx] = sumL / Math.max(sumA, 1e-6);
    }

  if (C.localContrast > 0) {
    const blur = boxBlurWeighted(L, A, cols, rows, Math.max(1, Math.round(C.localRadius)));
    for (let i = 0; i < L.length; i++) L[i] += C.localContrast * (L[i] - blur[i]);
  }

  const cells: { cx: number; cy: number; a: number; lum: number }[] = [];
  const lums: number[] = [];
  for (let cy = 0; cy < rows; cy++)
    for (let cx = 0; cx < cols; cx++) {
      const a = A[cy * cols + cx];
      if (a < C.alphaCutoff) continue;
      const lum = L[cy * cols + cx];
      cells.push({ cx, cy, a, lum });
      lums.push(lum);
    }

  let lo = 0, hi = 1;
  if (C.autoLevels && lums.length) {
    lums.sort((p, q) => p - q);
    lo = lums[Math.floor(lums.length * C.levelsLow)];
    hi = lums[Math.min(lums.length - 1, Math.floor(lums.length * C.levelsHigh))];
    if (hi - lo < 0.05) { lo = 0; hi = 1; }
  }

  const cellW = drawW / cols, cellH = drawH / rows;
  return cells.map((c) => {
    let tone = clamp((c.lum - lo) / (hi - lo));
    tone = clamp((tone - 0.5) * C.contrast + 0.5);
    if (C.invert) tone = 1 - tone;
    tone = Math.pow(tone, C.gamma);
    return { x: left + (c.cx + 0.5) * cellW, y: top + (c.cy + 0.5) * cellH, cellW, cellH, tone, a: c.a, sp: spacing };
  });
}

class Particle {
  hx: number; hy: number; tone: number; alpha: number; radius: number; depth: number;
  ix: number; iy: number; introDelay: number; introCurl: number;
  sdx: number; sdy: number; sdist: number; sStagger: number; driftPhase: number; driftSpeed: number;
  ox = 0; oy = 0; vx = 0; vy = 0;

  constructor(s: Sample, rand: () => number, center: { x: number; y: number }, view: View) {
    const C = CONFIG;
    this.hx = s.x + (rand() - 0.5) * s.cellW * C.jitter;
    this.hy = s.y + (rand() - 0.5) * s.cellH * C.jitter;
    this.tone = s.tone;
    this.alpha = s.a;
    this.radius = lerp(C.dotSizeMin, C.dotSizeMax, s.tone) * clamp(s.sp / 1.8, 0.7, 1.4);
    this.depth = clamp(s.tone * 0.7 + rand() * 0.3) * 2 - 1;

    // loose position: anywhere on the hero
    this.ix = rand() * view.w;
    this.iy = rand() * view.h;
    this.introDelay = rand() * C.introStagger;
    this.introCurl = (rand() - 0.5) * 2;

    const outward = Math.atan2(this.hy - center.y, this.hx - center.x);
    const rnd = rand() * TAU;
    const mix = C.scatterRandomness;
    const dx = Math.cos(outward) * (1 - mix) + Math.cos(rnd) * mix;
    const dy = Math.sin(outward) * (1 - mix) + Math.sin(rnd) * mix;
    const dl = Math.hypot(dx, dy) || 1;
    this.sdx = dx / dl;
    this.sdy = dy / dl;
    this.sdist = (0.25 + rand() * 0.75) * view.diag * C.scatterSpread;
    this.sStagger = rand();
    this.driftPhase = rand() * TAU;
    this.driftSpeed = 0.4 + rand() * 0.8;
  }

  target(time: number, sp: number, nx: number, ny: number, out: { x: number; y: number; alpha: number; scale: number }) {
    const C = CONFIG;
    const gathered = C.introDuration + C.introStagger;
    const period = gathered + C.holdDuration + C.outDuration + C.restDuration;
    const ph = time % period;
    // 0 = spread over the page, 1 = in place
    const t = ph < gathered + C.holdDuration
      ? clamp((ph - this.introDelay) / C.introDuration)
      : 1 - clamp((ph - gathered - C.holdDuration - this.sStagger * 0.3) / (C.outDuration - 0.3));
    const k = easeInOutCubic(t);
    const loose = 1 - k;
    const curl = loose * C.introSwirl * this.introCurl * Math.sin(t * Math.PI);
    const drift = 14 * loose;
    let bx = lerp(this.ix, this.hx, k) + curl + Math.sin(time * this.driftSpeed + this.driftPhase) * drift;
    let by = lerp(this.iy, this.hy, k) + curl * 0.6 + Math.cos(time * this.driftSpeed + this.driftPhase) * drift;
    const introAlpha = lerp(C.looseAlpha, 1, k) * clamp(time * 1.5);
    const stag = C.scatterStagger;
    const local = clamp(sp * (1 + stag) - this.sStagger * stag);
    const e = easeInOutCubic(local);
    const wob = Math.sin(time * this.driftSpeed + this.driftPhase) * C.scatterDrift * e;
    bx += this.sdx * this.sdist * e - this.sdy * wob;
    by += this.sdy * this.sdist * e + this.sdx * wob;
    bx += nx * C.parallax * this.depth;
    by += ny * C.parallax * this.depth;
    out.x = bx;
    out.y = by;
    out.alpha = this.alpha * introAlpha * (1 - C.scatterFade * e) * C.dotOpacity;
    out.scale = 1 - C.scatterShrink * e;
  }
}

export default function DottedPortrait({ src, label, areaRef }: { src: string; label: string; areaRef: RefObject<HTMLDivElement | null> }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current!;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const C = CONFIG;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const view: View = { w: 0, h: 0, dpr: 1, diag: 0, box: { x: 0, y: 0, w: 1, h: 1 } };
    const scroll = { target: 0, smooth: 0 };
    const pointer = { x: 0, y: 0, sx: 0, sy: 0, nx: 0, ny: 0, tx: 0, ty: 0, active: false, activeSmooth: 0 };
    const intro = { clock: 0 };
    let particles: Particle[] = [];
    let image: HTMLImageElement | null = null;
    let raf = 0;
    let lastTime = 0;
    let motion = false;
    let imageBox: { left: number; top: number; w: number; h: number } | null = null;
    let alive = true;
    let needsDraw = true;
    let rebuildTimer: ReturnType<typeof setTimeout> | undefined;

    let bufX = new Float32Array(0), bufY = new Float32Array(0), bufR = new Float32Array(0), bufA = new Float32Array(0);
    let bucketOf = new Uint8Array(0);
    const TMP = { x: 0, y: 0, alpha: 0, scale: 1 };
    const BUCKETS = 10;

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      view.dpr = Math.min(window.devicePixelRatio || 1, C.maxDPR);
      view.w = Math.max(1, Math.round(rect.width));
      view.h = Math.max(1, Math.round(rect.height));
      const area = areaRef.current?.getBoundingClientRect() ?? rect;
      view.box = { x: area.left - rect.left, y: area.top - rect.top, w: Math.max(1, area.width), h: Math.max(1, area.height) };
      view.diag = Math.hypot(view.w, view.h);
      canvas.width = Math.round(view.w * view.dpr);
      canvas.height = Math.round(view.h * view.dpr);
      canvas.style.width = view.w + "px";
      canvas.style.height = view.h + "px";
    };

    const build = (replayIntro = false) => {
      if (!image) return;
      const samples = sampleImage(image, view);
      {
        const L = layoutImage(image, view);
        imageBox = { left: L.left, top: L.top, w: L.drawW, h: L.drawH };
      }
      const rand = mulberry32(C.seed);
      const center = { x: view.box.x + view.box.w / 2, y: view.box.y + view.box.h / 2 };
      particles = [];
      for (const s of samples) {
        const r = rand();
        if (s.tone < 0.08) continue;                         // pure shadows stay empty
        const p = clamp(Math.pow(s.tone, 0.7) * 1.5) * C.dotDensity; // highlights → dense solid clusters
        if (r > p) continue;
        particles.push(new Particle(s, rand, center, view));
      }
      if (replayIntro) intro.clock = reduced ? C.introDuration + C.introStagger + 0.5 : 0;
      needsDraw = true;
      if (bufX.length < particles.length) {
        const n = particles.length;
        bucketOf = new Uint8Array(n);
        bufX = new Float32Array(n);
        bufY = new Float32Array(n);
        bufR = new Float32Array(n);
        bufA = new Float32Array(n);
      }
    };

    // Phones and tablets: the portrait sits below the text, so scrolling to it must not scatter it.
    const stacked = window.matchMedia("(max-width: 1023px)");

    const readScroll = () => {
      if (reduced) return;
      if (stacked.matches) { scroll.target = 0; return; }
      const range = Math.max(1, window.innerHeight * C.scrollRangeVh);
      scroll.target = clamp(window.scrollY / range);
    };

    const onMove = (e: PointerEvent) => {
      if (reduced) return;
      const rect = wrap.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      // only react while directly over the portrait image itself
      const b = imageBox;
      const inside = !!b && x >= b.left && x <= b.left + b.w && y >= b.top && y <= b.top + b.h;
      if (!inside) { pointer.active = false; return; }
      if (!pointer.active) { pointer.sx = x; pointer.sy = y; }
      pointer.x = x;
      pointer.y = y;
      pointer.active = true;
    };
    const onLeave = () => { pointer.active = false; };

    const frame = (now: number) => {
      if (!alive) return;
      const dt = Math.min((now - lastTime) / 1000, 0.05) * C.speed;
      lastTime = now;
      readScroll();

      scroll.smooth = lerp(scroll.smooth, scroll.target, damp(C.scrollSmoothing, dt));
      if (Math.abs(scroll.smooth - scroll.target) < 0.0002) scroll.smooth = scroll.target;

      const k = damp(C.pointerEase, dt);
      pointer.sx = lerp(pointer.sx, pointer.x, k);
      pointer.sy = lerp(pointer.sy, pointer.y, k);
      pointer.activeSmooth = lerp(pointer.activeSmooth, pointer.active ? 1 : 0, damp(6, dt));

      const gathered = C.introDuration + C.introStagger;
      if (!reduced) {
        const area = stacked.matches ? areaRef.current?.getBoundingClientRect() : undefined;
        if (!area) intro.clock += dt;
        else if (area.top > window.innerHeight || area.bottom < 0) intro.clock = 0.7; // off screen: wait, spread out
        else if (area.top < window.innerHeight * 0.8 || intro.clock > 0.7)
          intro.clock = Math.min(intro.clock + dt * 1.8, gathered + 0.5);           // on screen: gather, then stay
        else intro.clock = 0.7;
      }
      const ph = intro.clock % (gathered + C.holdDuration + C.outDuration + C.restDuration);
      const holding = ph > gathered && ph < gathered + C.holdDuration;
      const sp = scroll.smooth;
      const f = Math.min(dt * 60, 3);
      const pointerOn = C.pointerMode !== "off" && pointer.active && intro.clock > 0.6;
      const strength = pointerOn ? 1 - C.pointerScrollFade * sp : 0;

      const settled = holding && sp === 0 && !pointer.active && !motion;
      if (settled && !needsDraw) { raf = requestAnimationFrame(frame); return; }
      needsDraw = !settled || needsDraw;
      motion = false;
      // hoisted constants: no allocations or repeated lookups inside the per-particle loop
      const resting = holding && sp === 0;           // formed state: positions are just the home spots
      const spring = C.spring * f;
      const damping = Math.pow(C.damping, f);
      const R = C.pointerRadius, R2 = R * R;
      const force0 = C.pointerForce * strength * 2.2 * f;
      const sign = C.pointerMode === "attract" ? -1 : 1;
      const psx = pointer.sx, psy = pointer.sy;
      const n0 = particles.length;
      for (let i = 0; i < n0; i++) {
        const p = particles[i];
        let tx: number, ty: number, ta: number, ts: number;
        if (resting) { tx = p.hx; ty = p.hy; ta = p.alpha * C.dotOpacity; ts = 1; }
        else {
          p.target(intro.clock, sp, pointer.nx, pointer.ny, TMP);
          tx = TMP.x; ty = TMP.y; ta = TMP.alpha; ts = TMP.scale;
        }
        // skip all physics for dots that are at rest and untouched
        if (p.ox !== 0 || p.oy !== 0 || p.vx !== 0 || p.vy !== 0 || strength > 0.001) {
          p.vx -= p.ox * spring;
          p.vy -= p.oy * spring;
          if (strength > 0.001) {
            const dx = tx + p.ox - psx;
            const dy = ty + p.oy - psy;
            const d2 = dx * dx + dy * dy;
            if (d2 < R2) {
              const d = Math.sqrt(d2) || 0.001;
              const q = 1 - d / R;
              const force = q * q * force0 * sign / d;
              p.vx += dx * force;
              p.vy += dy * force;
            }
          }
          p.vx *= damping;
          p.vy *= damping;
          p.ox += p.vx * f;
          p.oy += p.vy * f;
          if (Math.abs(p.ox) + Math.abs(p.oy) + Math.abs(p.vx) + Math.abs(p.vy) < 0.02) { p.ox = 0; p.oy = 0; p.vx = 0; p.vy = 0; }
          else motion = true;
        }
        bufX[i] = tx + p.ox;
        bufY[i] = ty + p.oy;
        bufR[i] = p.radius * ts;
        bufA[i] = ta;
      }

      // render (transparent canvas so the site background shows through)
      ctx.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
      ctx.clearRect(0, 0, view.w, view.h);
            const n = particles.length;
      const squareOnly = C.dotShape === "square";
      for (let i = 0; i < n; i++) {
        const a = bufA[i];
        const tone = particles[i].tone;
        const hue = tone < 0.45 ? 0 : tone < 0.85 ? 1 : 2;
        bucketOf[i] = a <= 0.02 || bufR[i] < 0.05 ? 0 : hue * BUCKETS + Math.min(BUCKETS, Math.ceil(a * BUCKETS));
      }
      for (let b = 1; b <= BUCKETS * C.dotColors.length; b++) {
        ctx.fillStyle = C.dotColors[Math.floor((b - 1) / BUCKETS)];
        ctx.globalAlpha = (((b - 1) % BUCKETS) + 1) / BUCKETS;
        ctx.beginPath();
        let any = false;
        for (let i = 0; i < n; i++) {
          if (bucketOf[i] !== b) continue;
          const r = bufR[i], x = bufX[i], y = bufY[i];
          if (squareOnly || r < 0.3) ctx.rect(x - r, y - r, r * 2, r * 2);
          else { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU); }
          any = true;
        }
        if (any) ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (settled) needsDraw = false;

      raf = requestAnimationFrame(frame);
    };

    const ro = new ResizeObserver(() => {
      resize();
      clearTimeout(rebuildTimer);
      rebuildTimer = setTimeout(() => build(), 120);
    });

    resize();
    ro.observe(wrap);
    if (areaRef.current) ro.observe(areaRef.current);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onMove, { passive: true });
    window.addEventListener("pointerup", onLeave);
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("blur", onLeave);

    const img = new Image();
    img.onload = () => {
      if (!alive) return;
      image = img;
      resize();
      build(true);
      readScroll();
      scroll.smooth = scroll.target;
      lastTime = performance.now();
      raf = requestAnimationFrame(frame);
    };
    img.src = src;

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      clearTimeout(rebuildTimer);
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onMove);
      window.removeEventListener("pointerup", onLeave);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
    };
  }, [src, areaRef]);

  return (
    <div ref={wrapRef} className="pointer-events-none relative h-full w-full overflow-hidden" role="img" aria-label={label}>
      <canvas ref={canvasRef} className="absolute inset-0 block" aria-hidden />
    </div>
  );
}
