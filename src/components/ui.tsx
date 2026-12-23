"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Fades/slides children in when they scroll into view. */
export function Reveal({
  children,
  className = "",
  delay = 0,
  as: Tag = "div",
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  as?: "div" | "li" | "article" | "section";
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add("is-visible");
          io.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    <Tag ref={ref as any} className={`reveal ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </Tag>
  );
}

/** Numbered section header: "(02) ABOUT ──────── subtitle" */
export function SectionHeader({
  index,
  label,
  title,
  aside,
  solid = false,
}: {
  index: string;
  label: string;
  title: ReactNode;
  aside?: ReactNode;
  solid?: boolean;
}) {
  return (
    <Reveal className="mb-14 md:mb-20">
      <div className="mb-6 flex items-center gap-4">
        <span className="label text-accent">({index})</span>
        <span className="label">{label}</span>
        <span className="h-px flex-1 bg-line" />
        {aside && <span className="label hidden md:inline">{aside}</span>}
      </div>
      <h2 className={`text-metal ${solid ? "text-solid-white" : ""} font-display text-5xl font-black leading-[1.05] tracking-tight md:text-7xl lg:text-8xl`}>
        {title}
      </h2>
    </Reveal>
  );
}

/** Large side heading: small uppercase eyebrow + big display title. */
export function SideHeading({ eyebrow, title }: { eyebrow: string; title: ReactNode }) {
  return (
    <div style={{ containerType: "inline-size" }}>
      <p className="label mb-5 !text-accent">{eyebrow}</p>
      <h3
        className="text-metal font-display font-black leading-[1.08] tracking-tight"
        style={{
          fontSize: "clamp(2.1rem, 16.5cqw, 5.4rem)",
          wordBreak: "normal",
          overflowWrap: "normal",
          hyphens: "none",
          textWrap: "balance",
        }}
      >
        {title}
      </h3>
    </div>
  );
}

export function Pill({ children, active = false }: { children: ReactNode; active?: boolean }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 font-mono text-[0.72rem] tracking-wide transition-colors ${
        active
          ? "border-accent/60 bg-accent/10 text-accent"
          : "border-line-strong bg-panel-2/60 text-fg/80 hover:border-fg/40 hover:text-fg"
      }`}
    >
      {children}
    </span>
  );
}

export function Arrow({ className = "" }: { className?: string }) {
  return (
    <span aria-hidden className={`inline-block transition-transform duration-300 ${className}`}>
      ↗
    </span>
  );
}
