"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useGameStore } from "@/store/useGameStore";

/** A quick flash when a section opens from the town, like stepping through a door. */
export function ScreenWipe() {
  const wipe = useGameStore((s) => s.wipe);
  const reduced = useReducedMotion() ?? false;
  return (
    <AnimatePresence>
      {wipe > 0 && (
        <motion.div
          key={wipe}
          aria-hidden
          className="pointer-events-none absolute inset-0 z-50 bg-white"
          initial={
            reduced
              ? { opacity: 0.5 }
              : { clipPath: "inset(50% 0 50% 0)", opacity: 1 }
          }
          animate={
            reduced
              ? { opacity: 0 }
              : {
                  clipPath: [
                    "inset(50% 0 50% 0)",
                    "inset(0% 0 0% 0)",
                    "inset(0% 0 0% 0)",
                  ],
                  opacity: [1, 1, 0],
                }
          }
          transition={{
            duration: reduced ? 0.2 : 0.42,
            times: reduced ? undefined : [0, 0.4, 1],
            ease: "easeOut",
          }}
        />
      )}
    </AnimatePresence>
  );
}
