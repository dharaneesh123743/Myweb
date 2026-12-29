"use client";

import { useEffect, useRef } from "react";
import { education, leadership } from "@/data/portfolio";
import { Internships } from "./Internships";

// Newest first.
const entries = [
  { ...education[0], kind: "Education" },
  { ...leadership[0], kind: "Leadership" },
  { ...leadership[1], kind: "Leadership" },
  { ...leadership[2], kind: "Volunteering" },
  { ...education[1], kind: "Education" },
];

export function CaseStudies() {
  const list = useRef<HTMLOListElement>(null);
  const fill = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = list.current!;
    const items = [...root.querySelectorAll<HTMLElement>("li")];
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

    // The line fills, and each dot lights, as the reading point passes it.
    const update = () => {
      const box = root.getBoundingClientRect();
      const mark = still ? box.bottom : innerHeight * 0.7;
      const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
      const reach = atEnd ? box.height : Math.max(0, Math.min(box.height, mark - box.top));
      fill.current!.style.height = `${reach}px`;
      items.forEach((li) => li.toggleAttribute("data-on", li.offsetTop + 8 <= reach));
    };
    update();
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);

    // Each entry swings in from its own side.
    const anims: Animation[] = [];
    const io = new IntersectionObserver((seen) => {
      for (const s of seen) {
        if (!s.isIntersecting) continue;
        io.unobserve(s.target);
        const card = s.target.firstElementChild as HTMLElement;
        const side = items.indexOf(s.target as HTMLElement) % 2 ? 1 : -1;
        card.style.opacity = "";
        anims.push(card.animate(
          [
            { opacity: 0, transform: `perspective(900px) translateX(${side * 40}px) rotateY(${side * -35}deg)` },
            { opacity: 1, transform: "perspective(900px) translateX(0) rotateY(0deg)" },
          ],
          { duration: 800, easing: "cubic-bezier(.16,1,.3,1)" },
        ));
      }
    }, { threshold: 0.3 });
    if (!still) {
      for (const li of items) {
        if (li.getBoundingClientRect().top < innerHeight) continue;
        (li.firstElementChild as HTMLElement).style.opacity = "0";
        io.observe(li);
      }
    }

    return () => {
      removeEventListener("scroll", update);
      removeEventListener("resize", update);
      io.disconnect();
      anims.forEach((a) => a.cancel());
    };
  }, []);

  return (
    <section id="journey" className="scroll-mt-20 overflow-x-clip border-t border-line bg-ink-2 py-24">
      <div className="wrap">
        <p className="label mb-5 md:text-center">journey</p>
        <h2 className="display mb-16 text-4xl sm:text-6xl md:text-center">Experience &amp; leadership</h2>
        <Internships />
        <h3 className="label mb-10 mt-20 !text-lime md:text-center">Leadership &amp; education</h3>
        <ol ref={list} className="relative">
          <span aria-hidden className="absolute bottom-0 left-[5px] top-0 w-px bg-line lg:left-1/2" />
          <span aria-hidden ref={fill} className="absolute left-[5px] top-0 w-px bg-lime lg:left-1/2" />
          {entries.map((e, i) => (
            <li key={e.title} className="group relative pb-12 pl-9 last:pb-0 lg:grid lg:grid-cols-2 lg:gap-x-24 lg:pl-0">
              <div className={i % 2 ? "lg:col-start-2" : "lg:text-right"}>
                <p className="label !text-lime">{e.kind} · {e.when}</p>
                <h3 className="mt-3 text-xl font-semibold tracking-tight sm:text-2xl">{e.title}</h3>
                <p className="mt-1">{e.org}</p>
                <p className="mt-3 text-sm text-mute">{e.detail}</p>
              </div>
              <span aria-hidden className="absolute left-0 top-0 size-[11px] rounded-full border border-lime bg-ink-2 transition-[background-color,box-shadow] duration-300 group-data-[on]:bg-lime group-data-[on]:shadow-[0_0_0_6px_rgba(230,183,148,0.15)] lg:left-[calc(50%-5px)]" />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
