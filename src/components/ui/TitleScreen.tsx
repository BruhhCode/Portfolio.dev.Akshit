"use client";

import { useEffect, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useGameStore } from "@/store/useGameStore";
import { profile } from "@/data/portfolio";

/** Set once someone has started the game, so later visits drop straight into town. */
export const STARTED_KEY = "devtown-started";

function readSeen(): boolean {
  try {
    return window.localStorage.getItem(STARTED_KEY) === "1";
  } catch {
    return false;
  }
}
const noop = () => () => {};

/**
 * The title card over the slowly turning town. Any key, click or tap starts the game; so do the
 * section buttons, which stay usable above it.
 */
export function TitleScreen() {
  const started = useGameStore((s) => s.started);
  const start = useGameStore((s) => s.start);
  // On the server (and the first client render) assume a returning visitor: no title flash.
  const seen = useSyncExternalStore(noop, readSeen, () => true);

  useEffect(() => {
    if (readSeen()) useGameStore.setState({ started: true });
    return useGameStore.subscribe((s) => {
      if (!s.started) return;
      try {
        window.localStorage.setItem(STARTED_KEY, "1");
      } catch {
        // Private browsing can refuse storage; the title just shows again next time.
      }
    });
  }, []);

  return (
    <AnimatePresence>
      {!started && !seen && (
        <motion.div
          key="title"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.5 } }}
          onClick={start}
          className="absolute inset-0 z-10 grid cursor-pointer place-items-center bg-gradient-to-b from-[#1d2233]/45 via-transparent to-[#1d2233]/55 px-6 text-center"
        >
          <div className="flex flex-col items-center gap-3 rounded-[50%] bg-[radial-gradient(closest-side,rgba(29,34,51,0.75),rgba(29,34,51,0.35)_60%,transparent)] px-16 py-14 pt-24 sm:pt-14">
            <h2 className="font-pixel text-5xl leading-none text-white drop-shadow-[0_4px_0_#1d2233] sm:text-7xl md:text-8xl">
              {profile.name}
            </h2>
            <p className="font-pixel text-xl text-[#ffd23f] drop-shadow-[0_2px_0_#1d2233] sm:text-2xl">
              {profile.role}
            </p>
            <p className="font-pixel title-blink mt-10 text-lg text-white drop-shadow-[0_2px_0_#1d2233] sm:text-xl">
              <span className="[@media(pointer:coarse)]:hidden">
                Press any key to start
              </span>
              <span className="hidden [@media(pointer:coarse)]:inline">
                Tap to start
              </span>
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
