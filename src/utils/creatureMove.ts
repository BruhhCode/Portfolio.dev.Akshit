import { inZone, type Zone } from "@/data/creatures";
import { COLLISION, MAP_H, MAP_W, isWalkable } from "@/data/worldData";
import { DIRS, type Dir, type Vec2 } from "./grid";

/** Share of ticks a creature spends standing still. */
const REST = 0.35;
const ORDER: Dir[] = ["up", "down", "left", "right"];

/** Walkable ground a creature may stand on: never a mat or the stairs, which belong to you. */
export function roamable(p: Vec2): boolean {
  return isWalkable(p) && COLLISION[p.y][p.x] !== 2;
}

const homeMaps = new Map<string, Int32Array>();

/** Walking distance (in tiles, around trees and rocks) from every tile to the zone. */
function homeMap(z: Zone): Int32Array {
  const key = `${z.x0},${z.y0},${z.x1},${z.y1}`;
  const cached = homeMaps.get(key);
  if (cached) return cached;
  const dist = new Int32Array(MAP_W * MAP_H).fill(-1);
  const queue: Vec2[] = [];
  for (let y = z.y0; y <= z.y1; y++)
    for (let x = z.x0; x <= z.x1; x++)
      if (roamable({ x, y })) {
        dist[y * MAP_W + x] = 0;
        queue.push({ x, y });
      }
  for (let i = 0; i < queue.length; i++) {
    const p = queue[i];
    for (const d of ORDER) {
      const n = { x: p.x + DIRS[d].x, y: p.y + DIRS[d].y };
      if (!roamable(n) || dist[n.y * MAP_W + n.x] >= 0) continue;
      dist[n.y * MAP_W + n.x] = dist[p.y * MAP_W + p.x] + 1;
      queue.push(n);
    }
  }
  homeMaps.set(key, dist);
  return dist;
}

/** Walking distance from `p` to the zone, or Infinity when there is no way. */
function distance(p: Vec2, z: Zone): number {
  const d = homeMap(z)[p.y * MAP_W + p.x];
  return d < 0 ? Infinity : d;
}

/**
 * Where a wandering creature goes next, or null to stay put. `roll` in [0, 1) picks rest or a
 * direction. It only steps onto walkable, unblocked tiles in its zone, or, when it is outside
 * its zone (after following someone), onto tiles that bring it closer to home along the ground.
 */
export function nextCreatureStep(
  pos: Vec2,
  zone: Zone,
  roll: number,
  blocked: (p: Vec2) => boolean,
): Vec2 | null {
  if (roll < REST) return null;
  const d = ORDER[Math.min(3, Math.floor(((roll - REST) / (1 - REST)) * 4))];
  const to = { x: pos.x + DIRS[d].x, y: pos.y + DIRS[d].y };
  if (!roamable(to) || blocked(to)) return null;
  const home = inZone(pos, zone)
    ? inZone(to, zone)
    : distance(to, zone) < distance(pos, zone);
  return home ? to : null;
}
