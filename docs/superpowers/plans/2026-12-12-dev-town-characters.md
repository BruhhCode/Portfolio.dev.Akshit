# Dev Town Characters Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the round chibi figures with toy figures of real proportions: shaped head, neck, tapered torso, hips, longer legs, sleeves with hands, proper shoes, hair styles per person, clothes details.

**Architecture:** A pure proportions module (`figure.ts`) holds every measurement and is unit-tested for the rules that make a figure read as a person. `Character.tsx` (replacing `Chibi.tsx`) builds the meshes from it in the same toon-and-outline style; `Player` and `NPC` swap the import. The walk cycle (`limbs.ts`) is unchanged.

**Tech Stack:** three, @react-three/fiber, drei `Outlines`, vitest.

**Spec:** docs/superpowers/specs/2026-12-12-dev-town-interiors-and-world-design.md (goal 3, phase 2)

## Global Constraints

- Toy toon style: `toon(color)` materials, `OUTLINE` outlines, pixel face texture drawn in code. No image files, no new dependencies.
- Colours come from `LOOKS` in `src/utils/palette.ts`; no new looks.
- A figure must stay under the interact hint (`hintHeight` npc 1.95) and inside one tile's width.
- Reduced motion: no idle breathing, as today.

## Review Focus

- The figure's top (hair, bun, cap) clears the NPC hint bubble at 1.95 world units → Task 1 test `top stays under the hint`.
- Feet touch the ground when standing (no floating or sinking) → Task 1 test `feet on the ground`.
- Hands hang below the hips' top so arms don't look stubby → Task 1 test `arms reach past the hips`.
- The head is no more than 36 % of the height (not a chibi) → Task 1 test `head is not chibi`.
- Shoulders wider than the waist → Task 1 test `torso tapers`.

---

### Task 1: Proportions and the new figure

**Files:**
- Create: `src/components/canvas/figure.ts`, `src/components/canvas/Character.tsx`, `tests/unit/figure.test.ts`
- Modify: `src/components/canvas/Player.tsx`, `src/components/canvas/NPC.tsx`
- Delete: `src/components/canvas/Chibi.tsx`

**Interfaces:**
- Produces: `FIGURE` (all measurements, model units, feet at y 0), `FIGURE_SCALE`, `figureTop(extra?: Look["extra"]): number` (model units, includes bun/cap), `Character({ id, pose, sway })`, `type CharacterPose` (same fields as `ChibiPose`).

- [ ] Step 1: write `tests/unit/figure.test.ts` with the five Review Focus tests (`figureTop(e) * FIGURE_SCALE < 1.95 - 0.15` for every extra; hip y − leg length − shoe height/2 ≈ 0 within 0.01; shoulder y − arm length < hip y; head height / figureTop() ≤ 0.36; shoulder width > waist width).
- [ ] Step 2: run `npx vitest run tests/unit/figure.test.ts` → FAIL (module missing).
- [ ] Step 3: implement `figure.ts`, then `Character.tsx` from it; swap imports in Player and NPC; delete Chibi.
- [ ] Step 4: run the test → PASS; `npx tsc --noEmit`, `npx eslint src` clean.
- [ ] Step 5: commit.

### Task 2: Look at it, ship it

- [ ] Rebuild, screenshot town close-ups of all four people and a room; fix anything that reads badly.
- [ ] Run the browser scripts (e2e, rooms); update `docs/design.md` People line and previews.
- [ ] `npm run verify`; commit; push; confirm Vercel READY.
