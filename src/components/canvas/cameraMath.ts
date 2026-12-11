import { MAP_H, MAP_W } from "@/data/worldData";
import { BORDER } from "./layout";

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

/** Ground the camera really sees around its target, in tiles. The view is a trapezoid:
 * `near` tiles toward the viewer (+z), `far` tiles away (-z), half-widths at each edge. */
export type Footprint = {
  near: number;
  far: number;
  nearHalfW: number;
  farHalfW: number;
};

const SIN = Math.sin(ELEVATION);
const COS = Math.cos(ELEVATION);

export function groundFootprint(distance: number, aspect: number): Footprint {
  // Ray through the top (b = 1) or bottom (b = -1) screen edge, hitting y = 0.
  const hit = (b: number) => {
    const t = (distance * SIN) / (SIN - b * TAN * COS);
    return { z: distance * COS - t * (COS + b * TAN * SIN), halfW: t * TAN * aspect };
  };
  const top = hit(1);
  const bottom = hit(-1);
  return {
    near: bottom.z,
    far: -top.z,
    nearHalfW: bottom.halfW,
    farHalfW: top.halfW,
  };
}

/** Widest ground span the forest can hide: the map plus BORDER - 1 rings each side. */
const MAX_SPAN_W = MAP_W + 2 * (BORDER - 1);
const MAX_SPAN_D = MAP_H + 2 * (BORDER - 1);

/** Camera distance so about `tilesTall` tiles show top to bottom and at least 9 across,
 * but never so far that the view runs past the border forest. */
export function cameraDistance(aspect: number, tilesTall = 14): number {
  const tall = (tilesTall * Math.sin(ELEVATION)) / (2 * TAN);
  const wide = MIN_TILES_WIDE / (aspect * 2 * TAN);
  const want = Math.max(tall, wide);
  // The footprint grows linearly with distance, so measure it once at distance 1.
  const unit = groundFootprint(1, aspect);
  const capW = MAX_SPAN_W / (2 * unit.farHalfW);
  const capD = MAX_SPAN_D / (unit.near + unit.far);
  return Math.min(want, capW, capD);
}

/** Target range on one axis so [v - before, v + after] stays inside the map; centred if it can't. */
function clampAxis(v: number, before: number, after: number, size: number): number {
  const lo = before - 0.5;
  const hi = size - 0.5 - after;
  if (lo > hi) return (lo + hi) / 2;
  return Math.min(hi, Math.max(lo, v));
}

/** Keep the camera target where the real view stays inside the map; centre it when the map is smaller. */
export function clampTarget(x: number, z: number, fp: Footprint): [number, number] {
  const halfW = Math.max(fp.farHalfW, fp.nearHalfW);
  return [clampAxis(x, halfW, halfW, MAP_W), clampAxis(z, fp.far, fp.near, MAP_H)];
}

/** Ground square the sun's shadow map must cover: centred on the view, reaching every corner. */
export function shadowBox(
  tx: number,
  tz: number,
  fp: Footprint,
): { x: number; z: number; half: number } {
  const z = tz + (fp.near - fp.far) / 2;
  const halfD = (fp.near + fp.far) / 2;
  const radius = Math.hypot(Math.max(fp.farHalfW, fp.nearHalfW), halfD);
  return { x: Math.round(tx), z: Math.round(z), half: Math.ceil(radius) + 2 };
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
