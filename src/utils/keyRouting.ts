import type { Dir } from "@/utils/grid";

/** What has keyboard focus when a key is pressed. */
export type KeyTarget = "text" | "control" | "dialog" | "none";

export type KeyAction =
  | { kind: "dir"; dir: Dir }
  | { kind: "a" }
  | { kind: "b" }
  | { kind: "map" }
  | { kind: "journal" };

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

/**
 * Decide what a key does in the town. Escape always closes. Text fields keep every other key.
 * An open window keeps its own keys. A focused button or link keeps Space and Enter (they click
 * it), but arrows and WASD still walk, so clicking the HUD never traps the player.
 */
export function keyAction(code: string, target: KeyTarget): KeyAction | null {
  if (code === "Escape") return { kind: "b" };
  if (target === "text" || target === "dialog") return null;
  const dir = KEY_DIRS[code];
  if (dir) return { kind: "dir", dir };
  if (code === "KeyM") return { kind: "map" };
  if (code === "KeyJ") return { kind: "journal" };
  if (code === "Space" || code === "Enter")
    return target === "control" ? null : { kind: "a" };
  return null;
}

export function dirForKey(code: string): Dir | undefined {
  return KEY_DIRS[code];
}

/** Keys the browser owns (reload, full screen, dev tools, scrolling, focus moves). */
const BROWSER_KEY =
  /^(F\d{1,2}|Tab|Page(Up|Down)|Home|End|Insert|PrintScreen|ContextMenu)$/;

/** On the title screen, whether this key should start the game rather than do its usual job. */
export function startsGame(code: string): boolean {
  return !BROWSER_KEY.test(code);
}
