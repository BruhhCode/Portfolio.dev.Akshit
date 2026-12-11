"use client";

import { useEffect } from "react";
import { useGameStore } from "@/store/useGameStore";
import { blip, startMusic, stopMusic } from "@/utils/chiptune";

/** Plays the tune and the sound effects while Audio is on. Renders nothing. */
export function AudioController() {
  const audio = useGameStore((s) => s.audio);
  const sound = useGameStore((s) => s.sound);

  useEffect(() => {
    if (!audio) return;
    startMusic();
    return stopMusic;
  }, [audio]);

  useEffect(() => {
    if (audio && sound.id > 0) blip(sound.kind);
  }, [audio, sound]);

  return null;
}
