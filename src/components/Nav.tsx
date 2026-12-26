"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { identity } from "@/data/portfolio";

const items = [
  ["Home", "/"],
  ["About", "/about"],
  ["Services", "/services"],
  ["Projects", "/projects"],
  ["Contact", "/contact"],
];

export function Nav() {
  const path = usePathname();

  const menu = items.map(([label, href]) => {
    const active = path === href;
    return (
      <li key={href}>
        <Link href={href} aria-current={active ? "page" : undefined}
          className={`inline-flex min-h-11 items-center gap-2 transition-colors hover:text-paper ${active ? "font-semibold text-paper" : ""}`}>
          {active && <span aria-hidden="true" className="size-2 rounded-full bg-lime max-sm:hidden" />}
          {label}
        </Link>
      </li>
    );
  });

  return (
    <header className="sticky top-0 z-50 [@media(max-height:500px)]:static border-b border-line/70 bg-ink/85 backdrop-blur-md">
      <nav className="wrap flex h-18 items-center justify-between gap-3" aria-label="Main">
        <Link href="/" aria-label={`${identity.name}, home`} className="group flex min-h-11 items-center gap-4">
          <span className="grid h-11 w-12 place-items-center border border-line text-base font-extrabold tracking-tight transition-colors group-hover:border-lime group-hover:bg-lime group-hover:text-ink">
            {identity.initials}
          </span>
          <span className="hidden whitespace-nowrap font-semibold tracking-tight sm:inline">
            {identity.name}
          </span>
        </Link>
        <ul className="hidden gap-7 text-sm text-mute lg:flex">{menu}</ul>
        <Link href="/contact" className="inline-flex min-h-11 items-center whitespace-nowrap bg-lime px-5 text-sm font-medium text-ink transition-colors hover:bg-lime-2">
          Let&apos;s talk ↗
        </Link>
      </nav>
      <ul className="wrap flex justify-between gap-x-1 overflow-x-auto whitespace-nowrap border-t border-line/70 text-xs text-mute sm:text-sm lg:hidden">{menu}</ul>
    </header>
  );
}
