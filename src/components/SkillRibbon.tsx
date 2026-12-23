"use client";

import { useEffect, useRef } from "react";

/**
 * Curved, horizontal 3D ribbon of skill cards (concave cylinder: outer cards angle inward and sit closer
 * to the viewer, centre cards sit slightly back). Pure CSS 3D transforms driven by requestAnimationFrame –
 * no libraries. Loops seamlessly, eases to a stop on hover, and is static under prefers-reduced-motion.
 *
 * Entrance ("pop-and-expand"): when the ribbon scrolls into view every card starts as a small blurred square
 * gathered toward the centre, then pops out (slight overshoot) into its full card slot, left → right in the
 * original order. The ribbon starts gliding only after the last card has settled.
 */
export default function SkillRibbon({ names, speed = 36 }: { names: string[]; speed?: number }) {
  const stage = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const hovering = useRef(0);
  const reducedInitial = false; // inner cards start hidden; the effect reveals them (instantly for reduced motion)

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let W = 0, R = 1, cw = 160, pitch = 180, total = 1, half = 0;
    let off = 0; // px the ribbon has travelled
    let cur = 0; // current speed (eased)
    let introDone = reduce; // glide starts after the entrance finishes
    let introStarted = reduce;
    const xs: number[] = []; // each card's current x on screen (for the entrance)
    const shown: boolean[] = [];
    let raf = 0, last = 0, visible = false;

    const draw = () => {
      const limit = Math.asin(Math.min(1, (W / 2 + cw) / R)); // only cards inside the viewport arc are shown
      const n = cards.current.length;
      for (let i = 0; i < n; i++) {
        const c = cards.current[i];
        if (!c) continue;
        let s = (((i * pitch - off) % total) + total) % total; // position along the ribbon, wrapped
        if (s > half) s -= total;
        const th = s / R; // angle on the cylinder
        if (Math.abs(th) > limit) {
          shown[i] = false;
          if (c.style.visibility !== "hidden") c.style.visibility = "hidden";
          continue;
        }
        shown[i] = true;
        c.style.visibility = "visible";
        const x = R * Math.sin(th);
        xs[i] = x;
        const z = R * (1 - Math.cos(th)); // edges come toward the viewer
        c.style.transform = `translate3d(${x.toFixed(1)}px,0,${z.toFixed(1)}px) rotateY(${(-th).toFixed(4)}rad)`;
      }
    };

    const measure = () => {
      W = el.clientWidth;
      R = W * 0.78; // cylinder radius
      cw = cards.current[0]?.offsetWidth ?? 160;
      pitch = cw * 1.14;
      total = pitch * names.length;
      half = total / 2;
      el.style.perspective = `${Math.max(700, W * 0.9)}px`; // shallower depth on small screens
      draw();
    };

    const frame = (now: number) => {
      raf = 0;
      if (!visible || document.hidden) return;
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      const target = !introDone || hovering.current > 0 ? 0 : speed;
      cur += (target - cur) * (1 - Math.exp(-dt * 6)); // smooth pause / resume
      off += cur * dt;
      draw();
      raf = requestAnimationFrame(frame);
    };
    const start = () => {
      if (!raf && visible && !reduce) { last = performance.now(); raf = requestAnimationFrame(frame); }
    };

    // Entrance: compact squares → full cards, staggered left → right, using the Web Animations API
    const inners = () => Array.from(el.querySelectorAll<HTMLElement>("[data-pop]"));
    const reveal = () => inners().forEach((n) => { n.style.opacity = ""; });
    const playIntro = () => {
      if (introStarted) return;
      introStarted = true;
      draw();
      const all = inners();
      const order = all
        .map((n, i) => ({ n, i }))
        .filter(({ i }) => shown[i])
        .sort((a, b) => xs[a.i] - xs[b.i]); // left → right
      const anims: Promise<unknown>[] = [];
      order.forEach(({ n, i }, rank) => {
        const x = xs[i];
        const ch = n.offsetHeight || 112;
        const sq = ch * 0.55; // compact square size
        const sx = sq / (n.offsetWidth || 176);
        const sy = sq / ch;
        const a = n.animate(
          [
            { offset: 0, opacity: 0, filter: "blur(8px)", transform: `translate3d(${(-x * 0.9).toFixed(1)}px,0,-120px) scale(${sx.toFixed(3)},${sy.toFixed(3)})`, easing: "cubic-bezier(0.2,0.8,0.2,1)" },
            { offset: 0.15, opacity: 1, filter: "blur(7px)", transform: `translate3d(${(-x * 0.78).toFixed(1)}px,0,-90px) scale(${(sx * 1.05).toFixed(3)},${(sy * 1.05).toFixed(3)})`, easing: "cubic-bezier(0.2,0.8,0.2,1)" },
            { offset: 0.72, opacity: 1, filter: "blur(1px)", transform: `translate3d(${(x * 0.015).toFixed(1)}px,0,0) scale(1.07)`, easing: "cubic-bezier(0.3,0,0.3,1)" },
            { offset: 1, opacity: 1, filter: "blur(0px)", transform: "translate3d(0,0,0) scale(1)" },
          ],
          { duration: 850, delay: rank * 65, fill: "both" },
        );
        anims.push(a.finished.then(() => { n.style.opacity = ""; a.cancel(); }).catch(() => {}));
      });
      // cards that are off-screen at the start simply appear when they glide in
      all.forEach((n, i) => { if (!shown[i]) n.style.opacity = ""; });
      Promise.all(anims).then(() => { reveal(); introDone = true; });
      // safety: never leave the ribbon stuck if the animations were interrupted
      setTimeout(() => { reveal(); introDone = true; }, 850 + order.length * 65 + 400);
    };

    if (reduce) el.querySelectorAll<HTMLElement>("[data-pop]").forEach((n) => { n.style.opacity = ""; });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) start();
    });
    io.observe(el);
    // trigger the entrance once the ribbon is properly in view
    const introIo = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { introIo.disconnect(); playIntro(); }
    }, { threshold: 0.35 });
    if (!reduce) introIo.observe(el);
    const onVis = () => { if (!document.hidden) start(); };
    document.addEventListener("visibilitychange", onVis);

    return () => {
      ro.disconnect();
      io.disconnect();
      introIo.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [names, speed]);

  const mask = "linear-gradient(90deg, transparent 0, #000 7%, #000 93%, transparent 100%)";

  return (
    <>
      {/* screen-reader list (the ribbon itself is decorative) */}
      <ul className="sr-only">
        {names.map((n) => (
          <li key={n}>{n}</li>
        ))}
      </ul>
      <div aria-hidden className="relative h-56 overflow-hidden md:h-72" style={{ maskImage: mask, WebkitMaskImage: mask }}>
        <div ref={stage} className="absolute inset-0" style={{ transformStyle: "preserve-3d" }}>
          {names.map((n, i) => (
            <div
              key={n}
              ref={(node) => { cards.current[i] = node; }}
              onPointerEnter={() => { hovering.current += 1; }}
              onPointerLeave={() => { hovering.current = Math.max(0, hovering.current - 1); }}
              style={{ visibility: "hidden" }}
              className="group absolute left-1/2 top-1/2 -ml-14 -mt-8 h-16 w-28 md:-ml-22 md:-mt-14 md:h-28 md:w-44"
            >
              <div
                data-pop=""
                style={{ opacity: reducedInitial ? undefined : 0 }}
                className="flex h-full w-full items-center justify-center rounded-2xl border border-line-strong bg-gradient-to-b from-panel-2 to-panel px-3 text-center font-display text-base font-semibold text-fg shadow-[0_10px_30px_-12px_rgba(0,0,0,0.9)] transition-[border-color,box-shadow] duration-300 group-hover:border-accent group-hover:shadow-[0_0_28px_-4px_rgba(255,77,45,0.55)] md:text-xl"
              >
                {n}
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
