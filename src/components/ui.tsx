"use client";

import { useEffect, useRef, type ReactNode } from "react";

export function Mark({ className = "size-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#c8f53b" />
      <path d="M8 21c5 0 5-10 10-10h6M8 11c5 0 5 10 10 10h6" fill="none" stroke="#070807" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}

/** Fades content up on first view. Content stays visible without JS or with reduced motion. */
export function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < innerHeight) return;
    const anim = el.animate(
      [{ opacity: 0, transform: "translateY(24px)" }, { opacity: 1, transform: "none" }],
      { duration: 650, easing: "cubic-bezier(.2,.7,.2,1)", fill: "both" },
    );
    anim.pause();
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { anim.play(); io.disconnect(); }
    }, { threshold: 0.08 });
    io.observe(el);
    return () => { io.disconnect(); anim.cancel(); };
  }, []);
  return <div ref={ref} className={className}>{children}</div>;
}

export function SectionHead({ eyebrow, title, children }: { eyebrow: string; title: string; children?: ReactNode }) {
  return (
    <Reveal className="mb-10 max-w-2xl">
      <p className="label mb-4">{eyebrow}</p>
      <h2 className="display text-4xl sm:text-5xl">{title}</h2>
      {children && <p className="mt-4 text-mute">{children}</p>}
    </Reveal>
  );
}
