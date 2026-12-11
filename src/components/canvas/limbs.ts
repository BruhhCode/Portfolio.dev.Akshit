import type { Dir } from "@/utils/grid";

export type Swing = {
  armL: number;
  armR: number;
  legL: number;
  legR: number;
  bob: number;
};

const ARM = 0.6;
const LEG = 0.55;
const BOB = 0.05;

/** Limb angles (radians, about the shoulder or hip) for a walk-cycle phase. Still when idle. */
export function limbSwing(phase: number, moving: boolean): Swing {
  if (!moving) return { armL: 0, armR: 0, legL: 0, legR: 0, bob: 0 };
  const s = Math.sin(phase);
  return {
    armL: ARM * s,
    armR: -ARM * s,
    legL: -LEG * s,
    legR: LEG * s,
    bob: Math.abs(s) * BOB,
  };
}

/** Walk-cycle phase for progress `t` (0..1) through step number `stepId`: half a cycle per step. */
export function stepPhase(t: number, stepId: number): number {
  return (t + (stepId % 2)) * Math.PI;
}

/** Yaw that turns a figure modelled facing +z (toward the camera) to face `dir`. */
export const FACING_YAW: Record<Dir, number> = {
  down: 0,
  up: Math.PI,
  left: -Math.PI / 2,
  right: Math.PI / 2,
};

/** Rotate `current` toward `target` by at most `maxStep`, the short way round. */
export function turnToward(
  current: number,
  target: number,
  maxStep: number,
): number {
  let d = (target - current) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  if (Math.abs(d) <= maxStep) return current + d;
  return current + Math.sign(d) * maxStep;
}
