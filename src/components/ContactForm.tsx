"use client";

import { useState, type FormEvent } from "react";
import { BUDGETS } from "@/lib/constants";
import { contactSchema, fieldErrors } from "@/lib/validation";

type Status = { kind: "idle" | "sending" | "success" | "error"; message?: string };

export default function ContactForm({ onDone }: { onDone?: () => void }) {
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [errors, setErrors] = useState<Record<string, string>>({});

  function clearError(name: string) {
    setErrors((prev) => {
      if (!prev[name]) return prev;
      const { [name]: _removed, ...rest } = prev;
      void _removed;
      return rest;
    });
  }

  function focusField(form: HTMLFormElement, name: string) {
    const el = form.elements.namedItem(name);
    if (el instanceof HTMLElement) el.focus();
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    // FormData reads the real field values (also when the browser autofilled them without firing events)
    const payload = Object.fromEntries(new FormData(form).entries());

    // same Zod schema as the server → instant inline errors under the affected fields
    const check = contactSchema.safeParse(payload);
    if (!check.success) {
      const fields = fieldErrors(check.error);
      setErrors(fields);
      setStatus({ kind: "idle" });
      focusField(form, Object.keys(fields)[0]);
      return;
    }

    setStatus({ kind: "sending" });
    setErrors({});
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body = await res.json().catch(() => ({}));
      if (res.ok) {
        setStatus({ kind: "success", message: body.message });
        form.reset();
        return;
      }
      const fields = body?.error?.fields as Record<string, string> | undefined;
      if (res.status === 400 && fields && Object.keys(fields).length) {
        setErrors(fields);
        setStatus({ kind: "idle" });
        focusField(form, Object.keys(fields)[0]);
        return;
      }
      setStatus({
        kind: "error",
        message:
          res.status >= 500 && !body?.error?.saved
            ? "Something went wrong on my side — your message was not sent. Please try again in a moment."
            : (body?.error?.message ?? `Something went wrong (${res.status}).`),
      });
    } catch {
      setStatus({ kind: "error", message: "Network error — please try again or use the email address." });
    }
  }

  if (status.kind === "success") {
    return (
      <div className="p-8 md:p-10">
        <p className="label mb-4 text-accent">Message received</p>
        <h3 className="text-metal font-display text-4xl font-bold">Thank you.</h3>
        <p className="mt-4 text-muted">{status.message}</p>
        <button
          onClick={onDone}
          className="mt-8 border border-line-strong px-5 py-3 font-mono text-xs tracking-widest transition-colors hover:border-fg"
        >
          CLOSE
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={submit}
      onInput={(e) => clearError((e.target as HTMLInputElement).name)}
      noValidate
      className="p-6 md:p-10"
    >
      <p className="label mb-2">Project inquiry</p>
      <h3 className="text-metal mb-8 font-display text-3xl font-bold md:text-4xl">Tell me what you&apos;re building.</h3>

      {/* honeypot — hidden from humans */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Leave this empty <input name="contact_hp" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Name *" name="name" error={errors.name} autoComplete="name" />
        <Field label="Email *" name="email" type="email" error={errors.email} autoComplete="email" />
        <Field label="Company" name="company" error={errors.company} autoComplete="organization" />
        <label className="block">
          <span className="label mb-2 block">Budget</span>
          <select
            name="budget"
            defaultValue=""
            aria-invalid={!!errors.budget}
            className={`w-full border bg-ink px-4 py-3 text-sm text-fg outline-none transition-colors focus:border-accent ${
              errors.budget ? "border-accent" : "border-line-strong"
            }`}
          >
            <option value="">Select…</option>
            {BUDGETS.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
          {errors.budget && <span className="mt-1.5 block text-xs text-accent">{errors.budget}</span>}
        </label>
        <label className="block sm:col-span-2">
          <span className="label mb-2 block">Message *</span>
          <textarea
            name="message"
            rows={5}
            aria-invalid={!!errors.message}
            className={`w-full resize-y border bg-ink px-4 py-3 text-sm text-fg outline-none transition-colors focus:border-accent ${
              errors.message ? "border-accent" : "border-line-strong"
            }`}
            placeholder="Goals, timeline, current stack…"
          />
          {errors.message && (
            <span role="alert" className="mt-1.5 block text-xs text-accent">
              {errors.message}
            </span>
          )}
        </label>
      </div>

      {status.kind === "error" && (
        <p role="alert" className="mt-5 border border-accent/40 bg-accent/10 px-4 py-3 text-sm text-accent">
          {status.message}
        </p>
      )}

      <button
        type="submit"
        disabled={status.kind === "sending"}
        className="mt-8 inline-flex w-full items-center justify-center gap-3 border border-accent bg-accent px-6 py-4 font-mono text-xs font-semibold tracking-widest text-black transition-colors hover:bg-transparent hover:text-accent disabled:cursor-wait disabled:opacity-60"
      >
        {status.kind === "sending" ? "SENDING…" : "SEND MESSAGE ↗"}
      </button>
      <p className="mt-3 text-center text-xs text-dim">Stored securely · I reply within 1–2 business days.</p>
    </form>
  );
}

function Field({
  label,
  name,
  type = "text",
  error,
  autoComplete,
}: {
  label: string;
  name: string;
  type?: string;
  error?: string;
  autoComplete?: string;
}) {
  return (
    <label className="block">
      <span className="label mb-2 block">{label}</span>
      <input
        name={name}
        type={type}
        autoComplete={autoComplete}
        aria-invalid={!!error}
        className={`w-full border bg-ink px-4 py-3 text-sm text-fg outline-none transition-colors focus:border-accent ${
          error ? "border-accent" : "border-line-strong"
        }`}
      />
      {error && (
        <span role="alert" className="mt-1.5 block text-xs text-accent">
          {error}
        </span>
      )}
    </label>
  );
}
