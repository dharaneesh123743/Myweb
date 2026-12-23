import "server-only";
import { prisma } from "./prisma";
import seed from "@/data/seed";
import type {
  Portfolio,
  Profile,
  Project,
  ProjectSummary,
  Service,
  SiteCopy,
  SkillCategory,
  TimelineItem,
  TimelineKind,
} from "@/types/portfolio";

/**
 * Data access layer: every page and API route reads content through here.
 * Content comes from the SQLite database when it exists and is seeded. On hosts without a
 * database file (e.g. Vercel) it falls back to the same content bundled in src/data/seed.ts.
 */

async function fromDb<T>(fn: () => Promise<T>): Promise<T | null> {
  try {
    return await fn();
  } catch (err) {
    console.warn("[portfolio] database unavailable, using bundled content:", (err as Error).message?.split("\n")[0]);
    return null;
  }
}

function parse<T>(value: string, fallback: T): T {
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

type ProjectRow = Awaited<ReturnType<typeof prisma.project.findFirstOrThrow>>;

function toProject(row: ProjectRow): Project {
  return {
    slug: row.slug,
    title: row.title,
    category: row.category,
    year: row.year,
    role: row.role,
    summary: row.summary,
    description: row.description,
    image: row.image,
    featured: row.featured,
    tags: parse(row.tags, []),
    highlights: parse(row.highlights, []),
    stack: parse(row.stack, []),
    links: parse(row.links, {}),
  };
}

const DEFAULT_COPY: SiteCopy = {
  statusLabel: "Open to work",
  aboutTitle: "About me.",
  servicesTitle: "What I build.",
  projectsTitle: "Selected work.",
  timelineTitle: "Experience",
  playTitle: "Break it if you can.",
  contactTitle: "Let's talk.",
};

export async function getProfile(): Promise<Profile | null> {
  const row = await fromDb(() => prisma.profile.findUnique({ where: { id: "main" } }));
  if (!row) return seed.profile;
  const { id: _id, updatedAt: _u, socials, stats, copy, ...rest } = row;
  return {
    ...rest,
    socials: parse(socials, []),
    stats: parse(stats, []),
    copy: { ...DEFAULT_COPY, ...parse<Partial<SiteCopy>>(copy, {}) },
  };
}

export async function getTimeline(): Promise<TimelineItem[]> {
  const rows = await fromDb(() => prisma.timelineItem.findMany({ orderBy: { order: "asc" } }));
  if (!rows || rows.length === 0) return seed.timeline;
  return rows.map((r) => ({
    kind: r.kind as TimelineKind,
    title: r.title,
    org: r.org,
    date: r.date,
    location: r.location,
    description: r.description,
  }));
}

export async function getSkillCategories(): Promise<SkillCategory[]> {
  const rows = await fromDb(() => prisma.skillCategory.findMany({ orderBy: { order: "asc" } }));
  if (!rows || rows.length === 0) return seed.skillCategories;
  return rows.map((r) => ({ name: r.name, blurb: r.blurb, skills: parse(r.skills, []) }));
}

export async function getServices(): Promise<Service[]> {
  const rows = await fromDb(() => prisma.service.findMany({ orderBy: { order: "asc" } }));
  if (!rows || rows.length === 0) return seed.services;
  return rows.map((r) => ({
    title: r.title,
    summary: r.summary,
    scope: parse(r.scope, []),
    deliverables: parse(r.deliverables, []),
    stack: parse(r.stack, []),
  }));
}

export async function getProjects(opts: { tag?: string } = {}): Promise<Project[]> {
  const rows = await fromDb(() => prisma.project.findMany({ orderBy: { order: "asc" } }));
  const projects = rows && rows.length > 0 ? rows.map(toProject) : seed.projects;
  if (!opts.tag) return projects;
  const tag = opts.tag.toLowerCase();
  return projects.filter((p) => p.tags.some((t) => t.toLowerCase() === tag));
}

export function toSummary({ description: _d, ...rest }: Project): ProjectSummary {
  return rest;
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  const row = await fromDb(() => prisma.project.findUnique({ where: { slug } }));
  if (!row) return seed.projects.find((p) => p.slug === slug) ?? null;
  return toProject(row);
}

export class NotSeededError extends Error {
  constructor() {
    super("Database has no profile. Run `npm run db:setup` to create and seed it.");
  }
}

export async function getPortfolio(): Promise<Portfolio> {
  const [profile, timeline, skillCategories, services, projects] = await Promise.all([
    getProfile(),
    getTimeline(),
    getSkillCategories(),
    getServices(),
    getProjects(),
  ]);
  if (!profile) throw new NotSeededError();
  return { profile, timeline, skillCategories, services, projects };
}
