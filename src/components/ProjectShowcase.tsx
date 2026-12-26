"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { projects, type Project } from "@/data/portfolio";
import { Reveal } from "./ui";

const category = (p: Project) => p.kind.split(" · ")[0];

export function ProjectShowcase({ heading: Heading = "h1" }: { heading?: "h1" | "h2" }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState<Project | null>(null);

  function open(project: Project) {
    setActive(project);
    dialog.current?.showModal();
    dialog.current?.scrollTo(0, 0);
    document.body.style.overflow = "hidden";
  }

  return (
    <section className="wrap py-20">
      <div className="mb-14 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
        <div>
          <p className="label mb-3">Featured projects</p>
          <Heading className="display text-4xl sm:text-6xl">Selected work.</Heading>
        </div>
        <p className="label">{projects.length} projects</p>
      </div>

      <div className="space-y-24 lg:space-y-32">
        {projects.map((p, i) => (
          <article key={p.slug} id={p.slug} className="grid scroll-mt-28 items-center gap-10 lg:grid-cols-12 lg:gap-14">
            <Reveal className={`min-w-0 lg:col-span-7 ${i % 2 === 1 ? "lg:order-2" : ""}`}>
              <button type="button" onClick={() => open(p)} aria-label={`Open ${p.name} details`}
                className="group block w-full overflow-hidden rounded-xl border border-line bg-card text-left transition-colors hover:border-lime/60">
                <span className="flex items-center gap-2 border-b border-line px-4 py-3">
                  <span className="size-2.5 rounded-full bg-line" />
                  <span className="size-2.5 rounded-full bg-line" />
                  <span className="size-2.5 rounded-full bg-lime" />
                  <span className="ml-3 h-5 flex-1 rounded-sm bg-ink-2" />
                </span>
                <span className="relative block aspect-video overflow-hidden">
                  <Image src={p.card.image} alt={`${p.name} preview`} fill sizes="(min-width: 1024px) 680px, 100vw"
                    className="object-cover object-top grayscale transition-all duration-700 group-hover:scale-[1.03] group-hover:grayscale-0 group-focus-visible:grayscale-0 [@media(hover:none)]:grayscale-0" />
                  <span className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent" />
                  <span aria-hidden="true" className="absolute bottom-4 right-4 grid size-12 place-items-center rounded-full bg-lime text-xl text-ink opacity-0 transition-opacity duration-500 group-hover:opacity-100">↗</span>
                </span>
              </button>
            </Reveal>

            <Reveal className={`min-w-0 lg:col-span-5 ${i % 2 === 1 ? "lg:order-1" : ""}`}>
              <div className="mb-6 flex items-center gap-4">
                <span className="font-mono text-sm text-lime">{String(i + 1).padStart(2, "0")}</span>
                <span className="h-px flex-1 bg-line" />
                {p.card.badge && <span className="label">{p.card.badge}</span>}
              </div>
              <p className="label mb-3">{category(p)}</p>
              <h2 className="display text-5xl sm:text-6xl">{p.name}</h2>
              <p className="mt-5 leading-relaxed text-mute">{p.summary}</p>
              <dl className="mt-8 grid grid-cols-3 divide-x divide-line border-y border-line">
                {p.card.highlights.map((h) => (
                  <div key={h.label} className="flex min-w-0 flex-col-reverse justify-end px-2 py-4 first:pl-0 sm:px-4">
                    <dt className="label mt-1 !text-[10px]">{h.label}</dt>
                    <dd className="whitespace-nowrap text-base font-bold min-[400px]:text-xl min-[1200px]:text-2xl">{h.value}</dd>
                  </div>
                ))}
              </dl>
              <ul className="mt-6 flex flex-wrap gap-2">
                {p.card.tags.map((t) => <li key={t} className="rounded-full border border-line px-4 py-1.5 font-mono text-xs">{t}</li>)}
              </ul>
              <button type="button" onClick={() => open(p)}
                className="mt-8 inline-flex min-h-11 items-center gap-3 border-b border-paper/30 font-mono text-xs uppercase tracking-widest transition-colors hover:border-lime hover:text-lime">
                View case study ↗
              </button>
            </Reveal>
          </article>
        ))}
      </div>

      {/* Native dialog: Esc closes it and focus returns to the button that opened it. */}
      <dialog ref={dialog} aria-label={active ? `${active.name} case study` : "Case study"}
        onClose={() => (document.body.style.overflow = "")}
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        className="m-auto max-h-[92svh] w-[min(56rem,calc(100%-1.5rem))] overflow-y-auto border border-line bg-card p-0 text-paper backdrop:bg-black/80 backdrop:backdrop-blur-sm">
        {active && <CaseStudy p={active} onClose={() => dialog.current?.close()} />}
      </dialog>
    </section>
  );
}

function CaseStudy({ p, onClose }: { p: Project; onClose: () => void }) {
  return (
    <div>
      <button type="button" onClick={onClose} aria-label="Close"
        className="sticky top-3 z-10 float-right -mb-14 mr-3 mt-3 grid size-11 place-items-center border border-line bg-ink/80 text-mute hover:border-lime hover:text-lime">✕</button>
      <div className="relative aspect-video border-b border-line">
        <Image src={p.card.image} alt={`${p.name} preview`} fill sizes="896px" className="object-cover object-top" />
      </div>
      <div className="space-y-10 p-6 sm:p-10">
        <header>
          <p className="label mb-2">{p.kind}</p>
          <h2 className="display text-4xl sm:text-5xl">{p.name}</h2>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href={p.live} target="_blank" rel="noreferrer" className="btn btn-lime">Live deployment ↗</a>
            <a href={p.repo} target="_blank" rel="noreferrer" className="btn btn-ghost">GitHub repo ↗</a>
          </div>
        </header>
        <Block title="Overview"><p>{p.card.overview}</p></Block>
        <div className="grid gap-10 md:grid-cols-2">
          <Block title="Problem"><p className="text-mute">{p.problem}</p></Block>
          <Block title="Solution"><p className="text-mute">{p.solution}</p></Block>
        </div>
        <Block title="Key features">
          <ul className="grid gap-x-8 gap-y-3 text-sm sm:grid-cols-2">
            {p.features.map((f) => (
              <li key={f} className="flex gap-3"><span aria-hidden="true" className="mt-1.5 size-2 shrink-0 border border-lime" />{f}</li>
            ))}
          </ul>
        </Block>
        <Block title="Tech stack">
          <ul className="flex flex-wrap gap-2">{p.card.stack.map((s) => <li key={s} className="rounded-full border border-line px-4 py-1.5 font-mono text-xs">{s}</li>)}</ul>
        </Block>
        <Block title="Impact & highlights">
          <dl className={`grid gap-4 grid-cols-2 ${p.card.impact.length === 4 ? "md:grid-cols-4" : "sm:grid-cols-3"}`}>
            {p.card.impact.map((h) => (
              <div key={h.label} className="flex flex-col-reverse justify-end border border-line p-4">
                <dt className="label mt-1">{h.label}</dt>
                <dd className="text-2xl font-bold text-lime">{h.value}</dd>
              </div>
            ))}
          </dl>
        </Block>
      </div>
    </div>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h3 className="label mb-3 !text-lime">{title}</h3>
      {children}
    </section>
  );
}
