"use client";

import dynamic from "next/dynamic";

const GameCanvas = dynamic(() => import("@/components/canvas/GameCanvas"), { ssr: false });

export function Game() {
  return (
    <main className="relative h-dvh w-screen overflow-hidden bg-[#2c7640]">
      <GameCanvas />
    </main>
  );
}
