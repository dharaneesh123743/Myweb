"use client";

import { useState } from "react";
import type { Service } from "@/types/portfolio";
import { Arrow, Pill, Reveal, SectionHeader } from "./ui";

export default function Services({ services, title }: { services: Service[]; title: string }) {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="services" className="relative border-t border-line bg-panel/40 py-28 md:py-40">
      <div className="mx-auto max-w-[1400px] px-5 md:px-10">
        <SectionHeader index="02" label="Services" title={title} aside={`${services.length} core offerings`} />

        <ol className="border-t border-line">
          {services.map((s, i) => {
            const isOpen = open === i;
            const id = `service-${i}`;
            return (
              <Reveal as="li" key={s.title} delay={i * 50} className="border-b border-line">
                <button
                  onClick={() => setOpen(isOpen ? null : i)}
                  aria-expanded={isOpen}
                  aria-controls={id}
                  className="group grid w-full grid-cols-[3rem_1fr_auto] items-center gap-4 py-7 text-left md:grid-cols-[6rem_1fr_1fr_auto] md:py-9"
                >
                  <span className={`font-mono text-sm transition-colors ${isOpen ? "text-accent" : "text-dim group-hover:text-fg"}`}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span
                    className={`font-display text-2xl font-semibold tracking-tight transition-all duration-300 md:text-4xl ${
                      isOpen ? "text-fg" : "text-fg/70 group-hover:translate-x-2 group-hover:text-fg"
                    }`}
                  >
                    {s.title}
                  </span>
                  <span className="hidden max-w-md text-sm text-muted md:block">{s.summary}</span>
                  <span
                    className={`grid h-11 w-11 place-items-center rounded-full border text-lg transition-all duration-300 ${
                      isOpen
                        ? "rotate-90 border-accent bg-accent text-black"
                        : "border-line-strong text-fg group-hover:border-accent group-hover:text-accent"
                    }`}
                  >
                    <Arrow />
                  </span>
                </button>

                <div
                  id={id}
                  className="grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(.2,.7,.2,1)]"
                  style={{ gridTemplateRows: isOpen ? "1fr" : "0fr" }}
                >
                  <div className="overflow-hidden">
                    <div className="grid gap-8 pb-10 md:grid-cols-[6rem_1fr_1fr_1fr] md:gap-10">
                      <span className="hidden md:block" />
                      <p className="text-sm text-muted md:hidden">{s.summary}</p>
                      <DetailList title="Scope" items={s.scope} />
                      <DetailList title="Deliverables" items={s.deliverables} />
                      <div>
                        <p className="label mb-4">Stack notes</p>
                        <div className="flex flex-wrap gap-2">
                          {s.stack.map((t) => (
                            <Pill key={t} active>
                              {t}
                            </Pill>
                          ))}
                        </div>
                        <a
                          href="#contact"
                          className="mt-8 inline-flex items-center gap-2 font-mono text-xs tracking-widest text-fg hover:text-accent"
                        >
                          DISCUSS THIS <Arrow />
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

function DetailList({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <p className="label mb-4">{title}</p>
      <ul className="space-y-2.5">
        {items.map((it) => (
          <li key={it} className="flex gap-3 text-sm text-fg/85">
            <span className="mt-2 h-1 w-1 shrink-0 bg-accent" />
            {it}
          </li>
        ))}
      </ul>
    </div>
  );
}
