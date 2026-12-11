"use client";

import { useEffect } from "react";
import { isLocked, useGameStore } from "@/store/useGameStore";
import { soundEngine } from "@/utils/soundEngine";

const MUTE_KEY = "devtown-muted";
const UNLOCK_KEYS = new Set([
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "KeyW",
  "KeyA",
  "KeyS",
  "KeyD",
  "Space",
  "Enter",
]);

/**
 * Connects the sound engine to the page. Renders nothing.
 * - Starts audio on the visitor's first movement key, Space, Enter, click or tap, as browsers
 *   require.
 * - Remembers the mute choice between visits.
 * - Halves the music while a dialogue or window is open.
 */
export function AudioController() {
  useEffect(() => {
    if (localStorage.getItem(MUTE_KEY) === "1") {
      useGameStore.setState({ isMuted: true });
      soundEngine.setMuted(true);
    }
    const unsubscribe = useGameStore.subscribe((s, prev) => {
      if (s.isMuted !== prev.isMuted)
        localStorage.setItem(MUTE_KEY, s.isMuted ? "1" : "0");
      const locked = isLocked(s);
      if (locked !== isLocked(prev)) soundEngine.setDucked(locked);
    });

    const unlock = () => {
      soundEngine.unlock();
      window.removeEventListener("pointerdown", unlock, true);
      window.removeEventListener("keydown", onKey, true);
    };
    const onKey = (e: KeyboardEvent) => {
      if (UNLOCK_KEYS.has(e.code)) unlock();
    };
    window.addEventListener("pointerdown", unlock, true);
    window.addEventListener("keydown", onKey, true);
    return () => {
      unsubscribe();
      window.removeEventListener("pointerdown", unlock, true);
      window.removeEventListener("keydown", onKey, true);
    };
  }, []);

  return null;
}
