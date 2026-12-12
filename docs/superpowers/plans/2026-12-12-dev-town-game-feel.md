# Dev Town Game Feel Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make Dev Town look and play like a game: more world detail, living townspeople and
critters, a title screen, area banners, a mini-map and Town Map, door arrows, glow and vignette.

**Architecture:** World facts (decor tiles, areas, NPC routes) live in `worldData.ts` and pure
helpers with unit tests; the store owns NPC positions and the `started` flag; the scene renders
new props and critters with instanced meshes; UI pieces are React overlays beside the HUD.

**Tech Stack:** Next.js 16, React 19, three 0.187, @react-three/fiber 9, drei 10, zustand 5,
motion 15, vitest, Playwright (scratch scripts).

**Spec:** docs/superpowers/specs/2026-12-12-dev-town-game-feel-design.md

## Global Constraints

- Original art and names only; no copied game assets, characters, sounds or screens.
- No new facts about Akshit; text comes from the existing content.
- No new runtime dependencies (glow via additive halos, vignette via CSS).
- Low tier trims extras: fewer grass tufts, no cloud shadows, no butterflies.
- Reduced motion: no title orbit, no wandering NPCs, no flying birds or butterflies, no smoke or dust.
- Site stays noindex; phone number never appears; commits end with the session trailer.

## Review Focus

- A townsperson never walks onto the player or the tile the player is stepping to → Task 2 test `npc waits when the player is in the way`.
- Talking to a townsperson mid-route finds them where they are now, and they stop while talking → Task 2 test `talk to a walking npc`.
- The title screen never traps a visitor: nav buttons, any key, click and tap all start → Task 5 browser check and store test `any start action leaves the title`.
- Every landmark, door and fast-travel spot stays reachable after the new decor → Task 1 test `decor keeps every door and spot reachable`.
- The Town Map window closes with Esc and its fast travel lands facing the landmark → Task 5 store test `town map travels`.

---

### Task 1: Decor tiles, dock and areas

**Files:** Modify `src/data/worldData.ts`, `src/components/canvas/layout.ts`; Test `tests/unit/world.test.ts`, `tests/unit/layout.test.ts`

**Interfaces — Produces:**
- Map chars: `r` rock, `b` bush, `l` lamp, `n` bench, `c` crate, `w` well (solid); `k` dock (walkable, counts as water for the pond mask).
- `AREAS: readonly { name: string; x0: number; y0: number; x1: number; y1: number }[]` and `areaAt(p: Vec2): string` (first match, else `"Dev Town"`).
- `propLayout()` gains `rocks, bushes, lamps, benches, crates, wells, dock: Vec2[]`, `lilies: Vec2[]` (water tiles picked by `rand`), `tufts: Vec2[]` (grass tiles picked by `rand`); `water` includes `k` tiles.

- [ ] Step 1: tests: `decor keeps every door and spot reachable` (BFS from SPAWN reaches every door's front tile, every FAST_TRAVEL spot, every MATS tile), `decor tiles are solid and the dock is walkable`, `areaAt names the landmarks` (`areaAt({x:17,y:7})==="Project Gym"`, `{x:10,y:5}`→`"Dev Lab"`, `{x:3,y:6}`→`"Home"`, `{x:12,y:10}`→`"Main Street"`, `{x:5,y:17}`→`"Tech Mart"`, `{x:18,y:17}`→`"Pond Side"`); layout test `layout scatters lilies on water and tufts on grass only`.
- [ ] Step 2: run → FAIL.
- [ ] Step 3: place decor (lamps (10,9),(14,9),(21,9),(10,16); benches (17,12),(15,19); crates (8,14),(8,15),(22,5); well (7,6); rocks (22,11),(1,15),(22,20); bushes (6,3),(14,6),(1,18),(18,21),(14,20); dock (18,17),(19,17)); add chars to SOLID; AREAS and `areaAt`; layout lists.
- [ ] Step 4: run → PASS; commit.

### Task 2: Walking townspeople

**Files:** Modify `src/data/worldData.ts` (`route: readonly Vec2[]` per NPC), `src/store/useGameStore.ts`; Test `tests/unit/store.test.ts`

**Interfaces — Produces:** state `npcs: Record<NpcId, { pos: Vec2; prev: Vec2; leg: number; dir: 1 | -1; stepId: number }>`; action `npcTick(id: NpcId): void`; pure `nextNpcStep(route, leg, dir, blocked: (p: Vec2) => boolean): { leg: number; dir: 1 | -1 } | null` in `src/utils/npcRoute.ts`. Collision for NPCs comes from `npcs[*].pos` (COLLISION no longer marks NPC home tiles). Routes: professor (6,8)↔(8,8), recruiter (13,12)↔(15,12), bughunter (5,19)↔(3,19).

- [ ] Step 1: tests: `npc walks its route and turns back at the ends`, `npc waits when the player is in the way` (player on or stepping onto the next tile), `npc stays put while a dialogue or window is open`, `talk to a walking npc` (interact finds the npc at its current pos, faces the player), `player cannot walk into a npc`.
- [ ] Step 2: run → FAIL. Step 3: implement. Step 4: PASS; commit.

### Task 3: More things in the world

**Files:** Create `src/components/canvas/Decor.tsx`; Modify `Scene`/`GameCanvas`, `Terrain.tsx` (dock in pond mask)

Instanced rocks (faceted icosahedron, grey), bushes (blob clusters), tufts (small cones, `tier.level==="low"` keeps every third), lamp posts (post + emissive bulb + additive halo sprite), benches, crates and barrels, well (stone ring + roof + bucket), lily pads (flat discs on the water, some with a flower), dock (planks + posts). Outlines on the solid props, none on tufts and lilies. Verify by screenshot.

### Task 4: Living world

**Files:** Create `src/components/canvas/Critters.tsx`, `src/utils/critters.ts`; Modify `Player.tsx` (dust), `NPC.tsx` (walk tween), `Buildings.tsx` (smoke)

**Interfaces — Produces:** `birdShouldFlee(bird: Vec2, player: Vec2): boolean` (Chebyshev distance ≤ 2), `butterflyPath(t, seed): {x,y,z}` bounded within 0.8 tiles of its flower bed.

- [ ] tests `birds flee within two tiles`, `butterflies stay near their flowers`; then butterflies (instanced wings flapping), birds (hop, flee up and away, return after 6 s), cloud shadows (large transparent plane with soft dark blobs scrolling, high tier only), chimney smoke (4 puffs rising and fading), dust puffs (3 small spheres on each step). All off under reduced motion. NPCs tween between tiles with limb swing like the player.

### Task 5: Game UI

**Files:** Create `src/components/ui/TitleScreen.tsx`, `AreaBanner.tsx`, `MiniMap.tsx`; Modify store (`started`, `start()`), `worldData.ts` (`ModalId` adds `"map"`, `Section` stays the five sections), `PortfolioModal.tsx` (Town Map panel), `TopNavHUD.tsx` (Map button), `useKeyboard.ts` (M opens map; any key starts), `CameraRig.tsx` (title orbit + swoop), `NPC.tsx` (door arrows), `globals.css` (vignette)

- [ ] store tests: `any start action leaves the title` (start(), teleport and openModal set started), `movement is locked on the title screen`, `town map travels` (openModal("map"), teleport("lab") lands at FAST_TRAVEL.lab facing up, Esc closes).
- [ ] Title: name, role, "Press any key to start" blinking (static under reduced motion), localStorage `devtown-started` skips it. Camera orbits map centre while on the title; on start blends to the follow pose over 1.2 s.
- [ ] Area banner: slides in top-centre for 2.2 s when `areaAt(pos)` changes (fade only under reduced motion); `aria-live="polite"`.
- [ ] Mini-map: 2D canvas of the tiles, player dot, bottom-right on md+; a "Map" button in the nav opens the Town Map. Town Map window: big map with landmark buttons that fast-travel.
- [ ] Door arrows: small bouncing billboard arrow over every door; vignette overlay.

### Task 6: Verify and ship

- [ ] `npm run verify` exit 0; update scratch e2e scripts for the title screen (set `devtown-started`), run e2e/red/lab/audio + a title-screen check; screenshots desktop and phone; update docs/design.md, docs/architecture.md, docs/previews; commit, push, confirm Vercel READY; final whole-branch review.
