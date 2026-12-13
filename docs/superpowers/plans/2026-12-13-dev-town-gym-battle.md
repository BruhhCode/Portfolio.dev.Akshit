# Gym Battle and More Creatures Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A Gym Leader in the Project Gym who battles your partner with moves named after Akshit's skill groups, a Project Badge for winning, and four new creatures (journal 9 → 13).

**Architecture:** Battle rules are pure functions in `src/data/battle.ts` (state in, state out, a roll in [0,1) for the one random move). The store holds `battle: BattleState | null`, `badge: boolean`, and a `leader` thing in the gym; the window is a new modal id `"battle"` drawn by `src/components/ui/Battle.tsx`. New creatures are data entries plus models and portraits; `hiddenUntil` generalises Tidelume's flag.

**Tech Stack:** Next.js 16, React 19, zustand 5, R3F 9 / three 0.187, vitest.

**Spec:** `docs/superpowers/specs/2026-12-13-dev-town-gym-battle-design.md`

## Global Constraints

- Original names and art only; never "Pokédex", "Pokémon" or "Pikachu" in the app.
- Move text names only skills listed in `src/data/portfolio.ts` `skillGroups`.
- No new runtime dependencies, images or audio files.
- Escape leaves the battle at any time; nothing is lost.
- Saved data: `{met, partner, badge}` under `localStorage["dev-town-journal"]`; bad data ignored.

## Review Focus

- Pressing a move twice quickly, or after the battle ended → ignored (`busy`/phase checks) → test `moves are ignored once the battle is over`.
- Talking to the Leader with no partner → no battle, a hint line → test `the leader sends you to the Professor without a partner`.
- A saved `badge` that isn't `true` → treated as no badge → test `bad saved data is ignored` (extended).
- Embermote never appears or acts before the badge → test `Embermote waits for the badge`.
- Gearbolt never shows up as a wild creature anywhere → test `Gearbolt is never wild`.

---

### Task 1: Battle rules, creatures data, store and saving

**Files:**
- Create: `src/data/battle.ts`, `tests/unit/battle.test.ts`
- Modify: `src/data/creatures.ts`, `src/data/interiors.ts` (leader spot), `src/data/worldData.ts` (`ModalId` adds `"battle"`), `src/store/useGameStore.ts`, `tests/unit/journal.test.ts`, `tests/unit/creatures.test.ts`

**Interfaces (produces):**
- `battle.ts`: `type MoveId = "rush" | "spark" | "loop" | "shield"`; `MOVES: Record<MoveId, {name, group, text}>`; `type BattleState = { you: number; foe: number; shield: boolean; windUp: boolean; foeTurn: number; log: string[]; phase: "choose" | "won" | "lost" }`; `YOU_HP = 30`, `FOE_HP = 34`; `newBattle(): BattleState`; `playTurn(b: BattleState, move: MoveId, roll: number, partnerName: string): BattleState`.
- Damage: rush 8; spark `5 + floor(roll * 7)` (5..11); loop 4 twice; shield 0 and sets `shield`. Foe cycle by `foeTurn % 3`: Gear Grind 6, Wind-Up (sets `windUp`), Bolt Bash 7; a hit is doubled if `windUp` (then cleared), then halved (floor) if `shield` (then cleared). Foe doesn't act once at 0. HP clamps at 0.
- `Creature` gains `hiddenUntil?: "finale" | "badge"` (replaces `hiddenUntilFinale`) and `battleOnly?: boolean`; new ids `pondlet`, `barkbun`, `embermote`, `gearbolt`; `place` for gearbolt is `"town"` but `battleOnly` keeps it out of `wildHere`.
- `LEADER_AT = {x:4,y:1}` exported from `interiors.ts`; gym row 1 keeps it solid for walking (`walkableIn` false there).
- Store: `badge: boolean`, `battle: BattleState | null`; `Thing` adds `{kind:"leader"}`; actions `startBattle()`, `battleMove(m: MoveId, roll?: number)`, `leaveBattle()`. Talking to the leader: no partner → hint dialogue; else dialogue then `pendingModal: "battle"` (advance calls `startBattle`). Winning sets `badge`, records `gearbolt` in `met` (also recorded on battle start). `close()` while battle open clears `battle`.
- `loadSaved` reads `badge === true`; JournalSync saves `badge`.

- [ ] Step 1: Write `tests/unit/battle.test.ts`: `rush hits for 8 and the foe answers with Gear Grind`; `spark ranges 5 to 11 with the roll`; `loop hits twice`; `shield halves the next hit, wind-up doubles it` (shield then wind-up then bolt: 7*2/2 = 7); `hp never goes below zero and the foe doesn't act when knocked out`; `a sensible line wins in about four turns` (rush, spark(0.99), loop, rush → won within 5 turns); `moves are ignored once the battle is over`. Store tests in the same file: `the leader sends you to the Professor without a partner`; `talking to the leader with a partner opens the battle`; `winning earns the badge and records Gearbolt`; `escape leaves the battle without a badge`; `Gearbolt is never wild`; `Embermote waits for the badge`. Extend `bad saved data is ignored` with `badge: "yes"` → false; update journal order test (13; Tidelume via `hiddenUntil`).
- [ ] Step 2: `npx vitest run` → new tests FAIL.
- [ ] Step 3: Implement as in Interfaces.
- [ ] Step 4: `npx vitest run` → all pass.
- [ ] Step 5: Commit.

### Task 2: Drawing and windows

**Files:** Create `src/components/ui/Battle.tsx`; modify `PortfolioModal.tsx` (title "Gym battle", panel), `Journal.tsx` (portraits for the four, badge line, JournalSync saves badge), `Creatures.tsx` (models: Pondlet, Barkbun, Embermote; Gearbolt only as a portrait), `Room.tsx` or `GameCanvas.tsx` (Leader `Character` in the gym), `palette.ts` (leader look), `NPC.tsx` (`hintHeight` "leader").

- Battle window: two portrait panels with names and HP bars (`role="meter"`, aria values), the last two log lines in `aria-live="polite"`, four move buttons (name + text) in a 2×2 grid, disabled while `phase !== "choose"`; Won: badge line + Close; Lost: Rematch button (`startBattle`).
- [ ] Verify: `npm run verify` passes; browser walk: talk to Leader → battle → win → badge in journal; screenshots.
- [ ] Commit.

### Task 3: Ship

- [ ] Docs (`design.md`, `architecture.md`), previews, regression scripts (e2e, j.js), push, Vercel READY, fresh final review, fix Critical/Important RED→GREEN, report.
