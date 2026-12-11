# Profile & Content Source of Truth

> Factual base for `content/profile.ts`, `content/projects/*.mdx`, `content/skills.ts`, `content/timeline.ts`, and the **Ask Akshit** AI context.
> Rule: nothing goes on the site that isn't in this file or explicitly added by Akshit.
> **Scope decision (Dec 2026): the portfolio is development-only.** No photography, creative-marketing, or Loop Studio content appears anywhere on the site — not in pages, skills, timeline, or the AI's knowledge.

---

## 1. Identity

| Field | Value | Public? |
|---|---|---|
| Name | Akshit Sharma | ✅ |
| Headline | AI Engineer · Full-stack developer · Indie game dev | ✅ |
| Location | Greater Delhi Area, India | ✅ (region only) |
| Email | akshits055@gmail.com | ✅ via copy button + contact form |
| Phone | +91 78761 56503 | ❌ never on the site |
| LinkedIn | https://www.linkedin.com/in/akshit-sharma-b29788267/ | ✅ |
| GitHub | `akshits055` (legacy site: akshits055.github.io/portfolio) | ✅ |
| Languages | English, Hindi, Punjabi | ✅ |
| Education | B.Tech CSE (Data Science), DIT University, Dehradun, 2022–2026 | ✅ |

**Summary draft:** AI engineer who ships full-stack products, automation systems, and mobile games — building with AI coding assistants *and* by hand, with tests and honest documentation.

---

## 2. Experience → `timeline.ts`

### Software Engineer — AI Product Development · IBRA Digital Group
*January 2026 – Present*

Résumé-verified facts:
- Architects AI-powered applications and scalable automation workflows (ML / NLP) replacing manual data processing.
- Builds full-stack platforms on **PostgreSQL + Supabase**: data modeling, **Row Level Security**, iterative performance tuning.
- Integrates **OpenAI and Claude APIs** (content generation, predictive data processing).
- Builds **n8n and Make** workflows that cut operational overhead by **40%**.
- Scopes client requirements and turns raw data into predictive insights and technical plans for production releases.

**Internal-impact framing for the site (draft — Akshit to confirm each line is true before it ships):**
> At IBRA, I build the automation the company itself runs on: n8n and Make workflows wired to OpenAI and Claude that take repetitive, manual data-handling work off the team's plate — a **40% reduction in operational overhead**. Behind them sit Supabase/PostgreSQL data models with Row Level Security so each team only sees what it should. I also turn vague client requests into scoped technical plans, so builds reach production without rework.

*(Wording only restates résumé facts. Do not add tool names, team sizes, or hours-saved numbers unless confirmed. Client names stay out — NDA-safe.)*

### Education — B.Tech CSE (Data Science), DIT University, Dehradun — 2022–2026

> Loop Studio India (Aug 2025 – Jul 2026, creative/marketing) is **intentionally omitted** from the site.

---

## 3. Projects → `content/projects/*.mdx`

### 3.1 BLOCKLY — hybrid-casual 3D block puzzle (Android, iOS-ready) ⭐ flagship
- **Role:** Solo developer and designer, working with AI coding assistance
- **Stack:** Godot 4.7, typed GDScript, Google AdMob, Google Play Billing, Android export (iOS preset ready)
- **Status:** Feature-complete; release-candidate APK built (39.7 MB). Store release waits on physical-device testing and production AdMob/Billing IDs.
- **Assets saved:** `public/images/projects/blockly/key-art.webp`, `ui-sheet.webp`
- **Pitch:** Portrait puzzle in the style of Block Blast. Drag pieces onto an 8×8 board, clear rows/columns, build combos. Stylized 3D blocks, pastel/purple candy visuals.

**Modes**
- **Classic** — pure puzzle, streak multipliers up to ×5; score milestones spin the board into a new theme; clearing the whole board gives a bonus and a new look across five themes.
- **Adventure** — 15-level campaign on *Bloom Island*: cut-out boards, hidden gems, special blocks (**Bomb** clears area, **Rainbow** wildcard, **Lightning** clears row/column, **Prism** charges meter), power-ups, 3-star ratings; finishing levels restores the island in stages.
- **Daily Challenge** — one deterministic puzzle per day, coin rewards, 7-day streak.

**What I built**
- **Game logic:** a separate logical board is the single source of truth; rendering, input, scoring, progression and saves are split into modules. Visuals never decide whether a move is valid.
- **Save system:** versioned save data, written safely, with recovery from corruption.
- **Monetization:** rewarded ads (continue, extra reroll, double daily coins); interstitials with pacing caps and none in a player's first three runs; optional Home banner; Store sells Remove Ads, coin packs, themes and bundles. Ads never interrupt active play; the game works if ads/store are unavailable.
- **Direct-sold sponsor ads:** 320×50 Home banner and 300×250 game-over card (closable after 5 s, auto-closes at 10 s), tracked via advertiser link; hidden for Remove Ads buyers.
- **UI & art:** custom design system (themed buttons, popups, HUD, typography), integrated art/audio/3D asset packs, phone-safe layouts for varied aspect ratios and notches.
- **Release tooling:** Android export presets; signed release APK shrunk **79 MB → ~39 MB** (64-bit only, code trimming, compressed code); headless project validation; documented iOS path (needs a Mac).

**Quality**
- **280 automated headless tests** — rules, scoring, saves, UI flows, monetization, platform behavior.
- Project validator for scripts, scenes, resources; benchmark scene for performance work.
- ~70 commits; architecture, setup, release and known-issues docs kept current.

**Honest limits (shown on the page — it's the brand):** not yet tested on physical devices or with real AdMob/Billing IDs; no iOS build yet (needs Mac + Xcode); some art is temporary and listed for replacement.

**Human ⟷ AI split (set by Akshit: "a bit AI-dominant"):** Human 25 / AI-assisted 35 / AI-generated 40. Direction — design, architecture, game rules and review are human decisions; most code is AI-written and then reviewed and tested (280 tests).

### 3.2 Castlebound — 2.5D medieval runner (second game) — **ON HOLD, NOT ON THE SITE**
> Decision: Castlebound stays off the site (and out of Ask Akshit) until it's further along. Details kept here for later.
- Mobile-oriented 2.5D runner; protagonist *Solen, the Gatekeeper's Apprentice*; ancient golden magic; run, jump, double-jump, slide, obstacles, coins. Status: in development. 

### 3.3 Deal Canvas — deal & coupon aggregator
- Live: **https://dealscanvas.com**
- Brings product listings, offers and coupons from multiple retailers into one place; discovery, category browsing, brand exploration.
- Stack: React, TanStack Start, TypeScript, Supabase, PostgreSQL, Node.js, Tailwind CSS.
- Human ⟷ AI split: 25 / 35 / 40. **Need:** 2–3 screenshots (can be captured from the live site) and how deals are ingested.

### 3.4 Company websites — *in progress, "Coming soon" cards*
| Project | Status |
|---|---|
| Bapstar Group | In progress |
| Noah Digital | In progress |
| G-Buzz Media | In progress |

Rendered as locked/"shipping soon" cards (with a subtle progress state) — they signal a pipeline of client work. Each can be upgraded to a full case study when live. Names **approved for public use**. Human ⟷ AI split (all three): 20 / 30 / 50 until each has its own numbers. **Need:** industry and stack per site.

### 3.5 Earlier work (collapsed "Archive" row, low prominence)
- Personal portfolio v1 (React/JS/HTML/CSS) — "how it evolved to v2".
- Client landing pages: Walk In Wood (restaurant), Odhani Ethnics (ethnic wear brand). Include only if links exist and quality bar is met.

---

## 4. Skills → `skills.ts` (development only)

| Group | Skills |
|---|---|
| **AI / ML** | OpenAI API, Claude API, LLM integration, prompt engineering, AI assistants/agents, NLP, Python, ML (TensorFlow, PyTorch — level TBD) |
| **Full-stack** | Next.js, React, TanStack Start, TypeScript, JavaScript, Node.js, REST APIs, Tailwind CSS, HTML, CSS |
| **Data** | PostgreSQL, Supabase (RLS), SQL, MongoDB, MySQL, data modeling |
| **Automation** | n8n, Make, process automation |
| **Game dev** | Godot 4, typed GDScript, AdMob, Google Play Billing, Android export, headless testing |
| **DevOps & tooling** | Git, GitHub, Vercel, CI/CD, Docker (Kubernetes — level TBD), AI-assisted development workflows |

Each skill gets an honest level (*Expert / Strong / Working / Learning*) — **Akshit to set**.

---

## 5. Brand angle

> **AI engineer who ships.** Full-stack products, automations that run a company, and a game with 280 tests — built with AI assistants and verified like an engineer.

Differentiators to exploit visually:
1. **Human ⟷ AI split bar** on every project (signature component).
2. **"Honest limits" block** on case studies (BLOCKLY's list is a model): builds trust with recruiters.
3. **Numbers:** 280 tests · 79→39 MB APK · 15 levels · 40% overhead reduction · ~70 commits.
4. **Playable/visual proof:** BLOCKLY key-art + UI sheet; Lab demo of a mini block-puzzle (client-side) is on-brand and cheap to build.

---

## 6. Component libraries approved by Akshit

Use freely (copy-in, owned code): **shadcn/ui**, **React Bits**, **Motion Primitives**, **Bklit UI**, **Watermelon UI**, **Spectrum UI**.

Mapping to our design:

| Need | Preferred source |
|---|---|
| Base primitives (button, dialog, tabs, form, tooltip) | shadcn/ui |
| Hero text effects, animated backgrounds, spotlight/tilt cards, marquee | React Bits |
| Text reveal, morphing, scroll/inView motion helpers, disclosure | Motion Primitives |
| Charts / stat visuals for metrics | Bklit UI (if suitable) |
| Extra polished blocks (pricing-style cards, bento, buttons) | Watermelon UI / Spectrum UI |

Rules: tokens from `design.md` override library defaults; verify each component against the accessibility checklist and reduced-motion rules; check license/attribution per library before copying; keep bundle budget (150 KB JS on `/`).

---

## 7. Resume inconsistencies to resolve

| # | Issue | Fix |
|---|---|---|
| 1 | Summary says "2+ years" but roles start Aug 2025 | Say "AI engineer since 2025" unless earlier dev work can be counted |
| 2 | Education says "2022 – Present" | Update to 2022–2026 |
| 3 | Kubernetes / TensorFlow / PyTorch have no project evidence | Mark honest levels or add a project |
| 4 | 40% metric has no baseline | One line on what was measured |
| 5 | Phone on résumé PDF | Publish a `resume-public.pdf` without phone |
| 6 | Résumé still lists Loop Studio / photography | Optional: make a dev-only résumé to match the site |

---

## 8. Still needed from Akshit

1. ~~Castlebound~~ — on hold.
2. ~~AI split~~ — decided (AI-dominant, see §3).
3. Company sites: industry + stack per site (names approved).
4. Confirm the IBRA internal-impact paragraph (§2) is accurate.
5. Skill levels.
6. Domain name. (Availability decided: **open to full-time roles and freelance projects**.)
7. X/Twitter or other links (optional). Demo video of BLOCKLY gameplay (optional, high impact).

---

## 9. Photos (saved in `public/images/profile/`) — development-focused use only

| File | Use |
|---|---|
| `brand-orange-polo.webp` | **About page** portrait, default OG image, chat avatar |
| `brand-orange-blazer.webp` | **Contact page** portrait, author byline |
| `mono-portrait.webp` | **Home hero** (right side; moody dark look suits the dark theme) |
| `mono-square.jpg` | Favicon / social avatar crop, 404 page |
| `office-formal.webp` | LinkedIn / résumé only — not on the site |

The orange circle, square and `///` slashes in the branded portraits define the accent (orange) used across the UI.

---

## 10. Hero decision — A/B by screenshot

Per Akshit: build **two hero variants**, screenshot both, and let Akshit choose.
- **Variant A — Typography-led:** huge headline, mono eyebrow, orange aura + grid lines, B&W portrait right, shipping strip.
- **Variant B — Interactive/3D:** same copy; a lightweight interactive centerpiece (floating 3D blocks echoing BLOCKLY, pointer-reactive) behind/beside the portrait.
Both share copy and layout; only the visual layer differs. Winner ships, loser deleted (or kept behind a flag).

---

## 11. Ask Akshit — grounding facts (draft)

> Use only facts in this file. If something isn't covered, say you don't know and point to the contact form.

- Akshit Sharma is an AI engineer and full-stack developer in the Greater Delhi Area, India. B.Tech CSE (Data Science), DIT University, Dehradun (2022–2026).
- Since Jan 2026: Software Engineer, AI Product Development at IBRA Digital Group — AI apps, Supabase/PostgreSQL with Row Level Security, OpenAI/Claude integrations, n8n/Make automations that cut operational overhead by 40%.
- Open to full-time roles and freelance projects.
- Projects: BLOCKLY (Godot 3D puzzle game, 280 tests, release-candidate APK), Deal Canvas (dealscanvas.com), and upcoming company sites for Bapstar Group, Noah Digital and G-Buzz Media.
- Stack: Next.js, React, TypeScript, Tailwind, Node.js, Supabase/PostgreSQL, Python, Godot/GDScript, OpenAI & Claude APIs, n8n, Make, Vercel.
- Languages: English, Hindi, Punjabi. LinkedIn linked on the site.
