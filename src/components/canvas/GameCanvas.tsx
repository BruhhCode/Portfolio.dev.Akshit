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
import { InteractHint, Leader, NPCs } from "./NPC";
import { Room } from "./Room";
import { useGameStore } from "@/store/useGameStore";
import { Player } from "./Player";
import { Critters } from "./Critters";
import { Buddy, Creatures } from "./Creatures";
import { Decor } from "./Decor";
import { DoorArrows } from "./DoorArrows";
import { Props } from "./Props";
import { Terrain } from "./Terrain";
import { Cave, CavePreload, CaveSteps } from "./Cave";
import { MATS } from "@/data/worldData";

const STAIRS = MATS.find((m) => m.enter === "cave")!.at;

/** The 3D town. Rendered on the client only; the portfolio itself lives in the DOM UI. */
export default function GameCanvas() {
  const reducedMotion = useReducedMotion() ?? false;
  const tier = useMemo(() => detectTier(reducedMotion), [reducedMotion]);
  const place = useGameStore((s) => s.place);
  const goingDown = useGameStore(
    (s) => s.transit?.to === "cave" && s.place !== "cave",
  );
  const caveLights = tier.level === "high";

  return (
    <Canvas
      shadows={{ type: THREE.PCFShadowMap }}
      dpr={[1, tier.maxDpr]}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      aria-hidden
      className="touch-none"
    >
      <color
        attach="background"
        args={[
          place === "town"
            ? "#3d7a3a"
            : place === "cave"
              ? "#0e1020"
              : "#1d2233",
        ]}
      />
      <PerspectiveCamera makeDefault fov={FOV} near={1} far={120} />
      <Lighting tier={tier} dim={place === "cave"} />
      {place === "town" ? (
        <>
          <Terrain tier={tier} reducedMotion={reducedMotion} />
          <Props reducedMotion={reducedMotion} sway={tier.sway} />
          <Decor tier={tier} />
          <Critters tier={tier} reducedMotion={reducedMotion} />
          <Buildings />
          <DoorArrows reducedMotion={reducedMotion} />
          <NPCs reducedMotion={reducedMotion} />
          <Creatures reducedMotion={reducedMotion} place="town" />
          <CaveSteps at={STAIRS} />
          {goingDown && <CavePreload lights={caveLights} />}
        </>
      ) : place === "cave" ? (
        <>
          <Cave reducedMotion={reducedMotion} lights={caveLights} />
          <Creatures reducedMotion={reducedMotion} place="cave" />
        </>
      ) : (
        <>
          <Room id={place} />
          {place === "gym" && <Leader reducedMotion={reducedMotion} />}
        </>
      )}
      <Buddy reducedMotion={reducedMotion} />
      <InteractHint reducedMotion={reducedMotion} />
      <Player reducedMotion={reducedMotion} />
      <CameraRig reducedMotion={reducedMotion} />
    </Canvas>
  );
}
