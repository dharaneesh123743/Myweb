"use client";

import { useState, type FormEvent } from "react";
import { links } from "@/data/portfolio";

const field = "w-full border-b border-line bg-transparent py-3 text-base outline-none transition-colors placeholder:text-mute focus:border-lime";

export function ContactForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");
  const [draft, setDraft] = useState("");

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    setStatus("sending");
    setError("");
    setDraft(`https://mail.google.com/mail/?view=cm&fs=1&to=${links.email}&su=${encodeURIComponent("Project enquiry")}&body=${encodeURIComponent(data.message)}`);
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      if (!res.ok) throw new Error((await res.json().catch(() => null))?.error ?? "The message couldn’t be sent.");
      form.reset();
      setStatus("sent");
    } catch (e) {
      setError(e instanceof Error ? e.message : "The message couldn’t be sent.");
      setStatus("idle");
    }
  }

  return (
    <div id="start" className="mt-20 scroll-mt-28">
      <h2 className="display mb-8 text-3xl sm:text-4xl">Start a project</h2>
      <form onSubmit={send} className="space-y-5">
        <div className="grid gap-5 md:grid-cols-2">
          <input className={field} name="name" placeholder="Your name" aria-label="Your name" autoComplete="name" maxLength={80} required />
          <input className={field} name="email" type="email" placeholder="Your email" aria-label="Your email" autoComplete="email" maxLength={120} required />
        </div>
        <textarea className={field} name="message" placeholder="Tell me about your project" aria-label="Message" rows={4} minLength={10} maxLength={3000} required />
        <input name="company" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
        <button type="submit" disabled={status === "sending"} className="btn bg-lime text-ink disabled:opacity-60">
          {status === "sending" ? "Sending…" : "Send message ↗"}
        </button>
        <p aria-live="polite" className="text-sm">
          {status === "sent" && <span className="text-lime">Sent. I’ll reply by email.</span>}
          {error && (
            <span>
              {error} <a href={draft} target="_blank" rel="noreferrer" className="text-lime underline">Send it from Gmail instead</a>
            </span>
          )}
        </p>
      </form>
    </div>
  );
}
