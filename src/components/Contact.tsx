import { identity, links } from "@/data/portfolio";
import { ContactForm } from "./ContactForm";

const rows = [
  { label: "Phone", value: links.phone, href: `tel:${links.phone.replace(/\s/g, "")}` },
  { label: "Email", value: links.email, href: `mailto:${links.email}` },
  { label: "GitHub", value: "github.com/dharaneesh123743", href: links.github },
  { label: "LinkedIn", value: "linkedin.com/in/dharaneeshtr", href: links.linkedin },
];

export function Contact() {
  return (
    <section className="wrap py-20 sm:py-28">
      <p className="label mb-6">contact</p>
      <h1 className="display text-4xl sm:text-6xl">
        Got an idea? <span className="text-lime">Let&apos;s build it.</span>
      </h1>
      <p className="mt-6 text-mute">{identity.availability}.</p>
      <ul className="mt-14 border-t border-line">
        {rows.map((r) => (
          <li key={r.label} className="border-b border-line">
            <a
              href={r.href}
              {...(r.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
              className="group grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 py-7 md:grid-cols-[10rem_1fr_auto]"
            >
              <span className="label col-span-2 md:col-span-1">{r.label}</span>
              <span className="min-w-0 break-all text-lg font-semibold tracking-tight transition-colors group-hover:text-lime sm:text-3xl">{r.value}</span>
              <span aria-hidden className="text-2xl text-lime transition-transform group-hover:-translate-y-1 group-hover:translate-x-1">↗</span>
            </a>
          </li>
        ))}
        <li className="grid gap-y-1 border-b border-line py-7 md:grid-cols-[10rem_1fr] md:items-center md:gap-x-4">
          <span className="label">Location</span>
          <span className="text-lg font-semibold tracking-tight sm:text-3xl">Coimbatore, Tamil Nadu</span>
        </li>
      </ul>
      <ContactForm />
    </section>
  );
}
