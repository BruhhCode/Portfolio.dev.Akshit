# Field Journal, Partner and Cave Creatures — Design

**Why.** Akshit wants Dev Town to feel more like playing a monster-collecting RPG, so a visitor
(often a recruiter) remembers it and wanders further. Approved in conversation on 2026-12-12.

## Goals

1. **Field Journal** (not "Pokédex"): a window opened from a HUD "Journal" button or the J key.
   Nine slots: the six meadow creatures and three cave creatures. Unmet creatures are dark
   silhouettes with "???"; met ones show a small drawing (inline SVG made in code), the name,
   where it lives and a one-line note. A counter reads "N / 9 met". Meeting = talking to it.
   The first meeting shows a short "New journal entry" notice. Progress is saved in the browser
   (localStorage) and comes back on the next visit.
2. **Partner.** The first time you talk to the Professor, after his lines, a window offers a
   partner: Mossmop, Dandefluff or Cogwhistle. The chosen one leaves the meadow and follows one
   tile behind everywhere: town, buildings and the cave. Walking back into it swaps places.
   Space facing it makes it hop and chirp with a line. Near an unrung crystal it shows a "!".
   The choice is saved. Under reduced motion it still follows but snaps instead of walking.
3. **Cave creatures.** Two original creatures wander the cave: Glimcap (a small critter under a
   glowing mushroom cap) and Shardpill (a round pill-bug with crystal plates). A rare third,
   Tidelume (a softly glowing water spirit), surfaces beside the pool only once all five
   crystals have rung.

## Non-goals and anti-goals

- No battles, catching, items or levels. No Pikachu or any existing character, name or look;
  everything is original. "Pokédex" and other trademarked words are not used.
- No portfolio content changes. No new dependencies, image or audio files.
- The partner must never block the way: you can always walk through it (swap).

## Approaches

- **A (chosen): extend the creature system.** Creatures gain a `place` (town or cave); the
  partner is a separate small state in the store that follows the player in every place.
  Reuses the creature art, tick and talk code.
- B: a separate partner/journal system with its own models. More code, two ways of drawing the
  same creature.
- C: journal only, no partner. Smaller, but misses the part Akshit asked for most.

## Calls made by the designer

- The partner choice is final for the visit (saved); clearing site data resets it.
- Journal slots are in a fixed order: meadow first, then cave, Tidelume last.
- Tidelume stays in place (it doesn't wander) and only appears after the crystal finale.
