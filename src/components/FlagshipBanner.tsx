import { projects, type Project } from "@/data/portfolio";
import { Reveal } from "./ui";

const foodwise = projects[0];

function Links({ p }: { p: Project }) {
  return (
    <div className="flex flex-wrap gap-3">
      <a className="btn bg-ink text-paper" href={p.live} target="_blank" rel="noreferrer">Open {p.name} ↗</a>
      <a className="btn border border-ink/40" href={p.repo} target="_blank" rel="noreferrer">GitHub repo ↗</a>
    </div>
  );
}

export function FlagshipBanner() {
  return (
      <section className="on-lime bg-lime py-20 text-ink">
        <Reveal className="wrap grid gap-10 lg:grid-cols-[1.2fr_1fr]">
          <div className="min-w-0">
            <p className="label mb-4 !text-ink">flagship project · {foodwise.kind}</p>
            <h2 className="display text-6xl sm:text-8xl">{foodwise.name}</h2>
            <p className="mt-6 max-w-xl text-lg">{foodwise.summary}</p>
            <p className="mt-4 max-w-xl">{foodwise.solution}</p>
            <div className="mt-8"><Links p={foodwise} /></div>
          </div>
          <div className="min-w-0 self-end">
            <ul className="border-t border-ink/30">
              {foodwise.features.map((f) => (
                <li key={f} className="border-b border-ink/30 py-3 text-sm font-medium">{f}</li>
              ))}
            </ul>
            <dl className="mt-6 grid grid-cols-3 gap-3">
              {foodwise.metrics.map((m) => (
                <div key={m.label} className="flex flex-col-reverse justify-end">
                  <dt className="font-mono text-[10px] uppercase">{m.label}</dt>
                  <dd className="text-2xl font-semibold tracking-tight sm:text-3xl">{m.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Reveal>
      </section>
  );
}
