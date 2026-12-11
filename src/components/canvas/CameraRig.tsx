"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  ELEVATION,
  cameraDistance,
  clampTarget,
  springStep,
  viewExtent,
} from "./cameraMath";
import { playerWorld } from "./shared";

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
    const { w, d } = viewExtent(distance, aspect);
    const [gx, gz] = clampTarget(playerWorld.x, playerWorld.z, w, d);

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
  });

  return null;
}
