import { useGameStore } from "@/store/useGameStore";
import type { Dir } from "@/utils/grid";

/**
 * Directional input shared by the keyboard and the touch D-pad. A press acts at once (turn or
 * step); holding keeps walking, driven from the scene's frame loop.
 */
export const held: { dir: Dir | null; since: number } = { dir: null, since: 0 };

export function pressDir(d: Dir) {
  if (held.dir === d) return;
  held.dir = d;
  held.since = performance.now();
  useGameStore.getState().tryMove(d);
}

export function releaseDir(d: Dir) {
  if (held.dir === d) held.dir = null;
}

export function releaseAll() {
  held.dir = null;
}

/** The A button: talk, read, open, or move the dialogue on. */
export function pressA() {
  useGameStore.getState().interact();
}

/** The B button: close whatever is open. */
export function pressB() {
  useGameStore.getState().close();
}
