# Dev Town: gym battle and more creatures (design)

Approved by Akshit on 2026-12-13 ("yes go ahead, skill moves sound good").

## Why

Make the portfolio more fun and memorable to explore, the way a creature-collecting adventure is,
while it still says something true about Akshit: the battle's moves are his real skill groups.

## Goals

- A Gym Leader in the Project Gym who battles your partner.
- A short turn-based battle (about four turns) in its own window, with four moves named after
  Akshit's skill groups. Losing offers a rematch. Winning earns the Project Badge.
- Three new wild creatures and the Leader's creature, taking the journal from 9 to 13 entries.

## Non-goals and anti-goals

- No real game's names, art, moves, sounds or battle screen. Original only; never the words
  "Pokédex", "Pokémon" or "Pikachu" in the app.
- No made-up facts: move descriptions only name skills that are in `src/data/portfolio.ts`.
- No new runtime dependencies, image or audio files. Keyboard and screen reader usable.
- The battle never blocks the portfolio: Escape leaves at any time, nothing is lost.

## Approaches

1. **Battle in a window over the gym (picked).** The same dialog window as the sections, with SVG
   portraits, health bars, a log line and four move buttons. Cheap, accessible, works on phones.
2. A 3D battle scene with the camera swinging to a stage. Showier, but much more work, heavier on
   phones and harder to make accessible.
3. A quiz about the portfolio dressed as a battle. Educational but less fun; Akshit picked skill moves.

## The design

**Gym Leader.** Stands at (4,1) in the Project Gym, behind the stands, facing down; drawn with the
existing `Character` and an original look. Talking to them:
- no partner: "Come back with a partner! The Professor by the Home has a few looking for a friend."
- no badge: a short challenge, then the battle window opens.
- badge won: "That badge suits you. The stands below show what those skills built." Rematch is
  still offered by talking again (it can't take the badge away).

**Battle rules (pure functions, deterministic given a roll so they can be tested).**
- Your partner: 30 HP. The Leader's Gearbolt: 34 HP.
- Your four moves, one per skill group (names and text built only from real skills):
  - *Full-stack Rush* (Full-stack): 8 damage.
  - *AI Spark* (AI & LLMs): 5 to 11 damage, picked by the roll.
  - *Automation Loop* (Automation): hits twice for 4.
  - *Data Shield* (Data): no damage; the next hit you take is halved (rounded down).
- Gearbolt's moves, in a fixed cycle: Gear Grind (6), Wind-Up (no damage; its next hit doubles),
  Bolt Bash (7). Gearbolt goes after you each turn, unless it has just been knocked out.
- HP never goes below 0. First to 0 loses. You win in about four turns with sensible play; Data
  Shield before Bolt Bash after Wind-Up is the clever line.
- Win: the badge is earned (saved with the journal), Gearbolt is recorded in the journal.
  Lose: "Your partner needs a rest" and a Rematch button. Escape or Close leaves the battle.

**Battle window.** Title "Gym battle". Your partner's portrait and name with an HP bar on the
left, Gearbolt on the right, the last two log lines in a live region, then four move buttons (name +
one line) in a 2×2 grid. While a turn plays out the buttons are disabled for a moment.
Reduced motion: HP bars change without animating.

**New creatures** (original names and art; 3D models plus journal portraits):
- *Pondlet*, a lily-pad frog, wanders by the town pond (zone x17-22, y15-21, start (22,16)).
- *Barkbun*, a bunny with bark-brown ears, in the garden west of the Tech Mart (x1-4, y18-21,
  start (4,19)).
- *Embermote*, a little flame wisp, in the meadow's south end (x24-31, y22-27, start (28,24)), only
  after you hold the badge.
- *Gearbolt*, the Leader's clockwork beetle, battle only: never wild, met when you first battle it.
- Journal order: meadow six, Pondlet, Barkbun, Embermote, cave three, Gearbolt (13).

**Saving.** `{met, partner, badge}` in the same localStorage key; bad data ignored as today.

## Left to the builder

Exact colours, models and portrait drawings; the Leader's look and lines beyond those above; HP bar
styling; where in the store the battle state lives.
