"use client";

import { Canvas } from "@react-three/fiber";
import { OrthographicCamera } from "@react-three/drei";
import { useReducedMotion } from "motion/react";
import { Buildings } from "./Buildings";
import { CameraRig } from "./CameraRig";
import { NPCs } from "./NPC";
import { Player } from "./Player";
import { WorldMap } from "./WorldMap";
import { useKeyboard } from "./useKeyboard";

function NoWebGL() {
  return (
    <div className="grid h-full place-items-center bg-[#2c7640] p-8 text-center text-white">
      <p className="max-w-sm text-lg">
        Dev Town needs WebGL, which this browser has turned off. Use the buttons at the top to open
        every section.
      </p>
    </div>
  );
}

/** The 3D town. Rendered on the client only; the portfolio itself lives in the DOM UI. */
export default function GameCanvas() {
  const reducedMotion = useReducedMotion() ?? false;
  useKeyboard();

  return (
    <Canvas
      flat
      dpr={[1, 2]}
      gl={{ antialias: false, powerPreference: "high-performance" }}
      fallback={<NoWebGL />}
      aria-hidden
      className="touch-none"
    >
      <color attach="background" args={["#2c7640"]} />
      <OrthographicCamera makeDefault near={0.1} far={200} zoom={64} />
      <WorldMap reducedMotion={reducedMotion} />
      <Buildings reducedMotion={reducedMotion} />
      <NPCs reducedMotion={reducedMotion} />
      <Player reducedMotion={reducedMotion} />
      <CameraRig reducedMotion={reducedMotion} />
    </Canvas>
  );
}
