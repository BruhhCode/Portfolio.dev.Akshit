# Dev Town Meadow and Creatures Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Grow the map from 24×24 to 40×32 with a Wild Meadow east of town (tall grass, paths, room to roam) and six original creatures that wander, hop and chirp when you talk to them; three follow you for a few steps.

**Architecture:** The town keeps its tiles; `TILE_ROWS` gains 16 columns (the meadow, x 24–39) and 8 rows (forest to the south-west, meadow continuing to the south-east). Main Street opens east at x 22–23. A new walkable tile `g` (tall grass) is drawn as instanced blades. Creatures live in `src/data/creatures.ts` (looks, zones, lines); the store keeps their positions like townspeople and moves them with `creatureTick`, never outside their zone and never onto anyone. `Creatures.tsx` draws them from primitives in the toon style.

**Tech Stack:** three, R3F, zustand, vitest.

**Spec:** docs/superpowers/specs/2026-12-12-dev-town-interiors-and-world-design.md (goals 4 and 5, phase 3)

## Global Constraints

- Creatures, names and lines are original; nothing recognisably from Pokémon or another game. No battles, catching or inventory.
- No new water (the pond shader assumes one pond). No image or audio files, no new dependencies.
- Reduced motion: creatures stand still (no wandering, no hop animation), as townspeople do.
- Every section stays one click away; fast-travel spots unchanged.

## Review Focus

- A creature never steps outside its zone or onto the player, a townsperson or another creature → Task 2 test `creatures stay in their zone and never collide`.
- A follower stops after its steps run out, and when you enter a building or fast travel → Task 2 test `following ends`.
- Creatures freeze while a dialogue, window or loading card is open → Task 2 test `creatures are still while locked`.
- Every meadow tile with a creature start, and the meadow itself, is reachable on foot from spawn → Task 1 test `meadow reachable from spawn` and Task 2 test `creature starts are walkable grass`.
- The camera still never shows past the border forest on the bigger map → Task 1 camera tests generalised to `MAP_W`/`MAP_H`.

---

### Task 1: The bigger map and the meadow

**Files:** Modify `src/data/worldData.ts` (rows, 40×32, `g` tile, areas, meadow sign, Main Street opening), `src/components/canvas/layout.ts` (`tallGrass: Vec2[]`), `Decor.tsx` (tall grass blades), `Terrain.tsx` (darker ground under `g`), `src/utils/drawTownMap.ts` (`g` colour), `MiniMap.tsx` (PX 5). Tests: `world.test.ts`, `camera.test.ts`, `cameraView.test.ts`, `layout.test.ts` use `MAP_W`/`MAP_H` instead of 23/24.

- [ ] Write `meadow reachable from spawn` (BFS from SPAWN reaches (33,20)), `map is 40×32` (every row 40 long, 32 rows), `meadow area` (`areaAt({x:30,y:15})` is "Wild Meadow"); run → FAIL.
- [ ] Change the map; generalise the camera/layout tests; run all → PASS.
- [ ] Commit.

### Task 2: Creatures

**Files:** Create `src/data/creatures.ts`, `src/utils/creatureMove.ts`, `src/components/canvas/Creatures.tsx`, `tests/unit/creatures.test.ts`. Modify `useGameStore.ts` (`creatures` state, `creatureTick(id)`, interact, follow, `thingAt` kind `"creature"`), `soundEngine.ts` (`playChirp(pitch)`), `NPC.tsx` (`hintHeight` for creatures), `GameCanvas.tsx`.

**Interfaces:** `CreatureId`, `Creature { id, name, at, zone:{x0,y0,x1,y1}, follows: boolean, pitch: number, lines }`, `CREATURES`. Store: `creatures: Record<CreatureId, { pos, prev, stepId, facing: Dir, hop: number, follow: number }>`, `creatureTick(id, roll?: number)`. `nextCreatureStep(pos, zone, roll, blocked) → Vec2 | null` (pure).

- [ ] Write the four Task 2 Review Focus tests plus `talking makes it hop and chirp` and `followers trail one tile behind`; run → FAIL.
- [ ] Implement data, pure step, store, sound; run → PASS.
- [ ] Draw the six creatures; wire into the canvas.
- [ ] Commit.

### Task 3: Look, check, ship

- [ ] Screenshots of the meadow and each creature; fix what reads badly.
- [ ] Browser scripts (e2e, rooms, title) pass; walk into the meadow and talk to a creature.
- [ ] Update `docs/design.md` and `docs/architecture.md`, previews; `npm run verify`; push; Vercel READY.
