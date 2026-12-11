"use client";

import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { Tier } from "./quality";
import { playerWorld } from "./shared";

const SUN_OFFSET = new THREE.Vector3(-8, 16, 6);
const SHADOW_HALF = 11;

/** Warm sun with soft shadows that follow the player, plus sky-to-grass fill light. */
export function Lighting({ tier }: { tier: Tier }) {
  const sun = useRef<THREE.DirectionalLight>(null);

  useEffect(() => {
    const light = sun.current;
    if (!light) return;
    const cam = light.shadow.camera;
    cam.left = cam.bottom = -SHADOW_HALF;
    cam.right = cam.top = SHADOW_HALF;
    cam.near = 1;
    cam.far = 50;
    cam.updateProjectionMatrix();
  }, []);

  useFrame(() => {
    const light = sun.current;
    if (!light) return;
    // Snap to whole tiles so shadow edges don't shimmer while walking.
    const x = Math.round(playerWorld.x);
    const z = Math.round(playerWorld.z);
    light.position.set(x + SUN_OFFSET.x, SUN_OFFSET.y, z + SUN_OFFSET.z);
    light.target.position.set(x, 0, z);
    light.target.updateMatrixWorld();
  });

  return (
    <>
      <hemisphereLight args={["#cfe9ff", "#6a9a4a", 1.1]} />
      <ambientLight intensity={0.25} color="#fff4e0" />
      <directionalLight
        ref={sun}
        color="#fff0d0"
        intensity={1.7}
        castShadow
        shadow-mapSize={[tier.shadowMapSize, tier.shadowMapSize]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
      />
    </>
  );
}
