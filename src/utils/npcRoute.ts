import type { Vec2 } from "@/utils/grid";

/** Next stop on a back-and-forth route, or null to wait because the next tile is blocked. */
export function nextNpcStep(
  route: readonly Vec2[],
  leg: number,
  dir: 1 | -1,
  blocked: (p: Vec2) => boolean,
): { leg: number; dir: 1 | -1 } | null {
  if (route.length < 2) return null;
  let d = dir;
  if (leg + d < 0 || leg + d >= route.length) d = -d as 1 | -1;
  const next = leg + d;
  return blocked(route[next]) ? null : { leg: next, dir: d };
}
