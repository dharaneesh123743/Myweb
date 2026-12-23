"use client";

import type { Profile } from "@/types/portfolio";
import { NAV_LINKS } from "./Navbar";

export default function Footer({ profile }: { profile: Profile }) {
  const year = new Date().getFullYear();
  return (
    <footer id="footer" className="relative border-t border-line">
      {/* oversized brand strip */}
      <div className="overflow-hidden border-b border-line py-6">
        <div className="flex w-max animate-[marquee_40s_linear_infinite] gap-12 whitespace-nowrap">
          {Array.from({ length: 2 }).map((_, k) => (
            <div key={k} className="flex gap-12" aria-hidden={k === 1}>
              {Array.from({ length: 4 }).map((__, i) => (
                <span key={i} className="text-metal-soft font-display text-5xl font-black tracking-tight md:text-7xl">
                  CODE CREATE REPEAT <span className="text-accent">✦</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="mx-auto flex max-w-[1400px] flex-col gap-6 px-5 py-8 md:flex-row md:items-center md:justify-between md:px-10">
        <p className="font-mono text-xs tracking-wider text-muted">
          © {year} {profile.name}. All rights reserved.
        </p>
        <nav className="flex flex-wrap gap-5" aria-label="Footer">
          {NAV_LINKS.map((l) => (
            <a key={l.id} href={`#${l.id}`} className="font-mono text-xs tracking-wider text-dim transition-colors hover:text-fg">
              {l.label}
            </a>
          ))}
        </nav>
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="group inline-flex items-center gap-2 self-start font-mono text-xs tracking-widest text-fg transition-colors hover:text-accent md:self-auto"
        >
          BACK TO TOP
          <span className="grid h-8 w-8 place-items-center border border-line-strong transition-all group-hover:-translate-y-1 group-hover:border-accent">
            ↑
          </span>
        </button>
      </div>
    </footer>
  );
}
