# Dev Town: design

Approved by Akshit on 2026-12-11.

## Intent

The portfolio home page is a small playable top-down pixel-art RPG town, in the spirit of the
GBA/DS-era monster-collecting RPGs. The goal is a site that feels agency-level ($2,000+),
nostalgic, tactile and alive, while busy recruiters can still reach every section in one click.

## Goals

- A 24×24 tile town that you walk around tile by tile (WASD / arrows, touch D-pad).
- Four landmarks open the portfolio sections: Hero's House + mailbox (About), Project Gym
  (Projects), Tech Mart (Skills), Town Post Box (Contact). Wooden signs give tips.
- Three NPCs: Professor (welcome + controls), Recruiter Guide (stack summary, points to the Gym),
  Bug Hunter engineer (developer joke).
- Fast-travel HUD (About, Projects, Skills, Contact, Audio) opens any section immediately.
- RPG dialogue box with typewriter text and a blinking ▼; movement locks while a dialogue or modal
  is open.
- 60 fps on a mid-range phone.

## Non-goals

- Sending messages from the site (no email-service key yet): the contact modal offers a mailto
  link and "copy email".
- External image or audio assets: everything is drawn or synthesised in code.

## Anti-goals

- Copying any existing game's art, names, characters, buildings or music. The town, buildings
  and characters are original; the genre and mechanics are shared, the look is ours.
- Hiding the content behind the game: a recruiter must never have to walk to read anything.
- Making up facts: content comes only from `docs/profile-content.md` and the restored content
  files. No phone number, no photography, Castlebound stays off, GitHub links stay off until the
  username is confirmed.

## Constraints

- Next.js 16 App Router (already in the repo), React 19, TypeScript strict, Tailwind 4.
- Three.js, @react-three/fiber, @react-three/drei, `motion` (Framer Motion), Zustand.
- Site stays noindex until the domain is ready (existing `src/lib/site.ts`).

## Approaches

1. **R3F scene with procedural canvas textures (picked).** One orthographic, tilted camera; the
   ground baked into a single pixel-art canvas texture (one draw call), animated water and flowers
   by swapping small frame textures; buildings as low-poly boxes with canvas textures; characters
   as camera-facing sprite planes. Matches the requested stack and look, cheap to render.
2. Pure 2D canvas (no Three.js). Simplest and fastest, but loses the 2.5D depth of tilted
   buildings that makes the DS look; rejected.
3. Per-tile meshes for the ground. Easy to write but 576+ meshes; rejected for performance.

## Decided design

- **Code layout (under `src/`):** `utils/pixelArtGenerator.ts`, `store/useGameStore.ts`,
  `data/worldData.ts`, `data/portfolio.ts`, `components/canvas/*`, `components/ui/*`,
  `app/page.tsx`.
- **World:** tile map as strings in `worldData.ts`; collision grid derived from it
  (0 walkable, 1 solid, 2 trigger). 1 tile = 1 world unit; grid (x, y) maps to world (x, 0, y).
- **Movement:** logic is pure and tested (`utils/grid.ts`): facing turns first, then a step if the
  target is walkable; the visual position lerps over ~140 ms with a 2-frame walk cycle.
- **Interaction:** Space/Enter/A acts on the tile in front; stepping on the Gym mat opens Projects.
- **UI:** DOM overlays with `motion` `AnimatePresence`; modals are real dialogs (focus trapped,
  Escape closes) so all content is keyboard and screen-reader accessible.
- **Audio:** Web Audio square-wave blips and a short looping chiptune, off until the visitor
  turns Audio on.
- **Reduced motion:** camera snaps, screen wipe becomes a fade, typewriter shows text at once.

## Left to the builder

Exact map layout, palette, sprite pixel designs, dialogue copy (from the real content), and the
tune.
