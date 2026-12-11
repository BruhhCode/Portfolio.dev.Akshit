"use client";

import { useEffect } from "react";
import {
  pressA,
  pressB,
  pressDir,
  releaseAll,
  releaseDir,
} from "@/utils/input";
import { dirForKey, keyAction, type KeyTarget } from "@/utils/keyRouting";

function targetKind(target: EventTarget | null): KeyTarget {
  if (!(target instanceof HTMLElement)) return "none";
  if (target.closest("input, textarea, select, [contenteditable='true']"))
    return "text";
  if (target.closest("[role='dialog']")) return "dialog";
  if (target.closest("button, a")) return "control";
  return "none";
}

export function useKeyboard() {
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const action = keyAction(e.code, targetKind(e.target));
      if (!action) return;
      if (action.kind === "b") {
        pressB();
        return;
      }
      e.preventDefault();
      if (e.repeat) return;
      if (action.kind === "dir") pressDir(action.dir);
      else pressA();
    };
    const up = (e: KeyboardEvent) => {
      const dir = dirForKey(e.code);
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
