export type Dir = "up" | "down" | "left" | "right";
export type Vec2 = { x: number; y: number };

export const DIRS: Record<Dir, Vec2> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

/** The tile one step away in direction `d`. */
export function ahead(p: Vec2, d: Dir): Vec2 {
  return { x: p.x + DIRS[d].x, y: p.y + DIRS[d].y };
}

export function inBounds(p: Vec2, w: number, h: number): boolean {
  return p.x >= 0 && p.y >= 0 && p.x < w && p.y < h;
}

export function sameTile(a: Vec2, b: Vec2): boolean {
  return a.x === b.x && a.y === b.y;
}

/** 1 tile = 1 world unit; the map lies on the XZ plane. */
export function tileToWorld(p: Vec2): [number, number, number] {
  return [p.x, 0, p.y];
}
