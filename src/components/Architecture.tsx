"use client";

import { useState } from "react";
import { projects } from "@/data/portfolio";
import { Reveal, SectionHead } from "./ui";

const safetrace = projects.find((p) => p.slug === "safetrace")!;

const nodes = [
  { id: "survivor", tag: "portal", name: "Survivor Portal", note: "Anonymous report filing without an account, case tracking by token and a two-way thread." },
  { id: "evidence", tag: "browser", name: "Evidence locker", note: "A SHA-256 hash of each piece of evidence is computed in the browser." },
  { id: "api", tag: "api", name: "Node.js · Express", note: "The API ships in the same Vercel project. Cases are identified only by their token." },
  { id: "icc", tag: "portal", name: "ICC Command Center", note: "Stats, emergency triage, zone heat map, analytics and a security audit trail." },
];

export function Architecture() {
  const [active, setActive] = useState("survivor");
  const current = nodes.find((n) => n.id === active)!;
  return (
    <section className="wrap py-24">
      <SectionHead eyebrow="architecture · SafeTrace" title="One canvas, both sides of a case.">
        {safetrace.summary}
      </SectionHead>
      <Reveal className="card grid gap-3 p-3 lg:grid-cols-[1fr_300px]">
        <div className="grid-dots rounded-xl border border-line bg-ink p-4 sm:p-8">
          <ol className="grid gap-3 md:grid-cols-4">
            {nodes.map((n) => (
              <li key={n.id} className="relative">
                <button type="button" aria-pressed={n.id === active} onClick={() => setActive(n.id)}
                  className={`h-full min-h-24 w-full rounded-xl border p-3 text-left transition-[transform,border-color] hover:-translate-y-1 ${n.id === active ? "border-lime bg-lime/10" : "border-line bg-card"}`}>
                  <span className="label block !text-lime">{n.tag}</span>
                  <span className="mt-2 block text-sm font-medium">{n.name}</span>
                </button>
              </li>
            ))}
          </ol>
          <p className="mt-6 min-h-16 border-l-2 border-lime pl-4 text-mute" aria-live="polite">{current.note}</p>
        </div>
        <aside className="p-4">
          <p className="label mb-3">design constraint</p>
          <p className="text-2xl font-semibold tracking-tight">No IP address, device identifier or account data is stored.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a className="btn btn-lime" href={safetrace.live} target="_blank" rel="noreferrer">Live demo ↗</a>
            <a className="btn btn-ghost" href={safetrace.repo} target="_blank" rel="noreferrer">Repo ↗</a>
          </div>
        </aside>
      </Reveal>
    </section>
  );
}
