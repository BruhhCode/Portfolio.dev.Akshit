# Dev Town Interiors (Phase 1) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Doors lead into walkable 3D rooms (with a loading card) where each object opens one detail; a new Post Office holds the socials.

**Architecture:** The world becomes places: `"town"` plus one interior per building. Interior tile maps and their objects live in `src/data/interiors.ts`; the store tracks `place`, a `transit` (the loading card) and an open `detail`, and every collision and interaction lookup goes through place-aware helpers. The canvas renders the town or the current room; DOM overlays add the loading card and detail windows.

**Tech Stack:** Next.js 16, React 19, three 0.187, @react-three/fiber 9, drei 10, zustand 5, motion 15, vitest, Playwright scratch scripts.

**Spec:** docs/superpowers/specs/2026-12-12-dev-town-interiors-and-world-design.md (phase 1 of its Delivery section)

## Global Constraints

- No new facts about Akshit; detail text comes from `src/data/portfolio.ts` only. Phone number never appears.
- GitHub: `https://github.com/akshits055`. LinkedIn: `profile.linkedin`. Email: `profile.email`. The legacy github.io site is not linked.
- Original art and names only; nothing recognisably Pokémon. No new runtime dependencies, no image or audio files.
- Top-right buttons and Town Map work from anywhere, including inside: player back in town in front of the section's building (buttons also open the full window).
- Reduced motion: loading card is a quick fade (~150 ms); no new continuous motion.
- Site stays noindex; commits end with the session trailer.

## Review Focus

- A nav button or Town Map pick during the loading card → ends in town at that landmark, card gone → Task 2 test `teleport during transit lands in town`.
- Keys and Space while the loading card shows do nothing (no walking, no opening) → Task 2 test `locked while in transit`.
- Stepping onto the exit mat with a key still queued leaves once and does not walk on → Task 2 test `exit mat leaves once`.
- Esc on a detail window closes it and the player is still in the room, free to walk → Task 2 test `detail closes back to the room`.
- Every object in every room can be faced from a walkable tile reachable from the room's spawn → Task 1 test `every room object is reachable`.

---

### Task 1: Rooms, details and the Post Office in data

**Files:**
- Modify: `src/data/worldData.ts`, `src/data/portfolio.ts`, `src/utils/palette.ts`
- Create: `src/data/interiors.ts`, `src/data/details.ts`
- Test: `tests/unit/world.test.ts`, `tests/unit/interiors.test.ts`

**Interfaces:**
- Produces:
  - `profile.github = "https://github.com/akshits055"`.
  - `Landmark` gains `"post"`; `RoofColor` gains `"teal"` (add a `ROOFS.teal` entry in `palette.ts`). New building `{ id: "post", x: 13, y: 13, w: 4, d: 2, h: 1.75, roof: "teal", label: "POST OFFICE", door: { x: 14, y: 14 } }` with the map tiles under it changed to `B` and the door tile to `D`.
  - `export type InteriorId = Landmark;` `export type PlaceId = "town" | InteriorId;`
  - `export type RoomObject = { at: Vec2; kind: "desk" | "shelf" | "stand" | "board" | "bookcase" | "globe" | "counter"; detail: Detail }`
  - `export type Interior = { id: InteriorId; name: string; section: Section; rows: readonly string[]; objects: readonly RoomObject[]; spawn: Vec2; exit: Vec2 }`. Legend: `#` wall (solid), `.` floor, `o` furniture (solid), `X` exit mat (walkable). Rooms 10 wide × 7 tall; `exit` is in the bottom row, `spawn` is the tile above it.
  - `export const INTERIORS: Record<InteriorId, Interior>`; names: house "Home", cottage "Dev Lab", gym "Project Gym", mart "Tech Mart", post "Post Office"; sections about, lab, projects, skills, contact.
  - `export function walkableIn(place: PlaceId, p: Vec2): boolean` (town delegates to `isWalkable`).
  - `export function doorFront(id: InteriorId): { at: Vec2; facing: Dir }` — the tile below the building's door, facing up.
  - In `details.ts`: `export type Detail = { section: Section; index: number }`; `export function detailCount(s: Section): number` (about 4, projects `projects.length`, skills `skillGroups.length`, lab `labProjects.length`, contact 3); `export function detailTitle(d: Detail): string` (about: "About me", "Education", "Experience", "Where & languages"; contact: "LinkedIn", "GitHub", "Email"; others: the item's title/group/name).
  - Town door interactables get `action: { enter: InteriorId }` (type `Action` gains `enter?`); their old lines are dropped. Gym mat becomes `MATS = [{ at: {x:17,y:7}, enter: "gym" }]`. New door interactable `post-door` at (14,14). The post box says `["Letters go in the Post Office next door."]` and opens nothing. `FAST_TRAVEL.contact = doorFront("post")`.

- [ ] **Step 1: Write the failing tests**

`interiors.test.ts`:
- `every room has one object per detail` — for each interior, `objects.length === detailCount(section)` and the indexes are `0..n-1` once each.
- `every room object is reachable` — BFS over `walkableIn(id, …)` from `spawn`; each object has a 4-neighbour tile in the reached set; the exit is reached.
- `objects sit on furniture tiles and exits on mats` — `rows[o.at.y][o.at.x] === "o"`, `rows[exit.y][exit.x] === "X"`, spawn is directly above exit.

`world.test.ts`:
- `post office door is reachable and fast travel faces it` — `FAST_TRAVEL.contact` equals `{ at: {x:14,y:15}, facing: "up" }` and is in the spawn BFS set.
- `doors enter their building` — each `BUILDINGS` door has an interactable with `action.enter === b.id`.
- Existing reachability tests keep passing with the new building.

- [ ] **Step 2: Run** `npx vitest run tests/unit/interiors.test.ts tests/unit/world.test.ts` — Expected: FAIL (module not found / missing post office).
- [ ] **Step 3: Implement** the data above; detail text for about comes from `profile.summary`/`availability`, `profile.education`, `experience`, `profile.location`/`languages`.
- [ ] **Step 4: Run** the same command — Expected: PASS; `npx tsc --noEmit` shows only errors in files Task 2–4 own (store/UI referencing old `MATS.modal`), which Task 2 fixes. Fix any in `src/data`.
- [ ] **Step 5: Commit** "Rooms, details and the Post Office in data".

### Task 2: Store moves between places

**Files:**
- Modify: `src/store/useGameStore.ts`
- Test: `tests/unit/store.test.ts`

**Interfaces:**
- Consumes: Task 1 exports.
- Produces:
  - State: `place: PlaceId` (initial `"town"`), `transit: { to: PlaceId; at: Vec2; facing: Dir } | null`, `detail: Detail | null`.
  - `isLocked(s)` is also true while `transit` or `detail` is set.
  - `export function thingAt(s: GameState, p: Vec2): { kind: "npc"; id: NpcId } | { kind: "thing"; thing: Interactable } | { kind: "object"; object: RoomObject } | undefined` — town: NPCs then interactables; rooms: objects.
  - `enter(id: InteriorId)`: sets `transit` to the room's spawn facing up, plays the door sound.
  - `leave()`: sets `transit` to `{ to: "town", ...doorFront(place) }` but facing down.
  - `arrive()`: applies `transit` (place, pos, prev, facing), clears it, `moving: false`, `queued: null`, `stepId + 1`.
  - `openDetail(d: Detail)` / `close()` also clears `detail`.
  - `teleport` and `travel` also set `place: "town"`, `transit: null`, `detail: null`.
  - `npcTick` does nothing unless `place === "town"`; `npcAt` returns undefined outside town.
  - `tryMove` uses `walkableIn(place, …)`; `finishStep` checks town `MATS` (enter) and the room exit (leave), clearing `queued`; `interact` uses `thingAt` (object → `openDetail`, door → `enter`).

- [ ] **Step 1: Write the failing tests** (names and assertions):
  - `door enters the room` — at `doorFront("gym")`, `interact()` → `transit.to === "gym"`; `arrive()` → `place === "gym"`, `pos` equals `INTERIORS.gym.spawn`, `facing === "up"`, `transit === null`.
  - `locked while in transit` — after `enter("mart")`, `tryMove("up")` and `interact()` change neither `pos` nor `detail`.
  - `room object opens its detail` — inside the gym, stand below the first object facing up; `interact()` → `detail` equals that object's detail.
  - `detail closes back to the room` — then `close()` → `detail === null`, `place === "gym"`, and a following `tryMove` moves.
  - `exit mat leaves once` — inside, step onto the exit with `queued: "down"` set; `finishStep()` → `transit` to town at `doorFront(id).at` facing down, `queued === null`; a second `finishStep()` changes nothing.
  - `teleport during transit lands in town` — `enter("gym")` then `teleport("skills")` → `place === "town"`, `transit === null`, `modal === "skills"`, `pos` equals `FAST_TRAVEL.skills.at`.
  - `npcs stay put while you are inside` — inside a room, `npcTick("professor")` leaves `npcs.professor` unchanged.
  - Update existing tests that expected door dialogue or the gym mat to open `projects`: they now expect `transit`.
- [ ] **Step 2: Run** `npx vitest run tests/unit/store.test.ts` — Expected: FAIL on the new tests.
- [ ] **Step 3: Implement** the store changes above.
- [ ] **Step 4: Run** `npx vitest run` — Expected: all PASS.
- [ ] **Step 5: Commit** "Store moves between town and rooms".

### Task 3: Rooms on screen

**Files:**
- Create: `src/components/canvas/Room.tsx`
- Modify: `GameCanvas.tsx`, `CameraRig.tsx`, `cameraMath.ts`, `NPC.tsx` (hint uses `thingAt` and the current place), `DoorArrows.tsx` (town only), `Buildings.tsx` (Post Office renders through the existing `House`), `pixelArtGenerator.ts` (floor/wall textures)
- Test: `tests/unit/camera.test.ts`

**Interfaces:**
- Consumes: `place`, `INTERIORS`, `thingAt`.
- Produces: `clampTarget(x, z, fp, out, w = MAP_W, h = MAP_H)` — bounds parameterised; rooms pass 10 × 7.

- [ ] **Step 1: Write the failing test** `clampTarget centres a small room` — for a 10 × 7 room and a footprint wider than it, the output equals the room centre `(4.5, 3)`.
- [ ] **Step 2: Run** `npx vitest run tests/unit/camera.test.ts` — Expected: FAIL.
- [ ] **Step 3: Implement**: `clampTarget` bounds; `GameCanvas` renders the town group (Terrain, Props, Decor, Critters, Buildings, DoorArrows, NPCs) only when `place === "town"`, else `<Room id={place} />`; the Player always. `Room`: a plank floor, three toon walls with outlines (back and sides, a low skirting front), a doorway gap and a mat at the exit, warm point light, furniture per `kind` built from rounded boxes like `Props` (desk + glowing screen for lab, display stand with a framed card for gym, shelf with coloured boxes for mart, bookcase/board/globe/desk for home, counters with a small sign for post). Camera keeps its tilt; inside it uses `cameraDistance(aspect, 9)` and the room bounds; it snaps on every place change.
- [ ] **Step 4: Run** `npx vitest run` and build; screenshot each room (desktop) and the Post Office outside — Expected: tests PASS, rooms framed, outlines on, no console errors.
- [ ] **Step 5: Commit** "Rooms on screen".

### Task 4: Loading card, detail windows, socials

**Files:**
- Create: `src/components/ui/LoadingCard.tsx`, `src/components/ui/DetailPanel.tsx`
- Modify: `PortfolioModal.tsx` (renders `detail` in the same frame, title `detailTitle`; Contact window gains GitHub), `AreaBanner.tsx` (inside: the room's name), `MiniMap.tsx` (hidden inside), `TownMap.tsx` (contact row reads "Post Office"), `Game.tsx`

**Interfaces:**
- Consumes: `transit`, `arrive`, `detail`, `detailTitle`, `INTERIORS`.

- [ ] **Step 1: Write the browser check** (scratch `rooms.js`): from fast-travel to Projects then Esc, Space at the door → loading card with "Project Gym" visible, then the room; walk to a stand, Space → dialog titled with that project's title; Esc closes; walk onto the exit → back outside facing down. Post Office: GitHub counter opens a dialog with a link to `https://github.com/akshits055` (`target="_blank"`, `rel="noopener noreferrer"`). Contact nav button from inside a room → town and the Contact window, which lists LinkedIn, GitHub and email.
- [ ] **Step 2: Run** it — Expected: FAIL (no loading card).
- [ ] **Step 3: Implement**: `LoadingCard` covers the screen while `transit` is set (building or "Dev Town" name in the pixel font, a filling bar), calls `arrive()` after 650 ms (150 ms under reduced motion), `role="status"`. `DetailPanel` renders one item with the same card styles the section panels use (extract shared bits from `PortfolioModal.tsx` rather than copying).
- [ ] **Step 4: Run** the browser check and `npx vitest run` — Expected: all PASS, no console errors.
- [ ] **Step 5: Commit** "Loading card, detail windows and socials".

### Task 5: Verify and ship

- [ ] `npm run verify` exit 0; rerun scratch e2e/red/lab/audio/btn/title (update door expectations: doors now enter rooms); previews of two rooms and the Post Office (desktop and phone) into `docs/previews/`; update `docs/design.md` and `docs/architecture.md`; commit, push, confirm Vercel READY; final whole-branch review.
