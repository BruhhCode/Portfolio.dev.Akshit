"use client";

import { Canvas } from "@react-three/fiber";
import { PerspectiveCamera } from "@react-three/drei";
import { useMemo } from "react";
import { useReducedMotion } from "motion/react";
import * as THREE from "three";
import { FOV } from "./cameraMath";
import { Lighting } from "./Lighting";
import { detectTier } from "./quality";
import { Buildings } from "./Buildings";
import { CameraRig } from "./CameraRig";
import { NPCs } from "./NPC";
import { Player } from "./Player";
import { Critters } from "./Critters";
import { Decor } from "./Decor";
import { DoorArrows } from "./DoorArrows";
import { Props } from "./Props";
import { Terrain } from "./Terrain";

/** The 3D town. Rendered on the client only; the portfolio itself lives in the DOM UI. */
export default function GameCanvas() {
  const reducedMotion = useReducedMotion() ?? false;
  const tier = useMemo(() => detectTier(reducedMotion), [reducedMotion]);

  return (
    <Canvas
      shadows={{ type: THREE.PCFSoftShadowMap }}
      dpr={[1, tier.maxDpr]}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      aria-hidden
      className="touch-none"
    >
      <color attach="background" args={["#3d7a3a"]} />
      <PerspectiveCamera makeDefault fov={FOV} near={1} far={120} />
      <Lighting tier={tier} />
      <Terrain tier={tier} reducedMotion={reducedMotion} />
      <Props reducedMotion={reducedMotion} sway={tier.sway} />
      <Decor tier={tier} />
      <Critters tier={tier} reducedMotion={reducedMotion} />
      <Buildings />
      <DoorArrows reducedMotion={reducedMotion} />
      <NPCs reducedMotion={reducedMotion} />
      <Player reducedMotion={reducedMotion} />
      <CameraRig reducedMotion={reducedMotion} />
    </Canvas>
  );
}
