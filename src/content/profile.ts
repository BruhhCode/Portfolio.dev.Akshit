// Facts here come from docs/profile-content.md. Do not add claims that are not there.

export const profile = {
  name: "Akshit Sharma",
  firstName: "Akshit",
  role: "AI Engineer & Full-stack Developer",
  location: "Greater Delhi Area, India",
  timezone: "Asia/Kolkata",
  email: "akshits055@gmail.com",
  availability: "Open to full-time roles & freelance projects",
  languages: ["English", "Hindi", "Punjabi"],
  links: {
    linkedin: "https://www.linkedin.com/in/akshit-sharma-b29788267/",
    // TODO(akshit): confirm the GitHub profile to show publicly.
    github: "https://github.com/akshits055",
  },
  education: {
    degree: "B.Tech, Computer Science & Engineering (Data Science)",
    school: "DIT University, Dehradun",
    years: "2022 – 2026",
  },
  summary:
    "I build products, the automations companies run on, and mobile games — with AI coding assistants doing much of the typing, and me owning the design, the architecture, and the tests.",
} as const;

export const experience = [
  {
    role: "Software Engineer — AI Product Development",
    org: "IBRA Digital Group",
    period: "Jan 2026 – Present",
    current: true,
    points: [
      "Architect AI-powered applications and automation workflows (ML / NLP) that replace manual data processing.",
      "Build full-stack platforms on PostgreSQL + Supabase with careful data modeling, Row Level Security and performance tuning.",
      "Integrate OpenAI and Claude APIs for content generation and predictive data processing.",
      "Built n8n and Make workflows that cut operational overhead by 40%.",
      "Scope client requirements into technical plans for production releases.",
    ],
  },
] as const;

export const educationTimeline = [
  {
    role: "B.Tech, CSE (Data Science)",
    org: "DIT University, Dehradun",
    period: "2022 – 2026",
    current: false,
    points: ["Graduated in 2026 with a specialisation in Data Science."],
  },
] as const;

export const skills = [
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
    items: ["PostgreSQL", "Supabase (RLS)", "SQL", "Data modeling", "MongoDB", "MySQL"],
  },
  {
    group: "Automation",
    items: ["n8n", "Make", "Process automation", "Workflow design"],
  },
  {
    group: "Game dev",
    items: ["Godot 4", "Typed GDScript", "AdMob", "Play Billing", "Android export", "Headless testing"],
  },
  {
    group: "Ship & operate",
    items: ["Git & GitHub", "Vercel", "CI/CD", "Docker", "AI-assisted dev workflow"],
  },
] as const;
