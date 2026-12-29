"use client";

import { useRef } from "react";
import Ambient from "./Ambient";
import DottedPortrait from "./DottedPortrait";
import Link from "next/link";
import { identity, impact, links } from "@/data/portfolio";

export function Hero() {
  const portraitArea = useRef<HTMLDivElement>(null);
  return (
    <>
    <section className="relative overflow-hidden">
      <Ambient />
      <div className="absolute inset-0">
        <DottedPortrait src="/images/portrait/dotted-portrait.webp" label={`Dotted portrait of ${identity.name}`} areaRef={portraitArea} />
      </div>
      <div className="wrap relative pt-12 sm:pt-16 lg:min-h-[clamp(640px,calc(100svh-73px),820px)]">
      <div className="relative z-10 flex flex-col items-start gap-8 lg:max-w-[540px] lg:pb-16">
        <div>
          <p className="text-base text-mute">I&apos;m <span className="font-semibold text-paper">{identity.name}</span></p>
          <h1 className="display mt-3 text-5xl sm:text-7xl lg:text-8xl">
            Full Stack <span className="block text-lime">Developer</span>
          </h1>
        </div>
        <div className="flex min-w-0 flex-col gap-8">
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
      </div>
      {/* where the dots come together */}
      <div ref={portraitArea} className="pointer-events-none relative mt-8 h-[440px] min-[480px]:h-[560px] sm:h-[660px] lg:absolute lg:bottom-0 lg:right-[-40px] lg:top-0 lg:mt-0 lg:h-auto lg:w-[60%]" />
      </div>
</section>
    <div className="wrap pb-12">
      <dl className="grid grid-cols-3 divide-x divide-line border-y border-line">
        {impact.map((m) => (
          <div key={m.label} className="flex min-w-0 flex-col-reverse justify-end px-2.5 py-4 first:pl-0 sm:px-4">
            <dt className="label mt-1 max-sm:!text-[9px] max-sm:!tracking-[0.06em]">{m.label}</dt>
            <dd className="text-3xl font-semibold tracking-tight text-lime">{m.value.toFixed(m.decimals)}{m.suffix}</dd>
          </div>
        ))}
      </dl>
    </div>
    </>
  );
}
