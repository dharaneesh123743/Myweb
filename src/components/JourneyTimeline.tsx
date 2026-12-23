"use client";

import { useEffect, useRef } from "react";
import type { TimelineItem } from "@/types/portfolio";
import { Reveal, SideHeading } from "./ui";

export type JourneyGroup = { kind: string; label: string; items: TimelineItem[] };

/**
 * ── TWEAK HERE ───────────────────────────────────────────────────────────────
 * Step 1 only: items start slightly outward on a spherical curve and pull
 * inward into their grid slots. No particles, rings or background effects.
 */
const TWEAK = {
  DURATION: 1100, // ms per item
  STAGGER_COL: 60, // ms per column
  STAGGER_ROW: 80, // ms per entry down a column
  PERSPECTIVE: 1200, // px
  START_Z: -260, // px – how far back items start
  SPREAD: 0.3, // 0–1 – how far outward (x/y) from the grid centre they start
  TILT_Y: 24, // deg – sideways 3D rotation (outer items tilt more)
  TILT_X: 12, // deg – vertical 3D rotation
  START_SCALE: 0.93,
  START_OPACITY: 0.25,
  START_BLUR: 5, // px – clears to 0 before the item lands
} as const;

/* ───────────── item markup (the motion is driven by the section) ───────────── */

function Fly({
  as: Tag = "li",
  g,
  i,
  className = "",
  children,
}: {
  as?: "li" | "div";
  g: number;
  i: number;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Tag data-fly="" data-g={g} data-i={i} className={`fly fly-pre ${className}`}>
      {children}
    </Tag>
  );
}

/* ───────────── section ───────────── */

export default function JourneyTimeline({ title, groups }: { title: string; groups: JourneyGroup[] }) {
  const host = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const cols = useRef<(HTMLDivElement | null)[]>([]);
  const replayRef = useRef<() => void>(() => {});

  // Choreography: plays once on scroll-in; replay() re-runs it for testing
  useEffect(() => {
    const root = grid.current;
    if (!root) return;
    const els = Array.from(root.querySelectorAll<HTMLElement>("[data-fly]"));
    const land = (el: HTMLElement) => {
      el.classList.remove("fly-pre");
      el.classList.add("is-in"); // small marker glow as it lands
    };
    const reset = () =>
      els.forEach((el) => {
        el.classList.add("fly-pre");
        el.classList.remove("is-in");
      });
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      els.forEach(land);
      replayRef.current = () => {};
      return;
    }

    let anims: Animation[] = [];
    const cancelAll = () => {
      anims.forEach((a) => a.cancel());
      anims = [];
    };
    const isFull = window.matchMedia("(min-width: 1024px)").matches;
    const finish = (el: HTMLElement, a: Animation) => {
      anims.push(a);
      a.finished.then(() => { land(el); a.cancel(); }).catch(() => {});
    };

    // Light version for phones/tablets
    const playLite = (el: HTMLElement) =>
      finish(
        el,
        el.animate(
          [
            { opacity: 0.3, filter: "blur(3px)", transform: "translate3d(0,16px,-50px) rotateX(5deg) scale(0.97)" },
            { opacity: 1, filter: "blur(0px)", transform: "translate3d(0,0,0) rotateX(0deg) scale(1)" },
          ],
          { duration: 500, easing: "cubic-bezier(0.16,1,0.3,1)", fill: "both" },
        ),
      );

    // Desktop: spherical inward pull
    const play = () => {
      const gr = root.getBoundingClientRect();
      const cx = gr.left + gr.width / 2;
      const cy = gr.top + gr.height / 2;
      const { START_Z, SPREAD, TILT_X, TILT_Y, START_SCALE, START_OPACITY, START_BLUR } = TWEAK;
      for (const el of els) {
        const r = el.getBoundingClientRect();
        const dx = r.left + r.width / 2 - cx;
        const dy = r.top + r.height / 2 - cy;
        const nx = dx / (gr.width / 2); // −1…1 across the grid
        const ny = dy / (gr.height / 2);
        const delay = Number(el.dataset.g) * TWEAK.STAGGER_COL + Number(el.dataset.i) * TWEAK.STAGGER_ROW;
        const T = (x: number, y: number, z: number, rx: number, ry: number, s: number) =>
          `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,${z.toFixed(0)}px) rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg) scale(${s})`;
        finish(
          el,
          el.animate(
            [
              // start: outward on a sphere – further out sideways, tilted away, set back
              { offset: 0, opacity: START_OPACITY, filter: `blur(${START_BLUR}px)`, transform: T(dx * SPREAD, dy * SPREAD, START_Z - Math.abs(nx) * 80, -ny * TILT_X, nx * TILT_Y, START_SCALE) },
              // mid: following the arc inward, nearly sharp
              { offset: 0.6, opacity: 0.9, filter: "blur(1px)", transform: T(dx * SPREAD * 0.25, dy * SPREAD * 0.25, START_Z * 0.25, -ny * TILT_X * 0.3, nx * TILT_Y * 0.3, 0.985) },
              // rest: plain, crisp, no transform
              { offset: 1, opacity: 1, filter: "blur(0px)", transform: T(0, 0, 0, 0, 0, 1) },
            ],
            { duration: TWEAK.DURATION, delay, easing: "cubic-bezier(0.16,1,0.3,1)", fill: "both" },
          ),
        );
      }
    };

    const io: IntersectionObserver[] = [];
    if (!isFull) {
      const lite = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (!e.isIntersecting) continue;
            lite.unobserve(e.target);
            playLite(e.target as HTMLElement);
          }
        },
        { threshold: 0.15 },
      );
      els.forEach((el) => lite.observe(el));
      io.push(lite);
    } else {
      const once = new IntersectionObserver(
        ([e]) => {
          if (!e.isIntersecting) return;
          once.disconnect();
          play(); // once: true
        },
        { threshold: 0.2 },
      );
      once.observe(root);
      io.push(once);
    }

    replayRef.current = () => {
      io.forEach((o) => o.disconnect());
      cancelAll();
      reset();
      if (isFull) requestAnimationFrame(play);
      else els.forEach((el, i) => setTimeout(() => playLite(el), i * 60));
    };

    return () => {
      io.forEach((o) => o.disconnect());
      cancelAll();
    };
  }, []);

  // Subtle vertical parallax between columns while scrolling (desktop, motion allowed)
  useEffect(() => {
    const mql = window.matchMedia("(min-width: 1024px)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const el = host.current;
    if (!el) return;
    let raf = 0;
    const apply = () => {
      raf = 0;
      const on = mql.matches && !reduce.matches;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = Math.max(-1, Math.min(1, (rect.top + rect.height / 2 - vh / 2) / vh));
      cols.current.forEach((c, i) => {
        if (c) c.style.transform = on ? `translate3d(0, ${(p * (i - 1) * 26).toFixed(1)}px, 0)` : "";
      });
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(apply); };
    apply();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={host} id="journey" className="relative mt-28 scroll-mt-24">
      <div className="grid gap-12 md:grid-cols-12">
        <Reveal className="md:col-span-3">
          <SideHeading eyebrow="Journey" title={title} />
          <button
            type="button"
            onClick={() => replayRef.current()}
            className="label mt-8 inline-flex items-center gap-2 border border-line px-3 py-2 transition-colors hover:border-accent hover:!text-accent"
          >
            <span aria-hidden>↻</span> Replay transition
          </button>
        </Reveal>

        <div
          ref={grid}
          className="grid gap-10 md:col-span-9 lg:grid-cols-3 lg:gap-8"
          style={{ perspective: `${TWEAK.PERSPECTIVE}px`, transformStyle: "preserve-3d" }}
        >
          {groups.map((g, gi) => (
            <div
              key={g.kind}
              id={`journey-${g.kind}`}
              ref={(n) => { cols.current[gi] = n; }}
              style={{ transformStyle: "preserve-3d" }}
              className="scroll-mt-24 will-change-transform"
            >
              <Fly as="div" g={gi} i={0}>
                <p className="label mb-5 !text-accent">{g.label}</p>
              </Fly>
              <ol className="space-y-0 border-l border-line" style={{ transformStyle: "preserve-3d" }}>
                {g.items.map((t, ii) => (
                  <Fly key={t.title + t.org} g={gi} i={ii + 1} className="relative pb-8 pl-6 last:pb-0">
                    <span className="fly-marker absolute -left-[4.5px] top-1.5 h-2 w-2 border border-accent bg-ink" />
                    <p className="font-mono text-[0.68rem] tracking-wider text-dim">
                      {t.date}
                      {t.location ? ` · ${t.location}` : ""}
                    </p>
                    <h3 className="mt-1.5 font-display text-lg font-semibold leading-snug">{t.title}</h3>
                    <p className="text-sm text-fg/70">{t.org}</p>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{t.description}</p>
                  </Fly>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
