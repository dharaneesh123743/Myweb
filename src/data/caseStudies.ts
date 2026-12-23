import type { Link, Project, Stat } from "@/types/portfolio";

/**
 * Case-study content for the Projects cards + "View Case Study" modal.
 * Keyed by project slug. Anything set here overrides the database/seed value
 * for the card (image, summary, tags, highlights, links, stack).
 *
 * Screenshots: drop these two files into  public/images/projects/
 *   foodwise.png     (FoodWise landing page – "Rescue Food. Feed Communities.")
 *   pitchbridge.png  (PitchBridge landing page – "Pitch. Fund. Grow.")
 */
export type CaseStudy = {
  image: string;
  summary: string;
  tags: string[];
  highlights?: Stat[]; // the 3 numbers shown on the card
  links: { live?: string; repo: string };
  overview: string;
  problem: string;
  solution: string;
  features: string[];
  stack: string[];
  impact: Stat[];
};

export const caseStudies: Record<string, CaseStudy> = {
  foodwise: {
    image: "/images/projects/foodwise.png",
    summary:
      "A free food redistribution network connecting kitchens, bakeries, caterers and homes with community members and shelters, so surplus food is rescued instead of wasted.",
    tags: ["Full-stack", "Social impact", "Machine Learning"],
    highlights: [
      { value: "12,480+", label: "Meals redistributed" },
      { value: "32+ t", label: "CO₂ prevented" },
      { value: "59+", label: "Partners" },
    ],
    links: {
      live: "https://foodwise-beta.vercel.app/",
      repo: "https://github.com/dharaneesh123743/Foodwise",
    },
    overview:
      "FoodWise is a free, full-stack platform that rescues surplus food and feeds communities. It connects the people who have food left over (kitchens, bakeries, caterers and homes) with community members and shelters who can use it.",
    problem:
      "Good food gets thrown away every day while people and shelters nearby need it. Surplus is unpredictable and short-lived, and providers have no simple way to reach the right people quickly.",
    solution:
      "Providers list surplus food in a few steps. Consumers and NGOs discover it by location, and a donation workflow handles the hand-off. A machine-learning model predicts likely surplus so providers can plan ahead.",
    features: [
      "Surplus listings for kitchens, bakeries, caterers and homes",
      "Location-based discovery for community members and shelters",
      "Donation workflow for a clean hand-off",
      "Machine-learning surplus prediction",
      "Three user groups: providers, consumers and NGOs",
      "Completely free to use",
    ],
    // REVIEW: replace with the exact stack used in the repo
    stack: ["Full-stack web app", "Machine Learning", "Vercel"],
    impact: [
      { value: "12,480+", label: "Meals redistributed" },
      { value: "32+ tons", label: "CO₂ prevented" },
      { value: "59+", label: "Partners" },
      { value: "100%", label: "Free" },
    ],
  },
  safetrace: {
    image: "/images/projects/safetrace.png",
    summary:
      "An anonymous, token-based platform for reporting harassment and following up on a case, with a command center where an internal committee triages and resolves reports.",
    tags: ["Full-stack", "Social impact", "Hackathon"],
    highlights: [
      { value: "2", label: "Portals" },
      { value: "SHA-256", label: "Evidence hashing" },
      { value: "0", label: "IPs stored" },
    ],
    links: {
      live: "https://safetrace-phi.vercel.app/",
      repo: "https://github.com/dharaneesh123743/new-safe",
    },
    overview:
      "SafeTrace is an anonymous harassment reporting and investigation platform. Survivors file a report without an account and get a tracking token; the ICC (internal committee) works every case from a command center. Cases are identified only by that token, and no IP address, device identifier or account data is stored.",
    problem:
      "Survivors often stay silent because reporting feels unsafe, and once a complaint is filed they rarely hear back. Committees, in turn, lack a clear view of urgent cases and where incidents cluster.",
    solution:
      "A Survivor Portal for anonymous reporting, case tracking and an encrypted two-way thread, plus an ICC Command Center with stats, an emergency triage panel, a zone heat map, analytics and a security audit trail.",
    features: [
      "Anonymous report filing with a generated tracking token",
      "AI auto-polish to clarify the incident description",
      "Evidence locker with a SHA-256 hash computed in the browser",
      "Case status tracker and two-way messaging by token",
      "ICC emergency triage with status updates and chat",
      "Incident heat map, analytics and hotspots",
      "Security audit trail for every case action",
    ],
    stack: ["React", "Node.js", "Express", "Leaflet", "Vercel"],
    impact: [
      { value: "100%", label: "Anonymous" },
      { value: "2", label: "Portals: survivor and ICC" },
      { value: "1", label: "Vercel project, API included" },
    ],
  },
  pitchbridge: {
    image: "/images/projects/pitchbridge.png",
    summary:
      "A platform connecting innovators with investors to pitch, fund and grow ideas, built to simplify idea discovery and investor connection.",
    tags: ["Founder", "Prototype", "Marketplace"],
    links: {
      live: "https://bridge-builders-five.vercel.app/",
      repo: "https://github.com/dharaneesh123743/bridge-builders",
    },
    overview:
      "PitchBridge (“Pitch. Fund. Grow.”) is a web platform that connects innovators with investors. As founder, I designed the core workflow and the user interface for both sides of the marketplace.",
    problem:
      "Strong ideas struggle to reach the right investors, and investors have no easy way to find ideas that match their interests.",
    solution:
      "Innovators present their ideas, investors discover the ones that fit, and the platform makes it simple to start a conversation.",
    features: [
      "Innovator workflow for presenting and pitching ideas",
      "Investor workflow for browsing and shortlisting",
      "Idea discovery matched to investor interests",
      "Direct investor–innovator connections",
    ],
    stack: ["React.js", "Next.js", "Node.js", "Vercel"],
    impact: [
      { value: "Founder", label: "Role" },
      { value: "2-sided", label: "Innovators ↔ investors" },
      { value: "MVP", label: "Prototype stage" },
    ],
  },
};

/** Projects that are not in the database yet. Skipped automatically once a project with the same slug is seeded. */
const EXTRA_PROJECTS: Project[] = [
  {
    slug: "safetrace",
    title: "SafeTrace",
    category: "Anonymous harassment reporting platform",
    year: "Hackathon",
    role: "Full-Stack Developer",
    summary: "",
    description: "",
    image: "/images/projects/safetrace.png",
    tags: [],
    highlights: [],
    stack: [],
    links: {},
  },
];

export function withExtraProjects(projects: Project[]): Project[] {
  const have = new Set(projects.map((p) => p.slug));
  return [...projects, ...EXTRA_PROJECTS.filter((p) => !have.has(p.slug))];
}

export type ProjectView = Project & { cs?: CaseStudy };

/** Merge DB/seed project data with the case-study overrides. */
export function withCaseStudy(p: Project): ProjectView {
  const cs = caseStudies[p.slug];
  if (!cs) return p;
  const links: Project["links"] = { ...p.links, live: cs.links.live, repo: cs.links.repo };
  return {
    ...p,
    image: cs.image,
    summary: cs.summary,
    tags: cs.tags,
    highlights: cs.highlights ?? p.highlights,
    stack: cs.stack,
    links,
    cs,
  };
}

export type { Link };
