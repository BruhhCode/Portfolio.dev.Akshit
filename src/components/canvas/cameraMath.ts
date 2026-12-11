import { MAP_H, MAP_W } from "@/data/worldData";

/** Vertical field of view, degrees. */
export const FOV = 35;
/** Camera elevation above the horizon, radians: the classic tilted overworld view. */
export const ELEVATION = (50 * Math.PI) / 180;

const TAN = Math.tan(((FOV / 2) * Math.PI) / 180);
const MIN_TILES_WIDE = 9;

/** Ground the camera sees around its target, in tiles: `w` across, `d` deep. Approximate. */
export function viewExtent(
  distance: number,
  aspect: number,
): { w: number; d: number } {
  const viewH = 2 * distance * TAN;
  return { w: viewH * aspect, d: viewH / Math.sin(ELEVATION) };
}

/** Camera distance so about `tilesTall` tiles show top to bottom and at least 9 across. */
export function cameraDistance(aspect: number, tilesTall = 12): number {
  const tall = (tilesTall * Math.sin(ELEVATION)) / (2 * TAN);
  const wide = MIN_TILES_WIDE / (aspect * 2 * TAN);
  return Math.max(tall, wide);
}

function clampAxis(v: number, view: number, size: number): number {
  const lo = view / 2 - 0.5;
  const hi = size - 0.5 - view / 2;
  if (lo > hi) return (size - 1) / 2;
  return Math.min(hi, Math.max(lo, v));
}

/** Keep the camera target where the view stays inside the map; centre it when the map is smaller. */
export function clampTarget(
  x: number,
  z: number,
  viewW: number,
  viewD: number,
): [number, number] {
  return [clampAxis(x, viewW, MAP_W), clampAxis(z, viewD, MAP_H)];
}

/** One step of a critically damped spring (exact solution): smooth, and never overshoots from rest. */
export function springStep(
  pos: number,
  vel: number,
  goal: number,
  dt: number,
  stiffness = 60,
): [number, number] {
  const w = Math.sqrt(stiffness);
  const x = pos - goal;
  const e = Math.exp(-w * dt);
  const k = (vel + w * x) * dt;
  return [goal + (x + k) * e, (vel - w * k) * e];
}
