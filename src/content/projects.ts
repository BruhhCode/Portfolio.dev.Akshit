import type { ProjectInput } from "@/lib/content";

// Facts here come from docs/profile-content.md. Do not add claims that are not there.

export const projectsData: ProjectInput[] = [
  {
    slug: "blockly",
    title: "BLOCKLY",
    tagline: "A hybrid-casual 3D block puzzle for Android and iOS.",
    kind: "Mobile game",
    year: "2026",
    role: "Solo developer & designer, with AI coding assistance",
    status: "release-candidate",
    statusLabel: "Release candidate",
    stack: ["Godot 4.7", "Typed GDScript", "Google AdMob", "Play Billing", "Android export"],
    cover: "/images/projects/blockly/key-art.webp",
    coverAlt:
      "BLOCKLY key art: a glossy yellow logo with a crown, the tagline Place, Clear, Combo, and a board of colourful 3D blocks.",
    gallery: [
      {
        src: "/images/projects/blockly/ui-sheet.webp",
        alt: "BLOCKLY UI sheet: in-game board with score and best score, block designs, special blocks (Bomb, Rainbow, Lightning, Prism), and menu, Adventure map and level-complete screens.",
      },
    ],
    featured: true,
    metrics: [
      { value: "280", label: "automated headless tests" },
      { value: "79→39 MB", label: "release APK size" },
      { value: "15", label: "Adventure levels" },
      { value: "~70", label: "commits, fully documented" },
    ],
    contribution: { human: 25, aiAssisted: 35, aiGenerated: 40 },
    aiNotes:
      "AI wrote most of the code. I owned the game design, the architecture (a logical board as the single source of truth), the rules, and the review — and I backed every system with headless tests so AI-written code had to prove itself.",
    overview:
      "BLOCKLY is a portrait mobile puzzle in the style of Block Blast. You drag pieces onto an 8×8 board and clear rows and columns to build combos — with colourful stylised 3D blocks, pastel-and-purple candy visuals and a premium casual feel. It has three modes: Classic, Adventure and a Daily Challenge.",
    sections: [
      {
        heading: "Gameplay",
        items: [
          "Classic — a pure block puzzle with streak multipliers up to ×5. Score milestones spin the board into a new theme; clearing the whole board gives a bonus and a new look, across five themes.",
          "Adventure — a 15-level campaign on Bloom Island with cut-out boards, hidden gems, special blocks (Bomb, Rainbow, Lightning, Prism), power-ups and 3-star ratings. Finishing levels restores the island in stages.",
          "Daily Challenge — one deterministic puzzle per day, with coin rewards and a 7-day streak.",
        ],
      },
      {
        heading: "What I built",
        items: [
          "Game logic: a separate logical board is the single source of truth, with rendering, input, scoring, progression and saves split into modules. Visuals never decide whether a move is valid.",
          "Save system: versioned save data, written safely, with recovery if it is corrupted.",
          "Monetization: rewarded ads (continue, extra reroll, double daily coins), paced interstitials with none in a player's first three runs, an optional Home banner, and a Store for Remove Ads, coin packs, themes and bundles. Ads never interrupt active play, and the game keeps working if ads or the store are unavailable.",
          "Direct-sold sponsor ads: a 320×50 Home banner and a 300×250 game-over card (closable after 5 s, closes itself at 10 s), tracked through an advertiser link and hidden for Remove Ads buyers.",
          "UI and art: a custom design system (themed buttons, popups, HUD, typography), integrated art, audio and 3D asset packs, and phone-safe layouts for different aspect ratios and notches.",
          "Release tooling: Android export presets and a signed release APK shrunk from 79 MB to about 39 MB (64-bit only, code trimming, compressed code), headless project validation, and a documented iOS path.",
        ],
      },
      {
        heading: "Quality",
        items: [
          "280 automated tests run headless, covering rules, scoring, saves, UI flows, monetization and platform behaviour.",
          "A project validator that checks scripts, scenes and resources.",
          "Performance work measured with a dedicated benchmark scene.",
          "Architecture, setup, release and known-issues docs kept up to date across ~70 commits.",
        ],
      },
    ],
    limits: [
      "Not yet tested on physical devices or with real AdMob and Billing IDs.",
      "No iOS build yet — that needs a Mac and Xcode.",
      "Some art is still temporary and listed for replacement.",
    ],
  },
  {
    slug: "deal-canvas",
    title: "Deal Canvas",
    tagline: "Listings, offers and coupons from many retailers — in one place.",
    kind: "Web platform",
    role: "Full-stack developer",
    status: "live",
    statusLabel: "Live",
    stack: ["React", "TanStack Start", "TypeScript", "Supabase", "PostgreSQL", "Node.js", "Tailwind CSS"],
    links: { live: "https://dealscanvas.com" },
    featured: true,
    contribution: { human: 25, aiAssisted: 35, aiGenerated: 40 },
    aiNotes:
      "AI generated much of the UI and plumbing; I designed the data model in PostgreSQL/Supabase, the browsing flows, and reviewed what shipped.",
    overview:
      "Deal Canvas brings product listings, offers and coupons from multiple retailers into one place, with product discovery, category browsing and brand-based exploration.",
    sections: [
      {
        heading: "Highlights",
        items: [
          "Product discovery across multiple retailers in a single interface.",
          "Category browsing and brand-based exploration.",
          "Full-stack TypeScript on TanStack Start with a Supabase / PostgreSQL backend.",
        ],
      },
    ],
  },
  {
    slug: "ibra-automation",
    title: "Internal AI automation",
    tagline: "The workflows a company runs on — 40% less operational overhead.",
    kind: "AI automation · IBRA Digital Group",
    year: "2026",
    role: "Software Engineer, AI Product Development",
    status: "production",
    statusLabel: "In production",
    stack: ["n8n", "Make", "OpenAI API", "Claude API", "Supabase", "PostgreSQL"],
    featured: true,
    metrics: [{ value: "40%", label: "less operational overhead" }],
    overview:
      "At IBRA Digital Group I build automation the company itself runs on: n8n and Make workflows wired to OpenAI and Claude that take repetitive, manual data-handling work off the team's plate. Behind them sit Supabase / PostgreSQL data models with Row Level Security, so each team only sees what it should.",
    sections: [
      {
        heading: "What I do",
        items: [
          "Design and build AI-powered automation workflows (ML / NLP) that replace manual data processing.",
          "Integrate OpenAI and Claude APIs for content generation and predictive data processing.",
          "Model data in PostgreSQL / Supabase with Row Level Security and tune it for performance.",
          "Turn client requirements into scoped technical plans for production releases.",
        ],
      },
    ],
    confidential: true,
  },
  {
    slug: "bapstar-group",
    title: "Bapstar Group",
    tagline: "Company website — shipping soon.",
    kind: "Company website",
    role: "Developer",
    status: "in-progress",
    statusLabel: "In progress",
    stack: [],
    contribution: { human: 20, aiAssisted: 30, aiGenerated: 50 },
    comingSoon: true,
  },
  {
    slug: "noah-digital",
    title: "Noah Digital",
    tagline: "Company website — shipping soon.",
    kind: "Company website",
    role: "Developer",
    status: "in-progress",
    statusLabel: "In progress",
    stack: [],
    contribution: { human: 20, aiAssisted: 30, aiGenerated: 50 },
    comingSoon: true,
  },
  {
    slug: "g-buzz-media",
    title: "G-Buzz Media",
    tagline: "Company website — shipping soon.",
    kind: "Company website",
    role: "Developer",
    status: "in-progress",
    statusLabel: "In progress",
    stack: [],
    contribution: { human: 20, aiAssisted: 30, aiGenerated: 50 },
    comingSoon: true,
  },
];
