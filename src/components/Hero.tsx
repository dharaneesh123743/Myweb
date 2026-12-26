import Link from "next/link";
import { identity, impact, links } from "@/data/portfolio";
import DottedPortrait from "./DottedPortrait";

export function Hero() {
  return (
    <section className="wrap grid gap-12 py-16 lg:grid-cols-2 lg:items-stretch">
      {/* Both columns share one row height, so the text starts and ends level with the portrait. */}
      <div className="flex min-w-0 flex-col justify-between gap-6">
        <div>
          <p className="text-base text-mute">I&apos;m <span className="font-semibold text-paper">{identity.name}</span></p>
          <h1 className="display mt-2 text-5xl sm:text-6xl">
            Full Stack <span className="text-lime">Developer</span>
          </h1>
        </div>
        <dl className="grid grid-cols-3 divide-x divide-line border-y border-line">
          {impact.map((m) => (
            <div key={m.label} className="flex min-w-0 flex-col-reverse justify-end px-2.5 py-4 first:pl-0 sm:px-4">
              <dt className="label mt-1 max-sm:!text-[9px] max-sm:!tracking-[0.06em]">{m.label}</dt>
              <dd className="text-3xl font-semibold tracking-tight text-lime">{m.value.toFixed(m.decimals)}{m.suffix}</dd>
            </div>
          ))}
        </dl>
        <div className="border-l-2 border-lime pl-4">
          <p className="text-lg font-medium">Designing interfaces. Engineering what’s underneath.</p>
          <p className="mt-1 text-sm leading-relaxed text-mute">
            Computer Science and Business Systems student building modern web applications, clean
            interfaces and practical solutions to real-world problems.
          </p>
          <p className="label mt-3">{identity.availability}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/projects" className="btn btn-lime">See the work</Link>
          <a href={links.resume} target="_blank" rel="noreferrer" className="btn btn-ghost">View resume (PDF)</a>
        </div>
      </div>
      <div className="relative h-[420px] min-w-0 border-b border-line lg:h-auto lg:min-h-[520px]">
        <div className="absolute inset-0">
          <DottedPortrait src="/images/portrait/dotted-portrait.webp" label={`Portrait of ${identity.name}`} />
        </div>
      </div>
    </section>
  );
}
