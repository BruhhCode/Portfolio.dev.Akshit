"use client";

import { useEffect } from "react";
import { pressA, pressB, pressDir, releaseAll, releaseDir } from "@/utils/input";
import type { Dir } from "@/utils/grid";

const KEY_DIRS: Record<string, Dir> = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  KeyW: "up",
  KeyS: "down",
  KeyA: "left",
  KeyD: "right",
};

/** Keys typed into a form, or pressed on a focused control, belong to that control. */
function ownedByControl(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return Boolean(target.closest("input, textarea, select, button, a, [role='dialog']"));
}

export function useKeyboard() {
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.code === "Escape") {
        pressB();
        return;
      }
      if (ownedByControl(e.target)) return;
      const dir = KEY_DIRS[e.code];
      if (dir) {
        e.preventDefault();
        if (!e.repeat) pressDir(dir);
        return;
      }
      if (e.code === "Space" || e.code === "Enter") {
        e.preventDefault();
        if (!e.repeat) pressA();
      }
    };
    const up = (e: KeyboardEvent) => {
      const dir = KEY_DIRS[e.code];
      if (dir) releaseDir(dir);
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", releaseAll);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", releaseAll);
    };
  }, []);
}
