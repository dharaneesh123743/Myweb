"use client";

import Link from "next/link";

export function ToTop() {
  return (
    <Link href="/" aria-label="Back to the first page" onClick={() => window.scrollTo({ top: 0 })}
      className="grid size-12 place-items-center rounded-full border border-line text-xl text-lime transition-colors hover:border-lime hover:bg-lime hover:text-ink">
      ↑
    </Link>
  );
}
