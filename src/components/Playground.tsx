"use client";

import { useEffect, useRef, useState } from "react";
import { Reveal, SectionHeader } from "./ui";

type Ball = { x: number; y: number; vx: number; vy: number; r: number };
type Debris = { x: number; y: number; vx: number; vy: number; life: number; size: number };

/**
 * "Break It If You Can" — the headline is rendered as an LED dot-matrix
 * where every lit pixel is a brick. Balls bounce around, a paddle follows
 * the pointer, and hit bricks shatter into falling debris.
 */
export default function Playground({ headline, title }: { headline: string; title: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const api = useRef<{ spawn: (x?: number, y?: number) => void; reset: () => void } | null>(null);
  const [hud, setHud] = useState({ broken: 0, total: 0, balls: 0 });

  useEffect(() => {
    const host = wrap.current!;
    const cvs = canvas.current!;
    const ctx = cvs.getContext("2d")!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let W = 0, H = 0, cell = 10, cols = 0, rows = 0, ox = 0, oy = 0;
    let grid: Uint8Array = new Uint8Array(0); // 0 = off, 1 = lit brick, 2 = broken
    let total = 0, broken = 0;
    let balls: Ball[] = [];
    let debris: Debris[] = [];
    const paddle = { x: 0, w: 120, h: 6 };
    let raf = 0;
    let running = false;
    let lastHud = 0;

    const layout = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = host.clientWidth;
      H = host.clientHeight;
      cvs.width = W * dpr;
      cvs.height = H * dpr;
      cvs.style.width = `${W}px`;
      cvs.style.height = `${H}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      paddle.w = Math.max(80, W * 0.12);
      paddle.x = W / 2;
    };

    const buildText = () => {
      // Render the text into a tiny bitmap, one pixel per LED.
      const words = headline.toUpperCase().split(/\s+/).filter(Boolean);
      let lines = [words.join(" ")];
      if (W < 900 && words.length > 1) {
        // split into two lines of roughly equal length
        let best = 1, bestDiff = Infinity;
        for (let i = 1; i < words.length; i++) {
          const diff = Math.abs(words.slice(0, i).join(" ").length - words.slice(i).join(" ").length);
          if (diff < bestDiff) { bestDiff = diff; best = i; }
        }
        lines = [words.slice(0, best).join(" "), words.slice(best).join(" ")];
      }
      const longest = Math.max(...lines.map((l) => l.length));
      // ~9 LEDs per character keeps glyphs legible at any width
      cell = Math.max(5, Math.min(12, Math.floor(W / (longest * 9))));
      cols = Math.floor(W / cell);
      rows = Math.floor((H * 0.62) / cell);
      const off = document.createElement("canvas");
      off.width = cols;
      off.height = rows;
      const o = off.getContext("2d", { willReadFrequently: true })!;
      const lineH = Math.floor(rows / lines.length);
      let fontSize = lineH * 0.95;
      o.font = `900 ${fontSize}px Arial, Helvetica, sans-serif`;
      const widest = Math.max(...lines.map((l) => o.measureText(l).width));
      if (widest > cols * 0.92) fontSize *= (cols * 0.92) / widest;
      o.font = `900 ${Math.floor(fontSize)}px Arial, Helvetica, sans-serif`;
      o.fillStyle = "#fff";
      o.textAlign = "center";
      o.textBaseline = "middle";
      lines.forEach((l, i) => o.fillText(l, cols / 2, lineH * i + lineH / 2 + 1));
      const data = o.getImageData(0, 0, cols, rows).data;
      grid = new Uint8Array(cols * rows);
      total = 0;
      broken = 0;
      for (let i = 0; i < cols * rows; i++) {
        if (data[i * 4 + 3] > 110) {
          grid[i] = 1;
          total++;
        }
      }
      ox = (W - cols * cell) / 2;
      oy = Math.max(16, H * 0.06);
    };

    const spawn = (x?: number, y?: number) => {
      if (balls.length >= 12) balls.shift();
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.2;
      const speed = Math.max(5, W / 170);
      balls.push({
        x: x ?? W / 2,
        y: y ?? H - 40,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        r: 6,
      });
      if (!running) loop();
    };

    const reset = () => {
      balls = [];
      debris = [];
      buildText();
      spawn();
    };

    const cellAt = (x: number, y: number) => {
      const c = Math.floor((x - ox) / cell);
      const r = Math.floor((y - oy) / cell);
      if (c < 0 || r < 0 || c >= cols || r >= rows) return -1;
      return r * cols + c;
    };

    const breakCell = (idx: number) => {
      grid[idx] = 2;
      broken++;
      const c = idx % cols, r = Math.floor(idx / cols);
      const cx = ox + c * cell + cell / 2, cy = oy + r * cell + cell / 2;
      for (let k = 0; k < 3; k++)
        debris.push({ x: cx, y: cy, vx: (Math.random() - 0.5) * 4, vy: -Math.random() * 3, life: 1, size: cell * 0.35 });
    };

    const step = () => {
      for (let bi = balls.length - 1; bi >= 0; bi--) {
        const b = balls[bi];
        // sub-step to avoid tunnelling through bricks
        const n = Math.ceil(Math.max(Math.abs(b.vx), Math.abs(b.vy)) / (cell * 0.5));
        for (let s = 0; s < n; s++) {
          b.x += b.vx / n;
          let idx = cellAt(b.x, b.y);
          if (idx >= 0 && grid[idx] === 1) {
            breakCell(idx);
            b.vx *= -1;
            b.x += b.vx / n;
          }
          b.y += b.vy / n;
          idx = cellAt(b.x, b.y);
          if (idx >= 0 && grid[idx] === 1) {
            breakCell(idx);
            b.vy *= -1;
            b.y += b.vy / n;
          }
        }
        if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx); }
        if (b.x > W - b.r) { b.x = W - b.r; b.vx = -Math.abs(b.vx); }
        if (b.y < b.r) { b.y = b.r; b.vy = Math.abs(b.vy); }
        // paddle
        const py = H - 22;
        if (b.vy > 0 && b.y + b.r >= py && b.y + b.r <= py + 14 && Math.abs(b.x - paddle.x) < paddle.w / 2 + b.r) {
          const hit = (b.x - paddle.x) / (paddle.w / 2); // -1..1
          const speed = Math.hypot(b.vx, b.vy);
          const ang = -Math.PI / 2 + hit * 1.05;
          b.vx = Math.cos(ang) * speed;
          b.vy = Math.sin(ang) * speed;
          b.y = py - b.r;
        }
        if (b.y > H + 30) balls.splice(bi, 1);
      }
      for (let i = debris.length - 1; i >= 0; i--) {
        const d = debris[i];
        d.vy += 0.25;
        d.x += d.vx;
        d.y += d.vy;
        d.life -= 0.012;
        if (d.life <= 0 || d.y > H) debris.splice(i, 1);
      }
    };

    const draw = () => {
      ctx.fillStyle = "#070707";
      ctx.fillRect(0, 0, W, H);
      const rad = cell * 0.36;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const v = grid[r * cols + c];
          const x = ox + c * cell + cell / 2, y = oy + r * cell + cell / 2;
          ctx.beginPath();
          ctx.arc(x, y, v === 1 ? rad : rad * 0.55, 0, Math.PI * 2);
          ctx.fillStyle = v === 1 ? "#f2f2f2" : v === 2 ? "rgba(255,77,45,.18)" : "rgba(255,255,255,.06)";
          ctx.fill();
        }
      }
      for (const d of debris) {
        ctx.fillStyle = `rgba(255,77,45,${d.life})`;
        ctx.fillRect(d.x - d.size / 2, d.y - d.size / 2, d.size, d.size);
      }
      // paddle
      ctx.fillStyle = "#ff4d2d";
      ctx.fillRect(paddle.x - paddle.w / 2, H - 22, paddle.w, paddle.h);
      // balls
      for (const b of balls) {
        const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r * 3);
        g.addColorStop(0, "rgba(255,77,45,.55)");
        g.addColorStop(1, "rgba(255,77,45,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r * 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fff";
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
      }
      if (total > 0 && broken === total) {
        ctx.fillStyle = "#ff4d2d";
        ctx.font = "700 14px ui-monospace, Menlo, monospace";
        ctx.textAlign = "center";
        ctx.fillText("YOU BROKE IT. HIT RESET TO REBUILD.", W / 2, H - 50);
      }
    };

    const loop = () => {
      running = true;
      step();
      draw();
      const now = performance.now();
      if (now - lastHud > 150) {
        lastHud = now;
        setHud({ broken, total, balls: balls.length });
      }
      if (balls.length || debris.length) raf = requestAnimationFrame(loop);
      else {
        running = false;
        setHud({ broken, total, balls: 0 });
      }
    };

    const onMove = (e: PointerEvent) => {
      const r = cvs.getBoundingClientRect();
      paddle.x = Math.min(W - paddle.w / 2, Math.max(paddle.w / 2, e.clientX - r.left));
      if (!running) draw();
    };
    const onDown = (e: PointerEvent) => {
      const r = cvs.getBoundingClientRect();
      spawn(e.clientX - r.left, Math.min(e.clientY - r.top, H - 40));
    };

    layout();
    buildText();
    draw();
    setHud({ broken, total, balls: 0 });
    api.current = { spawn: () => spawn(), reset };

    // auto-start the first ball when the section scrolls into view
    let started = false;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !started && !reduced) {
          started = true;
          spawn();
        }
        if (!e.isIntersecting) {
          cancelAnimationFrame(raf);
          running = false;
        } else if (!running && (balls.length || debris.length)) loop();
      },
      { threshold: 0.35 },
    );
    io.observe(host);

    let lastW = W;
    const ro = new ResizeObserver(() => {
      if (Math.abs(host.clientWidth - lastW) < 2) return;
      lastW = host.clientWidth;
      layout();
      buildText();
      balls = [];
      debris = [];
      draw();
    });
    ro.observe(host);

    cvs.addEventListener("pointermove", onMove);
    cvs.addEventListener("pointerdown", onDown);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      cvs.removeEventListener("pointermove", onMove);
      cvs.removeEventListener("pointerdown", onDown);
    };
  }, [headline]);

  const pct = hud.total ? Math.round((hud.broken / hud.total) * 100) : 0;

  return (
    <section id="play" className="relative border-t border-line bg-panel/40 py-28 md:py-40">
      <div className="mx-auto max-w-[1400px] px-5 md:px-10">
        <SectionHeader index="04" label="Playground" title={title} aside="Interactive" />

        <Reveal>
          <div className="border border-line-strong bg-ink">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line px-4 py-3 md:px-6">
              <div className="flex items-center gap-6 font-mono text-[0.7rem] tracking-widest text-muted">
                <span className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-accent animate-pulse-dot" /> LIVE
                </span>
                <span>
                  BROKEN <span className="text-fg tabular-nums">{hud.broken}</span>/<span className="tabular-nums">{hud.total}</span>
                </span>
                <span className="hidden sm:inline">
                  INTEGRITY <span className="text-fg tabular-nums">{100 - pct}%</span>
                </span>
                <span>
                  BALLS <span className="text-fg tabular-nums">{hud.balls}</span>
                </span>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => api.current?.spawn()}
                  className="border border-accent bg-accent px-4 py-2 font-mono text-[0.7rem] font-semibold tracking-widest text-black transition-colors hover:bg-transparent hover:text-accent"
                >
                  + SPAWN BALL
                </button>
                <button
                  onClick={() => api.current?.reset()}
                  className="border border-line-strong px-4 py-2 font-mono text-[0.7rem] tracking-widest text-fg transition-colors hover:border-fg"
                >
                  ↺ RESET
                </button>
              </div>
            </div>
            <div ref={wrap} className="relative h-[360px] cursor-crosshair touch-none md:h-[460px]">
              <canvas ref={canvas} className="absolute inset-0" aria-label={`Interactive dot-matrix game spelling ${headline}`} />
            </div>
            <p className="border-t border-line px-4 py-3 font-mono text-[0.68rem] tracking-wider text-dim md:px-6">
              Move to steer the paddle · click anywhere to drop a ball · the headline is built from {hud.total} breakable LEDs
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
