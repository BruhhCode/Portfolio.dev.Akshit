# Dev Town 3D restyle and Dev Lab: design

Approved by Akshit on 2026-12-11 ("yes go ahead with the 3D restyle and Dev Lab").

## Intent

Dev Town plays well; it should now look like a premium handheld 3D monster-RPG town: a toy-like
chibi diorama seen from a tilted perspective camera, with warm daylight, real shadows and crisp
dark outlines. The game itself (map, grid walking, collisions, NPCs, dialogue, windows, content,
sound) does not change. The locked green cottage becomes the **Dev Lab**, showing work in progress.

## Goals

- Perspective camera, fov 35, tilted about 50°, spring-damped follow, never showing past the map.
- 3D terrain: grass with small flower clusters, slightly raised dirt paths, a recessed pond with
  moving shoreline ripples.
- Rounded toy buildings: sloped roofs (red, blue, green, orange), warm glowing windows, dark
  outlines, pixel-art sign boards above the doors: HOME, PROJECT GYM, TECH MART, DEV LAB.
- Puffy layered trees, white picket fences, wooden signposts, mailbox, post box.
- Glowing orb pedestal on the gym mat (our own design; no game-brand shapes).
- Chibi 3D characters: big head, hair or cap, pixel face, backpack on the player, stubby arms and
  legs that swing while walking, dark outlines, a soft shadow.
- Warm directional sunlight with shadows, sky-to-ground hemisphere light, drifting pollen sparkles.
- Glassy HUD with circular and hex accents; spring transitions on windows and the dialogue box.
- Dev Lab: its door opens a "Dev Lab" window listing Bapstar Group, Noah Digital and G-Buzz Media
  as company websites in progress (facts from `docs/profile-content.md`).

## Non-goals

- No change to movement rules, collisions, store logic, sound, or the HUD's sections.
- No downloaded models or textures; everything is built in code.
- No new HUD button for the Dev Lab (the top bar is already full on phones).

## Anti-goals

- Copying any game's assets, characters, layouts, UI screens or brand shapes (no ball-shaped
  pedestals, no copied menu screens).
- A town that stutters on phones: the look must degrade gracefully.
- Hurting readability: HUD and windows keep WCAG AA contrast.

## Constraints

- Same tile grid: 1 tile = 1 world unit, map 24×24, grid (x, y) → world (x, 0, y).
- Reduced motion: camera snaps, no sparkles, no swaying.
- Without WebGL the HUD and windows still work (existing `Scene` guard).
- Site stays noindex. No phone number. No GitHub links.

## Approaches

1. **Procedural low-poly in R3F (picked).** Build every model from three.js primitives and small
   custom geometries, with toon materials, drei `Outlines`, instancing for repeated props. Keeps the
   bundle small, needs no asset pipeline, matches the existing code.
2. Hand-made GLTF models. Best fidelity, but needs a modelling pass we cannot do here, and adds
   download weight.
3. Keep sprites and fake 3D with a perspective camera. Cheapest, but does not deliver chibi 3D
   characters or real lighting, which is the point of the request.

## Decided

- Toon shading (`MeshToonMaterial`, 3-step gradient) plus `Outlines` for the cel look.
- Quality tiers: a "low" tier for touch devices, reduced motion or few CPU cores uses a smaller
  shadow map, no sparkles and DPR up to 1.5.
- Pixel accents stay where they read best: sign boards, character faces, grass detail texture.

## Left to the builder

Exact proportions, colours within the existing palette, polygon counts, the camera distance per
screen size, and how the ripples are animated.
