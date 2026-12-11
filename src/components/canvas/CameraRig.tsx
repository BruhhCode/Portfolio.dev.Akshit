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
  springStep,
} from "./cameraMath";
import { playerWorld, viewFocus } from "./shared";

const DIR = new THREE.Vector3(0, Math.sin(ELEVATION), Math.cos(ELEVATION));

/** Follows the player on a soft spring and keeps the view inside the town. */
export function CameraRig({ reducedMotion }: { reducedMotion: boolean }) {
  const state = useRef<{ x: number; z: number; vx: number; vz: number } | null>(
    null,
  );
  const look = useRef(new THREE.Vector3());

  useFrame(({ camera, size }, rawDt) => {
    const dt = Math.min(rawDt, 0.1);
    const aspect = size.width / size.height;
    const distance = cameraDistance(aspect);
    const fp = groundFootprint(distance, aspect);
    const [gx, gz] = clampTarget(playerWorld.x, playerWorld.z, fp);

    const s = state.current;
    if (!s || reducedMotion) {
      state.current = { x: gx, z: gz, vx: 0, vz: 0 };
    } else {
      [s.x, s.vx] = springStep(s.x, s.vx, gx, dt);
      [s.z, s.vz] = springStep(s.z, s.vz, gz, dt);
    }
    const t = state.current!;
    look.current.set(t.x, 0, t.z);
    camera.position.copy(look.current).addScaledVector(DIR, distance);
    camera.lookAt(look.current);

    // The sun shadows what the camera sees, not just the ground around the player.
    const box = shadowBox(t.x, t.z, fp);
    viewFocus.x = t.x;
    viewFocus.z = t.z;
    viewFocus.shadowX = box.x;
    viewFocus.shadowZ = box.z;
    viewFocus.shadowHalf = box.half;
  });

  return null;
}
