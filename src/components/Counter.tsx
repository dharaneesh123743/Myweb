"use client";

import { useEffect, useRef } from "react";

type Props = { value: number; decimals: number; suffix: string };

/** Counts 0 → value on first view, timed by a Web Animation. Server HTML already holds the final value. */
export function Counter({ value, decimals, suffix }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const final = value.toFixed(decimals) + suffix;

  useEffect(() => {
    const el = ref.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    let anim: Animation | undefined;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      anim = el.animate([{ opacity: 0.3 }, { opacity: 1 }], { duration: 1200, easing: "ease-out" });
      const tick = () => {
        const p = anim!.effect?.getComputedTiming().progress;
        const done = p == null || anim!.playState === "finished";
        el.textContent = done ? final : (value * p).toFixed(decimals) + suffix;
        if (!done) frame = requestAnimationFrame(tick);
      };
      tick();
    }, { threshold: 0.5 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(frame); anim?.cancel(); el.textContent = final; };
  }, [value, decimals, suffix, final]);

  return (
    <>
      <span ref={ref} aria-hidden="true" className="tabular-nums">{final}</span>
      <span className="sr-only">{final}</span>
    </>
  );
}
