// Shared types used by the seed file, API routes and UI components.

export type Link = { label: string; url: string };
export type Stat = { value: string; label: string };

/** Section headings and short UI copy — kept in the seed so no personal text lives in components. */
export type SiteCopy = {
  statusLabel: string;
  aboutTitle: string;
  servicesTitle: string;
  projectsTitle: string;
  timelineTitle: string;
  playTitle: string;
  contactTitle: string;
};

export type TimelineKind = "education" | "internship" | "leadership";

export type TimelineItem = {
  kind: TimelineKind;
  title: string;
  org: string;
  date: string;
  location?: string | null;
  description: string;
};

export type Profile = {
  name: string;
  brand: string;
  role: string;
  headline: string;
  tagline: string;
  intro: string;
  bio: string;
  email: string;
  location: string;
  timezone: string;
  availability: string;
  coreFocus: string;
  portrait: string;
  resumeUrl?: string | null;
  playHeadline: string;
  socials: Link[];
  stats: Stat[];
  copy: SiteCopy;
};

export type SkillCategory = {
  name: string;
  blurb: string;
  skills: string[];
};

export type Service = {
  title: string;
  summary: string;
  scope: string[];
  deliverables: string[];
  stack: string[];
};

export type ProjectLinks = { live?: string; repo?: string; caseStudy?: string };

export type Project = {
  slug: string;
  title: string;
  category: string;
  year: string;
  role: string;
  summary: string;
  description: string;
  image: string;
  tags: string[];
  highlights: Stat[];
  stack: string[];
  links: ProjectLinks;
  featured?: boolean;
};

export type ProjectSummary = Omit<Project, "description">;

export type Portfolio = {
  profile: Profile;
  timeline: TimelineItem[];
  skillCategories: SkillCategory[];
  services: Service[];
  projects: Project[];
};

export type SeedData = Portfolio;
