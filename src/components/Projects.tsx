"use client";

import { useCallback, useState } from "react";
import type { Project } from "@/types/portfolio";
import { Arrow, Pill, Reveal, SectionHeader } from "./ui";
import Modal from "./Modal";
import SafeImage from "./SafeImage";
import { withCaseStudy, withExtraProjects, type ProjectView } from "@/data/caseStudies";

export default function Projects({ projects, title }: { projects: Project[]; title: string }) {
  const views = withExtraProjects(projects).map(withCaseStudy);
  const [slug, setSlug] = useState<string | null>(null); // kept after close so the modal can fade out
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const active = views.find((p) => p.slug === slug);

  return (
    <section id="projects" className="relative border-t border-line py-28 md:py-40">
      <div className="mx-auto max-w-[1400px] px-5 md:px-10">
        <SectionHeader index="03" label="Featured projects" title={title} aside={`${views.length} ${views.length === 1 ? "project" : "projects"}`} />

        <div className="space-y-24 md:space-y-36">
          {views.map((p, i) => (
            <ProjectRow
              key={p.slug}
              project={p}
              index={i}
              flip={i % 2 === 1}
              onOpen={() => {
                setSlug(p.slug);
                setOpen(true);
              }}
            />
          ))}
        </div>
      </div>

      <Modal open={open} onClose={close} label={active ? `${active.title} case study` : "Project details"} wide>
        {active && <CaseStudyView p={active} />}
      </Modal>
    </section>
  );
}

function ProjectRow({ project: p, index, flip, onOpen }: { project: ProjectView; index: number; flip: boolean; onOpen: () => void }) {
  return (
    <article id={`project-${p.slug}`} className="grid scroll-mt-24 items-center gap-10 md:grid-cols-12 md:gap-14">
      <Reveal className={`md:col-span-7 ${flip ? "md:order-2" : ""}`}>
        <button onClick={onOpen} className="group block w-full text-left" aria-label={`Open ${p.title} details`}>
          <Frame src={p.image} alt={`${p.title} preview`} />
        </button>
      </Reveal>

      <Reveal className={`md:col-span-5 ${flip ? "md:order-1" : ""}`} delay={100}>
        <div className="mb-6 flex items-center gap-4">
          <span className="font-mono text-sm text-accent">{String(index + 1).padStart(2, "0")}</span>
          <span className="h-px flex-1 bg-line" />
          {p.year && <span className="label">{p.year}</span>}
        </div>
        <p className="label mb-3">{p.category}</p>
        <h3 className="text-metal font-display text-5xl font-bold tracking-tight md:text-6xl">{p.title}</h3>
        <p className="mt-5 leading-relaxed text-muted">{p.summary}</p>

        <div className="mt-8 grid grid-cols-3 border-y border-line">
          {p.highlights.map((h) => (
            <div key={h.label} className="border-r border-line py-4 pr-3 last:border-r-0 [&:not(:first-child)]:pl-4">
              <p className="font-display text-xl font-bold text-fg md:text-2xl">{h.value}</p>
              <p className="mt-1 font-mono text-[0.62rem] uppercase tracking-wider text-dim">{h.label}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {p.tags.map((t) => (
            <Pill key={t}>{t}</Pill>
          ))}
        </div>

        <button
          onClick={onOpen}
          className="group mt-8 inline-flex items-center gap-3 border-b border-fg/30 pb-1 font-mono text-xs tracking-widest transition-colors hover:border-accent hover:text-accent"
        >
          VIEW CASE STUDY <Arrow className="group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </button>
      </Reveal>
    </article>
  );
}

/** Browser-window style mockup frame around a project preview image. */
function Frame({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="relative overflow-hidden rounded-xl border border-line-strong bg-panel transition-colors duration-500 group-hover:border-fg/30">
      <div className="flex items-center gap-2 border-b border-line px-4 py-3">
        <span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
        <span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
        <span className="h-2.5 w-2.5 rounded-full bg-accent/80" />
        <span className="ml-3 h-5 flex-1 rounded-sm bg-panel-2" />
      </div>
      <div className="relative aspect-video overflow-hidden">
        <SafeImage
          src={src}
          alt={alt}
          loading="lazy"
          className="h-full w-full object-cover object-top grayscale transition-all duration-700 group-hover:scale-[1.03] group-hover:grayscale-0"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent" />
        <span className="absolute bottom-4 right-4 grid h-12 w-12 place-items-center rounded-full bg-accent text-xl text-black opacity-0 transition-all duration-500 group-hover:opacity-100">
          ↗
        </span>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <p className="label mb-3 !text-accent">{title}</p>
      {children}
    </section>
  );
}

/** "View Case Study" content (rendered inside the modal). */
function CaseStudyView({ p }: { p: ProjectView }) {
  const cs = p.cs;
  const overview = cs?.overview ?? p.description;
  const stack = cs?.stack ?? p.stack;
  const impact = cs?.impact ?? p.highlights;

  return (
    <div>
      <div className="aspect-video w-full overflow-hidden border-b border-line bg-panel-2">
        <SafeImage src={p.image} alt={`${p.title} preview`} className="h-full w-full object-cover object-top" />
      </div>

      <div className="space-y-10 p-6 md:p-10">
        <header>
          <p className="label mb-2">
            {p.category}
            {p.year ? ` · ${p.year}` : ""}
          </p>
          <h3 className="text-metal font-display text-4xl font-bold md:text-5xl">{p.title}</h3>

          <div className="mt-7 flex flex-wrap gap-3">
            {p.links.live && (
              <a
                href={p.links.live}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 bg-accent px-5 py-3 font-mono text-xs tracking-widest text-black transition-colors hover:bg-accent-soft"
              >
                LIVE DEPLOYMENT <Arrow />
              </a>
            )}
            {p.links.repo && (
              <a
                href={p.links.repo}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 border border-line-strong px-5 py-3 font-mono text-xs tracking-widest transition-colors hover:border-accent hover:text-accent"
              >
                GITHUB REPO <Arrow />
              </a>
            )}
          </div>
        </header>

        <Section title="Overview">
          <p className="leading-relaxed text-fg/85">{overview}</p>
        </Section>

        {(cs?.problem || cs?.solution) && (
          <div className="grid gap-10 md:grid-cols-2">
            {cs?.problem && (
              <Section title="Problem">
                <p className="leading-relaxed text-muted">{cs.problem}</p>
              </Section>
            )}
            {cs?.solution && (
              <Section title="Solution">
                <p className="leading-relaxed text-muted">{cs.solution}</p>
              </Section>
            )}
          </div>
        )}

        {cs?.features && (
          <Section title="Key features">
            <ul className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
              {cs.features.map((f) => (
                <li key={f} className="flex gap-3 text-sm leading-relaxed text-fg/85">
                  <span aria-hidden className="mt-1.5 h-2 w-2 shrink-0 border border-accent" />
                  {f}
                </li>
              ))}
            </ul>
          </Section>
        )}

        {stack.length > 0 && (
          <Section title="Tech stack">
            <div className="flex flex-wrap gap-2">
              {stack.map((s) => (
                <Pill key={s}>{s}</Pill>
              ))}
            </div>
          </Section>
        )}

        {impact.length > 0 && (
          <Section title="Impact & highlights">
            <div className={`grid gap-4 ${impact.length >= 4 ? "grid-cols-2 md:grid-cols-4" : "grid-cols-3"}`}>
              {impact.map((h) => (
                <div key={h.label} className="border border-line p-4">
                  <p className="font-display text-2xl font-bold text-accent">{h.value}</p>
                  <p className="mt-1 font-mono text-[0.62rem] uppercase tracking-wider text-muted">{h.label}</p>
                </div>
              ))}
            </div>
          </Section>
        )}
      </div>
    </div>
  );
}
