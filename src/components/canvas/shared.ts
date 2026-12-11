import * as THREE from "three";

/** Time for one tile step. */
export const STEP_MS = 150;
/** Holding a direction this long after the first press starts walking. */
export const HOLD_DELAY_MS = 110;

/** Where the player is drawn right now (mid-step included); the camera follows it. */
export const playerWorld = new THREE.Vector3();
