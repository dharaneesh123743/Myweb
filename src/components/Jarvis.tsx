"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import type { Portfolio, Service, SkillCategory, TimelineItem } from "@/types/portfolio";
import type { ProjectView } from "@/data/caseStudies";

/**
 * Jarvis — a floating assistant that knows everything on this site (profile, projects, skills,
 * experience, services, contact) and answers visitors' questions, showing the matching content
 * right inside the chat. It runs entirely in the browser from the same data the page renders,
 * so it needs no API key and can never say anything the site does not.
 */

type Data = Omit<Portfolio, "projects"> & { projects: ProjectView[] };

type Block =
  | { t: "projects"; items: ProjectView[] }
  | { t: "project"; item: ProjectView }
  | { t: "skills"; items: SkillCategory[] }
  | { t: "timeline"; items: TimelineItem[] }
  | { t: "services"; items: Service[] }
  | { t: "contact" };

type Reply = { text: string; blocks?: Block[]; chips?: string[]; scrollTo?: string };
type Msg = { id: number; from: "user" | "bot"; text: string; blocks?: Block[]; chips?: string[] };

/** Where each topic lives on the page. More specific targets come first. */
const TARGETS: { id: string; label: string; re: RegExp }[] = [
  { id: "journey-leadership", label: "the Leadership & volunteering column", re: /\b(leadership|leader|volunteering|volunteer)\b/ },
  { id: "journey-internship", label: "the Internships column", re: /\b(internships?|interns?)\b/ },
  { id: "journey-education", label: "the Education column", re: /\b(education|studies|college|degree)\b/ },
  { id: "tech-stack", label: "the Tech stack", re: /\b(tech ?stack|stack|skills?|technologies|tools)\b/ },
  { id: "journey", label: "the Journey (experience & leadership)", re: /\b(journey|experience|timeline|career)\b/ },
  { id: "about-intro", label: "the Intro", re: /\b(intro|introduction|about me|bio)\b/ },
  { id: "services", label: "the Services section", re: /\bservices?\b/ },
  { id: "projects", label: "the Projects section", re: /\b(projects?|work|case ?stud(y|ies))\b/ },
  { id: "play", label: "the Playground", re: /\b(play|playground)\b/ },
  { id: "contact", label: "the Contact section", re: /\b(contact|inquiry|enquiry|get in touch|form)\b/ },
  { id: "footer", label: "the footer", re: /\b(footer|bottom|end of (the )?page)\b/ },
  { id: "about", label: "the About section", re: /\babout\b/ },
  { id: "home", label: "the top of the page", re: /\b(home|top|hero|start|beginning)\b/ },
];

const STOP = new Set(
  "the a an and or of to in on for with is are was were be do does did you your yours me my i we it its this that these those what who how can could would should about tell show give list any some all please hey hi hello jarvis dharaneesh".split(
    " ",
  ),
);

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9+#.\s]/g, " ").replace(/\s+/g, " ").trim();
const squash = (s: string) => norm(s).replace(/[\s.]/g, "");
const has = (q: string, re: RegExp) => re.test(q);

function buildEngine(data: Data) {
  const { profile, timeline, skillCategories, services, projects } = data;
  const first = profile.name.split(" ")[0];

  const findProject = (q: string) => {
    const sq = squash(q);
    return projects.find((p) => sq.includes(squash(p.slug)) || sq.includes(squash(p.title)));
  };

  const projectDetail = (p: ProjectView): Reply => {
    const cs = p.cs;
    const lines = [
      `${p.title} — ${p.category}.`,
      cs?.overview ?? p.description,
      cs?.problem ? `Problem: ${cs.problem}` : "",
      cs?.solution ? `Solution: ${cs.solution}` : "",
      cs?.features?.length ? `Key features: ${cs.features.join("; ")}.` : "",
      p.stack.length ? `Built with ${p.stack.join(", ")}.` : "",
    ].filter(Boolean);
    return {
      text: lines.join("\n\n"),
      blocks: [{ t: "project", item: p }],
      chips: ["Show all projects", "Tech stack", "Contact"],
      scrollTo: `project-${p.slug}`,
    };
  };

  const allSkillNames = skillCategories.flatMap((c) => c.skills.map((s) => ({ s, c: c.name })));

  const searchDocs = (q: string): Reply | null => {
    const tokens = norm(q)
      .split(" ")
      .filter((w) => w.length > 2 && !STOP.has(w));
    if (!tokens.length) return null;
    type Doc = { score: number; reply: () => Reply };
    const docs: Doc[] = [];
    const score = (text: string) => tokens.reduce((n, t) => n + (norm(text).includes(t) ? 1 : 0), 0);

    for (const p of projects) {
      const sc = score([p.title, p.category, p.summary, p.description, p.tags.join(" "), p.stack.join(" "), p.cs?.features.join(" ") ?? ""].join(" "));
      if (sc) docs.push({ score: sc, reply: () => projectDetail(p) });
    }
    for (const s of services) {
      const sc = score([s.title, s.summary, s.scope.join(" "), s.stack.join(" ")].join(" "));
      if (sc)
        docs.push({
          score: sc,
          reply: () => ({ text: `${s.title}: ${s.summary}`, blocks: [{ t: "services", items: [s] }], chips: ["All services", "Contact"], scrollTo: "services" }),
        });
    }
    for (const t of timeline) {
      const sc = score([t.title, t.org, t.description, t.kind].join(" "));
      if (sc)
        docs.push({
          score: sc,
          reply: () => ({ text: `${t.title} at ${t.org} (${t.date}).`, blocks: [{ t: "timeline", items: [t] }], chips: ["Full journey", "Projects"], scrollTo: `journey-${t.kind}` }),
        });
    }
    for (const c of skillCategories) {
      const sc = score([c.name, c.blurb, c.skills.join(" ")].join(" "));
      if (sc)
        docs.push({ score: sc, reply: () => ({ text: `${c.name}: ${c.skills.join(", ")}.`, blocks: [{ t: "skills", items: [c] }], chips: ["Tech stack", "Projects"], scrollTo: "tech-stack" }) });
    }
    const bioScore = score([profile.bio, profile.intro, profile.coreFocus, profile.headline].join(" "));
    if (bioScore) docs.push({ score: bioScore, reply: () => ({ text: profile.bio, chips: ["Projects", "Tech stack", "Contact"], scrollTo: "about-intro" }) });

    docs.sort((a, b) => b.score - a.score);
    return docs.length ? docs[0].reply() : null;
  };

  const timelineReply = (q: string): Reply => {
    const kind = has(q, /\b(education|study|college|school|degree|university)\b/)
      ? "education"
      : has(q, /\b(intern|internship|work experience|job)\b/)
        ? "internship"
        : has(q, /\b(leader|leadership|club|lead)\b/)
          ? "leadership"
          : null;
    const items = kind ? timeline.filter((t) => t.kind === kind) : timeline;
    const label = kind === "education" ? "education" : kind === "internship" ? "internships" : kind === "leadership" ? "leadership roles" : "journey";
    return {
      text: items.length ? `Here is ${first}'s ${label}.` : `I don't have ${label} details listed.`,
      blocks: items.length ? [{ t: "timeline", items }] : undefined,
      chips: ["Show me the projects", "Tech stack", "Contact"],
      scrollTo: kind ? `journey-${kind}` : "journey",
    };
  };

  function reply(raw: string, last: { project?: string }): Reply {
    const q = norm(raw);

    // 1. navigation: "go to / take me to / scroll to …" moves the page to exactly that part
    if (has(q, /\b(go to|take me|scroll|jump|navigate|move to|bring me|head to|visit|open(?! to))\b/)) {
      const target = TARGETS.find((t) => t.re.test(q));
      if (target) {
        return { text: `Taking you to ${target.label}.`, scrollTo: target.id, chips: ["Show me the projects", "Tech stack", "Contact"] };
      }
      if (!findProject(q) && has(q, /\b(go to|take me|scroll|jump|navigate|move to|bring me|head to)\b/)) {
        return {
          text: "I couldn't find a part of the site with that name. I can take you to: Intro, Tech stack, Journey, Education, Internships, Leadership, Services, Projects, Playground, Contact or the footer.",
          chips: ["Go to projects", "Go to tech stack", "Go to leadership", "Go to contact"],
        };
      }
    }

    // 2. greetings / thanks / help
    if (has(q, /^(hi|hello|hey|yo|hii+|good (morning|afternoon|evening)|sup)\b/) && q.split(" ").length <= 4) {
      return {
        text: `Hi! I'm Jarvis, ${profile.name}'s portfolio assistant. Ask me about the projects, skills, experience, services, or how to get in touch.`,
        chips: ["Show me the projects", "Tech stack", "Experience", "Contact"],
      };
    }
    if (has(q, /\b(thanks?|thank you|thx|great|awesome|cool|nice)\b/) && q.split(" ").length <= 5) {
      return { text: "You're welcome! Anything else you'd like to know?", chips: ["Show me the projects", "Contact"] };
    }
    if (has(q, /\b(help|what can you do|commands?|options)\b/)) {
      return {
        text: `I know everything on this site. Try: "show me the projects", "tell me about SafeTrace", "what is the tech stack", "his experience", "what services does he offer", or "how do I contact him".`,
        chips: ["Show me the projects", "Tech stack", "Services", "Contact"],
      };
    }

    // 3. a specific project
    const p = findProject(q);
    if (p) return projectDetail(p);
    if (last.project && has(q, /\b(more|details?|features?|problem|solution|impact)\b/) && !has(q, /\b(projects|contact|skills?|services?)\b/)) {
      const lp = projects.find((x) => x.slug === last.project);
      if (lp) return projectDetail(lp);
    }

    // 4. contact (before projects so "hire" etc. is handled)
    if (has(q, /\b(contact|email|mail|reach|phone|hire|hiring|get in touch|social|github|linkedin|resume|cv)\b/)) {
      return {
        text: `You can reach ${first} at ${profile.email}. ${profile.availability ? profile.availability + "." : ""}`.trim(),
        blocks: [{ t: "contact" }],
        chips: ["Show me the projects", "Services"],
        scrollTo: "contact",
      };
    }

    // 5. projects
    if (has(q, /\b(projects?|work|portfolio|built|build|made|apps?|case ?stud(y|ies)|showcase|demo)\b/)) {
      return {
        text: `${first} has ${projects.length} featured projects: ${projects.map((x) => x.title).join(", ")}. Ask me about any of them for details.`,
        blocks: [{ t: "projects", items: projects }],
        chips: projects.map((x) => `Tell me about ${x.title}`),
        scrollTo: "projects",
      };
    }

    // 6. skills / tech stack
    const ql = ` ${q} `;
    const skillHit = allSkillNames.find(({ s }) => {
      const key = norm(s);
      return ql.includes(` ${key} `) || ql.includes(` ${key.replace(/\.js$/, "")} `);
    });
    if (has(q, /\b(skills?|tech|stack|technolog(y|ies)|languages?|tools?|frameworks?|know|expertise|good at)\b/) || skillHit) {
      if (skillHit && !has(q, /\b(skills?|tech stack|stack|technologies)\b/)) {
        const used = projects.filter((x) => x.stack.some((s) => norm(s).includes(norm(skillHit.s))));
        return {
          text: `Yes — ${skillHit.s} is listed under ${skillHit.c}.${used.length ? ` It's used in ${used.map((x) => x.title).join(", ")}.` : ""}`,
          blocks: used.length ? [{ t: "projects", items: used }] : [{ t: "skills", items: skillCategories.filter((c) => c.name === skillHit.c) }],
          chips: ["Tech stack", "Show me the projects"],
          scrollTo: used.length ? "projects" : "tech-stack",
        };
      }
      return { text: `Here is ${first}'s tech stack, grouped by layer.`, blocks: [{ t: "skills", items: skillCategories }], chips: ["Show me the projects", "Experience"], scrollTo: "tech-stack" };
    }

    // 7. experience / education / leadership
    if (!has(q, /\b(open to|available|availability)\b/) && has(q, /\b(experience|education|study|studied|college|university|degree|intern(ship)?s?|leadership|journey|timeline|career|background|qualification)\b/)) {
      return timelineReply(q);
    }

    // 8. services
    if (has(q, /\b(services?|offer|freelance|what do you do|what does he do|available for|work with)\b/)) {
      return { text: `Here is what ${first} offers.`, blocks: [{ t: "services", items: services }], chips: ["Show me the projects", "Contact"], scrollTo: "services" };
    }

    // 9. availability / location / time zone
    if (has(q, /\b(available|availability|open to)\b/)) {
      return { text: profile.availability || `Get in touch to ask about availability.`, chips: ["Contact", "Services"], scrollTo: "contact" };
    }
    if (has(q, /\b(where|location|based|live|city|timezone|time zone|from)\b/)) {
      return { text: `${first} is based in ${profile.location} (${profile.timezone}).`, chips: ["Contact", "Show me the projects"], scrollTo: "home" };
    }

    // 10. who / about
    if (has(q, /\b(who|about|yourself|introduce|bio|profile|role|do for a living|focus)\b/)) {
      return {
        text: `${profile.name} — ${profile.role}. ${profile.bio}`,
        chips: ["Show me the projects", "Tech stack", "Experience", "Contact"],
        scrollTo: "about-intro",
      };
    }

    // 11. search every piece of content
    const found = searchDocs(raw);
    if (found) return found;

    return {
      text: `I couldn't find that on ${first}'s site. I can tell you about the projects, skills, experience, services, or how to contact him.`,
      chips: ["Show me the projects", "Tech stack", "Experience", "Contact"],
    };
  }

  return { reply, first };
}

export default function Jarvis({ data }: { data: Data }) {
  const engine = useMemo(() => buildEngine(data), [data]);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [input, setInput] = useState("");
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const idRef = useRef(1);
  const last = useRef<{ project?: string }>({});
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // greeting on first open
  useEffect(() => {
    if (open && msgs.length === 0) {
      setMsgs([
        {
          id: idRef.current++,
          from: "bot",
          text: `Hi, I'm Jarvis — ${data.profile.name}'s portfolio assistant. Ask me anything about his work, for example "show me the projects".`,
          chips: ["Show me the projects", "Tech stack", "Experience", "Contact"],
        },
      ]);
    }
    if (open) setTimeout(() => inputRef.current?.focus(), 50);
  }, [open, msgs.length, data.profile.name]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [msgs, busy]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const goTo = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: id.startsWith("project-") ? "center" : "start" });
    if (!calm) {
      // brief coral outline so the visitor sees exactly what the answer refers to
      el.animate(
        [
          { outline: "2px solid rgba(255,77,45,0)", outlineOffset: "10px" },
          { outline: "2px solid rgba(255,77,45,0.85)", outlineOffset: "10px", offset: 0.3 },
          { outline: "2px solid rgba(255,77,45,0)", outlineOffset: "10px" },
        ],
        { duration: 1800, delay: 500 },
      );
    }
  }, []);

  const send = useCallback(
    (text: string) => {
      const t = text.trim();
      if (!t || busy) return;
      setMsgs((m) => [...m, { id: idRef.current++, from: "user", text: t }]);
      setInput("");
      setBusy(true);
      const r = engine.reply(t, last.current);
      const one = r.blocks?.find((b) => b.t === "project");
      if (one && one.t === "project") last.current.project = one.item.slug;
      window.setTimeout(() => {
        setMsgs((m) => [...m, { id: idRef.current++, from: "bot", text: r.text, blocks: r.blocks, chips: r.chips }]);
        setBusy(false);
        if (r.scrollTo) {
          goTo(r.scrollTo);
          // on phones the chat covers the page, so tuck it away; the button reopens it with the conversation intact
          if (window.innerWidth < 640) window.setTimeout(() => setOpen(false), 900);
        }
      }, 450);
    },
    [busy, engine, goTo],
  );

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    send(input);
  };

  return (
    <>
      {!open && (
        <button
          onClick={() => setOpen(true)}
          aria-label="Open Jarvis assistant"
          className="group fixed bottom-5 right-5 z-[60] flex items-center gap-3 border border-accent bg-ink/90 py-3 pl-3 pr-5 font-mono text-xs tracking-widest text-fg shadow-[0_0_30px_-8px_rgba(255,77,45,0.6)] backdrop-blur transition-colors hover:bg-accent hover:text-black md:bottom-8 md:right-8"
        >
          <span className="relative grid h-8 w-8 place-items-center rounded-full border border-accent/70">
            <span className="absolute h-2 w-2 animate-pulse-dot rounded-full bg-accent group-hover:bg-black" />
          </span>
          ASK JARVIS
        </button>
      )}

      {open && (
        <section
          role="dialog"
          aria-label="Jarvis assistant"
          className="fixed inset-x-0 bottom-0 z-[60] flex h-[78vh] flex-col border border-line-strong bg-panel shadow-[0_0_60px_-10px_rgba(0,0,0,0.9)] sm:inset-x-auto sm:bottom-6 sm:right-6 sm:h-[620px] sm:max-h-[85vh] sm:w-[400px]"
        >
          <header className="flex items-center justify-between border-b border-line px-4 py-3">
            <div className="flex items-center gap-3">
              <span className="relative grid h-8 w-8 place-items-center rounded-full border border-accent/70">
                <span className="h-2 w-2 animate-pulse-dot rounded-full bg-accent" />
              </span>
              <div>
                <p className="font-display text-sm font-semibold leading-none">Jarvis</p>
                <p className="mt-1 font-mono text-[0.62rem] uppercase tracking-wider text-dim">Portfolio assistant</p>
              </div>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Close" className="px-2 py-1 text-muted transition-colors hover:text-fg">
              ✕
            </button>
          </header>

          <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
            {msgs.map((m) => (
              <div key={m.id} className={m.from === "user" ? "flex justify-end" : "flex flex-col items-start gap-3"}>
                {m.from === "user" ? (
                  <p className="max-w-[85%] border border-accent/50 bg-accent/10 px-3 py-2 text-sm text-fg">{m.text}</p>
                ) : (
                  <>
                    <p className="max-w-[92%] whitespace-pre-line border border-line bg-panel-2 px-3 py-2 text-sm leading-relaxed text-fg/90">{m.text}</p>
                    {m.blocks?.map((b, i) => (
                      <BlockView key={i} block={b} data={data} goTo={goTo} />
                    ))}
                    {m.chips && (
                      <div className="flex flex-wrap gap-2">
                        {m.chips.map((c) => (
                          <button
                            key={c}
                            onClick={() => send(c)}
                            className="rounded-full border border-line-strong px-3 py-1 font-mono text-[0.68rem] text-muted transition-colors hover:border-accent hover:text-accent"
                          >
                            {c}
                          </button>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            ))}
            {busy && (
              <p className="inline-flex gap-1 border border-line bg-panel-2 px-3 py-2" aria-label="Jarvis is typing">
                <Dot d="0ms" />
                <Dot d="150ms" />
                <Dot d="300ms" />
              </p>
            )}
            <div ref={endRef} />
          </div>

          <form onSubmit={onSubmit} className="flex gap-2 border-t border-line p-3">
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about projects, skills, contact…"
              maxLength={300}
              className="min-w-0 flex-1 border border-line-strong bg-ink px-3 py-2.5 text-sm text-fg outline-none transition-colors placeholder:text-dim focus:border-accent"
            />
            <button
              type="submit"
              disabled={!input.trim() || busy}
              className="border border-accent bg-accent px-4 font-mono text-xs font-semibold tracking-widest text-black transition-colors hover:bg-transparent hover:text-accent disabled:opacity-40"
            >
              SEND
            </button>
          </form>
        </section>
      )}
    </>
  );
}

function Dot({ d }: { d: string }) {
  return <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-muted" style={{ animationDelay: d }} />;
}

function Chip({ children }: { children: React.ReactNode }) {
  return <span className="rounded-full border border-line-strong px-2 py-0.5 font-mono text-[0.62rem] text-muted">{children}</span>;
}

function LinkBtn({ href, children, primary }: { href: string; children: React.ReactNode; primary?: boolean }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center gap-1 border px-3 py-1.5 font-mono text-[0.66rem] tracking-wider transition-colors ${
        primary ? "border-accent bg-accent text-black hover:bg-transparent hover:text-accent" : "border-line-strong text-fg hover:border-accent hover:text-accent"
      }`}
    >
      {children} ↗
    </a>
  );
}

function ProjectCard({ p, goTo }: { p: ProjectView; goTo: (id: string) => void }) {
  return (
    <article className="w-full overflow-hidden border border-line-strong bg-ink">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={p.image}
        alt={`${p.title} preview`}
        loading="lazy"
        onError={(e) => {
          const el = e.currentTarget;
          if (!el.src.endsWith("/images/projects/placeholder.svg")) el.src = "/images/projects/placeholder.svg";
        }}
        className="aspect-video w-full object-cover object-top"
      />
      <div className="space-y-2 p-3">
        <p className="label !text-[0.6rem]">{p.category}</p>
        <h4 className="font-display text-lg font-bold leading-tight">{p.title}</h4>
        <p className="text-xs leading-relaxed text-muted">{p.summary}</p>
        <div className="flex flex-wrap gap-1.5">
          {p.tags.map((t) => (
            <Chip key={t}>{t}</Chip>
          ))}
        </div>
        <div className="flex flex-wrap gap-2 pt-1">
          {p.links.live && <LinkBtn href={p.links.live} primary>Live</LinkBtn>}
          {p.links.repo && <LinkBtn href={p.links.repo}>GitHub</LinkBtn>}
          <button
            onClick={() => goTo("projects")}
            className="border border-line-strong px-3 py-1.5 font-mono text-[0.66rem] tracking-wider text-fg transition-colors hover:border-accent hover:text-accent"
          >
            VIEW ON PAGE ↓
          </button>
        </div>
      </div>
    </article>
  );
}

function BlockView({ block, data, goTo }: { block: Block; data: Data; goTo: (id: string) => void }) {
  switch (block.t) {
    case "projects":
      return (
        <div className="w-full space-y-3">
          {block.items.map((p) => (
            <ProjectCard key={p.slug} p={p} goTo={goTo} />
          ))}
        </div>
      );
    case "project":
      return <ProjectCard p={block.item} goTo={goTo} />;
    case "skills":
      return (
        <div className="w-full space-y-3 border border-line bg-ink p-3">
          {block.items.map((c) => (
            <div key={c.name}>
              <p className="label !text-[0.6rem] !text-accent">{c.name}</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {c.skills.map((s) => (
                  <Chip key={s}>{s}</Chip>
                ))}
              </div>
            </div>
          ))}
        </div>
      );
    case "timeline":
      return (
        <ol className="w-full space-y-3 border border-line bg-ink p-3">
          {block.items.map((t, i) => (
            <li key={i} className="border-l border-accent/60 pl-3">
              <p className="font-mono text-[0.62rem] uppercase tracking-wider text-dim">
                {t.kind} · {t.date}
              </p>
              <p className="text-sm font-semibold">{t.title}</p>
              <p className="text-xs text-muted">{t.org}</p>
              {t.description && <p className="mt-1 text-xs leading-relaxed text-muted">{t.description}</p>}
            </li>
          ))}
        </ol>
      );
    case "services":
      return (
        <div className="w-full space-y-3">
          {block.items.map((s) => (
            <div key={s.title} className="border border-line bg-ink p-3">
              <p className="text-sm font-semibold">{s.title}</p>
              <p className="mt-1 text-xs leading-relaxed text-muted">{s.summary}</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {s.stack.map((x) => (
                  <Chip key={x}>{x}</Chip>
                ))}
              </div>
            </div>
          ))}
        </div>
      );
    case "contact":
      return (
        <div className="w-full space-y-2 border border-line bg-ink p-3">
          <a href={`mailto:${data.profile.email}`} className="block text-sm text-accent hover:underline">
            {data.profile.email}
          </a>
          <div className="flex flex-wrap gap-2">
            {data.profile.socials.map((s) => (
              <LinkBtn key={s.url} href={s.url}>
                {s.label}
              </LinkBtn>
            ))}
            {data.profile.resumeUrl && <LinkBtn href={data.profile.resumeUrl}>Resume</LinkBtn>}
          </div>
          <button
            onClick={() => goTo("contact")}
            className="border border-line-strong px-3 py-1.5 font-mono text-[0.66rem] tracking-wider text-fg transition-colors hover:border-accent hover:text-accent"
          >
            OPEN INQUIRY FORM ↓
          </button>
        </div>
      );
  }
}
