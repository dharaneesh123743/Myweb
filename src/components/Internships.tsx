"use client";

import { useEffect, useRef, type PointerEvent } from "react";
import { internships } from "@/data/portfolio";

const depth = (z: number) => ({ transform: `translateZ(${z}px)` });

function tilt(e: PointerEvent<HTMLElement>) {
  if (e.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const el = e.currentTarget;
  const box = el.parentElement!.getBoundingClientRect();
  const x = (e.clientX - box.left) / box.width - 0.5;
  const y = (e.clientY - box.top) / box.height - 0.5;
  el.style.transform = `rotateX(${-y * 14}deg) rotateY(${x * 18}deg)`;
}

/** The two internships as floating 3D panels that lean towards the pointer. */
export function Internships() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const floats = [...ref.current!.querySelectorAll<HTMLElement>("[data-float]")].map((el, i) => {
      const side = i % 2 ? -1 : 1;
      return el.animate(
        [
          { transform: `rotateY(${side * 7}deg) rotateX(3deg) translateY(0)` },
          { transform: `rotateY(${side * -3}deg) rotateX(-2deg) translateY(-12px)` },
        ],
        { duration: 4200, delay: i * -2100, direction: "alternate", iterations: Infinity, easing: "ease-in-out" },
      );
    });
    return () => floats.forEach((a) => a.cancel());
  }, []);

  return (
    <div ref={ref}>
      <h3 className="label mb-8 !text-lime md:text-center">Internships</h3>
      <ul className="grid gap-8 md:grid-cols-2">
        {internships.map((e, i) => (
          <li key={e.title} className="[perspective:1000px]">
            <div data-float className="h-full [transform-style:preserve-3d]">
              <article
                onPointerMove={tilt}
                onPointerLeave={(ev) => (ev.currentTarget.style.transform = "")}
                className="relative h-full rounded-3xl border border-lime/50 bg-gradient-to-br from-lime/15 via-card to-card p-7 shadow-[0_30px_70px_-30px_rgba(230,183,148,0.45)] transition-transform duration-200 ease-out [transform-style:preserve-3d] sm:p-9"
              >
                <span aria-hidden style={depth(25)} className="display absolute right-7 top-6 text-7xl text-lime/20">0{i + 1}</span>
                <p style={depth(55)} className="inline-block rounded-full bg-lime px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-ink">
                  {e.when}
                </p>
                <h4 style={depth(45)} className="display mt-10 text-2xl sm:text-3xl">{e.title}</h4>
                <p style={depth(30)} className="mt-3 text-lg font-semibold text-lime">{e.org}</p>
                <p style={depth(18)} className="mt-4 text-sm text-mute">{e.detail}</p>
              </article>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
