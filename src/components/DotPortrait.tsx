"use client";

import { useEffect, useRef } from "react";

type Dot = { x: number; y: number; ox: number; oy: number; vx: number; vy: number; r: number; a: number };

/**
 * Renders any image (jpg/png/svg/webp from /public) as an interactive
 * dot-matrix: brightness → dot size. Dots scatter away from the cursor
 * and spring back. Works with any portrait you drop into /public/images/portrait.
 */
export default function DotPortrait({
  src,
  alt,
  gap = 7,
  subtle = false,
}: {
  src: string;
  alt: string;
  gap?: number;
  /** Faint halftone overlay (used on top of a real photo); dots light up when disturbed. */
  subtle?: boolean;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const host = wrap.current!;
    const cvs = canvas.current!;
    const ctx = cvs.getContext("2d")!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let dots: Dot[] = [];
    let raf = 0;
    let w = 0;
    let h = 0;
    const mouse = { x: -9999, y: -9999, active: false };
    const img = new Image();
    img.decoding = "async";

    const build = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = host.clientWidth;
      h = host.clientHeight;
      cvs.width = w * dpr;
      cvs.height = h * dpr;
      cvs.style.width = `${w}px`;
      cvs.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!img.complete || !img.naturalWidth) return;

      // fit image ("contain", anchored to bottom)
      const scale = Math.min(w / img.naturalWidth, h / img.naturalHeight);
      const iw = img.naturalWidth * scale;
      const ih = img.naturalHeight * scale;
      const ix = (w - iw) / 2;
      const iy = h - ih;

      const off = document.createElement("canvas");
      off.width = Math.ceil(w);
      off.height = Math.ceil(h);
      const octx = off.getContext("2d", { willReadFrequently: true })!;
      octx.drawImage(img, ix, iy, iw, ih);
      const data = octx.getImageData(0, 0, off.width, off.height).data;

      const step = w < 500 ? gap - 1 : gap;
      dots = [];
      for (let y = step / 2; y < h; y += step) {
        for (let x = step / 2; x < w; x += step) {
          const i = (Math.floor(y) * off.width + Math.floor(x)) * 4;
          const alpha = data[i + 3] / 255;
          const lum = ((0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) / 255) * alpha;
          if (lum < 0.08) continue;
          dots.push({ x, y, ox: x, oy: y, vx: 0, vy: 0, r: Math.max(0.6, lum * step * 0.52), a: 0.25 + lum * 0.75 });
        }
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const R = 110;
      for (const d of dots) {
        if (!reduced) {
          const dx = d.x - mouse.x;
          const dy = d.y - mouse.y;
          const dist2 = dx * dx + dy * dy;
          if (mouse.active && dist2 < R * R) {
            const dist = Math.sqrt(dist2) || 1;
            const f = (1 - dist / R) * 2.2;
            d.vx += (dx / dist) * f;
            d.vy += (dy / dist) * f;
          }
          d.vx += (d.ox - d.x) * 0.06;
          d.vy += (d.oy - d.y) * 0.06;
          d.vx *= 0.82;
          d.vy *= 0.82;
          d.x += d.vx;
          d.y += d.vy;
        }
        const disp = Math.abs(d.x - d.ox) + Math.abs(d.y - d.oy);
        // Over a real photo, resting dots are invisible; only dots pushed by the cursor show up.
        if (subtle && disp <= 1.5) continue;
        ctx.fillStyle = disp > 3 ? `rgba(255,77,45,${Math.min(1, d.a + 0.2)})` : `rgba(240,240,240,${d.a})`;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!reduced) raf = requestAnimationFrame(draw);
    };

    const onMove = (e: PointerEvent) => {
      const r = cvs.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
      mouse.active = true;
    };
    const onLeave = () => {
      mouse.active = false;
      mouse.x = mouse.y = -9999;
    };

    img.onload = () => {
      build();
      cancelAnimationFrame(raf);
      draw();
    };
    img.src = src;

    const ro = new ResizeObserver(() => {
      build();
      if (reduced) draw();
    });
    ro.observe(host);
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);

    // pause when off-screen
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting && !reduced) raf = requestAnimationFrame(draw);
    });
    io.observe(host);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
    };
  }, [src, gap, subtle]);

  return (
    <div ref={wrap} className="relative h-full w-full">
      <canvas
        ref={canvas}
        role={alt ? "img" : undefined}
        aria-label={alt || undefined}
        aria-hidden={alt ? undefined : true}
        className="absolute inset-0"
      />
    </div>
  );
}
