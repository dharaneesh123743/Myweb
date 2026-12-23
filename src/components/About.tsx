import type { Profile, SkillCategory, TimelineItem, TimelineKind } from "@/types/portfolio";
import { Reveal, SectionHeader, SideHeading } from "./ui";
import JourneyTimeline from "./JourneyTimeline";
import SkillGrid from "./SkillGrid";

const KIND_LABELS: Record<TimelineKind, string> = {
  education: "Education",
  internship: "Internships",
  leadership: "Leadership & volunteering",
};

/** Names added to the matching existing skill cards (names only; duplicates are skipped). */
const ADD_TO: Record<string, string[]> = {
  "Programming Languages": ["TypeScript"],
  Frontend: ["React", "Tailwind CSS", "HTML5 Canvas", "CSS 3D Transforms", "Web Animations API"],
  "Backend / APIs": ["Nodemailer", "Zod"],
  Databases: ["Prisma", "SQLite"],
  "Tools / DevOps": ["npm", "tsx"],
};
const norm = (n: string) => n.toLowerCase().replace(/\.js$/, "").replace(/[\s.]/g, "");

function withAdditions(categories: SkillCategory[]): SkillCategory[] {
  return categories.map((c) => {
    const extra = (ADD_TO[c.name] ?? []).filter((n) => !c.skills.some((s) => norm(s) === norm(n)));
    return extra.length ? { ...c, skills: [...c.skills, ...extra] } : c;
  });
}

export default function About({
  profile,
  timeline,
  categories,
}: {
  profile: Profile;
  timeline: TimelineItem[];
  categories: SkillCategory[];
}) {
  const groups = (Object.keys(KIND_LABELS) as TimelineKind[])
    .map((kind) => ({ kind, items: timeline.filter((t) => t.kind === kind) }))
    .filter((g) => g.items.length > 0);

  return (
    <section id="about" className="relative border-t border-line py-28 md:py-40">
      <div className="mx-auto max-w-[1400px] px-5 md:px-10">
        <SectionHeader index="01" label="About" title="Designing interfaces. Engineering what’s underneath." aside="Intro & stack" solid />

        {/* Intro */}
        <div id="about-intro" className="grid scroll-mt-24 gap-12 md:grid-cols-12">
          <Reveal className="md:col-span-3">
            <SideHeading eyebrow="About me" title="Intro" />
          </Reveal>
          <Reveal className="md:col-span-9" delay={80}>
            <p className="font-display text-2xl font-medium leading-snug text-fg md:text-4xl">Building fast, practical web software across the full stack—from interface to infrastructure.</p>
            <p className="mt-8 max-w-3xl leading-relaxed text-muted">{profile.bio}</p>
            {profile.resumeUrl && (
              <a
                href={profile.resumeUrl}
                target="_blank"
                rel="noreferrer"
                className="group mt-8 inline-flex items-center gap-2 border border-line-strong px-5 py-3 font-mono text-xs tracking-widest text-fg transition-colors hover:border-accent hover:text-accent"
              >
                VIEW RESUME (PDF) <span className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5">↗</span>
              </a>
            )}
          </Reveal>
        </div>

        {/* Tech stack */}
        <div id="tech-stack" className="mt-28 grid scroll-mt-24 gap-12 md:grid-cols-12 md:gap-x-14">
          <Reveal className="md:col-span-3">
            <SideHeading eyebrow="Skills" title="Tech stack" />
            <p className="mt-5 max-w-[16rem] text-sm text-dim">Grouped by the layer of the system it lives in.</p>
          </Reveal>
          <div className="md:col-span-9">
            <SkillGrid categories={withAdditions(categories)} />
          </div>
        </div>

        {/* Experience timeline */}
        {groups.length > 0 && (
          <JourneyTimeline
            title={profile.copy.timelineTitle}
            groups={groups.map((g) => ({ kind: g.kind, label: KIND_LABELS[g.kind], items: g.items }))}
          />
        )}
      </div>
    </section>
  );
}
