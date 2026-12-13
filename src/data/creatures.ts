import type { Vec2 } from "@/utils/grid";

/** The small original creatures of the town, the Wild Meadow, the Crystal Cave and the gym. */
export type CreatureId =
  | "mossmop"
  | "thistlehog"
  | "cogwhistle"
  | "kettlesnail"
  | "glimmoth"
  | "dandefluff"
  | "pondlet"
  | "barkbun"
  | "embermote"
  | "glimcap"
  | "shardpill"
  | "tidelume"
  | "gearbolt";

/** Tiles a creature wanders in, inclusive. */
export type Zone = { x0: number; y0: number; x1: number; y1: number };

export type Creature = {
  id: CreatureId;
  name: string;
  /** Where it lives: the town (the meadow) or the cave. */
  place: "town" | "cave";
  /** Where to find it, as the field journal says. */
  habitat: string;
  /** The field journal's note on it. */
  note: string;
  /** Only shows up once every cave crystal has rung ("finale"), or once you hold the badge. */
  hiddenUntil?: "finale" | "badge";
  /** Never wild: only met in the gym battle. */
  battleOnly?: boolean;
  /** What it does when it is your partner and you say hello. Only friendly creatures have one. */
  partnerLine?: string;
  /** Where it starts; inside `zone`. */
  at: Vec2;
  zone: Zone;
  /** Trails behind you for a few steps after you say hello. */
  follows: boolean;
  /** Base pitch of its chirp, Hz. */
  pitch: number;
  lines: readonly string[];
};

/** How long a wandering creature takes to cross one tile, in ms. */
export const CREATURE_STEP_MS = 380;

/** How many of your steps a friendly creature follows for. */
export const FOLLOW_STEPS = 6;

export function inZone(p: Vec2, z: Zone): boolean {
  return p.x >= z.x0 && p.x <= z.x1 && p.y >= z.y0 && p.y <= z.y1;
}

export const CREATURES: readonly Creature[] = [
  {
    id: "mossmop",
    name: "Mossmop",
    place: "town",
    habitat: "Wild Meadow, north",
    note: "Grows a fresh sprout after a good nap in the sun.",
    partnerLine: "Mossmop bounces at your feet. Its sprout wiggles hello.",
    at: { x: 26, y: 4 },
    zone: { x0: 24, y0: 2, x1: 30, y1: 8 },
    follows: true,
    pitch: 520,
    lines: [
      "Mossmop bounces in a happy circle. A sprout on its head wiggles.",
      "It seems to want to tag along for a bit!",
    ],
  },
  {
    id: "dandefluff",
    name: "Dandefluff",
    place: "town",
    habitat: "Wild Meadow, north-east",
    note: "The seeds in its fleece can drift for miles on a breeze.",
    partnerLine: "Dandefluff puffs up and sneezes a seed at you.",
    at: { x: 35, y: 6 },
    zone: { x0: 34, y0: 3, x1: 37, y1: 9 },
    follows: true,
    pitch: 760,
    lines: [
      "Dandefluff sneezes. A few seeds drift off its fleece like tiny parachutes.",
      "It puffs up and trots after you.",
    ],
  },
  {
    id: "cogwhistle",
    name: "Cogwhistle",
    place: "town",
    habitat: "Wild Meadow, east",
    note: "Winds its own key. Nobody knows who wound it first.",
    partnerLine: "Cogwhistle whistles a little tune. Tick, tick!",
    at: { x: 36, y: 14 },
    zone: { x0: 34, y0: 12, x1: 37, y1: 17 },
    follows: true,
    pitch: 980,
    lines: [
      "Cogwhistle's key turns on its back: tick, tick, whistle!",
      "It hops after you, still winding down.",
    ],
  },
  {
    id: "thistlehog",
    name: "Thistlehog",
    place: "town",
    habitat: "Wild Meadow, south",
    note: "Its spines go soft once it trusts you.",
    at: { x: 26, y: 16 },
    zone: { x0: 24, y0: 13, x1: 30, y1: 19 },
    follows: false,
    pitch: 420,
    lines: [
      "Thistlehog curls into a ball, then peeks out. Its purple spines are softer than they look.",
    ],
  },
  {
    id: "kettlesnail",
    name: "Kettlesnail",
    place: "town",
    habitat: "Wild Meadow, south-east",
    note: "Whistles when its shell gets warm.",
    at: { x: 35, y: 21 },
    zone: { x0: 34, y0: 18, x1: 37, y1: 25 },
    follows: false,
    pitch: 330,
    lines: [
      "Kettlesnail's shell gives a little whistle and a puff of steam.",
      "It is in no hurry to go anywhere.",
    ],
  },
  {
    id: "glimmoth",
    name: "Glimmoth",
    place: "town",
    habitat: "Wild Meadow, by the trees",
    note: "Its wings glow brighter on cloudy nights.",
    at: { x: 26, y: 23 },
    zone: { x0: 24, y0: 20, x1: 30, y1: 28 },
    follows: false,
    pitch: 1180,
    lines: ["Glimmoth flutters close. Its wings glow like two tiny lanterns."],
  },
  {
    id: "pondlet",
    name: "Pondlet",
    place: "town",
    habitat: "By the town pond",
    note: "Wears a lily pad as a hat and never takes it off, even to sleep.",
    at: { x: 22, y: 16 },
    zone: { x0: 17, y0: 15, x1: 22, y1: 21 },
    follows: false,
    pitch: 300,
    lines: [
      "Pondlet blinks up at you from under its lily pad. Ribbit?",
      "It hops back toward the water.",
    ],
  },
  {
    id: "barkbun",
    name: "Barkbun",
    place: "town",
    habitat: "The garden west of the Tech Mart",
    note: "Its ears have rings like a tree. One more ring every year.",
    at: { x: 4, y: 19 },
    zone: { x0: 1, y0: 18, x1: 4, y1: 21 },
    follows: false,
    pitch: 880,
    lines: [
      "Barkbun twitches its bark-brown ears and nibbles a clover.",
    ],
  },
  {
    id: "embermote",
    name: "Embermote",
    place: "town",
    habitat: "Wild Meadow, far south",
    note: "A friendly little flame. Only shows itself to trainers with a badge.",
    hiddenUntil: "badge",
    at: { x: 28, y: 24 },
    zone: { x0: 24, y0: 22, x1: 31, y1: 27 },
    follows: false,
    pitch: 1040,
    lines: [
      "A warm glow drifts out of the grass: Embermote!",
      "It flickers at your badge, then dances around you once.",
    ],
  },
  {
    id: "glimcap",
    name: "Glimcap",
    place: "cave",
    habitat: "Crystal Cave, west side",
    note: "A walking mushroom. Its cap glows teal so it never gets lost.",
    at: { x: 3, y: 6 },
    zone: { x0: 1, y0: 3, x1: 4, y1: 9 },
    follows: false,
    pitch: 640,
    lines: [
      "Glimcap's cap pulses with soft teal light. It wobbles a little closer.",
    ],
  },
  {
    id: "shardpill",
    name: "Shardpill",
    place: "cave",
    habitat: "Crystal Cave, east side",
    note: "Rolls into a glittering ball when startled, then chimes as it uncurls.",
    at: { x: 12, y: 9 },
    zone: { x0: 10, y0: 6, x1: 14, y1: 10 },
    follows: false,
    pitch: 1320,
    lines: [
      "Shardpill rolls into a ball. Its crystal plates chime softly as it uncurls.",
    ],
  },
  {
    id: "tidelume",
    name: "Tidelume",
    place: "cave",
    habitat: "Crystal Cave, by the pool",
    note: "Only rises from the pool once every crystal has sung.",
    hiddenUntil: "finale",
    at: { x: 7, y: 8 },
    zone: { x0: 7, y0: 8, x1: 7, y1: 8 },
    follows: false,
    pitch: 440,
    lines: [
      "A shape of light rises from the pool: Tidelume!",
      "It hums the crystals' tune back to you, then settles by the water.",
    ],
  },
  {
    id: "gearbolt",
    name: "Gearbolt",
    place: "town",
    habitat: "Project Gym, with the Gym Leader",
    note: "A clockwork beetle. Winds itself up before its biggest hits.",
    battleOnly: true,
    at: { x: 0, y: 0 },
    zone: { x0: 0, y0: 0, x1: 0, y1: 0 },
    follows: false,
    pitch: 220,
    lines: ["Gearbolt whirs."],
  },
];

/** The field journal's order: the meadow six, the town's three, the cave three, then Gearbolt. */
export const JOURNAL_ORDER: readonly CreatureId[] = CREATURES.map((c) => c.id);

/** The creatures the Professor offers as a partner. */
export const PARTNERS: readonly CreatureId[] = CREATURES.filter(
  (c) => c.follows,
).map((c) => c.id);
