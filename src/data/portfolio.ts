// Facts here come from docs/profile-content.md (restored from the previous site's content
// files). Do not add claims that are not there. No phone number, no photography, no Castlebound.

export const profile = {
  name: "Akshit Sharma",
  firstName: "Akshit",
  role: "AI Engineer & Full-stack Developer",
  location: "Greater Delhi Area, India",
  email: "akshits055@gmail.com",
  availability: "Open to full-time roles & freelance projects",
  languages: ["English", "Hindi", "Punjabi"],
  linkedin: "https://www.linkedin.com/in/akshit-sharma-b29788267/",
  github: "https://github.com/akshits055",
  education: {
    degree: "B.Tech, Computer Science & Engineering (Data Science)",
    school: "DIT University, Dehradun",
    years: "2022 – 2026",
  },
  summary:
    "I build products, the automations companies run on, and mobile games, with AI coding assistants doing much of the typing and me owning the design, the architecture and the tests.",
} as const;

export const experience = {
  role: "Software Engineer, AI Product Development",
  org: "IBRA Digital Group",
  period: "Aug 2026 – Present",
  points: [
    "Architect AI-powered applications and automation workflows (ML / NLP) that replace manual data processing.",
    "Build full-stack platforms on PostgreSQL + Supabase with careful data modeling, Row Level Security and performance tuning.",
    "Integrate OpenAI and Claude APIs for content generation and predictive data processing.",
    "Built n8n and Make workflows that cut operational overhead by 40%.",
  ],
} as const;

export type SkillGroup = { group: string; items: readonly string[] };

export const skillGroups: readonly SkillGroup[] = [
  {
    group: "AI & LLMs",
    items: [
      "OpenAI API",
      "Claude API",
      "LLM integration",
      "Prompt engineering",
      "AI agents & assistants",
      "NLP",
      "Python",
    ],
  },
  {
    group: "Full-stack",
    items: [
      "Next.js",
      "React",
      "TypeScript",
      "JavaScript",
      "Node.js",
      "TanStack Start",
      "REST APIs",
      "Tailwind CSS",
    ],
  },
  {
    group: "Data",
    items: [
      "PostgreSQL",
      "Supabase (RLS)",
      "SQL",
      "Data modeling",
      "MongoDB",
      "MySQL",
    ],
  },
  {
    group: "Automation",
    items: ["n8n", "Make", "Process automation", "Workflow design"],
  },
  {
    group: "Game dev",
    items: [
      "Godot 4",
      "Typed GDScript",
      "AdMob",
      "Play Billing",
      "Android export",
      "Headless testing",
    ],
  },
  {
    group: "Ship & operate",
    items: [
      "Git & GitHub",
      "Vercel",
      "CI/CD",
      "Docker",
      "AI-assisted dev workflow",
    ],
  },
];

export type Project = {
  slug: string;
  title: string;
  kind: string;
  status: string;
  summary: string;
  highlights: readonly string[];
  stack: readonly string[];
  live?: string;
};

export const projects: readonly Project[] = [
  {
    slug: "deal-canvas",
    title: "Deal Canvas",
    kind: "Web platform",
    status: "Live",
    summary:
      "Brings product listings, offers and coupons from multiple retailers into one place, with product discovery, category browsing and brand-based exploration.",
    highlights: [
      "Product discovery across multiple retailers in a single interface.",
      "Full-stack TypeScript on TanStack Start with a Supabase / PostgreSQL backend.",
    ],
    stack: [
      "React",
      "TanStack Start",
      "TypeScript",
      "Supabase",
      "PostgreSQL",
      "Tailwind CSS",
    ],
    live: "https://dealscanvas.com",
  },
  {
    slug: "blockly",
    title: "BLOCKLY",
    kind: "Mobile game · 2026",
    status: "Release candidate",
    summary:
      "A hybrid-casual 3D block puzzle for Android and iOS, designed and built solo: three modes (Classic, a 15-level Adventure and a Daily Challenge) on an 8×8 board.",
    highlights: [
      "280 automated headless tests covering rules, scoring, saves, UI and monetization.",
      "Release APK shrunk from 79 MB to about 39 MB.",
      "A logical board is the single source of truth; visuals never decide whether a move is valid.",
    ],
    stack: [
      "Godot 4.7",
      "Typed GDScript",
      "Google AdMob",
      "Play Billing",
      "Android export",
    ],
  },
  {
    slug: "ibra-automation",
    title: "Internal AI automation",
    kind: "IBRA Digital Group · 2026",
    status: "In production",
    summary:
      "n8n and Make workflows wired to OpenAI and Claude that take repetitive, manual data-handling work off the team, backed by Supabase / PostgreSQL with Row Level Security.",
    highlights: [
      "40% less operational overhead.",
      "Client requirements scoped into technical plans for production releases.",
    ],
    stack: [
      "n8n",
      "Make",
      "OpenAI API",
      "Claude API",
      "Supabase",
      "PostgreSQL",
    ],
  },
];

/** Company websites in progress; named, but no details yet. */
export const inProgress = [
  "Bapstar Group",
  "Noah Digital",
  "G-Buzz Media",
] as const;

/** What's being built in the Dev Lab. */
export const labProjects = inProgress.map((name) => ({
  name,
  kind: "Company website" as const,
  status: "In progress" as const,
}));
