import type { Vec2 } from "@/utils/grid";

/** A bird takes off when the player comes within two tiles (diagonals count). */
export function birdShouldFlee(bird: Vec2, player: Vec2): boolean {
  return (
    Math.max(Math.abs(bird.x - player.x), Math.abs(bird.y - player.y)) <= 2
  );
}

/** Where a butterfly is at time `t`: a lazy loop over its flower bed, never more than 0.8 tiles
 * from it. `seed` keeps butterflies out of step. */
export function butterflyPath(
  t: number,
  seed: number,
  home: Vec2,
): { x: number; y: number; z: number } {
  return {
    x: home.x + 0.5 * Math.sin(t * 0.9 + seed),
    y: 0.4 + 0.15 * Math.sin(t * 2.3 + seed * 3),
    z: home.y + 0.5 * Math.sin(t * 1.3 + seed * 2),
  };
}
