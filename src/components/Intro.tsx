"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const DURATION = 2600; // ms before the intro starts leaving
const EXIT = 900; // ms fade-out

/**
 * Full-screen preloader: a glowing orb blooms, the brand/name letters
 * resolve in, a counter runs to 100, then the curtain lifts.
 * Skippable with the button, Esc, Enter or Space. Shown once per tab session.
 */
export default function Intro({ brand, name }: { brand: string; name: string }) {
  // Rendered as "playing" on the server so the page never flashes before the intro.
  const [phase, setPhase] = useState<"playing" | "leaving" | "done">("playing");
  const [count, setCount] = useState(0);
  const raf = useRef<number>(0);
  const shouldPlay = useRef<boolean | null>(null);

  const finish = useCallback(() => {
    setPhase((p) => (p === "playing" ? "leaving" : p));
  }, []);

  useEffect(() => {
    if (shouldPlay.current === null) {
      const seen = sessionStorage.getItem("intro-seen");
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      shouldPlay.current = !seen && !reduced;
      sessionStorage.setItem("intro-seen", "1");
    }
    if (!shouldPlay.current) {
      setPhase("done");
      return;
    }
    document.documentElement.style.overflow = "hidden";

    const start = performance.now();
    const tick = (t: number) => {
      const k = Math.min(1, (t - start) / DURATION);
      const eased = 1 - Math.pow(1 - k, 3);
      setCount(Math.round(eased * 100));
      if (k < 1) raf.current = requestAnimationFrame(tick);
      else finish();
    };
    raf.current = requestAnimationFrame(tick);

    const onKey = (e: KeyboardEvent) => {
      if (["Escape", "Enter", " "].includes(e.key)) finish();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(raf.current);
      window.removeEventListener("keydown", onKey);
    };
  }, [finish]);

  useEffect(() => {
    if (phase !== "leaving") return;
    cancelAnimationFrame(raf.current);
    setCount(100);
    const t = setTimeout(() => {
      setPhase("done");
      document.documentElement.style.overflow = "";
    }, EXIT);
    return () => clearTimeout(t);
  }, [phase]);

  if (phase === "done") return null;

  const letters = name.toUpperCase().split("");

  return (
    <div
      id="intro"
      role="dialog"
      aria-label="Intro"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-ink"
      style={{
        transition: `opacity ${EXIT}ms ease, transform ${EXIT}ms cubic-bezier(.7,0,.2,1)`,
        opacity: phase === "leaving" ? 0 : 1,
        transform: phase === "leaving" ? "translateY(-4%)" : "none",
      }}
    >
      <noscript>
        <style>{"#intro{display:none!important}"}</style>
      </noscript>
      <div className="bg-grid absolute inset-0 opacity-60" />

      {/* glowing orb */}
      <div
        aria-hidden
        className="absolute h-[60vmin] w-[60vmin] rounded-full"
        style={{
          background:
            "radial-gradient(circle at 50% 50%, rgba(255,255,255,.95) 0%, rgba(255,220,210,.55) 8%, rgba(255,77,45,.35) 22%, rgba(255,77,45,.08) 45%, transparent 70%)",
          filter: "blur(6px)",
          animation: "orb-breathe 2.2s cubic-bezier(.2,.7,.2,1) both",
        }}
      />
      <div
        aria-hidden
        className="absolute h-px w-[70vw] max-w-3xl overflow-hidden bg-line"
        style={{ top: "calc(50% + 15vmin)" }}
      >
        <div className="h-full w-1/3 bg-gradient-to-r from-transparent via-accent to-transparent" style={{ animation: "sweep 1.4s ease-in-out infinite" }} />
      </div>

      <div className="relative z-10 text-center">
        <div className="mb-5 font-mono text-xs tracking-[0.5em] text-muted" style={{ animation: "fade-up .8s .2s both" }}>
          {brand} — PORTFOLIO
        </div>
        <h1 className="text-metal font-display text-[11vw] font-black leading-none tracking-tight md:text-[7vw]">
          {letters.map((ch, i) => (
            <span
              key={i}
              className="inline-block"
              style={{ animation: `letter-in .9s cubic-bezier(.2,.7,.2,1) ${300 + i * 55}ms both` }}
            >
              {ch === " " ? " " : ch}
            </span>
          ))}
        </h1>
      </div>

      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-6 md:p-10">
        <span className="font-mono text-xs text-muted">LOADING EXPERIENCE</span>
        <span className="text-metal font-display text-6xl font-bold tabular-nums md:text-8xl">
          {String(count).padStart(3, "0")}
        </span>
        <button
          onClick={finish}
          className="font-mono text-xs tracking-widest text-fg/70 underline-offset-4 transition-colors hover:text-accent hover:underline"
        >
          SKIP →
        </button>
      </div>
    </div>
  );
}
