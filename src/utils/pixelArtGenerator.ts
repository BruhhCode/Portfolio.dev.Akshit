import * as THREE from "three";
import type { Building, RoofColor } from "@/data/worldData";
import type { Dir } from "@/utils/grid";
import { C, LOOKS, ROOFS, type Look, type LookId } from "@/utils/palette";

/**
 * Procedural pixel-art accents for Dev Town: roof shingles, name boards, the "!" bubble, and the
 * player's portrait. Everything is drawn into small offscreen canvases and turned into
 * `NearestFilter` textures, so pixels stay square and crisp at any zoom. All randomness is a
 * seeded hash, so the town looks the same on every visit and on server and client.
 */

export const TILE_PX = 16;

/** Deterministic noise in [0, 1). */
export function rand(x: number, y: number, seed = 0): number {
  const v = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
  return v - Math.floor(v);
}

export function pixelTexture(canvas: HTMLCanvasElement): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function canvas(
  w: number,
  h: number,
): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  ctx.imageSmoothingEnabled = false;
  return [c, ctx];
}

/** A small paletted pixel grid, so sprites can get an automatic one-pixel outline. */
class Pix {
  readonly px: (string | null)[];
  constructor(
    readonly w: number,
    readonly h: number,
  ) {
    this.px = new Array(w * h).fill(null);
  }
  set(x: number, y: number, c: string) {
    if (x >= 0 && y >= 0 && x < this.w && y < this.h)
      this.px[y * this.w + x] = c;
  }
  get(x: number, y: number) {
    return x >= 0 && y >= 0 && x < this.w && y < this.h
      ? this.px[y * this.w + x]
      : null;
  }
  rect(x0: number, y0: number, x1: number, y1: number, c: string) {
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) this.set(x, y, c);
  }
  disc(cx: number, cy: number, r: number, c: string) {
    for (let y = Math.floor(cy - r); y <= cy + r; y++)
      for (let x = Math.floor(cx - r); x <= cx + r; x++)
        if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) this.set(x, y, c);
  }
  /** Recolour filled pixels for which `test` holds. */
  shade(test: (x: number, y: number, c: string) => boolean, c: string) {
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++) {
        const v = this.get(x, y);
        if (v && test(x, y, v)) this.set(x, y, c);
      }
  }
  outline(c: string = C.outline) {
    const add: [number, number][] = [];
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++) {
        if (this.get(x, y)) continue;
        if (
          this.get(x - 1, y) ||
          this.get(x + 1, y) ||
          this.get(x, y - 1) ||
          this.get(x, y + 1)
        )
          add.push([x, y]);
      }
    for (const [x, y] of add) this.set(x, y, c);
    return this;
  }
  mirror() {
    const m = new Pix(this.w, this.h);
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++)
        m.px[y * this.w + x] = this.get(this.w - 1 - x, y);
    return m;
  }
  toCanvas(): HTMLCanvasElement {
    const [c, ctx] = canvas(this.w, this.h);
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++) {
        const v = this.get(x, y);
        if (!v) continue;
        ctx.fillStyle = v;
        ctx.fillRect(x, y, 1, 1);
      }
    return c;
  }
  texture() {
    return pixelTexture(this.toCanvas());
  }
}

function px(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  c: string,
  w = 1,
  h = 1,
) {
  ctx.fillStyle = c;
  ctx.fillRect(x, y, w, h);
}

/* ------------------------------------------------------------------ props */

/** The "!" bubble shown over someone you can talk to. */
export function makeBubbleTexture(): THREE.CanvasTexture {
  const p = new Pix(12, 14);
  p.rect(1, 1, 10, 9, "#ffffff");
  p.rect(0, 2, 11, 8, "#ffffff");
  p.rect(5, 10, 6, 11, "#ffffff");
  p.rect(5, 3, 6, 6, "#e8474c");
  p.rect(5, 8, 6, 8, "#e8474c");
  return p.outline().texture();
}

/* -------------------------------------------------------------- buildings */

/** A 3×5 pixel font for building signs. */
const GLYPHS: Record<string, string> = {
  A: "010101111101101",
  B: "110101110101110",
  C: "011100100100011",
  D: "110101101101110",
  E: "111100110100111",
  F: "111100110100100",
  G: "011100101101011",
  H: "101101111101101",
  I: "111010010010111",
  J: "001001001101010",
  K: "101101110101101",
  L: "100100100100111",
  M: "101111111101101",
  N: "110101101101101",
  O: "010101101101010",
  P: "110101110100100",
  Q: "010101101110011",
  R: "110101110101101",
  S: "011100010001110",
  T: "111010010010010",
  U: "101101101101111",
  V: "101101101101010",
  W: "101101111111101",
  X: "101101010101101",
  Y: "101101010010010",
  Z: "111001010100111",
  " ": "000000000000000",
};

function drawText(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  y: number,
  color: string,
) {
  const width = text.length * 4 - 1;
  let x = Math.round(cx - width / 2);
  for (const ch of text.toUpperCase()) {
    const g = GLYPHS[ch] ?? GLYPHS[" "];
    for (let i = 0; i < 15; i++)
      if (g[i] === "1") px(ctx, x + (i % 3), y + Math.floor(i / 3), color);
    x += 4;
  }
}

type WallStyle = {
  wall: string;
  line: string;
  trim: string;
  door: "wood" | "glass";
  board?: string;
};

export const WALLS: Record<Building["id"], WallStyle> = {
  post: {
    wall: "#f4ecdc",
    line: "#ddd0b6",
    trim: "#1f7a73",
    door: "wood",
    board: "#1f7a73",
  },
  house: { wall: "#f6e8c8", line: "#e2cfa4", trim: "#b98a56", door: "wood" },
  cottage: { wall: "#d8a46a", line: "#b88450", trim: "#8a5a2e", door: "wood" },
  gym: {
    wall: "#eeeef4",
    line: "#d2d2de",
    trim: "#8a8aa0",
    door: "glass",
    board: "#c8382f",
  },
  mart: {
    wall: "#e6f0fa",
    line: "#c8d8ec",
    trim: "#6a88b8",
    door: "glass",
    board: "#2f5fc0",
  },
};

/** One roof slope: rows of shingles with a light ridge and a dark eave. */
export function makeRoofTexture(
  color: RoofColor,
  wTiles: number,
  lengthUnits: number,
): THREE.CanvasTexture {
  const r = ROOFS[color];
  const w = Math.round(wTiles * TILE_PX);
  const h = Math.max(8, Math.round(lengthUnits * TILE_PX));
  const [c, ctx] = canvas(w, h);
  px(ctx, 0, 0, r.base, w, h);
  for (let y = 0; y < h; y += 4) {
    px(ctx, 0, y + 3, r.dark, w, 1);
    const off = (y / 4) % 2 ? 4 : 0;
    for (let x = off; x < w; x += 8) px(ctx, x, y, r.dark, 1, 3);
    px(ctx, 0, y, r.light, w, 1);
  }
  px(ctx, 0, 0, r.light, w, 2);
  px(ctx, 0, h - 2, C.outline, w, 2);
  px(ctx, 0, 0, C.outline, 1, h);
  px(ctx, w - 1, 0, C.outline, 1, h);
  return pixelTexture(c);
}

/* -------------------------------------------------------------- characters */

export const CHAR_W = 16;
export const CHAR_H = 20;

/** `stand`, then two walking steps (left foot, right foot). */
export type CharacterFrames = Record<
  Dir,
  [THREE.CanvasTexture, THREE.CanvasTexture, THREE.CanvasTexture]
>;

function drawFront(look: Look, step: 0 | 1 | 2, back: boolean): Pix {
  const p = new Pix(CHAR_W, CHAR_H);
  const top = look.extra === "bun" ? 1 : 0;
  // Head
  p.rect(5, top, 10, top, look.hair);
  p.rect(4, top + 1, 11, 3 + top, look.hair);
  if (back) {
    p.rect(4, 4, 11, 8, look.hair);
    p.rect(4, 6, 4, 7, look.skin);
    p.rect(11, 6, 11, 7, look.skin);
  } else {
    p.rect(4, 4, 11, 8, look.skin);
    p.rect(4, 4, 4, 6, look.hair);
    p.rect(11, 4, 11, 6, look.hair);
    p.rect(5, 4, 7, 4, look.hair);
    p.rect(10, 4, 10, 4, look.hair);
    p.rect(6, 6, 6, 7, C.eye);
    p.rect(9, 6, 9, 7, C.eye);
    p.rect(5, 8, 10, 8, C.skinShade);
    p.rect(6, 8, 9, 8, look.skin);
    if (look.extra === "glasses") {
      p.rect(5, 5, 7, 5, look.extraColor!);
      p.rect(8, 5, 10, 5, look.extraColor!);
    }
  }
  if (look.extra === "bun") p.rect(7, 0, 8, 0, look.hair);
  if (look.extra === "cap") {
    p.rect(4, 0, 11, 2, look.extraColor!);
    p.rect(5, 0, 10, 0, look.extraColor!);
    if (!back) p.rect(3, 3, 12, 3, "#2a7a36");
    else p.rect(4, 3, 11, 3, look.extraColor!);
  }
  if (look.gear) {
    p.rect(4, 0, 11, 2, look.gear.cap);
    p.rect(5, 0, 10, 0, look.gear.cap);
    if (!back) p.rect(3, 3, 12, 3, look.gear.brim);
    else p.rect(4, 3, 11, 3, look.gear.cap);
  }
  // Body
  const coat = look.extra === "coat";
  p.rect(4, 9, 11, 14, coat ? look.extraColor! : look.shirt);
  p.rect(10, 9, 11, 14, coat ? "#d6d6de" : look.shirtShade);
  if (coat && !back) p.rect(7, 9, 8, 14, look.shirt);
  if (look.gear) {
    // An open vest: both sides from the front, the whole back from behind.
    if (back) {
      p.rect(4, 9, 11, 14, look.gear.vest);
      p.rect(5, 10, 10, 13, look.gear.pack);
      p.rect(5, 10, 10, 10, look.gear.packFlap);
    } else {
      p.rect(4, 9, 6, 14, look.gear.vest);
      p.rect(9, 9, 11, 14, look.gear.vestShade);
    }
  }
  if (!back) p.rect(7, 9, 8, 9, look.skin);
  // Arms swing opposite to the legs.
  const armL = step === 1 ? 1 : step === 2 ? -1 : 0;
  p.rect(
    3,
    9 + Math.max(0, armL),
    3,
    12 + armL,
    coat ? look.extraColor! : look.shirt,
  );
  p.rect(3, 13 + armL, 3, 13 + armL, look.gear?.gloves ?? look.skin);
  p.rect(
    12,
    9 + Math.max(0, -armL),
    12,
    12 - armL,
    coat ? "#d6d6de" : look.shirtShade,
  );
  p.rect(12, 13 - armL, 12, 13 - armL, look.gear?.gloves ?? look.skin);
  // Legs
  p.rect(5, 15, 10, 15, coat ? look.extraColor! : look.pants);
  const leftDown = step !== 2;
  const rightDown = step !== 1;
  p.rect(5, 16, 7, leftDown ? 17 : 16, look.pants);
  p.rect(8, 16, 10, rightDown ? 17 : 16, look.pants);
  p.rect(5, leftDown ? 18 : 17, 7, leftDown ? 18 : 17, look.shoes);
  p.rect(8, rightDown ? 18 : 17, 10, rightDown ? 18 : 17, look.shoes);
  return p.outline();
}

function drawSide(look: Look, step: 0 | 1 | 2): Pix {
  // Facing left; the right-facing frames are mirrors.
  const p = new Pix(CHAR_W, CHAR_H);
  const top = look.extra === "bun" ? 1 : 0;
  p.rect(5, top, 10, top, look.hair);
  p.rect(4, top + 1, 11, 3 + top, look.hair);
  p.rect(4, 4, 11, 8, look.skin);
  p.rect(8, 4, 11, 8, look.hair);
  p.rect(9, 6, 9, 6, look.skin);
  p.rect(4, 4, 6, 4, look.hair);
  p.rect(3, 6, 3, 7, look.skin);
  p.rect(5, 6, 5, 7, C.eye);
  if (look.extra === "glasses") p.rect(4, 5, 6, 5, look.extraColor!);
  if (look.extra === "bun") p.rect(11, 1, 12, 2, look.hair);
  if (look.extra === "cap") {
    p.rect(4, 0, 11, 2, look.extraColor!);
    p.rect(2, 3, 7, 3, "#2a7a36");
  }
  if (look.gear) {
    p.rect(4, 0, 11, 2, look.gear.cap);
    p.rect(2, 3, 7, 3, look.gear.brim);
  }
  const coat = look.extra === "coat";
  p.rect(5, 9, 10, 14, coat ? look.extraColor! : look.shirt);
  p.rect(9, 9, 10, 14, coat ? "#d6d6de" : look.shirtShade);
  if (look.gear) {
    p.rect(6, 9, 10, 14, look.gear.vest);
    p.rect(10, 10, 11, 13, look.gear.pack);
  }
  // One visible arm, swinging forward and back.
  const swing = step === 1 ? -1 : step === 2 ? 1 : 0;
  p.rect(7 + swing, 10, 8 + swing, 12, coat ? "#d6d6de" : look.shirtShade);
  p.rect(7 + swing, 13, 8 + swing, 13, look.gear?.gloves ?? look.skin);
  // Legs: standing together, or striding.
  if (step === 0) {
    p.rect(6, 15, 9, 17, look.pants);
    p.rect(5, 18, 9, 18, look.shoes);
  } else {
    const front = step === 1 ? 4 : 5;
    p.rect(front, 15, front + 2, 17, look.pants);
    p.rect(front - 1, 18, front + 2, 18, look.shoes);
    p.rect(8, 15, 10, 16, look.pants);
    p.rect(9, 17, 11, 17, look.shoes);
  }
  return p.outline();
}

export function makeCharacterFrames(id: LookId): CharacterFrames {
  const look: Look = LOOKS[id];
  const steps = [0, 1, 2] as const;
  const left = steps.map((s) => drawSide(look, s));
  const tri = (ps: Pix[]) =>
    ps.map((p) => p.texture()) as [
      THREE.CanvasTexture,
      THREE.CanvasTexture,
      THREE.CanvasTexture,
    ];
  return {
    down: tri(steps.map((s) => drawFront(look, s, false))),
    up: tri(steps.map((s) => drawFront(look, s, true))),
    left: tri(left),
    right: tri(left.map((p) => p.mirror())),
  };
}

/** A building's name in the pixel font, white on its board colour. */
export function makeLabelTexture(
  text: string,
  board: string,
): THREE.CanvasTexture {
  const w = text.length * 4 + 5;
  const [c, ctx] = canvas(w, 9);
  px(ctx, 0, 0, board, w, 9);
  px(ctx, 0, 8, "rgba(0,0,0,0.25)", w, 1);
  drawText(ctx, text, w / 2, 2, "#ffffff");
  return pixelTexture(c);
}
