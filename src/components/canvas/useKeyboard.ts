"use client";

import { useEffect } from "react";
import {
  pressA,
  pressB,
  pressDir,
  releaseAll,
  releaseDir,
} from "@/utils/input";
import {
  dirForKey,
  keyAction,
  startsGame,
  type KeyTarget,
} from "@/utils/keyRouting";
import { isLocked, useGameStore } from "@/store/useGameStore";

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
      const kind = targetKind(e.target);
      const game = useGameStore.getState();
      // On the title screen any key starts, except browser keys (and keys aimed at a button or field).
      if (!game.started && kind === "none" && startsGame(e.code)) {
        e.preventDefault();
        if (!e.repeat) game.start();
        return;
      }
      const action = keyAction(e.code, kind);
      if (!action) return;
      if (action.kind === "b") {
        pressB();
        return;
      }
      e.preventDefault();
      if (e.repeat) return;
      if (action.kind === "dir") pressDir(action.dir);
      else if (action.kind === "map") {
        if (!isLocked(game)) game.openModal("map");
      } else if (action.kind === "journal") game.openJournal();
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
