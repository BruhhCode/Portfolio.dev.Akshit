import * as THREE from "three";

/** Largest lean of a tree in the breeze, radians. */
export const SWAY_MAX = 0.035;

/** How far a tree leans at time `t`; `phase` keeps neighbours out of step. */
export function swayTilt(
  t: number,
  phase: number,
  out: { x: number; z: number } = { x: 0, z: 0 },
): { x: number; z: number } {
  out.x =
    SWAY_MAX *
    (0.6 * Math.sin(t * 1.3 + phase) + 0.4 * Math.sin(t * 2.1 + phase * 1.7));
  out.z = SWAY_MAX * Math.sin(t * 1.1 + phase * 2.3);
  return out;
}

const lean = new THREE.Matrix4();
const shift = new THREE.Matrix4();
const euler = new THREE.Euler();

/** `base` leaned by `tilt` about the trunk foot at (px, 0, pz), written into `out`. No allocation. */
export function swayMatrix(
  base: THREE.Matrix4,
  px: number,
  pz: number,
  tilt: { x: number; z: number },
  out: THREE.Matrix4,
): THREE.Matrix4 {
  lean.makeRotationFromEuler(euler.set(tilt.x, 0, tilt.z));
  out.makeTranslation(-px, 0, -pz).premultiply(lean);
  shift.makeTranslation(px, 0, pz);
  out.premultiply(shift);
  return out.multiply(base);
}
