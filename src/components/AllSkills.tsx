"use client";

import { useRef, useState } from "react";
import { skills } from "@/data/portfolio";

export function AllSkills() {
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDListElement>(null);

  function toggle() {
    setOpen(!open);
    if (!open && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      requestAnimationFrame(() => {
        [...(panel.current?.children ?? [])].forEach((card, i) =>
          card.animate([{ opacity: 0, transform: "translateY(16px)" }, { opacity: 1, transform: "none" }],
            { duration: 400, delay: i * 60, easing: "ease-out", fill: "backwards" }),
        );
      });
    }
  }

  return (
    <div className="wrap text-center">
      <button type="button" onClick={toggle} aria-expanded={open} aria-controls="all-skills" className="btn btn-lime">
        {open ? "Hide all skills" : "View all skills"}
      </button>
      <dl ref={panel} id="all-skills" hidden={!open} className="card mx-auto mt-8 max-w-4xl divide-y divide-line text-left">
        {skills.map((s) => (
          <div key={s.group} className="grid items-baseline gap-3 p-5 sm:grid-cols-[180px_1fr] sm:gap-6">
            <dt className="label !text-lime">{s.group}</dt>
            <dd>
              <ul className="flex flex-wrap gap-2">
                {s.items.map((x) => <li key={x} className="rounded-full border border-line px-3 py-1 text-sm">{x}</li>)}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
