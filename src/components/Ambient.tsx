"use client";
import { useEffect, useRef } from "react";
export default function Ambient() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!, x = c.getContext("2d")!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, raf = 0, dots: number[][] = [];
    const size = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = c.clientWidth; h = c.clientHeight;
      c.width = w * dpr; c.height = h * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0);
      let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
      dots = Array.from({ length: Math.min(1100, Math.round((w * h) / 1000)) }, () => [r() * w, r() * h, 0.6 + r() * 1.2, 0.12 + r() * 0.43, r() * 6.28]);
    };
    const draw = (t: number) => {
      x.clearRect(0, 0, w, h); x.fillStyle = "#e6b794";
      for (const [a, b, rad, al, ph] of dots) {
        x.globalAlpha = al * (a < w / 2 && b > 90 && b < 540 ? 0.35 : 1);
        x.beginPath(); x.arc(a + Math.sin(t / 1300 + ph) * 14, b + Math.cos(t / 1500 + ph * 2) * 11, rad, 0, 6.2832); x.fill();
      }
      if (!still) raf = requestAnimationFrame(draw);
    };
    const ro = new ResizeObserver(() => { cancelAnimationFrame(raf); size(); draw(performance.now()); });
    ro.observe(c);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, []);
  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />;
}
