import type { Building } from "@/data/worldData";

/** A rectangle on a building's front wall: centre `x` (world), centre height `y`, size `w` × `h`. */
export type Panel = { x: number; y: number; w: number; h: number };

export type Facade = { door: Panel; board: Panel; windows: Panel[] };

const WINDOW_W = 0.56;
const WINDOW_H = 0.5;

/** Where the door, name board and windows go on a building's front wall. */
export function facade(b: Building): Facade {
  const doorH = Math.min(1.1, b.h * 0.55);
  const door: Panel = { x: b.door.x, y: doorH / 2, w: 0.62, h: doorH };
  const boardH = 0.36;
  const board: Panel = {
    x: b.x + b.w / 2 - 0.5,
    y: doorH + 0.08 + boardH / 2,
    w: Math.min(b.w - 0.3, b.label.length * 0.15 + 0.3),
    h: boardH,
  };
  const windows: Panel[] = [];
  for (let i = 0; i < b.w; i++) {
    const x = b.x + i;
    if (x !== b.door.x) windows.push({ x, y: 0.7, w: WINDOW_W, h: WINDOW_H });
    if (b.h >= 2.5)
      windows.push({ x, y: b.h - 0.6, w: WINDOW_W, h: WINDOW_H * 0.9 });
  }
  return { door, board, windows };
}

/** Top centre of the house chimney in world units, where smoke starts. */
export function chimneyTop(b: {
  x: number;
  y: number;
  w: number;
  d: number;
  h: number;
}): { x: number; y: number; z: number } {
  const rise = Math.min(b.d * 0.34, 0.95);
  const bodyD = b.d - 0.12;
  return {
    x: b.x + b.w / 2 - 0.5 + b.w / 4,
    y: b.h + rise * 0.75 + 0.35,
    z: b.y + b.d / 2 - 0.5 - bodyD / 5,
  };
}
