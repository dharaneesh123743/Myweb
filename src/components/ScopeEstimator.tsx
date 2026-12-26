"use client";

import { useRef, useState } from "react";
import { links, services } from "@/data/portfolio";
import { SectionHead } from "./ui";

/** Each step adds services; no prices or durations are quoted. */
const tiers = [
  { name: "Interface", includes: [1] },
  { name: "Prototype / MVP", includes: [3, 1] },
  { name: "Full-stack app", includes: [0, 1, 2] },
  { name: "Full-stack + ML", includes: [0, 1, 2, 4] },
];

export function ScopeEstimator() {
  const [level, setLevel] = useState(1);
  const card = useRef<HTMLDivElement>(null);
  const tier = tiers[level];
  const picked = tier.includes.map((i) => services[i]);
  const deliverables = [...new Set(picked.flatMap((s) => s.deliverables))];
  const body = `Hi Dharaneesh,\n\nI'm interested in: ${tier.name} (${picked.map((s) => s.name).join(", ")}).\n\nAbout the project:\n`;

  function change(next: number) {
    setLevel(next);
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      card.current?.animate([{ opacity: 0.4, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }], { duration: 280, easing: "ease-out" });
    }
  }

  return (
    <section id="scope" className="wrap py-24">
      <SectionHead eyebrow="illustrative estimator · not a quote" title="How much are we building?">
        Move the slider to see which services and deliverables a project of that size would typically involve.
        Timeline and price are agreed after a conversation.
      </SectionHead>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card p-6 sm:p-8">
          <label htmlFor="scope-range" className="label">project scope</label>
          <p className="display mt-3 text-4xl">{tier.name}</p>
          <input id="scope-range" type="range" min={0} max={tiers.length - 1} step={1} value={level}
            aria-valuetext={tier.name} onChange={(e) => change(Number(e.target.value))}
            className="mt-8 h-11 w-full cursor-pointer accent-lime" />
          <div className="label flex justify-between"><span>smaller</span><span>larger</span></div>
          <ul className="mt-8 space-y-3">
            {picked.map((s) => (
              <li key={s.name}>
                <p className="font-medium">{s.name}</p>
                <p className="text-sm text-mute">{s.blurb}</p>
              </li>
            ))}
          </ul>
        </div>
        <div ref={card} className="card flex flex-col p-6 sm:p-8" aria-live="polite">
          <p className="label">deliverables · {deliverables.length}</p>
          <ul className="mt-4 flex-1 divide-y divide-line">
            {deliverables.map((d) => (
              <li key={d} className="flex gap-3 py-2.5 text-sm"><span className="text-lime" aria-hidden="true">✓</span>{d}</li>
            ))}
          </ul>
          <a className="btn btn-lime mt-6" href={`mailto:${links.email}?subject=${encodeURIComponent(`Project: ${tier.name}`)}&body=${encodeURIComponent(body)}`}>
            Discuss this scope
          </a>
        </div>
      </div>
    </section>
  );
}
