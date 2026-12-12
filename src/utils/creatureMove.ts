import { inZone, type Zone } from "@/data/creatures";
import { isWalkable } from "@/data/worldData";
import { DIRS, type Dir, type Vec2 } from "./grid";

/** Share of ticks a creature spends standing still. */
const REST = 0.35;
const ORDER: Dir[] = ["up", "down", "left", "right"];

/** Tiles from `p` to the nearest tile of `z`. */
function distance(p: Vec2, z: Zone): number {
  const dx = Math.max(z.x0 - p.x, 0, p.x - z.x1);
  const dy = Math.max(z.y0 - p.y, 0, p.y - z.y1);
  return dx + dy;
}

/**
 * Where a wandering creature goes next, or null to stay put. `roll` in [0, 1) picks rest or a
 * direction. It only steps onto walkable, unblocked tiles in its zone, or, when it is outside
 * its zone (after following someone), onto tiles that bring it closer to home.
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
  if (!isWalkable(to) || blocked(to)) return null;
  const home = inZone(pos, zone) ? inZone(to, zone) : distance(to, zone) < distance(pos, zone);
  return home ? to : null;
}
