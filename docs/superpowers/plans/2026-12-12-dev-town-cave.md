# Stairs and Crystal Cave Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Stone steps in the Wild Meadow's south clearing lead down (loading card) to a small crystal cave you can walk around; pure fun, no portfolio content.

**Architecture:** The cave is one more place in the places engine (`PlaceId` gains `"cave"`). Its tile map and crystals live in `src/data/cave.ts`; `interiors.ts` grows place helpers (`placeName`, `exitOf`, `returnTo`) so the store and UI stop indexing `INTERIORS` directly. `Cave.tsx` draws it from toon primitives and glow materials.

**Tech Stack:** Next.js 16, R3F 9, drei 10, zustand 5, vitest.

**Spec:** `docs/superpowers/specs/2026-12-12-dev-town-interiors-and-world-design.md` (goal 6, Delivery phase 4).

## Global Constraints

- No portfolio content in the cave; no new facts about Akshit.
- No new runtime dependencies, no image or audio files; art drawn in code.
- Original look only; nothing from another game.
- Reduced motion: loading card is the quick fade; no new continuous motion (crystals glow, they don't pulse).
- Top-right buttons and the Town Map still work from the cave and bring you back to town.
- Commits end with the session trailer.

## Review Focus

- Leaving the cave puts you on a walkable town tile that no creature's zone covers, facing away from the stairs → Task 1 test `leaving the cave lands beside the stairs`.
- Every crystal can be reached (faced from a walkable tile) from the cave spawn → Task 1 test `every crystal is reachable`.
- Nav buttons and Town Map travel from the cave return you to town → Task 1 test `nav from the cave goes back to town`.
- A follower stops when you go down the stairs → Task 1 test `going down stops followers`.
- Ringing the same crystal again doesn't replay the finale → Task 1 test `the finale plays once`.

---

### Task 1: Cave data, stairs and store

**Files:** Create `src/data/cave.ts`; modify `src/data/worldData.ts` (`S` stairs tile at (32,29), rock at (31,29), cave sign at (34,28), `MATS` gains `{ at: (32,29), enter: "cave" }`), `src/data/interiors.ts` (`PlaceId`, `walkableIn`, `placeName`, `exitOf`, `returnTo`), `src/store/useGameStore.ts` (`enter` takes `"cave"`, `thingAt` finds crystals, `crystals` ring counts, `interact` on crystal), `src/utils/soundEngine.ts` (`playChime(pitch)`), `LoadingCard`, `AreaBanner`, `TownMap`, `drawTownMap` (`S` colour). Test: `tests/unit/cave.test.ts`.

**Interfaces:**
- `cave.ts`: `CAVE_W = 16`, `CAVE_H = 12`, `CAVE_ROWS` (`#` rock, `.` floor, `c` crystal, `w` pool, `X` stairs up), `CAVE_SPAWN`, `CAVE_EXIT`, `CrystalId`, `CRYSTALS: {id, at, color, pitch, line}[]` (five), `CAVE_FINALE: string`.
- `interiors.ts`: `type PlaceId = "town" | InteriorId | "cave"`; `placeName(p: Exclude<PlaceId,"town">): string`; `exitOf(p): Vec2`; `returnTo(p): {at, facing}` (cave → (32,28) facing down... see ruling below).
- Store: `crystals: Record<CrystalId, number>`; `Thing` adds `{kind:"crystal"; id}`.

- [ ] Write tests: cave grid is CAVE_W×CAVE_H and walled; spawn and exit walkable; every crystal is reachable; stairs reachable from town spawn and in the Wild Meadow; stepping on the stairs enters the cave; leaving the cave lands beside the stairs; can't walk into crystals or the pool; Space on a crystal chimes, shows its line and counts; the finale plays once after all five; going down stops followers; nav from the cave goes back to town. Run → FAIL.
- [ ] Implement; run → PASS; commit.

### Task 2: Draw the cave and the stairs

**Files:** Create `src/components/canvas/Cave.tsx` (rock walls instanced, floor plane with pixel stone texture, crystal clusters with glow + one point light each, pool that lights up after the finale, stairs up at the exit, dim blue light); modify `GameCanvas.tsx` (render `<Cave/>` for `"cave"`, dark background), `CameraRig.tsx` (clamp to the cave's size), `Decor.tsx` or `Props.tsx` (stone steps going down at the town `S` tile).

- [ ] Draw; check in the browser (screenshots of stairs, cave, a rung crystal, the finale); commit.

### Task 3: Look, check, ship

- [ ] Browser regression scripts (e2e, rooms, lab, title) pass; new preview `dev-town-cave.png`; docs `design.md` / `architecture.md`; `npm run verify`; push; Vercel READY; fresh final review; fix Critical/Important RED→GREEN.
