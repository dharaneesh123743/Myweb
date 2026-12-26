import { projects } from "@/data/portfolio";
import { Reveal } from "./ui";

export function MoreProjects() {
  return (
    <section className="wrap grid gap-4 pt-24 lg:grid-cols-2" aria-label="More projects">
      {projects.slice(1).map((p) => (
        <Reveal key={p.slug} className="min-w-0">
          <article className="card flex h-full flex-col p-6 sm:p-8">
            <p className="label">{p.kind}</p>
            <h3 className="display mt-3 text-4xl">{p.name}</h3>
            <p className="mt-4 text-mute">{p.summary}</p>
            <ul className="mt-5 flex flex-wrap gap-2">
              {p.stack.map((s) => <li key={s} className="label rounded-full border border-line px-3 py-1">{s}</li>)}
            </ul>
            <details className="mt-5 text-sm">
              <summary className="cursor-pointer text-lime">Case study</summary>
              <p className="label mt-4">problem</p>
              <p className="mt-1 text-mute">{p.problem}</p>
              <p className="label mt-4">solution</p>
              <p className="mt-1 text-mute">{p.solution}</p>
              <ul className="mt-4 list-disc pl-5 text-mute">{p.features.map((f) => <li key={f}>{f}</li>)}</ul>
            </details>
            <div className="mt-auto flex flex-wrap gap-3 pt-6">
              <a className="btn btn-lime" href={p.live} target="_blank" rel="noreferrer">Live demo ↗</a>
              <a className="btn btn-ghost" href={p.repo} target="_blank" rel="noreferrer">Repo ↗</a>
            </div>
          </article>
        </Reveal>
      ))}
    </section>
  );
}
