import { identity, projects, timeline } from "@/data/portfolio";
import { Mark, Reveal } from "./ui";

const cards = [
  { tag: "trust", title: "Privacy by design", body: "SafeTrace identifies cases only by a tracking token and keeps a security audit trail for every case action." },
  { tag: "data", title: "ML where it helps", body: "FoodWise uses a machine-learning model to predict likely surplus so providers can plan ahead." },
];

export function Engineering() {
  const runtime = [
    ["base", identity.location],
    ["timezone", identity.timezone],
    ["hosting", `Vercel · ${projects.length} live demos`],
    ["languages", identity.languages],
  ];
  return (
    <section id="engineering" className="wrap py-24">
      <Reveal className="mx-auto mb-12 flex max-w-2xl flex-col items-center text-center">
        <Mark className="size-14" />
        <h2 className="display mt-6 text-4xl sm:text-5xl">Built from interface to infrastructure.</h2>
        <p className="mt-4 text-mute">Fast, practical web software across the full stack.</p>
      </Reveal>
      <Reveal className="grid gap-4 md:grid-cols-2">
        {cards.map((c) => (
          <article key={c.tag} className="card p-6">
            <p className="label !text-lime">{c.tag}</p>
            <h3 className="mt-3 text-2xl font-semibold tracking-tight">{c.title}</h3>
            <p className="mt-2 text-mute">{c.body}</p>
          </article>
        ))}
      </Reveal>
      <Reveal className="card mt-4 overflow-hidden">
        <dl className="grid sm:grid-cols-2 lg:grid-cols-4">
          {runtime.map(([k, v]) => (
            <div key={k} className="border-b border-line p-5 lg:border-r">
              <dt className="label">{k}</dt>
              <dd className="mt-2 font-mono text-sm">{v}</dd>
            </div>
          ))}
        </dl>
        <ol className="grid gap-4 p-5 sm:grid-cols-5" aria-label="Timeline">
          {timeline.map((t) => (
            <li key={t.when} className="border-l border-lime pl-3 sm:border-l-0 sm:border-t sm:pl-0 sm:pt-3">
              <p className="label">{t.when}</p>
              <p className="mt-1 text-sm">{t.what}</p>
            </li>
          ))}
        </ol>
      </Reveal>
    </section>
  );
}
