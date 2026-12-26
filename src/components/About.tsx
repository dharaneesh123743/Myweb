import Link from "next/link";
import { identity, links } from "@/data/portfolio";
import { Reveal } from "./ui";

const focus = [
  ["Full-stack web apps", "Frontend, backend and data, built to work together."],
  ["UI/UX design", "User-friendly interfaces, from Figma to React."],
  ["Cloud & machine learning", "Areas I’m actively exploring."],
];
const facts = [
  ["Studying", `CSBS, ${identity.college}`],
  ["Based in", identity.location],
  ["Languages", identity.languages],
  ["Status", identity.availability],
];

export function About() {
  return (
    <section className="wrap py-20 sm:py-28">
      <p className="label mb-6">about me</p>
      <h1 className="display max-w-5xl text-4xl sm:text-6xl lg:text-7xl">
        I build practical web software, <span className="text-lime">from interface to infrastructure.</span>
      </h1>
      <div className="mt-10 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
        <p className="max-w-xl text-mute">
          I&apos;m {identity.name}, a Computer Science and Business Systems engineering student. I enjoy
          working across the stack and turning ideas into working products.
        </p>
        <div className="flex flex-wrap gap-3">
          <a href={links.resume} target="_blank" rel="noreferrer" className="btn bg-lime text-ink">View resume (PDF)</a>
          <Link href="/contact" className="btn btn-ghost">Get in touch ↗</Link>
        </div>
      </div>

      <Reveal>
        <ol className="mt-20 border-t border-line">
          {focus.map(([name, line], i) => (
            <li key={name} className="grid grid-cols-[3rem_1fr] items-baseline gap-x-4 gap-y-2 border-b border-line py-7 md:grid-cols-[5rem_1fr_1fr]">
              <span className="label !text-lime">{String(i + 1).padStart(2, "0")}</span>
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">{name}</h2>
              <p className="col-start-2 text-mute md:col-start-3">{line}</p>
            </li>
          ))}
        </ol>
      </Reveal>

      <dl className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {facts.map(([k, v]) => (
          <div key={k} className="border-l border-lime pl-4">
            <dt className="label mb-2">{k}</dt>
            <dd className="text-sm">{v}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
