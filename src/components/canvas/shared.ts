import * as THREE from "three";

/** Camera elevation above the horizon: the classic top-down RPG tilt. */
export const CAM_ELEVATION = THREE.MathUtils.degToRad(48);
/** Upright sprites lean back to face the camera square-on, so their pixels stay undistorted. */
export const SPRITE_TILT = -CAM_ELEVATION;
/** Time for one tile step. */
export const STEP_MS = 150;
/** Holding a direction this long after the first press starts walking. */
export const HOLD_DELAY_MS = 110;

/** Where the player is drawn right now (mid-step included); the camera follows it. */
export const playerWorld = new THREE.Vector3();

const geometries = new Map<string, THREE.PlaneGeometry>();

/** A plane whose bottom edge sits on the ground, `w` × `h` world units. */
export function spriteGeometry(w: number, h: number): THREE.PlaneGeometry {
  const key = `${w}x${h}`;
  let g = geometries.get(key);
  if (!g) {
    g = new THREE.PlaneGeometry(w, h);
    g.translate(0, h / 2, 0);
    geometries.set(key, g);
  }
  return g;
}

export function spriteMaterial(map: THREE.Texture): THREE.MeshBasicMaterial {
  return new THREE.MeshBasicMaterial({
    map,
    alphaTest: 0.5,
    transparent: false,
  });
}
