"use client";

import { useCallback, useState } from "react";
import type { Profile } from "@/types/portfolio";
import { Arrow, Reveal } from "./ui";
import Modal from "./Modal";
import ContactForm from "./ContactForm";

export default function Contact({ profile }: { profile: Profile }) {
  const [copied, setCopied] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const closeForm = useCallback(() => setFormOpen(false), []);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
    } catch {
      // Fallback for browsers / iframes without clipboard permission
      const ta = document.createElement("textarea");
      ta.value = profile.email;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const cards = [
    { label: "Email", value: profile.email, href: `mailto:${profile.email}` },
    { label: "Location", value: profile.location, sub: profile.timezone },
    { label: "Core focus", value: profile.coreFocus },
  ];

  return (
    <section id="contact" className="relative overflow-hidden border-t border-line py-28 md:py-40">
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-1/3 left-1/2 h-[80vmin] w-[80vmin] -translate-x-1/2 rounded-full opacity-40"
        style={{ background: "radial-gradient(circle, rgba(255,77,45,.25), transparent 65%)" }}
      />
      <div className="relative mx-auto max-w-[1400px] px-5 md:px-10">
        <div className="mb-14 flex items-center gap-4">
          <span className="label text-accent">(05)</span>
          <span className="label">Contact</span>
          <span className="h-px flex-1 bg-line" />
        </div>

        <div className="grid gap-16 lg:grid-cols-12">
          {/* left */}
          <Reveal className="lg:col-span-7">
            <h2 className="text-metal font-display text-5xl font-black leading-[0.92] tracking-tight md:text-7xl xl:text-8xl">
              {profile.copy.contactTitle}
            </h2>
            <p className="mt-8 flex items-center gap-3 text-muted">
              <span className="h-2 w-2 shrink-0 rounded-full bg-accent animate-pulse-dot" />
              {profile.availability}
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <button
                onClick={() => setFormOpen(true)}
                className="group inline-flex items-center gap-3 border border-accent bg-accent px-6 py-4 font-mono text-xs font-semibold tracking-widest text-black transition-colors hover:bg-transparent hover:text-accent"
              >
                START A PROJECT <Arrow className="group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </button>
              <button
                onClick={copyEmail}
                aria-live="polite"
                className={`inline-flex min-w-[11rem] items-center justify-center gap-3 border px-6 py-4 font-mono text-xs tracking-widest transition-colors ${
                  copied ? "border-accent text-accent" : "border-line-strong text-fg hover:border-fg"
                }`}
              >
                {copied ? "✓ COPIED!" : "⧉ COPY EMAIL"}
              </button>
            </div>
            <div className="mt-12 flex flex-wrap gap-6">
              {profile.socials.map((s) => (
                <a
                  key={s.url}
                  href={s.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group inline-flex items-center gap-2 font-mono text-xs tracking-widest text-muted transition-colors hover:text-fg"
                >
                  {s.label.toUpperCase()} <Arrow className="text-accent group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </a>
              ))}
            </div>
          </Reveal>

          {/* right */}
          <div className="space-y-3 lg:col-span-5">
            {cards.map((c, i) => (
              <Reveal key={c.label} delay={i * 80}>
                <div className="group border border-line bg-panel/80 p-6 backdrop-blur transition-colors hover:border-line-strong">
                  <div className="mb-3 flex items-center justify-between">
                    <p className="label">{c.label}</p>
                    <span className="font-mono text-[0.65rem] text-dim group-hover:text-accent">0{i + 1}</span>
                  </div>
                  {c.href ? (
                    <a href={c.href} className="break-all font-display text-xl font-semibold transition-colors hover:text-accent md:text-2xl">
                      {c.value}
                    </a>
                  ) : (
                    <p className="font-display text-xl font-semibold md:text-2xl">{c.value}</p>
                  )}
                  {c.sub && <p className="mt-2 text-sm text-muted">{c.sub}</p>}
                </div>
              </Reveal>
            ))}
            <Reveal delay={260}>
              <button
                onClick={() => setFormOpen(true)}
                className="flex w-full items-center justify-between border border-dashed border-line-strong p-6 text-left transition-colors hover:border-accent"
              >
                <span>
                  <span className="label block">Prefer a form?</span>
                  <span className="mt-1 block text-sm text-fg/80">Send a project inquiry — it goes straight to my inbox.</span>
                </span>
                <Arrow className="text-xl text-accent" />
              </button>
            </Reveal>
          </div>
        </div>
      </div>

      <Modal open={formOpen} onClose={closeForm} label="Project inquiry form">
        <ContactForm onDone={closeForm} />
      </Modal>
    </section>
  );
}
