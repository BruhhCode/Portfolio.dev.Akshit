"use client";

import { MotionConfig } from "motion/react";
import { Scene } from "@/components/canvas/Scene";
import { useKeyboard } from "@/components/canvas/useKeyboard";
import { AudioController } from "@/components/ui/AudioController";
import { DialogueBox } from "@/components/ui/DialogueBox";
import { MobileControls } from "@/components/ui/MobileControls";
import { PortfolioModal } from "@/components/ui/PortfolioModal";
import { ScreenWipe } from "@/components/ui/ScreenWipe";
import { TopNavHUD } from "@/components/ui/TopNavHUD";

export function Game() {
  useKeyboard();
  return (
    <MotionConfig reducedMotion="user">
      <main className="relative h-dvh w-screen overflow-hidden bg-[#2c7640]">
        <div className="absolute inset-0">
          <Scene />
        </div>
        <TopNavHUD />
        <p className="glass pointer-events-none absolute bottom-4 left-4 z-10 hidden items-center gap-2 rounded-full px-3 py-1.5 text-sm text-ink md:flex [@media(pointer:coarse)]:hidden">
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
