"use client";

import DottedPortrait from "./DottedPortrait";

/** Hero portrait: the animated dotted portrait (replaces the previous photo). */
export default function HeroPortrait({ alt }: { src?: string; alt: string }) {
  return <DottedPortrait src="/images/portrait/dotted-portrait.webp" label={alt} />;
}
