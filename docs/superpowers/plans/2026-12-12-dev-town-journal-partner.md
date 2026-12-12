# Field Journal, Partner and Cave Creatures Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** A saved Field Journal of nine creatures, a chosen partner that follows everywhere, and three cave creatures (one revealed by the crystal finale).

**Architecture:** `Creature` gains `place: "town" | "cave"`, `note`, `habitat`, and optional `hiddenUntilFinale`; `nextCreatureStep` takes the place's walk test. The store adds `met: CreatureId[]`, `partner: CreatureId | null` and `buddy` (pos, prev, stepId, facing, hop). Modal ids gain `"journal"` and `"partner"`. `JournalSync` loads and saves `met` and `partner` in localStorage.

**Tech Stack:** Next.js 16, R3F 9, zustand 5, motion, vitest.

**Spec:** `docs/superpowers/specs/2026-12-12-dev-town-journal-partner-design.md`

## Global Constraints

- Original names and art only; never "Pokédex", "Pokémon" or "Pikachu" in the app.
- No new dependencies, image or audio files. No portfolio content changes.
- The partner never blocks the player; reduced motion snaps instead of tweening.
- Commits end with the session trailer.

## Review Focus

- Saved data that is missing, corrupt or names unknown creatures → ignored safely → test `bad saved data is ignored`.
- The partner never lands on a solid tile, an NPC or a creature after enter/leave/teleport/arrive → test `partner lands on a free tile`.
- The partner can't be the creature still wandering in the meadow (no duplicate) → test `the partner leaves the meadow`.
- Tidelume can't be met or bumped into before the finale → test `Tidelume hides until the finale`.
- J and the Journal button don't open over a dialogue or the loading card → test `journal waits for dialogue`.

---

### Task 1: Data, store and saving

**Files:** `src/data/creatures.ts` (place, habitat, note, three cave creatures, `JOURNAL_ORDER`), `src/utils/creatureMove.ts` (walk test parameter), `src/data/worldData.ts` (`ModalId`), `src/store/useGameStore.ts` (met, partner, buddy, `choosePartner`, `loadSaved`, journal/partner modals, Professor offer, buddy follow/swap/talk, cave creature ticks), `src/components/ui/JournalSync.tsx`. Tests: `tests/unit/journal.test.ts`.

- [ ] Tests: talking to a creature records it once and shows the notice; bad saved data is ignored; the Professor offers a partner once; choosing a partner; the partner leaves the meadow; the partner follows in town, into a building and the cave; walking into the partner swaps; partner lands on a free tile; Space on the partner hops it; cave creatures stay in the cave and in their zone; Tidelume hides until the finale; journal waits for dialogue. Run → FAIL.
- [ ] Implement → PASS → commit.

### Task 2: Drawing and UI

**Files:** `Creatures.tsx` (cave creature models, `place` filter, partner `Buddy` with "!" near crystals, hidden Tidelume), `Cave.tsx` / `GameCanvas.tsx` (render cave creatures and the buddy everywhere), `src/components/ui/Journal.tsx` (grid, SVG portraits, counter), `PartnerPicker.tsx`, `JournalToast.tsx`, `PortfolioModal.tsx` (titles/panels), `TopNavHUD.tsx` (Journal button), `useKeyboard.ts` (J), `MobileControls` (journal reachable on touch via the HUD button).

- [ ] Build; browser check: pick a partner, partner follows into a room and the cave, journal fills, Tidelume appears after the finale; commit.

### Task 3: Ship

- [ ] Regression scripts; previews (journal, partner); docs; `npm run verify`; push; Vercel READY; fresh final review; fix Critical/Important RED→GREEN.
