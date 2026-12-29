"use client";

import { useEffect, useRef } from "react";

export const ribbons = [
  { color: "230,183,148", y: 0.42, amp: 0.2, speed: 0.55, freq: 1.1, phase: 0 },
  { color: "255,226,203", y: 0.55, amp: 0.24, speed: -0.4, freq: 0.85, phase: 2 },
  { color: "242,203,173", y: 0.62, amp: 0.15, speed: 0.3, freq: 1.5, phase: 4 },
];

export function RibbonCanvas({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let w = 0, h = 0, frame = 0, visible = false;

    const draw = (time: number) => {
      const t = time / 1000;
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      for (const r of ribbons) {
        for (let strand = 0; strand < 14; strand++) {
          ctx.beginPath();
          for (let x = 0; x <= w + 12; x += 12) {
            const u = x / w;
            const y =
              h * r.y +
              Math.sin(u * Math.PI * 2 * r.freq + t * r.speed + r.phase + strand * 0.07) * h * r.amp +
              (strand - 7) * 3.2 * Math.sin(u * Math.PI + t * 0.25 + r.phase);
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = `rgba(${r.color},${0.04 + (strand % 7 === 0 ? 0.22 : 0.07)})`;
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }
      }
    };
    const loop = (time: number) => { draw(time); frame = requestAnimationFrame(loop); };
    const sync = () => {
      cancelAnimationFrame(frame);
      if (reduced.matches) draw(0);
      else if (visible) frame = requestAnimationFrame(loop);
    };
    const resize = new ResizeObserver(() => {
      const dpr = Math.min(devicePixelRatio, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(reduced.matches ? 0 : performance.now());
    });
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); });
    resize.observe(canvas);
    io.observe(canvas);
    reduced.addEventListener("change", sync);
    return () => { cancelAnimationFrame(frame); resize.disconnect(); io.disconnect(); reduced.removeEventListener("change", sync); };
  }, []);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
