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
import { AreaBanner } from "@/components/ui/AreaBanner";
import { MiniMap } from "@/components/ui/MiniMap";
import { TitleScreen } from "@/components/ui/TitleScreen";
import { LoadingCard } from "@/components/ui/LoadingCard";
import { JournalSync, JournalToast } from "@/components/ui/Journal";
import { useGameStore } from "@/store/useGameStore";

export function Game() {
  const started = useGameStore((s) => s.started);
  useKeyboard();
  return (
    <MotionConfig reducedMotion="user">
      <main className="relative h-dvh w-screen overflow-hidden bg-[#2c7640]">
        <div className="absolute inset-0">
          <Scene />
        </div>
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 shadow-[inset_0_0_140px_rgba(16,24,40,0.45)]"
        />
        <TitleScreen />
        <TopNavHUD />
        <AreaBanner />
        <MiniMap />
        {started && (
          <p className="glass pointer-events-none absolute bottom-4 left-4 z-10 hidden items-center gap-2 rounded-full px-3 py-1.5 text-sm text-ink md:flex [@media(pointer:coarse)]:hidden">
            <span className="kbd">Arrows / WASD</span> move
            <span className="kbd ml-2">Space</span> talk
            <span className="kbd ml-2">M</span> map
            <span className="kbd ml-2">J</span> journal
            <span className="kbd ml-2">Esc</span> close
          </p>
        )}
        <JournalToast />
        <JournalSync />
        <DialogueBox />
        <PortfolioModal />
        <ScreenWipe />
        <LoadingCard />
        {started && <MobileControls />}
        <AudioController />
      </main>
    </MotionConfig>
  );
}
