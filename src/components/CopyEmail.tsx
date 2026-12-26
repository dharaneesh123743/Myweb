"use client";

import { useState } from "react";
import { links } from "@/data/portfolio";

export function CopyEmail() {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  async function copy() {
    try {
      await navigator.clipboard.writeText(links.email);
      setState("copied");
    } catch {
      setState("failed");
    }
    setTimeout(() => setState("idle"), 2000);
  }
  return (
    <button type="button" onClick={copy} className="min-h-11 text-sm text-mute underline underline-offset-4 transition-colors hover:text-paper" aria-live="polite">
      {state === "copied" ? "Email copied ✓" : state === "failed" ? "Copy the address below" : "Copy email"}
    </button>
  );
}
