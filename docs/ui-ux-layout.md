# UI / UX Layout

> Companion to [`architecture.md`](./architecture.md) and [`design.md`](./design.md).
> This document defines **what is on each screen, in what order, and how it behaves**. Visual styling lives in `design.md`.

---

## 1. UX strategy

**Core idea:** *Show, don't claim.* A visitor should feel Akshit's skill within the first scroll — through speed, polish, and interactivity — before reading a single bullet point.

### Visitor goals → the path we design for

| Persona | Entry | Primary goal | Success = |
|---|---|---|---|
| **Founder / client** ("Maya") | LinkedIn, X, referral | Decide if Akshit can build her product | Clicks *Start a project* or *Book a call* |
| **Recruiter** ("Dev") | Résumé link, search | Verify stack + seniority fast | Opens case study → downloads résumé |
| **Developer peer** ("Sam") | Twitter/HN/GitHub | See how it's built, find craft | Visits *How this site is built* / source |

### UX principles

1. **One primary action per screen.** Everything else is secondary.
2. **Answer "who / what / proof / next step" above the fold.**
3. **Two ways to everything:** scroll-and-read *or* ⌘K / Ask-AI.
4. **Motion explains, never blocks.** Content is readable before animation finishes; reduced-motion users lose nothing.
5. **Honest AI.** Always disclose AI involvement; the Human ⟷ AI split is a feature, not a footnote.

---

## 2. Sitemap

```
/                          Home (story in one scroll)
├─ /work                   All projects (filterable)
│   └─ /work/[slug]        Case study
├─ /about                  Story, skills, timeline, how I work with AI
├─ /lab                    Interactive experiments
│   └─ /lab/[demo]         Single demo
├─ /how-this-site-is-built Architecture write-up + source link
├─ /contact                Form + email + scheduling link
└─ (overlay) Ask Akshit    AI chat drawer, available on every page
   (overlay) ⌘K Palette    Global command palette
```

### Global navigation

- **Desktop:** slim top bar — logo/wordmark (left) · `Work` `About` `Lab` `Contact` (center/right) · `⌘K` hint button · theme toggle · **Ask AI** pill.
- **Mobile:** wordmark + hamburger → full-screen sheet; **Ask AI** and **Contact** pinned as bottom floating actions.
- Nav hides on scroll-down, reveals on scroll-up; always visible when focused by keyboard.
- Active route indicator = animated underline (shared-layout transition).

---

## 3. Grid & responsive rules

| Breakpoint | Width | Columns | Gutter | Container |
|---|---|---|---|---|
| `base` (mobile) | < 640 | 4 | 16 | fluid, 20 px side padding |
| `sm` | ≥ 640 | 8 | 20 | fluid |
| `md` (tablet) | ≥ 768 | 8 | 24 | fluid |
| `lg` (laptop) | ≥ 1024 | 12 | 24 | max 1120 |
| `xl` (desktop) | ≥ 1280 | 12 | 32 | max 1200 |
| `2xl` | ≥ 1536 | 12 | 32 | max 1280 (content never wider) |

- Mobile-first. Test at 360, 390, 768, 1024, 1440.
- Touch targets ≥ 44×44 px. No hover-only functionality — every hover effect has a focus/tap equivalent.
- Vertical rhythm: sections separated by `clamp(80px, 12vw, 160px)`.

---

## 4. Page layouts

### 4.1 Home `/`

Goal: in one scroll, communicate **who → what → proof → how → next step**.

```
┌──────────────────────────────────────────────────────────────┐
│ NAV  Akshit            Work  About  Lab  Contact   ⌘K  ◐  [Ask AI] │
├──────────────────────────────────────────────────────────────┤
│ 1 · HERO                                                       │
│   ● Available for projects · Dec 2026                          │
│   I build products                                             │
│   at the speed of AI —                                         │
│   and the standard of craft.                                   │
│   Developer · Next.js · React · TypeScript                     │
│   [ See my work → ]   [ Ask my AI anything ]                   │
│   ─ live strip: latest commit · "shipped 2h ago" ─             │
├──────────────────────────────────────────────────────────────┤
│ 2 · PROOF STRIP  (logos / metrics / "N products shipped")      │
├──────────────────────────────────────────────────────────────┤
│ 3 · FEATURED WORK  (bento grid, 4–6 cards)                     │
│   ┌──────────────┬────────┐                                    │
│   │  Project A   │ Proj B │   each card: cover, title,         │
│   │  (large)     ├────────┤   tagline, stack chips,            │
│   │              │ Proj C │   mini Human⟷AI bar                │
│   ├────────┬─────┴────────┤                                    │
│   │ Proj D │   Project E  │          [ View all work → ]       │
│   └────────┴──────────────┘                                    │
├──────────────────────────────────────────────────────────────┤
│ 4 · HOW I BUILD  (the human ⟷ AI workflow, 4 steps)            │
│   Think → Prompt/Plan → Build & Review → Ship & Measure        │
│   Interactive: hover/tap step reveals a real example           │
├──────────────────────────────────────────────────────────────┤
│ 5 · SKILLS  (grouped: Frontend · Backend/Platform · AI · Craft)│
│   Each skill chip → tooltip: "How I use it" + level            │
├──────────────────────────────────────────────────────────────┤
│ 6 · LAB TEASER  (1–2 live mini demos inline)                   │
├──────────────────────────────────────────────────────────────┤
│ 7 · SHIPPING FEED  (recent commits / deploys, live)            │
├──────────────────────────────────────────────────────────────┤
│ 8 · CLOSING CTA  "Have something to build?"                    │
│   [ Start a project ]  [ Book a call ]  email · socials        │
├──────────────────────────────────────────────────────────────┤
│ FOOTER  nav · socials · résumé · "Built with Next.js, deployed │
│         on Vercel — source ↗" · local time · © year            │
└──────────────────────────────────────────────────────────────┘
```

**Section behavior**

| # | Section | Interaction | Mobile adaptation |
|---|---|---|---|
| 1 | Hero | Headline words reveal in sequence (≤ 600 ms total); subtle cursor-reactive background (static gradient on touch/reduced motion) | Stacked, CTA buttons full-width |
| 2 | Proof | Number count-up on first view | 2×2 grid |
| 3 | Featured work | Cards tilt/spotlight on hover; click opens case study via view transition (cover image morphs) | Single column, horizontal snap-scroll optional |
| 4 | How I build | Sticky step list left, content right; steps advance on scroll | Accordion |
| 5 | Skills | Filter by group; tooltip → popover on tap | Wrap chips, tap to expand |
| 6 | Lab teaser | Demos load on intersect (never on page load) | Show 1 demo |
| 7 | Feed | Auto-refresh label, link out to commit | Show 3 items |
| 8 | CTA | Primary button magnetic effect (desktop only) | Sticky bottom bar after scroll |

---

### 4.2 Work index `/work`

```
 Page title: "Work"            [ All ] [ Web apps ] [ AI ] [ Tools ] [ Client ]
 Sort: Newest ▾                 View: ▦ grid  ☰ list
 ┌─────────┬─────────┬─────────┐
 │ card    │ card    │ card    │   card = cover · title · tagline · year
 ├─────────┼─────────┼─────────┤          stack chips · status dot · H/AI bar
 │ card    │ card    │ card    │
 └─────────┴─────────┴─────────┘
```

- Filters are client-side over a prebuilt index; URL reflects state (`?tag=ai`) so views are shareable.
- Empty filter result → friendly message + "clear filters".
- Cards: 3-col `lg`, 2-col `md`, 1-col mobile.

### 4.3 Case study `/work/[slug]`

```
 ← Back to work
 TITLE                                    [ Live site ↗ ] [ Source ↗ ]
 Tagline
 ┌ cover / hero media (full-bleed, view-transition target) ──────────┐
 └────────────────────────────────────────────────────────────────────┘
 Meta row:  Role · Year · Status · Stack
 Metrics:   [ 4 key numbers ]
 ┌────────── HUMAN ⟷ AI SPLIT ──────────────────────────────────────┐
 │ ███████████ Human 45%  ▓▓▓▓▓▓ AI-assisted 35%  ░░░░ AI-gen 20%   │
 │ "Where AI helped / where it failed" (honest paragraph)            │
 └────────────────────────────────────────────────────────────────────┘
 Narrative: Problem → Approach → Build → Result   (MDX, with media)
 Sticky side TOC (desktop)
 Next project →  /  Ask AI about this project
```

- "Ask AI about this project" opens chat pre-seeded with the project context.
- Media: lazy-loaded, aspect-ratio reserved (no CLS); videos muted/looping with poster and pause control.

### 4.4 About `/about`

1. Portrait + 2-sentence intro + availability + résumé download.
2. **Story** (short, first-person, human).
3. **How I work with AI** — principles, tools, what I never delegate.
4. **Skills matrix** (same data as home, expanded: level, years, "where I've used it").
5. **Timeline** (vertical; animate line draw on scroll).
6. Fun/human details (3–4 bullets) + CTA.

### 4.5 Lab `/lab`

- Grid of demo tiles (live thumbnails, play on hover/focus).
- Demo page: full-viewport demo, "How it works" collapsible, source link, back link.
- Each demo has loading skeleton + error boundary ("This demo hiccuped — reload?").

### 4.6 How this site is built `/how-this-site-is-built`

- Long-form article: architecture diagram, stack, perf numbers (live from Speed Insights snapshot), the AI-assisted workflow, lessons learned, repo link. Target audience: developers.

### 4.7 Contact `/contact`

```
 Let's build something.                       ┌ Book a 20-min call ┐
 ┌ Name ───────────┐                          │  (scheduling link)  │
 ┌ Email ──────────┐                          └─────────────────────┘
 ┌ What are you building? (textarea) ┐        or email: hello@…  [copy]
 ┌ Budget ▾ ┐ ┌ Timeline ▾ ┐                  Social: GitHub · LinkedIn · X
 [ Send message ]                              Replies within 24–48 h
```

- Inline validation on blur; clear error copy; success state replaces form with confirmation + "what happens next".
- Honeypot + BotID invisible to humans.

### 4.8 System pages

- **404:** playful but useful — search box, links to Work/Contact, "Ask AI where to go".
- **500 / error boundary:** apologetic one-liner, retry, contact link.
- **Loading:** skeletons matching final layout (never spinners-on-blank).

---

## 5. Global overlays

### 5.1 Ask Akshit (AI chat drawer)

```
 ┌───────────────────────────────────────┐
 │ Ask Akshit  ✦ AI · grounded in this site   ✕ │
 ├───────────────────────────────────────┤
 │  Suggested:                            │
 │  [What has Akshit shipped?]            │
 │  [Which stack does he use?]            │
 │  [Is he available for a project?]      │
 ├───────────────────────────────────────┤
 │  … conversation (streaming) …          │
 ├───────────────────────────────────────┤
 │ [ Type a question… ]            [Send] │
 └───────────────────────────────────────┘
```

- Desktop: right-side drawer (400 px). Mobile: bottom sheet, 85 % height, drag to dismiss.
- Opens via nav pill, `/` hotkey (when not typing), ⌘K action, or "Ask AI about this project".
- States: empty (suggestions) · streaming (caret + stop button) · error (retry + email fallback) · rate-limited (friendly message + contact link).
- Disclosure line always visible; "AI can be wrong — verify via contact" in footer of drawer.
- Focus trapped while open; `Esc` closes; returns focus to trigger; replies announced via `aria-live="polite"`.

### 5.2 Command palette (⌘K)

```
 ┌───────────────────────────────────────┐
 │ 🔍 Search pages, projects, actions…    │
 ├───────────────────────────────────────┤
 │ NAVIGATE   Home · Work · About · Lab   │
 │ PROJECTS   Project A · Project B …     │
 │ ACTIONS    Toggle theme · Copy email   │
 │            Download résumé · Ask AI    │
 │ FUN        Surprise me                 │
 └───────────────────────────────────────┘
```

- Fuzzy search, grouped results, recent items first, shortcut hints on the right.
- Always reachable by a visible button (not keyboard-only).

---

## 6. Interaction & motion specification

| Interaction | Behavior | Duration / easing | Reduced-motion fallback |
|---|---|---|---|
| Section reveal | Fade + 12 px rise, staggered 60 ms | 400 ms, `ease-out` | Instant, no transform |
| Hero headline | Word-by-word mask reveal | ≤ 600 ms total | Fade only |
| Card hover | Spotlight follows cursor; 2° tilt | 150–250 ms | Border highlight only |
| Page transition | View Transition: cover image morphs list → detail | 350 ms | Crossfade/none |
| Nav hide/show | Translate on scroll direction | 200 ms | Always visible |
| Theme toggle | Circular reveal from toggle (View Transition) | 400 ms | Instant swap |
| Count-up numbers | Once per view | 800 ms | Show final value |
| Magnetic CTA | ≤ 8 px pull, desktop pointer only | spring | Disabled |
| Drawer / sheet | Slide + backdrop fade | 280 ms spring | Fade |

Rules: never animate layout properties that cause CLS; animate `transform`/`opacity` only; cap simultaneous animations; pause off-screen loops.

---

## 7. States checklist (every interactive component)

`default · hover · focus-visible · active · disabled · loading · error · empty · success`

Each state is specified in `design.md` (component section) and covered by a Playwright/Storybook-style visual check before launch.

---

## 8. Content hierarchy & microcopy tone

- **Voice:** confident, plain, a little playful. First person. No buzzword soup ("synergy", "passionate").
- Headlines ≤ 8 words; body ≤ 65 characters per line; paragraphs ≤ 4 lines.
- Buttons use verbs: *See my work*, *Start a project*, *Ask my AI*.
- Error copy says what happened + what to do next.
- Every project states **outcome first** (what changed for the user/business), then how.

---

## 9. Accessibility checklist

- [ ] Single `<h1>` per page; logical heading order
- [ ] Landmarks: `header`, `nav`, `main`, `footer`; skip link first in tab order
- [ ] Focus visible on all interactive elements (3:1 contrast against adjacent colors)
- [ ] Color contrast ≥ 4.5:1 body, 3:1 large text/UI
- [ ] All images have meaningful `alt` (decorative = `alt=""`)
- [ ] Videos: captions or transcript when speech; pause control for motion
- [ ] Drawer/dialog: focus trap, `Esc`, `aria-modal`, focus return
- [ ] Forms: labels, `aria-describedby` errors, no placeholder-only labels
- [ ] Works at 200 % zoom and 320 px width without horizontal scroll
- [ ] Full keyboard path: nav → palette → chat → contact form

---

## 10. UX success metrics

| Metric | Target | Tool |
|---|---|---|
| Contact / call-booking conversion | ≥ 3 % of unique visitors | Web Analytics custom events |
| Case-study open rate from home | ≥ 35 % | Web Analytics |
| Ask-AI engagement (≥ 1 message) | ≥ 15 % of sessions | Custom event |
| Median time on site | ≥ 90 s | Web Analytics |
| Core Web Vitals "Good" (p75) | 100 % of pages | Speed Insights |
| Bounce rate | ≤ 55 % | Web Analytics |

Custom events to instrument: `cta_click`, `project_open`, `chat_open`, `chat_message`, `palette_open`, `contact_submit`, `resume_download`.
