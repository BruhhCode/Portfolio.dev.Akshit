# Architecture

> Portfolio of Akshit — an AI-native builder who ships products with a blend of AI-assisted and hand-written code.
> Status: **v0.1 draft** · Owner: Akshit · Last updated: 2026-12-11

---

## 0. Current build: Dev Town (2026-12-11)

The site is now a small playable town, not a scrolling page. Sections 1 to 12 below are the earlier plan; where they disagree with this section, this section wins.

- **Route:** one page, `/`, renders `src/components/Game.tsx`. The 3D canvas loads on the client only (`ssr: false`); the HUD, dialogue box and windows are plain React and work without WebGL.
- **World data:** `src/data/worldData.ts` holds the 40×32 tile map, buildings, signs, NPCs, the gym mat, fast-travel spots and the collision grid (0 walk, 1 blocked, 2 interact). `src/data/portfolio.ts` holds the real profile, experience, skills and projects.
- **State:** one Zustand store, `src/store/useGameStore.ts`: position, facing, step timing, dialogue, open window, screen wipe, audio. Movement is locked while a dialogue or window is open.
- **Input:** `src/utils/input.ts` is shared by the keyboard (arrows / WASD, Space / Enter, Escape) and the touch D-pad with A / B buttons.
- **Rendering:** R3F with a perspective camera (fov 35, tilted 50°) that follows the player on a spring. Toon materials with drei `Outlines`, one shadow-casting sun whose shadow box covers whatever the camera sees, and a hemisphere fill. The camera clamps to the real ground footprint and never shows past the 6-tile border forest. `src/components/canvas/quality.ts` picks a low tier on touch devices, with reduced motion, or with 4 cores and fewer (smaller shadow map, no sparkles, lower pixel ratio). Small pixel textures (grass, paths, roofs, faces, name boards) are drawn at runtime in `src/utils/pixelArtGenerator.ts`: no image files. Repeated props use instanced meshes; about 300 draw calls a frame. The pond is sunk into the grass (the grass shader cuts the pond mask away; water and an earth bank sit below). The cottage is the Dev Lab, which lists company websites in progress.
- **Sound:** `src/utils/soundEngine.ts` is one Web Audio engine: blips, steps, bumps, door and menu chimes, and an original 16-bar town loop (lead, harmony, bass at 0.03–0.055 gain). The store calls it directly. `AudioController` starts it on the first movement key, Space, Enter or tap, remembers mute in localStorage, and halves the music while a dialogue or window is open. No audio files.
- **Tests:** Vitest covers the grid, the world (every interactable reachable from spawn) and the store. Browser checks (walking, dialogue, every window, axe, mobile, reduced motion) run with Playwright before each ship.
- **Game feel (2026-12-12):** decor tiles (`r b l n c w` solid, `k` dock walkable) and named `AREAS` live in `worldData.ts`; `layout.ts` turns them into prop lists for `Decor.tsx` (instanced). NPCs have a `route`; the store keeps their positions (`npcs`) and `npcTick` moves them, never onto the player or another NPC and never while a dialogue or window is open. `Critters.tsx` holds butterflies, birds, cloud shadows, smoke and dust; the low tier and reduced motion trim them. The store's `started` flag gates the title screen (`TitleScreen.tsx`, localStorage `devtown-started`); `CameraRig` orbits the town until then. `TownMap.tsx` (inside the window) and `MiniMap.tsx` share `src/utils/drawTownMap.ts`; `AreaBanner.tsx` announces `areaAt(pos)` politely; `DoorArrows.tsx` billboards an arrow over each door.
- **Places and interiors (2026-12-12):** the store has a `place` (`"town"` or a building id), a `transit` (where the next arrival lands) and a `detail` (one item open in the window). Doors and the gym mat call `enter(id)`; the exit mat calls `leave()`, which returns you to the tile in front of that building's door. `LoadingCard.tsx` shows while `transit` is set and calls `arrive()`. Rooms are 10×7 tile maps in `src/data/interiors.ts` with their furniture (`RoomObject`, each pointing at a `Detail` from `src/data/details.ts`); `walkableIn(place, p)` and `thingAt(state, p)` answer collision and "what's in front of me" for town and rooms alike. `Room.tsx` draws them; `CameraRig` comes closer inside and clamps to the room. `DetailPanel.tsx` renders one item using the shared cards in `ui/cards.tsx`. Nav buttons and the Town Map still work from inside: they bring you back to town. The Post Office (`post`, door at 14,14) is the contact landmark; `profile.github` is `https://github.com/akshits055`.
- **Wild Meadow and creatures (2026-12-12):** the map is `MAP_W`×`MAP_H` (40×32); the `g` tile is walkable tall grass (`layout.tallGrass`, drawn instanced in `Decor.tsx`). The area `Wild Meadow` covers x 24–39. `src/data/creatures.ts` lists six creatures with a start tile, a home `zone`, a chirp `pitch`, lines and whether they `follow`. The store keeps `creatures` (pos, prev, stepId, facing, hop, follow); `creatureTick` moves one using `nextCreatureStep` (`src/utils/creatureMove.ts`): rest sometimes, step only onto free walkable tiles in the zone, walk home if outside it, never while locked or following. Creatures block the player. Talking to one stops other followers, turns it to face you, bumps `hop`, plays `soundEngine.playChirp(pitch)` and, for followers, sets `follow` to `FOLLOW_STEPS` (6): it steps into your previous tile while that tile is in the meadow. Entering a building or travelling ends following. `Creatures.tsx` draws them from toon primitives and runs one timer per creature, off under reduced motion.
- **Crystal cave (2026-12-12):** `PlaceId` is `"town" | AwayId`, where `AwayId` is a building or `"cave"`. `interiors.ts` answers for every place: `walkableIn`, `placeName`, `exitOf`, `returnTo` (where leaving puts you back in town) and `placeSize` (for the camera clamp). The town `S` tile at (32,28) is a mat in `MATS` that calls `enter("cave")`; leaving lands on (32,27) facing up. `src/data/cave.ts` holds the 16×12 grid (`#` rock, `.` floor, `c` crystal, `w` pool, `X` stairs up), the five `CRYSTALS` (tile, colour, pitch, line) and `CAVE_FINALE`. The store counts rings in `crystals`; Space on a crystal bumps its count, plays `soundEngine.playChime(pitch)` and shows its line, plus the finale the first time all five have rung. `Cave.tsx` draws the cave (instanced rocks, a canvas-drawn floor and pool, crystal clusters with one point light each, a pool glow that fades in after the finale) and `CaveSteps` the stairwell in town; `Lighting` takes `dim` for the cave. The crystal and pool point lights are only on the high tier; the light tier makes the crystals glow on their own instead. While the loading card covers the way down, `CavePreload` mounts a copy of the cave far off-screen and compiles its shaders, so the first arrival doesn't stall. Creatures never step onto a tile next to the player, onto mats or the stairs, and you can't step into a tile a creature is still walking off (`stepAt`, `CREATURE_STEP_MS`).
- **Field journal and partner (2026-12-12):** every `Creature` names its `place` (`"town"` or `"cave"`), `habitat` and journal `note`; Tidelume has `hiddenUntil: "finale"`, and the three friendly ones (`PARTNERS`) a `partnerLine`. `JOURNAL_ORDER` is the journal's order. `wildHere(s)` lists the creatures you can see in the current place (right place, not your partner, not still hidden), and `creatureAt`, `leaving`, `creatureTick` and `arrive` all go through it, so cave creatures never act in town and the reverse. `nextCreatureStep` takes the place, walking cave floor (never the exit) in the cave. The store adds `met`, `newEntry` (`{id, n}`; `n` bumps for the notice), `partner` and `buddy` (pos, prev, stepId, facing, hop). Every step moves `buddy` into the tile you left; walking into it swaps; `arrive`, `teleport`, `choosePartner` and `loadSaved` put it on the nearest free tile, behind you first, then beside you, in front last (breadth-first; never a mat, the stairs or an exit, a person or a creature). It never follows onto a mat, the stairs or an exit (it waits a step), hops beside you if you swap places while standing on one, and jumps instead of gliding when it was more than a tile away. The journal and partner windows open with the menu sound and no screen wipe; Tidelume's rise from the pool plays once per page visit. NPC and creature ticks treat its tile as taken. The Professor's dialogue ends with an offer and `pendingModal: "partner"` while `partner` is null. `ModalId` adds `"journal"` and `"partner"`; `openJournal` waits for dialogue, windows and the loading card. `JournalSync` loads `{met, partner}` from `localStorage["dev-town-journal"]` on mount and saves on change; `loadSaved` ignores bad JSON, unknown ids, duplicates and a partner that isn't one of the three. Drawing: `Creatures` takes the place and draws only its creatures through a shared `Walker`; `Buddy` uses the same `Walker` outside the place switch, with the crystal "!".
- **Gym battle (2026-12-13):** `src/data/battle.ts` holds the rules as pure functions: `newBattle()` and `playTurn(state, move, roll, partnerName)` (a roll in [0, 1) settles AI Spark; a finished battle is returned unchanged). The store adds `badge` and `battle`; `thingAt` returns `{kind: "leader"}` at `LEADER_AT` (4,1) in the gym, which `walkableIn` keeps solid. Talking to the Leader opens dialogue with `pendingModal: "battle"`; `advance` then calls `startBattle()` (needs a partner; records Gearbolt; opens `ModalId` `"battle"`, no wipe). `battleMove` plays a turn while the window is open and sets `badge` on a win; `close()` clears `battle`. `Creature` gains `hiddenUntil: "finale" | "badge"` and `battleOnly` (Gearbolt), both honoured by `wildHere`. `JournalSync` saves `{met, partner, badge}`; `loadSaved` accepts only `badge === true`. The window is `src/components/ui/Battle.tsx` (HP bars are `role="meter"`, the log is `aria-live`, move buttons rest 450 ms after a turn); the Leader is a `Character` with the `leader` look, drawn by `Leader` in `NPC.tsx`.
- **Not used yet:** Lenis (nothing scrolls), the AI chat, MDX, the command palette and the contact form backend. Contact is a mailto link plus copy email.

---

## 1. Purpose & product thesis

The site is not a résumé in HTML. It is a **working proof of skill**: every interesting thing on it is something a visitor could ask, *"can you build that for me?"* about — and the answer is already on screen.

Three audiences, in priority order:

| Audience | What they want in <60 seconds | How the site answers |
|---|---|---|
| Client / founder | "Can this person ship a real product?" | Hero with live shipped projects, case studies with outcomes, contact CTA |
| Recruiter / hiring manager | "What's the stack, level, and proof?" | Skills matrix, timeline, downloadable résumé, `Ask Akshit` AI |
| Fellow developer | "How was this built? Is it clever?" | "How this site is built" page, source link, human/AI contribution split |

### Differentiators (what makes this "new era")

1. **Ask Akshit** — an AI agent grounded *only* in the portfolio's own content. Visitors interrogate the work instead of scrolling.
2. **Human ⟷ AI split** on every project — an honest, visual breakdown of what was hand-written vs AI-generated vs AI-reviewed. This is the core brand statement.
3. **Command palette (⌘K)** — keyboard-first navigation, actions, and easter eggs.
4. **Live shipping feed** — recent commits / deploys pulled from GitHub, so the site is visibly alive.
5. **Lab** — small interactive demos (not screenshots) that prove capability.

---

## 2. Architectural principles

1. **Static by default, dynamic by exception.** Pages are prerendered; only the AI chat, shipping feed, and contact form touch the server at request time.
2. **Content is data.** Projects, skills, and timeline live in typed, validated files — never hard-coded in JSX.
3. **One source of truth feeds both humans and the AI.** The same content files render pages *and* ground the chat agent, so they can never drift apart.
4. **Performance is a feature.** Lighthouse 95+ on mobile; motion is progressive enhancement, never a blocker.
5. **Boring infrastructure, interesting frontend.** No database, no auth, no CMS in v1. Add them only when a real need appears.
6. **Accessible by construction.** Keyboard, screen reader, and `prefers-reduced-motion` are first-class, not retrofits.

---

## 3. Tech stack

| Layer | Choice | Why |
|---|---|---|
| Framework | **Next.js (App Router)** | RSC, streaming, file-based routing, first-class Vercel support |
| UI runtime | **React 19** | Server Components, Actions, `useOptimistic`, View Transitions |
| Language | **TypeScript (strict)** | Typed content schemas and props end-to-end |
| Styling | **Tailwind CSS v4** (CSS-first `@theme`) | Design tokens live in CSS, zero-runtime |
| Components | **shadcn/ui primitives + Radix** (copied in, owned) | Accessible base, fully customizable |
| Motion | **Framer Motion** (now published as `motion`, imported from `motion/react`) + CSS scroll-driven animations | Springs, gestures, layout and page transitions in JS; simple scroll effects in CSS where supported |
| 3D | **@react-three/fiber (R3F)** + **@react-three/drei** | WebGL scenes written as React components; drei adds ready-made cameras, controls, loaders, text and helpers. Lazy-loaded on the client, with a static fallback for reduced motion and low-power devices |
| Client state | **Zustand** | Small store for state shared across components without prop drilling (e.g. the 3D scene, scroll progress, UI toggles) |
| Smooth scroll | **Lenis** | Smooth, inertia-based scrolling that drives scroll-linked motion and 3D; turned off when `prefers-reduced-motion` is set |
| Command palette | **cmdk** | Small, accessible, composable |
| Content | **MDX** + `gray-matter` + **Zod** | Typed frontmatter validated at build time |
| AI | **Vercel AI SDK** via **AI Gateway** (`"provider/model"` strings) | Streaming, model fallbacks, observability, no provider lock-in |
| Email | Transactional email provider (Resend or Marketplace equivalent) | Contact form delivery |
| Analytics | **Vercel Web Analytics + Speed Insights** | Privacy-friendly, zero config |
| Hosting | **Vercel** | Previews per branch, global CDN, Fluid Compute |
| Lint/format | ESLint + Prettier (+ `prettier-plugin-tailwindcss`) | Consistency |
| Tests | Vitest (unit) + Playwright (e2e/a11y smoke) | Fast feedback + real-browser checks |

> **Version policy:** pin to the current stable majors at scaffold time. Before writing code against Next.js / AI SDK, read the version-matched docs shipped in `node_modules/next/dist/docs/` and `node_modules/ai/docs/` rather than relying on memory. AI SDK 7 requires Node ≥ 22.

---

## 4. System overview

```mermaid
flowchart LR
  subgraph Browser
    UI[React 19 UI<br/>Tailwind + Motion]
    CMDK[Command palette]
    CHAT[Ask Akshit chat UI]
  end

  subgraph Vercel["Vercel (Fluid Compute + CDN)"]
    SSG[Prerendered pages<br/>/ , /work/*, /about, /lab]
    API_CHAT[/api/chat<br/>streamText/]
    API_FEED[/api/feed<br/>ISR 15 min/]
    ACT[Server Action<br/>contact form]
    OG[/og image route/]
    FW[Firewall + BotID<br/>rate limits]
  end

  subgraph Content["Repo: /content"]
    MDX[projects/*.mdx]
    DATA[skills.ts · timeline.ts · profile.ts]
  end

  subgraph External
    GW[AI Gateway → LLM]
    GH[GitHub REST API]
    MAIL[Email provider]
  end

  UI --> SSG
  CMDK --> UI
  CHAT --> FW --> API_CHAT --> GW
  API_CHAT -. grounded on .-> Content
  SSG -. built from .-> Content
  UI --> API_FEED --> GH
  UI --> ACT --> MAIL
  SSG --> OG
```

### Rendering strategy

| Route | Strategy | Notes |
|---|---|---|
| `/` | Static (prerendered) | Dynamic islands: shipping feed, chat launcher |
| `/work` | Static | Filter/sort is client-side over a prebuilt JSON index |
| `/work/[slug]` | Static (`generateStaticParams`) | MDX compiled at build; per-page OG image |
| `/about` | Static | |
| `/lab` and `/lab/[demo]` | Static shell, client-heavy demos | Each demo is code-split and lazy |
| `/how-this-site-is-built` | Static | Architecture write-up for the dev audience |
| `/contact` | Static + Server Action | Validation with Zod, honeypot + BotID |
| `/api/chat` | Dynamic, streaming | Node.js runtime on Fluid Compute (no Edge runtime) |
| `/api/feed` | Cached, revalidate 900 s | Falls back to last good snapshot on GitHub failure |
| `/og/*`, `sitemap.xml`, `robots.txt`, `rss.xml` | Generated | |

---

## 5. Repository layout

```
portfolio/
├─ docs/                      # architecture, ui-ux, setup, design (this folder)
├─ content/
│  ├─ projects/               # one .mdx per project (frontmatter = typed schema)
│  ├─ profile.ts              # name, bio, links, availability, résumé URL
│  ├─ skills.ts               # skill groups + proficiency + "how I use AI here"
│  └─ timeline.ts             # roles, milestones
├─ public/
│  ├─ images/                 # optimized project media (AVIF/WebP)
│  └─ resume.pdf
├─ src/
│  ├─ app/
│  │  ├─ (site)/              # public routes (layout with nav + footer)
│  │  │  ├─ page.tsx          # home
│  │  │  ├─ work/             # list + [slug]
│  │  │  ├─ about/
│  │  │  ├─ lab/
│  │  │  ├─ contact/
│  │  │  └─ how-this-site-is-built/
│  │  ├─ api/
│  │  │  ├─ chat/route.ts
│  │  │  └─ feed/route.ts
│  │  ├─ og/[slug]/route.tsx
│  │  ├─ layout.tsx · globals.css · not-found.tsx · error.tsx
│  │  ├─ sitemap.ts · robots.ts
│  ├─ components/
│  │  ├─ ui/                  # primitives (button, dialog, tooltip…)
│  │  ├─ sections/            # hero, bento, work-grid, skills, timeline…
│  │  ├─ motion/              # reveal, magnetic, marquee, scroll-progress
│  │  ├─ chat/                # chat panel, message, suggestions
│  │  └─ command/             # palette + actions registry
│  ├─ lib/
│  │  ├─ content.ts           # loaders + Zod schemas + search index builder
│  │  ├─ ai/                  # system prompt, context builder, guardrails
│  │  ├─ github.ts            # feed fetcher + normalizer
│  │  ├─ env.ts               # Zod-validated process.env
│  │  └─ utils.ts
│  └─ styles/tokens.css       # @theme tokens (see design.md)
├─ tests/                     # vitest + playwright
├─ .env.example
├─ vercel.ts | vercel.json    # headers, redirects, schedules
└─ package.json
```

---

## 6. Content layer

> **v1 implementation note:** content lives in typed TypeScript files (`src/content/*.ts`) validated with Zod in `src/lib/content.ts` — same guarantees as MDX + frontmatter with less tooling. Move long-form case studies to MDX later if needed.

**Project frontmatter schema (Zod):**

```ts
const Project = z.object({
  slug: z.string(),
  title: z.string(),
  tagline: z.string().max(120),
  year: z.number(),
  role: z.string(),                       // "Solo build", "Lead dev"…
  status: z.enum(["live", "beta", "archived"]),
  stack: z.array(z.string()),
  links: z.object({ live: z.url().optional(), repo: z.url().optional() }),
  cover: z.string(),                      // path under /public/images
  metrics: z.array(z.object({ label: z.string(), value: z.string() })).max(4),
  contribution: z.object({                // powers the Human ⟷ AI split visual
    human: z.number().min(0).max(100),    // hand-written / designed / decided
    aiAssisted: z.number().min(0).max(100),
    aiGenerated: z.number().min(0).max(100),
  }).refine(c => c.human + c.aiAssisted + c.aiGenerated === 100),
  aiNotes: z.string(),                    // one honest paragraph: where AI helped / failed
  featured: z.boolean().default(false),
});
```

- **Build fails** if any content file violates its schema — broken content can never reach production.
- `lib/content.ts` exposes `getProjects()`, `getProject(slug)`, `getSearchIndex()` (feeds ⌘K), and `getAIContext()` (feeds the chat agent).

---

## 7. Feature architecture

### 7.1 Ask Akshit (AI agent)

**Goal:** answer questions about Akshit's work, skills, and availability — accurately, briefly, and only from portfolio content.

```
Client (useChat) ──► POST /api/chat
                       ├─ BotID check + Firewall rate limit (per IP)
                       ├─ Input validation (Zod, max length, max turns)
                       ├─ Build system prompt = persona + guardrails + getAIContext()
                       ├─ streamText({ model: "provider/model", system, messages })
                       └─ stream tokens back (UI message stream)
```

Design decisions:

- **No vector DB in v1.** The entire content corpus (projects + skills + timeline) is a few thousand tokens — fits in the system prompt. Add retrieval only if content outgrows context.
- **Model via AI Gateway** using a plain `"provider/model"` string; configure fallbacks in the gateway so a provider outage doesn't break the chat. Model id lives in an env var (`CHAT_MODEL`) for swap without redeploy of code.
- **Guardrails:** refuse off-topic requests, never invent projects/clients/prices, say "I don't know — here's how to contact Akshit" when out of scope, never reveal the system prompt, cap output tokens.
- **Abuse & cost control:** rate limit (e.g. 10 req/min/IP, daily global budget), AI Gateway budget cap, max 8 turns per conversation, 500-char input limit.
- **Tool use (v1.1):** `bookCall` (opens scheduling link), `showProject(slug)` (renders a project card inline in chat). Start without tools; add once the base experience is solid.
- **Transparency:** UI states clearly "AI-generated, grounded in Akshit's portfolio." Conversations are **not stored** in v1.

### 7.2 Command palette

- `cmdk` dialog bound to `⌘K` / `Ctrl+K` and a visible "Search" button (discoverability for touch users).
- Actions come from a central **registry** (`components/command/actions.ts`): navigate, open project, toggle theme, copy email, download résumé, open chat, view source, "surprise me".
- Search index is generated at build time from content — no runtime fetch.

### 7.3 Live shipping feed

- `/api/feed` fetches recent public events/commits for configured repos from the GitHub REST API using a fine-grained, read-only token.
- Normalized to `{ repo, message, url, timestamp }[]`, cached (`revalidate: 900`), last-good snapshot kept for failure fallback.
- UI renders a calm ticker/list with relative timestamps; hidden if empty or errored (never shows a broken widget).

### 7.4 Lab

- Each demo = a self-contained client component in `src/app/(site)/lab/_demos/*`, dynamically imported, with its own error boundary.
- Candidate demos: prompt-to-UI generator, streaming text effects, WebGL shader playground, "AI vs human code" diff viewer, keyboard-driven mini-game.

### 7.5 Contact

- Server Action: Zod validation → honeypot field → BotID → email provider → optimistic success UI.
- Always shows a plain `mailto:` fallback so the form is never the only path.

### 7.6 SEO / sharing

- `generateMetadata` per route; JSON-LD `Person` + `CreativeWork`.
- Dynamic OG images (`next/og`) per project.
- `sitemap.ts`, `robots.ts`, optional RSS for case studies.

---

## 8. Performance, accessibility, security

### Budgets (enforced in CI where possible)

| Metric | Target |
|---|---|
| LCP | ≤ 2.0 s (mobile, 4G) |
| INP | ≤ 150 ms |
| CLS | ≤ 0.02 |
| JS on `/` (gzip) | ≤ 150 KB initial |
| Lighthouse (mobile) | Perf ≥ 95, A11y 100, Best-Practices ≥ 95, SEO 100 |

Tactics: `next/image` with AVIF/WebP, `next/font` (self-hosted, `display: swap`), lazy-load 3D/chat/cmdk, no layout-shifting reveals, defer non-critical third parties.

### Accessibility

- WCAG 2.2 AA minimum; visible focus rings; skip-to-content link; semantic landmarks.
- Every animation respects `prefers-reduced-motion` (swap for fades/instant).
- Chat and palette are fully keyboard- and screen-reader-operable (`aria-live` for streamed replies).
- 3D/canvas content has a text equivalent.

### Security

- Secrets only in Vercel env vars; validated at boot by `lib/env.ts`; never `NEXT_PUBLIC_` for tokens.
- Security headers (CSP with nonces, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, HSTS) set in `vercel.ts`/`next.config`.
- Prompt-injection posture: chat has **no tools with side effects** in v1 and no access to secrets; user text is never concatenated into the system prompt.
- Dependabot/Renovate for dependency updates; `npm audit` in CI.

---

## 9. Configuration & environment variables

| Variable | Scope | Purpose |
|---|---|---|
| `AI_GATEWAY_API_KEY` | server | Local dev only; on Vercel prefer OIDC auth to AI Gateway |
| `CHAT_MODEL` | server | `"provider/model"` string for Ask Akshit |
| `GITHUB_TOKEN` | server | Read-only fine-grained token for the feed |
| `GITHUB_FEED_REPOS` | server | Comma-separated `owner/repo` list |
| `RESEND_API_KEY` | server | Contact form delivery |
| `CONTACT_TO_EMAIL` | server | Destination inbox |
| `NEXT_PUBLIC_SITE_URL` | public | Canonical URL (differs per environment) |
| `NEXT_PUBLIC_ENABLE_3D` | public | Feature toggle for the 3D hero |

Full per-environment matrix lives in [`setup-and-staging.md`](./setup-and-staging.md).

---

## 10. Architecture decision records (short form)

| # | Decision | Alternatives rejected | Reason |
|---|---|---|---|
| 1 | MDX + Zod in-repo content | Headless CMS, Contentlayer (unmaintained) | Zero infra, version-controlled, typed, AI-groundable |
| 2 | No database in v1 | Postgres/KV for chat history, analytics | No requirement justifies it; revisit for guestbook/likes |
| 3 | AI context stuffed in prompt | Vector DB / RAG | Corpus is tiny; simpler, cheaper, more accurate |
| 4 | AI SDK through AI Gateway | Direct provider SDK | Fallbacks, budgets, observability, swap models by env var |
| 5 | Node.js runtime (Fluid Compute) for APIs | Edge runtime | Edge is deprecated on Vercel; streaming works on Node |
| 6 | Tailwind v4 CSS-first tokens | CSS-in-JS, Sass | Tokens as CSS variables, zero runtime, dark mode trivial |
| 7 | Motion + CSS scroll-driven animation | GSAP everywhere | Smaller bundle; CSS handles scroll effects natively |
| 8 | R3F + drei for 3D | Raw three.js, Spline embeds | Declarative React components, shares state and lifecycle with the rest of the UI; drei avoids hand-writing common helpers |
| 9 | Zustand for shared client state | React Context, Redux | Tiny, no provider wrapper, components re-render only on the slices they read; works outside React (e.g. inside an R3F frame loop) |
| 10 | Lenis for smooth scrolling | Native scroll only, GSAP ScrollSmoother | Small and framework-agnostic; keeps native scrollbars and accessibility; exposes scroll progress for Framer Motion and R3F |

---

## 11. Roadmap

| Phase | Scope |
|---|---|
| **M0 – Foundation** | Scaffold, tokens, layout shell, content pipeline, CI, preview deploys |
| **M1 – Core pages** | Home, Work list + case study template, About, Contact, SEO/OG |
| **M2 – Wow layer** | ⌘K palette, Ask Akshit, shipping feed, hero motion |
| **M3 – Lab & polish** | 2–3 lab demos, a11y + perf pass, "How this site is built" |
| **M4 – Launch** | Custom domain, analytics, final content, announce |
| **Later** | Guestbook, blog/RSS, chat tools (`bookCall`, `showProject`), i18n |

## 12. Open questions

- Final domain name and brand mark?
- Which 4–6 projects are featured at launch, and do all have shareable media?
- Include a 3D hero, or stay typography-led? (Recommendation: typography-led first, 3D as an A/B behind a flag.)
- Do you want a blog at launch or post-launch?
