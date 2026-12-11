"use client";

import { Component, useSyncExternalStore, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { canUseWebGL } from "@/utils/webgl";

const GameCanvas = dynamic(() => import("@/components/canvas/GameCanvas"), {
  ssr: false,
  loading: () => (
    <div className="font-pixel grid h-full place-items-center text-xl text-white">
      Loading Dev Town...
    </div>
  ),
});

function NoWebGL() {
  return (
    <div className="grid h-full place-items-center bg-[#2c7640] p-8 text-center text-white">
      <p className="max-w-sm text-lg">
        Dev Town needs WebGL, which this browser has turned off. Use the buttons
        at the top to open every section.
      </p>
    </div>
  );
}

/** Keeps the HUD and windows alive if the 3D scene fails after it starts. */
class SceneBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <NoWebGL /> : this.props.children;
  }
}

let supported: boolean | undefined;
const noSubscribe = () => () => {};
const webglSnapshot = () =>
  (supported ??= canUseWebGL(() => document.createElement("canvas")));

/** The town scene, or a short message when this browser has no WebGL. */
export function Scene() {
  const hasWebGL = useSyncExternalStore(noSubscribe, webglSnapshot, () => true);
  if (!hasWebGL) return <NoWebGL />;
  return (
    <SceneBoundary>
      <GameCanvas />
    </SceneBoundary>
  );
}
