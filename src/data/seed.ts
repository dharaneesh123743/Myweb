/**
 * ─────────────────────────────────────────────────────────────
 *  SINGLE SOURCE OF TRUTH FOR ALL SITE CONTENT
 * ─────────────────────────────────────────────────────────────
 *  Edit this file, then run:   npm run db:seed
 *
 *  Images live in /public/images:
 *    /public/images/portrait/dharaneesh-original.jpg  → untouched original photo
 *    /public/images/portrait/dharaneesh-portrait.jpg  → dark-theme version used in the hero
 *                                                        (regenerate with scripts/make-portrait.ps1)
 *    /public/images/projects/<slug>.svg|png|jpg       → one preview per project (16:10)
 *    /public/images/projects/placeholder.svg          → automatic fallback if an image is missing
 *  Resume PDF: /public/resume/Dharaneesh_TR_Resume.pdf
 *
 *  Sources: Dharaneesh_TR_Resume.pdf and the previous portfolio (v3).
 *  Lines marked  // REVIEW  are placeholders or wording to confirm.
 * ─────────────────────────────────────────────────────────────
 */
import type { SeedData } from "../types/portfolio";

export const seed: SeedData = {
  profile: {
    name: "Dharaneesh T R",
    brand: "DTR",
    role: "Full Stack Developer",
    headline: "DHARANEESH",
    tagline:
      "Computer Science & Business Systems student building modern web applications, clean interfaces and practical solutions to real-world problems.",
    intro:
      "I turn ideas into working software. From PitchBridge, a prototype connecting innovators with investors, to FoodWise, a full-stack platform redistributing surplus food, I build across frontend, backend and data, and I learn fast whatever the problem needs next.",
    bio:
      "I'm a Computer Science and Business Systems engineering student at KPR Institute of Engineering and Technology (CGPA 8.0 / 10, graduating January 2028). I enjoy working across frontend and backend technologies, designing user-friendly interfaces and exploring cloud and machine learning. Beyond coding, I serve as Secretary of the department association, act as the department's GATE Ambassador and coordinated media for a national-level hackathon. I speak Tamil (native) and English (professional), and I can read and write Hindi.",
    email: "dharaneeshtr07@gmail.com",
    location: "Erode, Tamil Nadu, India",
    timezone: "IST (UTC+05:30)",
    availability: "Open to internships and freelance projects", // REVIEW: confirm availability wording
    coreFocus: "Full-stack web apps, UI/UX & applied machine learning",
    portrait: "/images/portrait/dharaneesh-portrait.jpg",
    resumeUrl: "/resume/Dharaneesh_TR_Resume.pdf",
    playHeadline: "BUILD BREAK LEARN", // REVIEW: playground + footer headline
    socials: [
      { label: "GitHub", url: "https://github.com/dharaneesh123743" },
      { label: "LinkedIn", url: "https://www.linkedin.com/in/dharaneeshtr" },
      // Add Instagram / X here when you want them shown.
    ],
    stats: [
      { value: "8.0", label: "CGPA / 10" },
      { value: "02", label: "Internships" },
      { value: "2028", label: "Graduating" },
    ],
    copy: {
      statusLabel: "Open to opportunities",
      aboutTitle: "Building ideas into digital experiences.",
      servicesTitle: "What I can build for you.",
      projectsTitle: "Selected work.",
      timelineTitle: "Experience & leadership",
      playTitle: "Break it if you can.",
      contactTitle: "Got an idea? Let's build it.",
    },
  },

  timeline: [
    {
      kind: "education",
      title: "B.Tech Computer Science and Business Systems",
      org: "KPR Institute of Engineering and Technology",
      date: "Expected Jan 2028",
      location: "Coimbatore, TN",
      description: "Cumulative GPA 8.0 / 10.",
    },
    {
      kind: "education",
      title: "Higher Secondary Certificate (HSC)",
      org: "Saratha Institutions",
      date: "Feb 2024",
      location: "Erode, TN",
      description: "Scored 90%.",
    },
    {
      kind: "internship",
      title: "Machine Learning Intern",
      org: "Reccsar",
      date: "May 2026 · 15 days",
      location: null,
      description:
        "Gained introductory, practical exposure to machine learning concepts and their real-world applications.",
    },
    {
      kind: "internship",
      title: "Intern: SAP, ABAP & Digital Marketing",
      org: "Roots Pvt. Ltd.",
      date: "Jan 2025 · 15 days",
      location: null,
      description:
        "Hands-on exposure to SAP software, ABAP programming fundamentals and digital marketing concepts.",
    },
    {
      kind: "leadership",
      title: "Secretary, Department Association",
      org: "Vyabatech",
      date: "Current",
      location: null,
      description:
        "Coordinate departmental activities, manage association responsibilities and support the planning and execution of student events.",
    },
    {
      kind: "leadership",
      title: "GATE Ambassador",
      org: "CSBS Department",
      date: "Current",
      location: null,
      description:
        "Represent the department in GATE-related initiatives and encourage students to take part in GATE awareness and academic activities.",
    },
    {
      kind: "leadership",
      title: "Media Team Coordinator",
      org: "Haxcelerate, National Level Hackathon",
      date: "Mar 2025",
      location: "Coimbatore, TN",
      description:
        "Led photography, videography and social media coverage, working with organizers and sponsors to keep the brand consistent and deliver media on time.",
    },
  ],

  skillCategories: [
    {
      name: "Programming Languages",
      blurb: "The fundamentals I build on.",
      skills: ["C", "Java", "Python", "SQL"],
    },
    {
      name: "Frontend",
      blurb: "Interfaces that are clear and responsive.",
      skills: ["HTML", "CSS", "React.js", "Next.js"],
    },
    {
      name: "Backend / APIs",
      blurb: "Servers and APIs behind the UI.",
      skills: ["Node.js", "Express.js", "REST APIs"],
    },
    {
      name: "Databases",
      blurb: "Relational and document data.",
      skills: ["MySQL", "MongoDB"],
    },
    {
      name: "Tools / DevOps",
      blurb: "Versioned, containerised, reproducible.",
      skills: ["Git", "GitHub", "Docker"],
    },
    {
      name: "UI/UX & Design",
      blurb: "From wireframe to interactive prototype.",
      skills: ["Figma", "Framer"],
    },
    {
      name: "Exploring",
      blurb: "Areas I've had hands-on exposure to.",
      skills: ["Machine Learning", "SAP", "ABAP", "Cloud Computing", "Digital Marketing"],
    },
  ],

  services: [
    {
      title: "Full-Stack Web Applications",
      summary: "End-to-end web apps with a React frontend, a Node.js/Express API and a database behind it.",
      scope: ["Requirement & workflow mapping", "Frontend + backend build", "Database design", "Deployment support"],
      deliverables: ["Working web application", "REST API", "Database schema", "Source code on GitHub"],
      stack: ["React.js", "Node.js", "Express.js", "MongoDB / MySQL"],
    },
    {
      title: "Frontend & UI/UX Design",
      summary: "Clean, responsive interfaces designed in Figma and built in HTML, CSS and React.",
      scope: ["User flows & wireframes", "Responsive layouts", "Interactive prototypes", "Accessibility basics"],
      deliverables: ["Figma designs", "Responsive UI components", "Clickable prototype"],
      stack: ["Figma", "Framer", "HTML", "CSS", "React.js"],
    },
    {
      title: "Backend APIs & Databases",
      summary: "Reliable APIs and well-structured data for web and mobile frontends.",
      scope: ["API design", "CRUD & business logic", "SQL / NoSQL data modelling", "Containerised setup"],
      deliverables: ["Documented REST endpoints", "Database schema & seed data", "Dockerfile"],
      stack: ["Node.js", "Express.js", "MySQL", "MongoDB", "Docker"],
    },
    {
      title: "Product Prototypes & MVPs",
      summary: "Turning an idea into a demo-ready prototype fast, like PitchBridge, which I founded.",
      scope: ["Idea & user research", "Core workflow design", "MVP build", "Pitch-ready demo"],
      deliverables: ["Interactive MVP", "User-flow documentation", "Iteration plan"],
      stack: ["Next.js", "React.js", "Node.js", "Figma"],
    },
    {
      title: "ML-Powered Features",
      summary: "Adding practical machine learning, such as FoodWise's surplus prediction, to real applications.",
      scope: ["Problem framing", "Data preparation", "Model prototyping", "Integration into the app"],
      deliverables: ["Prediction prototype", "Integrated feature", "Notes on accuracy & limits"],
      stack: ["Python", "Machine Learning", "SQL"],
    },
  ],

  projects: [
    {
      slug: "foodwise",
      title: "FoodWise",
      category: "Full-stack food waste reduction platform",
      year: "", // REVIEW: add the year / status
      role: "Full-Stack Developer", // REVIEW: confirm your role
      summary:
        "A full-stack platform for managing and redistributing surplus food, connecting food providers, consumers and NGOs.",
      description:
        "FoodWise tackles food waste by connecting the people who have surplus food with the people and NGOs who need it. Providers list surplus food, consumers and NGOs discover it by location, and a donation workflow handles the hand-off. A machine-learning model predicts likely surplus so providers can plan ahead.",
      image: "/images/projects/foodwise.svg", // REVIEW: placeholder preview, replace with a screenshot
      tags: ["Full-stack", "Social impact", "Machine Learning"],
      highlights: [
        { value: "3", label: "User groups" },
        { value: "Geo", label: "Location discovery" },
        { value: "ML", label: "Surplus prediction" },
      ],
      stack: [], // REVIEW: add the real tech stack (not listed in resume or old portfolio)
      links: {}, // REVIEW: add repo / live URL if public
    },
    {
      slug: "pitchbridge",
      title: "PitchBridge",
      category: "Innovator–investor connection platform",
      year: "Prototype",
      role: "Founder",
      summary:
        "A prototype web application connecting innovators with potential investors, built to simplify idea discovery and investor connection.",
      description:
        "As founder, I designed PitchBridge's core workflow and user interface. Innovators present their ideas, investors discover the ones that match their interests, and the platform makes it simple to start a conversation. The prototype covers innovator and investor workflows, idea discovery and investor connections.",
      image: "/images/projects/pitchbridge.svg", // REVIEW: placeholder preview, replace with a screenshot
      tags: ["Founder", "Prototype", "Marketplace"],
      highlights: [
        { value: "Founder", label: "Role" },
        { value: "2-sided", label: "Innovators ↔ investors" },
        { value: "MVP", label: "Prototype stage" },
      ],
      stack: ["React.js", "Next.js", "Node.js"],
      links: {}, // REVIEW: add repo / live URL if public
    },
  ],
};

export default seed;
