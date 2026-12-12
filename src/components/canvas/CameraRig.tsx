"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  ELEVATION,
  cameraDistance,
  clampTarget,
  groundFootprint,
  shadowBox,
  shouldSnap,
  springStep,
  type Footprint,
} from "./cameraMath";
import { playerWorld, viewFocus } from "./shared";

const DIR = new THREE.Vector3(0, Math.sin(ELEVATION), Math.cos(ELEVATION));

// Scratch values reused every frame, so following the player allocates nothing.
const FP: Footprint = { near: 0, far: 0, nearHalfW: 0, farHalfW: 0 };
const GOAL: [number, number] = [0, 0];
const STEP: [number, number] = [0, 0];
const BOX = { x: 0, z: 0, half: 0 };

/** Follows the player on a soft spring, cuts straight to fast-travel spots, and keeps the view in the town. */
export function CameraRig({ reducedMotion }: { reducedMotion: boolean }) {
  const s = useRef({ x: 0, z: 0, vx: 0, vz: 0, gx: 0, gz: 0, ready: false });
  const view = useRef({ aspect: 0, distance: 0 });
  const look = useRef(new THREE.Vector3());

  useFrame(({ camera, size }, rawDt) => {
    const dt = Math.min(rawDt, 0.1);
    const v = view.current;
    const aspect = size.width / size.height;
    if (aspect !== v.aspect) {
      v.aspect = aspect;
      v.distance = cameraDistance(aspect);
      groundFootprint(v.distance, aspect, FP);
    }
    const [gx, gz] = clampTarget(playerWorld.x, playerWorld.z, FP, GOAL);

    const st = s.current;
    if (!st.ready || reducedMotion || shouldSnap(st.gx, st.gz, gx, gz)) {
      st.x = gx;
      st.z = gz;
      st.vx = st.vz = 0;
      st.ready = true;
    } else {
      springStep(st.x, st.vx, gx, dt, 60, STEP);
      st.x = STEP[0];
      st.vx = STEP[1];
      springStep(st.z, st.vz, gz, dt, 60, STEP);
      st.z = STEP[0];
      st.vz = STEP[1];
    }
    st.gx = gx;
    st.gz = gz;

    look.current.set(st.x, 0, st.z);
    camera.position.copy(look.current).addScaledVector(DIR, v.distance);
    camera.lookAt(look.current);

    // The sun shadows what the camera sees, not just the ground around the player.
    shadowBox(st.x, st.z, FP, BOX);
    viewFocus.x = st.x;
    viewFocus.z = st.z;
    viewFocus.shadowX = BOX.x;
    viewFocus.shadowZ = BOX.z;
    viewFocus.shadowHalf = BOX.half;
  });

  return null;
}
