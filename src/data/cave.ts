import type { Vec2 } from "@/utils/grid";

/**
 * The crystal cave under the Wild Meadow. One character per tile:
 *   #  rock wall    .  floor    c  crystal (solid; Space rings it)
 *   w  pool (solid) X  stairs up, back to the meadow
 * Seen from the south like a room: you arrive just above the stairs, facing in.
 */
export const CAVE_ROWS: readonly string[] = [
  "################",
  "###c....##..c###",
  "##......##.....#",
  "#..............#",
  "#c....www......#",
  "#....wwwww....c#",
  "##...wwwww.....#",
  "##....www......#",
  "#.............##",
  "#c...........###",
  "##.............#",
  "#######X########",
];

export const CAVE_W = 16;
export const CAVE_H = 12;
export const CAVE_EXIT: Vec2 = { x: 7, y: 11 };
export const CAVE_SPAWN: Vec2 = { x: 7, y: 10 };
export const CAVE_NAME = "Crystal Cave";

export type CrystalId = "rose" | "sky" | "mint" | "amber" | "violet";

export type Crystal = {
  id: CrystalId;
  at: Vec2;
  color: string;
  /** Base pitch of its chime, in Hz. */
  pitch: number;
  line: string;
};

/** Five crystals, tuned to a pentatonic scale so any order sounds pleasant. */
export const CRYSTALS: readonly Crystal[] = [
  {
    id: "rose",
    at: { x: 3, y: 1 },
    color: "#ff7eb6",
    pitch: 523.25,
    line: "The rose crystal rings softly. The note hangs in the air for a while.",
  },
  {
    id: "sky",
    at: { x: 12, y: 1 },
    color: "#6ec8ff",
    pitch: 587.33,
    line: "The blue crystal hums back, a little higher.",
  },
  {
    id: "mint",
    at: { x: 1, y: 4 },
    color: "#6ff0b8",
    pitch: 659.25,
    line: "The green crystal chimes. Something in the dark hums along.",
  },
  {
    id: "amber",
    at: { x: 14, y: 5 },
    color: "#ffc857",
    pitch: 783.99,
    line: "The amber crystal glows warm and sings a bright note.",
  },
  {
    id: "violet",
    at: { x: 1, y: 9 },
    color: "#b18cff",
    pitch: 880,
    line: "The violet crystal answers with the highest note of all.",
  },
];

/** Shown once, the first time every crystal has rung. */
export const CAVE_FINALE =
  "All five crystals ring together, and the pool in the middle of the cave lights up.";

export function caveWalkable(p: Vec2): boolean {
  if (p.x < 0 || p.y < 0 || p.x >= CAVE_W || p.y >= CAVE_H) return false;
  const c = CAVE_ROWS[p.y][p.x];
  return c === "." || c === "X";
}
