import * as THREE from "three";

/** Time for one tile step. */
export const STEP_MS = 150;
/** Holding a direction this long after the first press starts walking. */
export const HOLD_DELAY_MS = 110;

/** Where the player is drawn right now (mid-step included); the camera follows it. */
export const playerWorld = new THREE.Vector3();

/** Where the camera is looking and the ground square the sun must shadow; the camera writes it. */
export const viewFocus = { x: 0, z: 0, shadowX: 0, shadowZ: 0, shadowHalf: 11 };
