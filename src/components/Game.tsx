"use client";

import dynamic from "next/dynamic";
import { MotionConfig } from "motion/react";
import { useKeyboard } from "@/components/canvas/useKeyboard";
import { AudioController } from "@/components/ui/AudioController";
import { DialogueBox } from "@/components/ui/DialogueBox";
import { MobileControls } from "@/components/ui/MobileControls";
import { PortfolioModal } from "@/components/ui/PortfolioModal";
import { ScreenWipe } from "@/components/ui/ScreenWipe";
import { TopNavHUD } from "@/components/ui/TopNavHUD";

const GameCanvas = dynamic(() => import("@/components/canvas/GameCanvas"), {
  ssr: false,
  loading: () => (
    <div className="font-pixel grid h-full place-items-center text-xl text-white">Loading Dev Town...</div>
  ),
});

export function Game() {
  useKeyboard();
  return (
    <MotionConfig reducedMotion="user">
      <main className="relative h-dvh w-screen overflow-hidden bg-[#2c7640]">
        <div className="absolute inset-0">
          <GameCanvas />
        </div>
        <TopNavHUD />
        <p className="pointer-events-none absolute bottom-4 left-4 z-10 hidden gap-2 text-sm text-white drop-shadow-[0_1px_0_#14182a] md:flex [@media(pointer:coarse)]:hidden">
          <span className="kbd">Arrows / WASD</span> move
          <span className="kbd ml-2">Space</span> talk
          <span className="kbd ml-2">Esc</span> close
        </p>
        <DialogueBox />
        <PortfolioModal />
        <ScreenWipe />
        <MobileControls />
        <AudioController />
      </main>
    </MotionConfig>
  );
}
