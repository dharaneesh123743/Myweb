// Single source of truth. Every claim here was copied from
// https://dharaneesh-portfolio-one.vercel.app/ (page text and case-study dialogs).

export type Project = {
  slug: "foodwise" | "pitchbridge" | "safetrace";
  name: string;
  kind: string;
  summary: string;
  problem: string;
  solution: string;
  features: string[];
  stack: string[];
  live: string;
  repo: string;
  metrics: { value: string; label: string }[];
  /** Project card and case study, as on the previous portfolio. */
  card: {
    image: string;
    badge?: string;
    tags: string[];
    highlights: { value: string; label: string }[];
    overview: string;
    stack: string[];
    impact: { value: string; label: string }[];
  };
};

export type Entry = { when: string; title: string; org: string; detail: string };

export const identity = {
  name: "Dharaneesh T R",
  initials: "DTR",
  role: "Full Stack Developer",
  degree: "B.Tech Computer Science and Business Systems",
  college: "KPR Institute of Engineering and Technology",
  location: "Coimbatore, Tamil Nadu, India",
  studyLocation: "Coimbatore, Tamil Nadu",
  timezone: "IST · UTC+05:30",
  status: "Open to opportunities",
  availability: "Open to internships and freelance projects",
  languages: "Tamil (native), English (professional), Hindi (read and write)",
};

export const links = {
  email: "dharaneeshtr07@gmail.com",
  phone: "+91 72008 92702",
  // Served by the current portfolio. Copy the PDF into /public before retiring that site.
  resume: "/resume/Dharaneesh_TR_Resume.pdf",
  portfolio: "https://dharaneesh-portfolio-one.vercel.app/",
  github: "https://github.com/dharaneesh123743",
  linkedin: "https://www.linkedin.com/in/dharaneeshtr",
};

export const projects: Project[] = [
  {
    slug: "foodwise",
    name: "FoodWise",
    kind: "Full-stack food waste reduction platform",
    summary:
      "A free food redistribution network connecting kitchens, bakeries, caterers and homes with community members and shelters, so surplus food is rescued instead of wasted.",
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
    stack: ["Full-stack", "Social impact", "Machine Learning", "Vercel"],
    card: {
      image: "/images/projects/foodwise.png",
      tags: ["Full-stack", "Social impact", "Machine Learning"],
      highlights: [
        { value: "12,480+", label: "Meals redistributed" },
        { value: "32+ t", label: "CO₂ prevented" },
        { value: "59+", label: "Partners" },
      ],
      overview: "FoodWise is a free, full-stack platform that rescues surplus food and feeds communities. It connects the people who have food left over (kitchens, bakeries, caterers and homes) with community members and shelters who can use it.",
      stack: ["Full-stack web app", "Machine Learning", "Vercel"],
      impact: [
        { value: "12,480+", label: "Meals redistributed" },
        { value: "32+ tons", label: "CO₂ prevented" },
        { value: "59+", label: "Partners" },
        { value: "100%", label: "Free" },
      ],
    },
    live: "https://foodwise-beta.vercel.app/",
    repo: "https://github.com/dharaneesh123743/Foodwise",
    // VERIFY: as published on the current site. Remove if these are demo figures.
    metrics: [
      { value: "12,480+", label: "Meals redistributed" },
      { value: "32+ t", label: "CO₂ prevented" },
      { value: "59+", label: "Partners" },
    ],
  },
  {
    slug: "pitchbridge",
    name: "PitchBridge",
    kind: "Innovator–investor connection platform · Prototype",
    summary:
      "A platform connecting innovators with investors to pitch, fund and grow ideas, built to simplify idea discovery and investor connection.",
    problem:
      "Strong ideas struggle to reach the right investors, and investors have no easy way to find ideas that match their interests.",
    solution:
      "Innovators present their ideas, investors discover the ones that fit, and the platform makes it simple to start a conversation.",
    features: [
      "Pitch pages with deck, demo video and a private data room behind an NDA",
      "Investor filters, rule-based match scores, deal pipeline and startup comparison",
      "Connection requests, chat with file sharing and meeting scheduling",
      "Admin verification, reporting and blocking, with database row-level security",
    ],
    stack: ["React", "TypeScript", "Vite", "Tailwind CSS", "Supabase", "Vercel"],
    card: {
      image: "/images/projects/pitchbridge-v2.png",
      badge: "Prototype",
      tags: ["Founder", "Prototype", "Marketplace"],
      highlights: [
        { value: "Founder", label: "Role" },
        { value: "2-sided", label: "Innovators ↔ investors" },
        { value: "MVP", label: "Prototype stage" },
      ],
      overview: "PitchBridge (“Pitch. Fund. Grow.”) is a web platform that connects innovators with investors. As founder, I designed the core workflow and the user interface for both sides of the marketplace, now with a shared database, private data rooms, chat and a deal pipeline.",
      stack: ["React", "TypeScript", "Vite", "Tailwind CSS", "Supabase", "Vercel"],
      impact: [
        { value: "Founder", label: "Role" },
        { value: "2-sided", label: "Innovators ↔ investors" },
        { value: "MVP", label: "Prototype stage" },
      ],
    },
    live: "https://bridge-builders-five.vercel.app/",
    repo: "https://github.com/dharaneesh123743/bridge-builders",
    metrics: [
      { value: "Founder", label: "Role" },
      { value: "2-sided", label: "Innovators ↔ investors" },
      { value: "MVP", label: "Prototype stage" },
    ],
  },
  {
    slug: "safetrace",
    name: "SafeTrace",
    kind: "Anonymous harassment reporting platform · Hackathon",
    summary:
      "An anonymous, token-based platform for reporting harassment and following up on a case, with a command center where an internal committee triages and resolves reports.",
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
    card: {
      image: "/images/projects/safetrace.png",
      badge: "Hackathon",
      tags: ["Full-stack", "Social impact", "Hackathon"],
      highlights: [
        { value: "2", label: "Portals" },
        { value: "SHA-256", label: "Evidence hashing" },
        { value: "0", label: "IPs stored" },
      ],
      overview: "SafeTrace is an anonymous harassment reporting and investigation platform. Survivors file a report without an account and get a tracking token; the ICC (internal committee) works every case from a command center. Cases are identified only by that token, and no IP address, device identifier or account data is stored.",
      stack: ["React", "Node.js", "Express", "Leaflet", "Vercel"],
      impact: [
        { value: "100%", label: "Anonymous" },
        { value: "2", label: "Portals: survivor and ICC" },
        { value: "1", label: "Vercel project, API included" },
      ],
    },
    live: "https://safetrace-phi.vercel.app/",
    repo: "https://github.com/dharaneesh123743/new-safe",
    metrics: [
      { value: "100%", label: "Anonymous" },
      { value: "2", label: "Portals: survivor and ICC" },
      { value: "1", label: "Vercel project, API included" },
    ],
  },
];

export const stackTiles = [
  "Next.js", "TypeScript", "React.js", "Node.js", "Express.js",
  "Prisma", "SQLite", "MongoDB", "MySQL", "Docker", "GitHub", "Vercel",
];

export const skills = [
  { group: "Languages", items: ["C", "Java", "Python", "SQL", "TypeScript"] },
  { group: "Frontend", items: ["HTML", "CSS", "React.js", "Next.js", "Tailwind CSS", "HTML5 Canvas", "CSS 3D Transforms", "Web Animations API"] },
  { group: "Backend / APIs", items: ["Node.js", "Express.js", "REST APIs", "Nodemailer", "Zod"] },
  { group: "Databases", items: ["MySQL", "MongoDB", "Prisma", "SQLite"] },
  { group: "Tools / DevOps", items: ["Git", "GitHub", "Docker", "npm", "tsx"] },
  { group: "UI/UX & Design", items: ["Figma", "Framer"] },
  { group: "Exploring", items: ["Machine Learning", "SAP", "ABAP", "Cloud Computing", "Digital Marketing"] },
];

export const internships: Entry[] = [
  { when: "May 2026 · 15 days", title: "Machine Learning Intern", org: "Reccsar", detail: "Gained introductory, practical exposure to machine learning concepts and their real-world applications." },
  { when: "Jan 2025 · 15 days", title: "Intern: SAP, ABAP & Digital Marketing", org: "Roots Pvt. Ltd.", detail: "Hands-on exposure to SAP software, ABAP programming fundamentals and digital marketing concepts." },
];

export const leadership: Entry[] = [
  { when: "Current", title: "Secretary, Department Association", org: "Vyabatech", detail: "Coordinate departmental activities, manage association responsibilities and support the planning and execution of student events." },
  { when: "Current", title: "GATE Ambassador", org: "CSBS Department", detail: "Represent the department in GATE-related initiatives and encourage students to take part in GATE awareness and academic activities." },
  { when: "Mar 2025 · Coimbatore, TN", title: "Media Team Coordinator", org: "Haxcelerate, National Level Hackathon", detail: "Led photography, videography and social media coverage, working with organizers and sponsors to keep the brand consistent and deliver media on time." },
];

export const education: Entry[] = [
  { when: "Expected Jan 2028 · Coimbatore, TN", title: "B.Tech Computer Science and Business Systems", org: "KPR Institute of Engineering and Technology", detail: "Cumulative GPA 8.0 / 10." },
  { when: "Feb 2024 · Erode, TN", title: "Higher Secondary Certificate (HSC)", org: "Saratha Institutions", detail: "Scored 90%." },
];

export const timeline = [
  { when: "Feb 2024", what: "HSC, 90%" },
  { when: "Jan 2025", what: "Roots internship" },
  { when: "Mar 2025", what: "Haxcelerate media lead" },
  { when: "May 2026", what: "Reccsar ML internship" },
  { when: "Jan 2028", what: "B.Tech (expected)" },
];

export const impact = [
  { value: 8, decimals: 1, suffix: "", label: "CGPA out of 10" },
  { value: internships.length, decimals: 0, suffix: "", label: "Internships" },
  { value: projects.length, decimals: 0, suffix: "", label: "Featured projects" },
];

export const services = [
  { name: "Full-Stack Web Applications", blurb: "End-to-end web apps with a React frontend, a Node.js/Express API and a database behind it.", scope: ["Requirement & workflow mapping", "Frontend + backend build", "Database design", "Deployment support"], deliverables: ["Working web application", "REST API", "Database schema", "Source code on GitHub"] },
  { name: "Frontend & UI/UX Design", blurb: "Clean, responsive interfaces designed in Figma and built in HTML, CSS and React.", scope: ["User flows & wireframes", "Responsive layouts", "Interactive prototypes", "Accessibility basics"], deliverables: ["Figma designs", "Responsive UI components", "Clickable prototype"] },
  { name: "Backend APIs & Databases", blurb: "Reliable APIs and well-structured data for web and mobile frontends.", scope: ["API design", "CRUD & business logic", "SQL / NoSQL data modelling", "Containerised setup"], deliverables: ["Documented REST endpoints", "Database schema & seed data", "Dockerfile"] },
  { name: "Product Prototypes & MVPs", blurb: "Turning an idea into a demo-ready prototype fast, like PitchBridge, which I founded.", scope: ["Idea & user research", "Core workflow design", "MVP build", "Pitch-ready demo"], deliverables: ["Interactive MVP", "User-flow documentation", "Iteration plan"] },
  { name: "ML-Powered Features", blurb: "Adding practical machine learning, such as FoodWise's surplus prediction, to real applications.", scope: ["Problem framing", "Data preparation", "Model prototyping", "Integration into the app"], deliverables: ["Prediction prototype", "Integrated feature", "Notes on accuracy & limits"] },
];
