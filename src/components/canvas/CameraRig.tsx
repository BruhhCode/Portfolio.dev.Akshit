"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { MAP_H, MAP_W } from "@/data/worldData";
import { CAM_ELEVATION, playerWorld } from "./shared";

const DISTANCE = 40;
const OFFSET = new THREE.Vector3(
  0,
  Math.sin(CAM_ELEVATION),
  Math.cos(CAM_ELEVATION),
).multiplyScalar(DISTANCE);

/** Whole pixels per texel keep the art crisp: 16 texels per tile, scaled 2× to 6×. */
export function zoomFor(width: number, height: number): number {
  const scale = Math.min(
    6,
    Math.max(2, Math.round(Math.min(width, height) / (16 * 13))),
  );
  return 16 * scale;
}

function clampAxis(v: number, half: number, size: number) {
  const lo = half - 0.5;
  const hi = size - 0.5 - half;
  return lo > hi ? (size - 1) / 2 : THREE.MathUtils.clamp(v, lo, hi);
}

/** Follows the player with a soft lag, and never shows past the forest edge. */
export function CameraRig({ reducedMotion }: { reducedMotion: boolean }) {
  const get = useThree((s) => s.get);
  const size = useThree((s) => s.size);
  const target = useRef(new THREE.Vector3().copy(playerWorld));
  const first = useRef(true);

  useEffect(() => {
    const camera = get().camera as THREE.OrthographicCamera;
    camera.zoom = zoomFor(size.width, size.height);
    camera.updateProjectionMatrix();
  }, [get, size.width, size.height]);

  useFrame(({ camera }, dt) => {
    const halfW = size.width / camera.zoom / 2;
    const halfD = size.height / camera.zoom / 2 / Math.sin(CAM_ELEVATION);
    const goal = new THREE.Vector3(
      clampAxis(playerWorld.x, halfW, MAP_W),
      0,
      clampAxis(playerWorld.z, halfD, MAP_H),
    );
    if (reducedMotion || first.current) {
      target.current.copy(goal);
      first.current = false;
    } else {
      target.current.lerp(goal, 1 - Math.exp(-dt * 7));
    }
    camera.position.copy(target.current).add(OFFSET);
    camera.lookAt(target.current);
  });

  return null;
}
