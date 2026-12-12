# Dev Town: interiors, socials, characters, bigger world — design

Approved by Akshit on 2026-12-12 ("yes replace the windows, github akshits055 is mine, go ahead").

## Intent

Make Dev Town something visitors stay in and play with, so the game itself shows what Akshit can
build. Walking into a building should feel like entering a place in a game, not opening a web
pop-up. A recruiter in a hurry must still reach every section in one click.

## Goals

1. **Building interiors replace the door windows.** Walking through a door shows a short loading
   card with the building's name, then the inside of the building as its own small 3D room. You
   walk up to things inside and press Space (or A) to read details. Leaving through the door mat
   returns you outside, in front of the door.
2. **Socials home.** A new small Post Office in town. Inside: a LinkedIn counter, a GitHub counter
   and a mail counter (email, copy button, mailto). Links open in a new tab.
3. **Better characters.** Replace the round chibi bodies with real proportions: torso, neck,
   shaped hair, hands, shoes, clothes, still in the toy toon style with outlines.
4. **Bigger world.** The map grows from 24×24 to about 40×32 tiles, with a wild meadow east of
   the pond: tall grass, paths, room to roam.
5. **Creatures.** Six original creatures live in the meadow. Walk up and press Space: they hop,
   chirp and say a short line; some follow you for a few steps.
6. **Stairs.** At the meadow's edge, stone steps lead down (loading card again) to a small cave
   with glowing crystals. Pure fun, no portfolio content.

## Non-goals

- No battles, catching, inventory, levels or saving progress beyond the existing flags.
- No new facts about Akshit. Interior text comes only from `src/data/portfolio.ts`.
- No new runtime dependencies, no image or audio files (art drawn in code as today).

## Anti-goals (a failure even if it works)

- Anything recognisably Pokémon: creature designs, names, sounds, the Poké Centre / Mart look,
  battle screens. Creatures, buildings and names are original. Genre only.
- A visitor who can no longer reach a section quickly: the top-right buttons and the Town Map
  still open every section's full window directly, from anywhere, including from inside a
  building.
- Rooms that trap keyboard or screen-reader users: every interior object is reachable on the
  grid and every detail window is a real dialog with focus trap and Esc.

## Constraints

- Phone number never appears. Site stays noindex. Commits end with the session trailer.
- GitHub is now confirmed: `https://github.com/akshits055`. LinkedIn from `profile.linkedin`.
  Email from `profile.email`. The legacy github.io site is not linked.
- Reduced motion: loading card becomes a quick fade; creatures don't follow or hop; no new
  continuous motion.
- Phones keep the low tier; the bigger map must keep the camera's draw calls near today's
  (instancing, only near content animated).

## Approaches considered

- **A. Places (chosen).** The world becomes a set of places: `town`, one per interior, later
  `cave`. Each place has its own tile map, interactables, spawn points and exits. The store holds
  the current place; collision, interaction and NPCs read from it. The canvas renders only the
  current place. A loading card covers the switch. Scales to the Post Office, cave and any later
  area, and keeps every place testable with the same grid tests.
- B. Interiors as a 3D overlay on top of the town, clicked rather than walked. Less work but not
  a game: no walking inside, and it can't grow into the cave.
- C. Interiors as rooms placed far away on one huge map, teleported to. Avoids a store change but
  makes every map test, the mini-map and the camera clamp carry the hidden rooms.

## Design decided

**Interiors.** One room per building, about 10×7 tiles, walls on three sides, open toward the
camera, floor and wall textures drawn in code, warm lamp light. The camera frames the whole room
(no follow needed on desktop; on phones it follows with the same clamp). An exit mat in the
bottom-middle of each room; stepping on it leaves.

| Building | Inside | Space on it opens |
|---|---|---|
| Home (about) | desk with laptop, bookshelf, wall board, globe | the summary; education; experience at IBRA; location and languages |
| Dev Lab (lab) | one desk with a glowing screen per in-progress item | that item |
| Project Gym (projects) | one display stand per project | that project's card |
| Tech Mart (skills) | one shelf per skill group | that group's skills |
| Post Office (contact) | LinkedIn, GitHub and mail counters | that link / email with copy |

Detail windows reuse the existing window frame (title bar, focus trap, Esc), showing one item.
The full section windows stay for the top-right buttons and the Town Map.

**Entering.** Facing a door and pressing Space (or stepping on the gym mat) enters. The loading
card: building name in the pixel font, a short filling bar, at least ~600 ms so it reads; the
door chime plays. Inside, the HUD, audio and keyboard work as outside; the mini-map hides and the
area banner names the building.

**Post Office.** A small new building in town with a light roof colour not yet used, placed in
open ground near the post box; the post box tells you letters go next door.

**Characters, world, creatures, cave** follow the goals above; their exact shapes, the new map
layout, creature designs and cave layout are designed in their own plans.

## Calls made by the designer (not asked of Akshit)

- **Top-right buttons from inside a building:** they work as today. The player is put back in
  town in front of that section's building and the full window opens. Closing it leaves you
  outside. Town Map travel likewise lands outside the door, facing it, with no window. Reason:
  "one click to any section" stays exactly as it is, and fast travel keeps one meaning.
- **Contact:** GitHub (`https://github.com/akshits055`) is added to `profile` and to the full
  Contact window, so it is one click away. The Post Office becomes the contact landmark: the
  Contact button, Town Map and fast travel point at it. The post box stays as scenery and says
  letters go next door.
- **Door lines:** the old lines before entering ("Home sweet home…") are dropped; the loading
  card names the building instead. Doors that are not enterable do not exist.
- **Dev Lab desks** show only what the data has (the item's name and that it is in progress).

## Delivery

Four phases, each shipped live on its own:

1. Places engine, five interiors with loading card and detail windows, Post Office with socials.
2. Character reshape (player and townspeople).
3. Bigger map, meadow, six creatures.
4. Stairs and crystal cave.

## Left to the builder

Exact room layouts, furniture shapes, colours within the existing palette, the Post Office's
spot, creature and cave art, and the new map layout, within the rules above.
