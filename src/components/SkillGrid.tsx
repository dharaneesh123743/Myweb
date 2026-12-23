"use client";

import { useEffect, useRef } from "react";
import type { SkillCategory } from "@/types/portfolio";
import { Pill } from "./ui";

/**
 * Tech stack: categories 01–06 form a balanced 2-column card grid (3 rows); the last category is a full-width strip beneath it. On entry the cards start as a small row of compact squares at the
 * top-centre of the grid (tilted in 3D), then pop out in order into their grid slots (row by row,
 * left → right). Web Animations API + CSS 3D only. When finished every card is flat, in original order,
 * with no leftover transform/filter. Reduced motion: rendered directly in the final grid.
 */
export default function SkillGrid({ categories }: { categories: SkillCategory[] }) {
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const root = list.current;
    if (!root) return;
    const cards = Array.from(root.querySelectorAll<HTMLElement>("[data-card]"));
    const show = (el: HTMLElement) => { el.style.opacity = ""; };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      cards.forEach(show);
      return;
    }

    const anims: Animation[] = [];
    const ios: IntersectionObserver[] = [];
    const track = (el: HTMLElement, a: Animation) => {
      anims.push(a);
      a.finished.then(() => { show(el); a.cancel(); }).catch(() => {});
    };

    // light fade-up for cards that are still below the fold when the section triggers
    const lite = (el: HTMLElement) =>
      track(
        el,
        el.animate(
          [
            { opacity: 0, filter: "blur(4px)", transform: "translate3d(0,18px,-40px) rotateX(8deg) scale(0.96)" },
            { opacity: 1, filter: "blur(0px)", transform: "translate3d(0,0,0) rotateX(0deg) scale(1)" },
          ],
          { duration: 500, easing: "cubic-bezier(0.16,1,0.3,1)", fill: "both" },
        ),
      );

    const play = () => {
      const gr = root.getBoundingClientRect();
      const vh = window.innerHeight;
      const intro: HTMLElement[] = [];
      for (const c of cards) {
        const r = c.getBoundingClientRect();
        if (r.bottom <= 0) show(c); // already scrolled past
        else if (r.top < vh * 0.98) intro.push(c); // on screen now → full entrance
        else {
          const io = new IntersectionObserver(([e]) => {
            if (e.isIntersecting) { io.disconnect(); lite(c); }
          }, { threshold: 0.2 });
          io.observe(c);
          ios.push(io);
        }
      }

      const m = intro.length;
      const ax = gr.left + gr.width / 2; // compact row sits at the top-centre of the grid
      const ay = Math.max(gr.top, 0) + 28;
      const pitch = Math.min(20, gr.width / (m + 2));
      intro.forEach((c, k) => {
        const r = c.getBoundingClientRect(); // natural (final) slot
        const dx = ax + (k - (m - 1) / 2) * pitch - (r.left + r.width / 2);
        const dy = ay - (r.top + r.height / 2);
        const sq = 44; // compact square size
        const sx = (sq / r.width).toFixed(3);
        const sy = (sq / r.height).toFixed(3);
        const T = (x: number, y: number, z: number, rx: number, s: string) =>
          `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,${z}px) rotateX(${rx}deg) scale(${s})`;
        track(
          c,
          c.animate(
            [
              { offset: 0, opacity: 0, filter: "blur(8px)", transform: T(dx, dy, -160, 30, `${sx},${sy}`), easing: "cubic-bezier(0.2,0.8,0.2,1)" },
              { offset: 0.14, opacity: 1, filter: "blur(7px)", transform: T(dx * 0.9, dy * 0.9, -130, 26, `${sx},${sy}`), easing: "cubic-bezier(0.2,0.8,0.2,1)" },
              { offset: 0.72, opacity: 1, filter: "blur(1px)", transform: T(dx * -0.01, dy * -0.01, 0, -2, "1.04"), easing: "cubic-bezier(0.3,0,0.3,1)" },
              { offset: 1, opacity: 1, filter: "blur(0px)", transform: T(0, 0, 0, 0, "1") },
            ],
            { duration: 800, delay: Math.min(k * 32, 900), fill: "both" },
          ),
        );
      });
    };

    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        play();
      },
      { rootMargin: "0px 0px -20% 0px" },
    );
    io.observe(root);
    ios.push(io);

    return () => {
      ios.forEach((o) => o.disconnect());
      anims.forEach((a) => a.cancel());
      cards.forEach(show);
    };
  }, [categories]);

  return (
    <ul
      ref={list}
      className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2"
      style={{ perspective: "1200px" }}
    >
      {categories.map((c, i) => {
        const strip = i === categories.length - 1 && categories.length > 1 && (categories.length - 1) % 2 === 0;
        return (
          <li
            key={c.name}
            data-card=""
            style={{ opacity: 0 }}
            className={`group flex h-full rounded-xl border border-line-strong bg-panel p-6 transition-[border-color,box-shadow] duration-300 hover:border-accent hover:shadow-[0_0_28px_-6px_rgba(255,77,45,0.45)] ${
              strip ? "flex-col gap-5 sm:col-span-2 sm:flex-row sm:items-center sm:gap-10" : "flex-col"
            }`}
          >
            {strip ? (
              <div className="flex shrink-0 items-baseline gap-4 sm:w-56">
                <span className="font-mono text-[0.7rem] leading-none text-accent/80 transition-colors group-hover:text-accent">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="font-display text-xl font-semibold leading-tight">{c.name}</h3>
              </div>
            ) : (
              <div className="flex items-start justify-between gap-4">
                <h3 className="font-display text-xl font-semibold leading-tight">{c.name}</h3>
                <span className="pt-1 font-mono text-[0.65rem] leading-none text-accent/80 transition-colors group-hover:text-accent">
                  {String(i + 1).padStart(2, "0")}
                </span>
              </div>
            )}
            <div className={`flex flex-wrap gap-2 [&>*]:whitespace-nowrap ${strip ? "" : "mt-auto pt-6"}`}>
              {c.skills.map((s) => (
                <Pill key={s}>{s}</Pill>
              ))}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
