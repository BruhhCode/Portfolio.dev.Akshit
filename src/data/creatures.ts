import type { Vec2 } from "@/utils/grid";

/** The small original creatures of the Wild Meadow. */
export type CreatureId =
  | "mossmop"
  | "thistlehog"
  | "cogwhistle"
  | "kettlesnail"
  | "glimmoth"
  | "dandefluff";

/** Tiles a creature wanders in, inclusive. */
export type Zone = { x0: number; y0: number; x1: number; y1: number };

export type Creature = {
  id: CreatureId;
  name: string;
  /** Where it starts; inside `zone`. */
  at: Vec2;
  zone: Zone;
  /** Trails behind you for a few steps after you say hello. */
  follows: boolean;
  /** Base pitch of its chirp, Hz. */
  pitch: number;
  lines: readonly string[];
};

/** How many of your steps a friendly creature follows for. */
/** How long a wandering creature takes to cross one tile, in ms. */
export const CREATURE_STEP_MS = 380;

export const FOLLOW_STEPS = 6;

export function inZone(p: Vec2, z: Zone): boolean {
  return p.x >= z.x0 && p.x <= z.x1 && p.y >= z.y0 && p.y <= z.y1;
}

export const CREATURES: readonly Creature[] = [
  {
    id: "mossmop",
    name: "Mossmop",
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
    at: { x: 26, y: 23 },
    zone: { x0: 24, y0: 20, x1: 30, y1: 28 },
    follows: false,
    pitch: 1180,
    lines: ["Glimmoth flutters close. Its wings glow like two tiny lanterns."],
  },
];
