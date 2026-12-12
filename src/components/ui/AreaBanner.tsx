"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useGameStore } from "@/store/useGameStore";
import { areaAt } from "@/data/worldData";
import { INTERIORS } from "@/data/interiors";

const SHOW_MS = 2200;

/** Names the part of town the player has just walked into, for a couple of seconds. */
export function AreaBanner() {
  const area = useGameStore((s) =>
    !s.started
      ? null
      : s.place === "town"
        ? areaAt(s.pos)
        : INTERIORS[s.place].name,
  );
  const [shown, setShown] = useState<{ name: string; key: number } | null>(
    null,
  );
  const last = useRef<string | null>(null);

  useEffect(() => {
    if (area === null || area === last.current) return;
    last.current = area;
    const show = setTimeout(() => setShown({ name: area, key: Date.now() }), 0);
    const hide = setTimeout(() => setShown(null), SHOW_MS);
    return () => {
      clearTimeout(show);
      clearTimeout(hide);
    };
  }, [area]);

  return (
    <div
      aria-live="polite"
      className="pointer-events-none absolute inset-x-0 top-28 z-10 flex justify-center sm:top-24"
    >
      <AnimatePresence>
        {shown && (
          <motion.p
            key={shown.key}
            initial={{ opacity: 0, y: -12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ type: "spring", stiffness: 320, damping: 26 }}
            className="glass font-pixel rounded-full px-6 py-2 text-xl text-ink sm:text-2xl"
          >
            {shown.name}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
