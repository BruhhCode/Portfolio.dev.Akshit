"use client";

import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { Tier } from "./quality";
import { viewFocus } from "./shared";

const SUN_OFFSET = new THREE.Vector3(-8, 16, 6);

/** Warm sun with soft shadows over everything on screen, plus sky-to-grass fill light. */
export function Lighting({ tier }: { tier: Tier }) {
  const sun = useRef<THREE.DirectionalLight>(null);
  const half = useRef(0);

  useEffect(() => {
    const light = sun.current;
    if (!light) return;
    light.shadow.camera.near = 1;
    light.shadow.camera.far = 80;
  }, []);

  useFrame(() => {
    const light = sun.current;
    if (!light) return;
    const cam = light.shadow.camera;
    if (half.current !== viewFocus.shadowHalf) {
      half.current = viewFocus.shadowHalf;
      cam.left = cam.bottom = -half.current;
      cam.right = cam.top = half.current;
      cam.updateProjectionMatrix();
    }
    // Centred on the view and snapped to whole tiles, so edges don't shimmer while walking.
    const x = viewFocus.shadowX;
    const z = viewFocus.shadowZ;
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
