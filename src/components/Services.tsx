import Link from "next/link";
import { services } from "@/data/portfolio";
import { Reveal } from "./ui";

export function Services() {
  return (
    <section className="wrap py-20">
      <p className="label mb-4">{services.length} core offerings</p>
      <h1 className="display mb-10 text-4xl sm:text-5xl">What I can build for you.</h1>
      <ol className="space-y-4">
        {services.map((s, i) => (
          <li key={s.name}>
            <Reveal>
              <article className="card grid gap-5 p-6 lg:grid-cols-[1.4fr_1fr_auto] lg:items-center lg:gap-10">
                <div>
                  <p className="label !text-lime">{String(i + 1).padStart(2, "0")}</p>
                  <h2 className="mt-2 text-xl font-semibold tracking-tight">{s.name}</h2>
                  <p className="mt-1 text-sm text-mute">{s.blurb}</p>
                </div>
                <ul className="space-y-1.5 text-sm">
                  {s.deliverables.slice(0, 3).map((d) => <li key={d}>{d}</li>)}
                </ul>
                <Link href="/contact" className="btn btn-ghost justify-self-start">Discuss this ↗</Link>
              </article>
            </Reveal>
          </li>
        ))}
      </ol>
    </section>
  );
}
