"use client";

import { useEffect } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useGameStore } from "@/store/useGameStore";
import { INTERIORS } from "@/data/interiors";

const SHOW_MS = 650;
const QUICK_MS = 150;

/** Covers the screen while the player walks through a door, naming where they're going. */
export function LoadingCard() {
  const transit = useGameStore((s) => s.transit);
  const arrive = useGameStore((s) => s.arrive);
  const reduced = useReducedMotion() ?? false;
  const ms = reduced ? QUICK_MS : SHOW_MS;

  useEffect(() => {
    if (!transit) return;
    const t = setTimeout(arrive, ms);
    return () => clearTimeout(t);
  }, [transit, arrive, ms]);

  const name = transit
    ? transit.to === "town"
      ? "Dev Town"
      : INTERIORS[transit.to].name
    : "";

  return (
    <AnimatePresence>
      {transit && (
        <motion.div
          key="loading"
          role="status"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0.08 : 0.15 }}
          className="absolute inset-0 z-50 grid place-items-center bg-[#1d2233] text-white"
        >
          <div className="flex w-64 flex-col items-center gap-5">
            <p className="font-pixel text-4xl">{name}</p>
            <div className="h-4 w-full rounded-sm border-2 border-white/80 p-0.5">
              <motion.div
                className="h-full bg-[#ffd23f]"
                initial={{ width: "0%" }}
                animate={{ width: "100%" }}
                transition={{ duration: ms / 1000, ease: "easeOut" }}
              />
            </div>
            <p className="sr-only">Loading {name}</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
