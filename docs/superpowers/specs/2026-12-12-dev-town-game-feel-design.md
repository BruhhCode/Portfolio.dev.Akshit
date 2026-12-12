# Dev Town: game feel, more life and more world (short design)

Approved by Akshit on 2026-12-12 ("yes do both, go ahead").

## Why
First impression should be "this is a game", not "a 3D website", while the portfolio stays one
click away for a recruiter in a hurry.

## Goals
- **Title screen:** the town slowly orbits behind Akshit's name and role, with a blinking
  "Press any key to start". Any key, click or tap starts; the camera swoops down to the player.
  Later visits skip it (remembered in localStorage). The top-right section buttons stay usable on
  the title screen and start the game.
- **A living world:** townspeople walk short back-and-forth routes and turn to face the player
  when spoken to; butterflies around flower beds; birds that hop on the grass and fly off when
  the player comes near; drifting cloud shadows; chimney smoke from the house; dust puffs at the
  player's feet on each step.
- **More things in the world:** rocks, bushes, tall grass tufts, glowing lamp posts, benches,
  crates and barrels outside Tech Mart, a well in the square, lily pads and a walkable wooden
  dock on the pond.
- **Game UI:** a banner with the area name when the player enters a new area; a mini-map in a
  corner with a "you are here" marker, opening a full Town Map (key M or a button) that
  fast-travels to any landmark; a bouncing arrow over every enterable door.
- **Finish:** soft glow around lamps and lit windows, a gentle vignette at the screen edges.

## Non-goals / anti-goals
- No copied game art, characters, names, sounds or screens.
- No new content claims about Akshit: text stays from the profile content.
- Phones must not get noticeably slower: the extras are instanced and cheap; the low tier trims
  them (fewer tufts, no cloud shadows, no butterflies).
- Reduced motion: no orbit on the title screen, no wandering townspeople, no birds or butterflies
  flying, no smoke or dust; banners appear without sliding.

## Approach (my calls)
- Decor that blocks walking gets new map characters (r rock, b bush, l lamp, n bench, c crate,
  w well) added to the solid set; the dock is a walkable tile `k` that the pond mask treats as
  water. Tall grass and lily pads are scattered deterministically, not map characters.
- Townspeople move tile by tile on fixed routes; their positions live in the store so collision
  and talking use where they are now. They pause while any dialogue or window is open and never
  step onto the player's tile or the tile the player is walking to.
- Glow is done with additive halo sprites and the vignette with a CSS overlay, not a
  post-processing library: no new dependency, nearly free on phones.
- The Town Map is a window in the existing modal system (same focus trap and Esc handling).
