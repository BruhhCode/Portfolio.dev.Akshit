# Design System

> **v3 direction (current): "The Route".** Earlier directions (orange-on-black, then the cobalt block wall)
> were dropped. Where this note and the older sections disagree, this note wins.
>
> - **Idea:** the home page is one journey from dawn to night. A route line draws itself down the page as
>   you scroll, with a sun-gold "you are here" dot; each chapter of the story is a stop (2022 DIT University,
>   Deal Canvas, 2026 IBRA, BLOCKLY, graduation, now, next). Stops fill with gold when the dot reaches them.
>   This scroll-linked route is the only orchestrated motion; nothing fades in on scroll.
> - **Sky palette:** dawn `#CFE2F3`, morning `#E6EEF6`, noon `#F4E9E1`, apricot `#F7DCC6`, peach `#F2BFA6`,
>   rose `#D99AAE`, mauve `#B58AB8` (sunset band only), dusk `#3E3170`, night `#221D4A`, midnight `#14122E`.
>   Sun gold `#F6B53B` for the dot, reached stops and night buttons. Ink `#0E2238` text by day, starlight
>   `#F3EEFF` by night (`data-tone="night"` swaps the tokens). No separate dark mode.
> - **Type:** Overpass (from Highway Gothic, road-sign lettering) for everything; big milestone years in
>   its extra-light weight; Overpass Mono only for keyboard hints.
> - **Code:** `src/components/journey/route.tsx` (route drawing), `stop.tsx` (stop layout), `src/app/page.tsx`.

> Visual language for Akshit's portfolio. Companion to [`ui-ux-layout.md`](./ui-ux-layout.md) (structure) and [`architecture.md`](./architecture.md) (implementation).
> All tokens below are intended to be copied into `src/styles/tokens.css` as Tailwind v4 `@theme` variables.

---

> **Current build: Dev Town 3D (2026-12-11).** The live site is a toy-like 3D town you walk around. Its look is set here; the sections below are the earlier design system, kept for reference.
>
> - **Art:** a small 3D diorama seen from a tilted perspective camera. Toon shading in three steps, a dark navy outline (#1d2233) on buildings, trees, props and people. Chunky low-poly trees, rounded toy buildings with shingled roofs, glowing windows and pixel name boards (HOME, PROJECT GYM, TECH MART, DEV LAB). Grass, paths and faces keep small pixel textures drawn in code.
> - **People (reshaped 2026-12-12):** small toy figures about three and a half heads tall: a slightly tall head with ears, nose and a pixel face (brows, eyes, mouth, glasses for the player), a neck, a torso that tapers from shoulders to waist, a belt and hips, long legs with soled shoes, sleeves with hands. Hair is shaped per person: the player's fringe and backpack with straps, the professor's grey side tufts and open lab coat, the recruiter's bun and side-swept fringe, the bug hunter's cap. Proportions live in `src/components/canvas/figure.ts`; small parts skip outlines and shadows to keep draw calls down.
> - **The player as an adventurer (2026-12-12):** an original outfit, no logo: a teal cap with a navy brim and button over short dark hair (glasses kept), an open orange vest over a cream tee, fingerless dark gloves with teal cuffs, navy trousers, red sneakers and a yellow backpack with a pocket. Colours live in `LOOKS.player.gear` (`src/utils/palette.ts`); the Dev Card's pixel portrait uses the same colours. Shadows use PCF at 4096 on desktop and 2048 on the light tier, with a small radius, so edges are crisp but not jagged; limbs, hands and the head have more segments so silhouettes stay round up close.
> - **Light:** warm daylight with soft shadows, a sky/grass fill light, and floating sparkles on faster computers.
> - **Type:** Pixelify Sans for headings, buttons and the dialogue box; Atkinson Hyperlegible for longer reading text in the windows.
> - **HUD:** frosted-glass pills (white 82 %, blur) with a red hexagon initials badge and a round audio button.
> - **Windows:** cream panels (#fffaf0) with a navy outer frame and a periwinkle inner frame (#b9c6e4), a red title bar (#c4392e, white text passes AA). Buttons use the same red.
> - **Dialogue:** bottom box that springs in, text types out at 42 characters a second, a blinking red ▼ when the line is done. Reduced motion shows the whole line at once.
> - **Motion:** the camera follows on a spring; a white wipe when fast travelling (a fade under reduced motion). Trees sway gently in the breeze. Reduced motion stops limb swing, tree sway and sparkles, and uses the lighter graphics tier.
> - **Game feel (2026-12-12):** a title card (name, role, blinking "Press any key to start" / "Tap to start") over a slow orbit of the whole town; any key, click, tap or nav button starts it and the camera swoops down in 1.2 s. Later visits skip it. More things in the world: rocks, bushes, grass tufts, iron lamps with a soft additive glow, benches, crates and barrels, a well, lily pads and a wooden dock. Townspeople pace short routes; butterflies, birds that flee when you come close, drifting cloud shadows, chimney smoke and dust puffs on each step. Game UI: an area name banner, a corner mini-map (desktop), a Town Map window (M or the Map button) with travel buttons, bouncing yellow arrows over doors, a soft CSS vignette. Reduced motion: no orbit, swoop, walking townspeople, flying critters, smoke or dust; the prompt stops blinking.
> - **Building interiors (2026-12-12):** every door now leads inside. A short loading card (dark navy, the room's name in pixel type, a yellow fill bar; 650 ms, 150 ms under reduced motion) covers the change. Each room is a small toy box seen from the front: two walls, a floor (planks or tiles), a skirting split around a red exit mat, a warm light and themed furniture with pixel name signs above it that are always drawn on top. Home has a board, bookcase, desk and globe; the Dev Lab has three glowing desks; the Project Gym has stands; the Tech Mart has six staggered shelves; the new Post Office (teal roof, by the pond) has LinkedIn, GitHub and Email counters. Pressing Space at a piece opens a detail window with that one item. The mini-map hides indoors; the area banner shows the room's name.
> - **Wild Meadow (2026-12-12):** the map grew to 40×32. East of Main Street the road runs through a gap in the hedge into the Wild Meadow: patches of tall grass, a long dirt path, a sign, rocks and benches, closed off by a hedge. Six original creatures live there, each in its own patch: Mossmop (a mossy puff), Dandefluff (a seed-head puff), Cogwhistle (a wind-up critter with a turning key), Thistlehog (a hedgehog with purple spines), Kettlesnail (a snail with a teapot shell that puffs steam) and Glimmoth (a glowing moth that floats). They wander slowly, never walk through you, hop and chirp when you say hello, and three of them follow you for a few steps without leaving the meadow. All shapes and names are our own; nothing borrowed from other games.
> - **Crystal cave (2026-12-12):** at the end of the meadow's long path, a ring of grey stones around a dark stairwell leads down (loading card again) to a cave of blue-violet rock. Five glowing crystal clusters (rose, blue, green, amber, violet) stand against the walls around a pool. Press Space at one and it flashes, sings a note (a pentatonic bell, so any order sounds right) and says a line. The first time all five have rung, the pool lights up from below. Stone steps at the front lead back up into daylight. Nothing in the cave is portfolio content. Reduced motion: crystals still brighten when rung, but neither they nor their floor glow change size.
> - **Field journal and partner (2026-12-12):** the Professor ends his talk by offering a partner until you take one: a window with Mossmop, Dandefluff and Cogwhistle, each with a portrait, a note and a "Choose" button. Your partner walks one tile behind you everywhere (town, rooms, cave), trades places if you walk back into it, and hops and chirps when you press Space at it. In the cave it shows a small "!" when an unrung crystal is within three tiles. With a partner, wild creatures no longer trail you. The Field Journal (HUD "Journal" button or J) is a grid of nine entries, the meadow six then the cave three; an entry stays a dark shape with "?" until you say hello, then shows its portrait, where it lives and a one-line note, and your partner carries a "Your partner" tag. Meeting a creature for the first time shows a "New journal entry" notice under the HUD. The journal and partner are saved on the device. The cave has its own creatures: Glimcap (a walking mushroom with a glowing teal cap) on the west side, Shardpill (a slate pill-bug with crystals on its back) on the east, and Tidelume (a floating drop of light) that rises out of the pool only after all five crystals have rung. All names and art are original.
> - **Gym battle and more creatures (2026-12-13):** the Gym Leader stands behind the stands in the Project Gym (teal coat, gold shoes). Without a partner they send you to the Professor; with one, a short challenge opens the "Gym battle" window: your partner's portrait and HP bar beside the Leader's Gearbolt (a clockwork beetle), the last two lines of what happened (read out to screen readers), and four moves named after Akshit's skill groups: Full-stack Rush (8), AI Spark (5 to 11), Automation Loop (two hits of 4) and Data Shield (halves the next hit). Gearbolt cycles Gear Grind (6), Wind-Up (its next hit doubles) and Bolt Bash (7). Winning earns the Project Badge (a gold gear with a teal stone), shown in the journal and saved; losing offers a Rematch. Escape leaves at any time. The journal now has 13 entries: the meadow six, Pondlet (a frog in a lily-pad hat, east bank of the pond), Barkbun (a bunny with bark-ringed ears, by the Tech Mart garden), Embermote (a small flame wisp in the meadow's south end, only once you hold the badge), the cave three, then Gearbolt. All names and art are original.
> - **Previews:** `docs/previews/dev-town-*.png` (title, desktop, map, mobile, mobile title, post office, rooms, a detail window, a mobile room, meadow, creatures, cave steps, cave, partner offer, partner, journal, cave creatures, Tidelume, gym battle, badge journal, Embermote, Pondlet).


## 1. Design concept — "Human craft × machine speed"

The identity expresses the brand statement: **a person with taste, amplified by AI.**

- **The human side** → warm, editorial: a refined serif accent, generous whitespace, tactile details, a real voice.
- **The machine side** → precise, technical: monospaced labels, grid lines, subtle terminal/IDE cues, crisp motion.
- **The meeting point** → a single electric accent color used sparingly, plus a recurring **split motif** (two tones converging) that shows up in the Human ⟷ AI bar, dividers, and the logo.

Mood words: *confident · precise · warm · alive · uncluttered.*
Anti-mood: neon-cyberpunk overload, template-y gradient blobs, glassmorphism everywhere, stock "AI brain" imagery.

### Principles

1. **Typography does the heavy lifting.** Large, expressive type > decoration.
2. **Restraint with one loud accent.** 90 % neutral, 8 % supporting, 2 % accent.
3. **Depth through light, not shadow.** Borders, inner highlights, and soft glows over heavy drop shadows.
4. **Everything has a state.** Hover, focus, pressed, loading are designed, not defaulted.
5. **Dark-first, light-complete.** Both themes are fully designed; dark is the hero.

---

## 2. Color

Defined in **OKLCH** for perceptual consistency; hex shown for reference only.

### 2.1 Neutrals (dark theme — default)

| Token | OKLCH | ≈ Hex | Use |
|---|---|---|---|
| `--bg` | `0.145 0.005 270` | `#0b0b0e` | Page background |
| `--surface-1` | `0.18 0.006 270` | `#131318` | Cards, nav |
| `--surface-2` | `0.22 0.007 270` | `#1b1b22` | Raised/hover surfaces |
| `--border` | `0.30 0.008 270` | `#2a2a33` | Hairlines, dividers |
| `--border-strong` | `0.40 0.01 270` | `#43434f` | Hover borders, inputs |
| `--text-muted` | `0.66 0.01 270` | `#9a9aa8` | Secondary text |
| `--text` | `0.93 0.005 270` | `#ececf1` | Primary text |
| `--text-strong` | `0.985 0.002 270` | `#fafafb` | Headlines |

### 2.2 Neutrals (light theme)

| Token | OKLCH | ≈ Hex | Use |
|---|---|---|---|
| `--bg` | `0.985 0.004 85` | `#fbfaf7` | Warm paper background |
| `--surface-1` | `1 0 0` | `#ffffff` | Cards |
| `--surface-2` | `0.965 0.005 85` | `#f4f2ed` | Raised/hover |
| `--border` | `0.90 0.006 85` | `#e3e0d8` | Hairlines |
| `--border-strong` | `0.80 0.008 85` | `#c9c5ba` | Hover/inputs |
| `--text-muted` | `0.50 0.01 270` | `#6b6b78` | Secondary |
| `--text` | `0.25 0.01 270` | `#2a2a33` | Primary |
| `--text-strong` | `0.15 0.01 270` | `#111116` | Headlines |

### 2.3 Accent & semantic

| Token | OKLCH (dark / light) | Use |
|---|---|---|
| `--accent` | `0.74 0.19 52` / `0.63 0.19 48` | **Signal orange** (matches the orange circle in the branded portraits) — primary CTA, links, focus ring, "live" dots |
| `--accent-fg` | `0.15 0.02 50` | Text on accent backgrounds |
| `--human` | `0.80 0.13 175` | **Teal** — "hand-written / human" in the split bar (kept distinct from the orange accent) |
| `--ai-assisted` | `0.75 0.13 250` | **Blue** — AI-assisted |
| `--ai-generated` | `0.72 0.16 310` | **Violet** — AI-generated |
| `--success` | `0.78 0.16 150` | Confirmations |
| `--warning` | `0.82 0.15 85` | Cautions |
| `--danger` | `0.68 0.2 25` | Errors |

> The three split-bar colors (`human`, `ai-assisted`, `ai-generated`) are **reserved** for the contribution visual and its legend — don't reuse them decoratively, so the meaning stays legible.

### 2.4 Contrast rules (WCAG 2.2 AA)

- Body text on `--bg` / `--surface-*` ≥ **4.5 : 1**; large text & UI boundaries ≥ **3 : 1**.
- Never convey meaning by color alone — split-bar segments also carry labels/patterns.
- Accent as *text* on dark bg is allowed; accent as *background* always pairs with `--accent-fg`.
- Verify every token pair with an automated contrast check in CI before launch.

### 2.5 Gradients & effects (use sparingly)

- **Hero aura:** radial gradient from `--accent` at 12 % opacity → transparent, positioned off-center; static under reduced motion.
- **Spotlight (cards):** radial highlight following the pointer, `--text-strong` at 6–8 % opacity.
- **Grain:** 3 % SVG noise overlay on hero only (skip on low-power devices).
- No full-page rainbow gradients. No glass blur on text-heavy surfaces.

---

## 3. Typography

| Role | Font | Fallback | Source |
|---|---|---|---|
| **Sans (UI + body)** | Geist Sans | `ui-sans-serif, system-ui` | `next/font/google` or `geist` package |
| **Mono (labels, code, meta)** | Geist Mono | `ui-monospace, SFMono-Regular` | same |
| **Serif accent (display italics)** | Instrument Serif | `Georgia, serif` | `next/font/google` |

Use **max 3 families**, self-hosted via `next/font` (`display: swap`, subset `latin`). Serif is used **only** for 1–3 emphasized words per headline — it is the "human" voice.

### 3.1 Type scale (fluid, `clamp`)

| Token | Size | Line height | Weight | Tracking | Use |
|---|---|---|---|---|---|
| `display` | `clamp(2.75rem, 7vw + 1rem, 6rem)` | 1.0 | 600 | -0.035em | Hero headline |
| `h1` | `clamp(2.25rem, 4vw + 1rem, 4rem)` | 1.05 | 600 | -0.03em | Page titles |
| `h2` | `clamp(1.75rem, 2.5vw + 1rem, 2.75rem)` | 1.1 | 600 | -0.02em | Section titles |
| `h3` | `1.5rem` | 1.2 | 600 | -0.01em | Card/sub-sections |
| `lead` | `clamp(1.125rem, 1vw + 1rem, 1.375rem)` | 1.5 | 400 | 0 | Intro paragraphs |
| `body` | `1rem` (16 px) | 1.65 | 400 | 0 | Default text |
| `small` | `0.875rem` | 1.5 | 400 | 0 | Captions, helper |
| `label` (mono) | `0.75rem` | 1.2 | 500 | 0.08em, UPPERCASE | Eyebrows, tags, meta |
| `code` (mono) | `0.9em` | 1.6 | 400 | 0 | Inline/blocks |

Rules: measure 55–70 characters; paragraphs left-aligned (never justified); `text-wrap: balance` on headings, `pretty` on body; tabular numerals for metrics.

**Headline example**

> I build products at the speed of *AI* — and the standard of *craft.*
> *(sans 600; the italic serif words carry the human warmth)*

---

## 4. Spacing, sizing, shape

### 4.1 Spacing scale (4 px base)

`0, 2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 128, 160` — mapped to Tailwind's default scale; do not invent off-scale values.

- Component inner padding: 12–24 px.
- Card gap: 16 px (mobile) / 24 px (desktop).
- Section spacing: `clamp(80px, 12vw, 160px)`.

### 4.2 Radius

| Token | Value | Use |
|---|---|---|
| `--radius-sm` | 6 px | Chips, inputs |
| `--radius-md` | 10 px | Buttons |
| `--radius-lg` | 16 px | Cards |
| `--radius-xl` | 24 px | Hero media, sheets |
| `--radius-full` | 9999 px | Pills, avatars, dots |

### 4.3 Borders & elevation

- Default border: `1px solid var(--border)`.
- Elevation 0: flat. Elevation 1: `border` + inner top highlight `inset 0 1px 0 rgb(255 255 255 / 0.04)`. Elevation 2 (menus/dialogs): + `0 12px 40px -12px rgb(0 0 0 / 0.5)`.
- Focus ring: `outline: 2px solid var(--accent); outline-offset: 2px;` (never removed).

### 4.4 Layout constants

- Container max: 1200 px; reading width: 68ch; nav height: 64 px (56 px mobile).
- 12-column grid desktop, 8 tablet, 4 mobile (see layout doc).
- Subtle **grid-line background** (1 px lines, 64 px cell, 4 % opacity) behind hero only — the "engineering blueprint" cue.

---

## 5. Iconography & imagery

- **Icons:** Lucide, 1.5 px stroke, 20 px default (16 / 24 variants). Icons always paired with text unless universally understood (close, menu, theme).
- **Logo / wordmark:** "Akshit" in Geist 600, tight tracking, with a small two-tone split dot (`--human` | `--ai-generated`) as the mark; works at 16 px favicon.
- **Project media:** real screenshots/recordings in consistent device frames (rounded, 1 px border). 16:10 covers; AVIF/WebP; blurred placeholder.
- **Portrait:** see `profile-content.md` §9 — branded orange-circle portraits for About/Contact/OG, moody monochrome portrait for the home hero. The orange circle motif is echoed in the UI (accent glow, the `///` slash mark, small orange square).
- **No stock illustrations or generic AI imagery.** If illustration is needed, build it from the grid/split motif.

---

## 6. Motion tokens

| Token | Value | Use |
|---|---|---|
| `--dur-instant` | 90 ms | Press/active feedback |
| `--dur-fast` | 150 ms | Hover, color shifts |
| `--dur-base` | 250 ms | Menus, tooltips |
| `--dur-slow` | 400 ms | Section reveals, theme swap |
| `--dur-page` | 350 ms | View transitions |
| `--ease-out` | `cubic-bezier(0.16, 1, 0.3, 1)` | Entrances (default) |
| `--ease-in-out` | `cubic-bezier(0.65, 0, 0.35, 1)` | Moves, morphs |
| `--spring-ui` | `stiffness 380, damping 32` | Drawers, magnetic hover (Motion) |

Principles: animate `transform` + `opacity` only; stagger 40–80 ms; one hero moment per screen; respect `prefers-reduced-motion` (replace motion with fades or none); pause looping media off-screen.

---

## 7. Components

Each component ships with all states: **default · hover · focus-visible · active · disabled · loading · error**.

### 7.1 Button

| Variant | Look | Use |
|---|---|---|
| `primary` | `--accent` bg, `--accent-fg` text, soft glow on hover | One per view |
| `secondary` | `--surface-2` bg, `--border` outline | Secondary actions |
| `ghost` | transparent, text color, bg on hover | Tertiary, nav |
| `link` | accent text, animated underline | Inline |

Sizes: `sm` 36 px · `md` 44 px (default, touch-safe) · `lg` 52 px. Radius `--radius-md`. Icon-only buttons need `aria-label`. Loading = inline spinner + disabled, width preserved.

### 7.2 Chip / Tag

Mono label type, `--radius-sm`, `--surface-2` bg, 1 px border. Interactive chips gain `--border-strong` on hover and `aria-pressed` for filters.

### 7.3 Project card

- Container: `--surface-1`, `--radius-lg`, 1 px border; cover on top (16:10), content padding 20 px.
- Contents: status dot + year (label), title (h3), tagline (small, muted, 2 lines max), stack chips (max 4 + "+n"), mini split bar.
- Hover: spotlight + border → `--border-strong`, cover scales 1.02. Entire card is one focusable link.
- Featured/large variant spans 2 columns with larger cover and metrics.

### 7.4 Human ⟷ AI split bar *(signature component)*

```
 ████████████████ ▓▓▓▓▓▓▓▓▓▓ ░░░░░░░
 Human 45%        AI-assisted 35%   AI-generated 20%
```

- Height 8 px (mini) / 14 px (full), fully rounded, 2 px gaps between segments.
- Segments: `--human` · `--ai-assisted` · `--ai-generated`; each also has a **pattern** (solid / diagonal hatch / dots) for non-color distinction.
- Animates width from 0 on first view (once). Tooltip/legend lists exact % and a one-line definition:
  - *Human* — written, designed, or decided by me.
  - *AI-assisted* — AI drafted, I rewrote/reviewed heavily.
  - *AI-generated* — AI produced, I reviewed and shipped.
- Accessible: `role="img"` with `aria-label="Human 45%, AI-assisted 35%, AI-generated 20%"`.

### 7.5 Navigation

- Top bar: height 64 px, `--bg` at 80 % + 12 px backdrop blur, bottom hairline appears after scroll.
- Links: ghost style; active = accent underline slides between items.
- `⌘K` hint rendered as a `kbd` pill; **Ask AI** is a primary-outline pill with a subtle sparkle glyph.
- Mobile sheet: full-screen, large type links (h2), staggered entrance.

### 7.6 Command palette

- Dialog 640 px wide max, `--radius-xl`, elevation 2, blurred backdrop at 60 %.
- Input 56 px tall; group labels in mono label style; selected row = `--surface-2` + left accent bar; shortcuts right-aligned as `kbd`.

### 7.7 Chat drawer

- Surface `--surface-1`; user bubbles `--surface-2` (right), AI messages plain text on surface (left) with small ✦ avatar — avoids heavy bubbles for AI output.
- Streaming caret: blinking 1 px accent line. Suggestion chips use Chip component.
- Disclosure strip pinned under header in `small` muted text.

### 7.8 Inputs & forms

- 48 px tall, `--radius-sm`, `--surface-1` bg, `--border-strong` border; focus = accent ring; error = `--danger` border + message with icon below (`aria-describedby`).
- Labels always visible above field (mono label style); helper text `small` muted.

### 7.9 Skill chip with tooltip

Chip + level pips (●●●○). Tooltip/popover: "How I use it" one-liner and a link to a related project.

### 7.10 Timeline

1 px vertical line (`--border`), nodes as 10 px dots (`--accent` for current), cards offset right. Line draws on scroll (CSS scroll-driven animation; static under reduced motion).

### 7.11 Toasts, tooltips, badges

- Toast: bottom-center (mobile) / bottom-right (desktop), 4 s auto-dismiss, `role="status"`.
- Tooltip: 250 ms delay, appears on focus too, never holds essential info.
- Status badge: dot + label — `live` (accent, gentle pulse), `beta` (warning), `archived` (muted).

### 7.12 Code blocks (case studies / how-it-was-built)

`--surface-1`, `--radius-md`, mono 14 px, line numbers off by default, copy button top-right, syntax theme tuned to palette (accent for keywords, teal for strings, blue for functions). Horizontal scroll with visible scroll cue; never wrap.

---

## 8. Page-level visual patterns

- **Eyebrow + headline + lead** is the standard section opener: mono label (`01 — WORK`), `h2`, `lead` paragraph.
- Section numbering in mono (`01`, `02`…) reinforces the blueprint/IDE feel.
- Dividers: 1 px hairline with a small two-tone split notch at the left edge (the brand motif).
- Footer: oversized wordmark outline at low opacity as a closing flourish; local time clock in mono.
- Hero: left-aligned type-led composition; the aura gradient and grid lines sit behind; no portrait in hero (portrait lives on About).

---

## 9. Theming implementation (Tailwind v4)

```css
/* src/styles/tokens.css */
@import "tailwindcss";

@theme {
  /* fonts (set via next/font CSS variables) */
  --font-sans: var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif;
  --font-mono: var(--font-geist-mono), ui-monospace, SFMono-Regular, monospace;
  --font-serif: var(--font-instrument-serif), Georgia, serif;

  /* semantic colors → utilities like bg-bg, text-muted, border-border */
  --color-bg: var(--bg);
  --color-surface-1: var(--surface-1);
  --color-surface-2: var(--surface-2);
  --color-border: var(--border);
  --color-border-strong: var(--border-strong);
  --color-text: var(--text);
  --color-text-strong: var(--text-strong);
  --color-muted: var(--text-muted);
  --color-accent: var(--accent);
  --color-accent-fg: var(--accent-fg);
  --color-human: var(--human);
  --color-ai-assisted: var(--ai-assisted);
  --color-ai-generated: var(--ai-generated);

  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 16px;
  --radius-xl: 24px;

  --ease-out: cubic-bezier(0.16, 1, 0.3, 1);
  --ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);
}

/* Dark is default */
:root {
  --bg: oklch(0.145 0.005 270);
  --surface-1: oklch(0.18 0.006 270);
  --surface-2: oklch(0.22 0.007 270);
  --border: oklch(0.30 0.008 270);
  --border-strong: oklch(0.40 0.01 270);
  --text: oklch(0.93 0.005 270);
  --text-strong: oklch(0.985 0.002 270);
  --text-muted: oklch(0.66 0.01 270);
  --accent: oklch(0.74 0.19 52);
  --accent-fg: oklch(0.15 0.02 50);
  --human: oklch(0.80 0.13 175);
  --ai-assisted: oklch(0.75 0.13 250);
  --ai-generated: oklch(0.72 0.16 310);
  color-scheme: dark;
}

[data-theme="light"] {
  --bg: oklch(0.985 0.004 85);
  --surface-1: oklch(1 0 0);
  --surface-2: oklch(0.965 0.005 85);
  --border: oklch(0.90 0.006 85);
  --border-strong: oklch(0.80 0.008 85);
  --text: oklch(0.25 0.01 270);
  --text-strong: oklch(0.15 0.01 270);
  --text-muted: oklch(0.50 0.01 270);
  --accent: oklch(0.63 0.19 48);
  color-scheme: light;
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

Theme handling: default to `prefers-color-scheme`, persist choice in `localStorage`, and apply `data-theme` via a tiny inline script in `<head>` to prevent a flash of the wrong theme.

---

## 10. Do / Don't

| Do | Don't |
|---|---|
| One accent, used for the single most important thing per view | Sprinkle accent on every element |
| Let large type and whitespace carry hierarchy | Add cards-within-cards and heavy shadows |
| Show real work, real numbers, honest AI notes | Use stock imagery or vague claims |
| Animate to explain or delight briefly | Loop attention-grabbing animation near text |
| Design the empty, loading, and error states | Leave defaults or spinners on blank pages |
| Keep the three split-bar colors meaningful | Reuse them as random decoration |
| Test in light, dark, and reduced-motion | Ship only the dark/happy path |

---

## 11. Design QA checklist (pre-launch)

- [ ] All tokens used via variables (no raw hex in components)
- [ ] Contrast verified for every text/background pair in both themes
- [ ] All components show correct hover/focus/active/disabled/loading/error
- [ ] Type scale holds at 320 px, 768 px, 1440 px, and 200 % zoom
- [ ] Reduced-motion mode reviewed page by page
- [ ] Split-bar readable without color (patterns + labels present)
- [ ] OG images and favicon match the brand mark
- [ ] Fonts load without layout shift (`next/font` size-adjust)
- [ ] Visual regression snapshots captured for key pages (home, work, case study, contact)
