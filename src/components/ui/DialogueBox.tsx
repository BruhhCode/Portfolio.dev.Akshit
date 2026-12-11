"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useGameStore } from "@/store/useGameStore";
import { pressA, typing } from "@/utils/input";
import { soundEngine } from "@/utils/soundEngine";

const CHARS_PER_SECOND = 42;
/** One blip every few letters keeps the chatter light; the opening blip comes from the store. */
const BLIP_EVERY = 3;

/** Types one line out character by character; A (or a click) finishes it, then moves on. */
function Line({ text }: { text: string }) {
  const reduced = useReducedMotion() ?? false;
  const [shown, setShown] = useState(reduced ? text.length : 0);
  const done = shown >= text.length;

  useEffect(() => {
    if (done) {
      typing.active = false;
      return;
    }
    typing.active = true;
    typing.finish = () => setShown(text.length);
    let typed = 0;
    const id = setInterval(() => {
      typed++;
      if (typed % BLIP_EVERY === 0) soundEngine.playDialogueBlip();
      setShown((n) => Math.min(text.length, n + 1));
    }, 1000 / CHARS_PER_SECOND);
    return () => {
      clearInterval(id);
      typing.active = false;
    };
  }, [done, text]);

  return (
    <>
      <p
        aria-hidden
        className="min-h-[3.2em] text-[clamp(1.05rem,1.6vw,1.35rem)] leading-snug text-ink"
      >
        {text.slice(0, shown)}
        <span className="invisible">{text.slice(shown)}</span>
      </p>
      <span
        aria-hidden
        className={`absolute right-5 bottom-3 text-lg text-[#e0473a] ${done ? "animate-[blink_0.9s_steps(1)_infinite]" : "opacity-0"}`}
      >
        ▼
      </span>
    </>
  );
}

export function DialogueBox() {
  const dialogue = useGameStore((s) => s.dialogue);
  const index = useGameStore((s) => s.dialogueIndex);
  const speaker = useGameStore((s) => s.speaker);
  const line = dialogue[index];

  return (
    <AnimatePresence>
      {line !== undefined && (
        <motion.div
          key="dialogue"
          initial={{ opacity: 0, y: 28, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.98 }}
          transition={{ type: "spring", stiffness: 520, damping: 34 }}
          className="pointer-events-auto absolute inset-x-3 bottom-3 z-30 mx-auto max-w-3xl md:bottom-6 [@media(pointer:coarse)]:bottom-44"
        >
          {speaker && (
            <span className="font-pixel ml-4 inline-block rounded-t-md border-x-4 border-t-4 border-ink bg-[#fffaf0] px-3 pt-1 text-sm text-ink">
              {speaker}
            </span>
          )}
          <button
            type="button"
            onClick={pressA}
            className="rpg-window font-pixel relative block w-full cursor-pointer px-6 pt-4 pb-6 text-left"
          >
            <Line key={`${index}:${line}`} text={line} />
            <span className="sr-only">Continue</span>
          </button>
          {/* Screen readers get each whole line at once. */}
          <p className="sr-only" aria-live="polite">
            {speaker ? `${speaker}: ` : ""}
            {line}
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
