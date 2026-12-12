import { MAP_H, MAP_W, TILE_ROWS } from "@/data/worldData";
import type { Vec2 } from "@/utils/grid";
import { rand } from "@/utils/pixelArtGenerator";

/** Every tile whose map character is one of `chars`. */
export function tilesWhere(chars: string): Vec2[] {
  const out: Vec2[] = [];
  TILE_ROWS.forEach((row, y) =>
    [...row].forEach((c, x) => {
      if (chars.includes(c)) out.push({ x, y });
    }),
  );
  return out;
}

const charAt = (x: number, y: number) => TILE_ROWS[y]?.[x];

export type TreeSpot = {
  at: Vec2;
  kind: "round" | "pine";
  scale: number;
  turn: number;
};
export type FenceSpot = {
  at: Vec2;
  north: boolean;
  south: boolean;
  east: boolean;
  west: boolean;
};

export type PropLayout = {
  trees: TreeSpot[];
  /** Extra trees just outside the map, so the camera never sees bare ground at the edges. */
  border: TreeSpot[];
  fences: FenceSpot[];
  flowers: Vec2[];
  water: Vec2[];
  paths: Vec2[];
  rocks: Vec2[];
  bushes: Vec2[];
  lamps: Vec2[];
  benches: Vec2[];
  crates: Vec2[];
  wells: Vec2[];
  dock: Vec2[];
  /** Water tiles with a lily pad. */
  lilies: Vec2[];
  /** Grass tiles with a tall tuft. */
  tufts: Vec2[];
  /** Meadow tiles thick with tall grass. */
  tallGrass: Vec2[];
};

/** Rings of forest around the town; the camera never shows past BORDER - 1 of them. */
export const BORDER = 6;

function tree(x: number, y: number): TreeSpot {
  const edge = x < 2 || y < 2 || x > MAP_W - 3 || y > MAP_H - 3;
  return {
    at: { x, y },
    kind: edge && rand(x, y, 5) > 0.45 ? "pine" : "round",
    scale: 0.85 + rand(x, y, 9) * 0.3,
    turn: rand(x, y, 13) * Math.PI * 2,
  };
}

/** Where every repeated prop goes. Deterministic: the same town on every visit. */
export function propLayout(): PropLayout {
  const border: TreeSpot[] = [];
  for (let y = -BORDER; y < MAP_H + BORDER; y++)
    for (let x = -BORDER; x < MAP_W + BORDER; x++)
      if (x < 0 || y < 0 || x >= MAP_W || y >= MAP_H) border.push(tree(x, y));

  return {
    trees: tilesWhere("T").map(({ x, y }) => tree(x, y)),
    border,
    fences: tilesWhere("f").map(({ x, y }) => ({
      at: { x, y },
      north: charAt(x, y - 1) === "f",
      south: charAt(x, y + 1) === "f",
      east: charAt(x + 1, y) === "f",
      west: charAt(x - 1, y) === "f",
    })),
    flowers: tilesWhere(","),
    water: tilesWhere("~k"),
    paths: tilesWhere("="),
    rocks: tilesWhere("r"),
    bushes: tilesWhere("b"),
    lamps: tilesWhere("l"),
    benches: tilesWhere("n"),
    crates: tilesWhere("c"),
    wells: tilesWhere("w"),
    dock: tilesWhere("k"),
    lilies: tilesWhere("~").filter(({ x, y }) => rand(x, y, 41) > 0.55),
    tufts: tilesWhere(".,").filter(({ x, y }) => rand(x, y, 43) > 0.62),
    tallGrass: tilesWhere("g"),
  };
}
