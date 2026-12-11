import * as THREE from "three";
import {
  MAP_H,
  MAP_W,
  TILE_ROWS,
  type Building,
  type RoofColor,
} from "@/data/worldData";
import type { Dir } from "@/utils/grid";
import { C, LOOKS, ROOFS, type Look, type LookId } from "@/utils/palette";

/**
 * Procedural pixel art for Dev Town. Everything is drawn into small offscreen canvases and turned
 * into `NearestFilter` textures, so pixels stay square and crisp at any zoom. All randomness is a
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

/* ------------------------------------------------------------------ ground */

const PATHLIKE = new Set(["=", "M", "D"]);

function tile(x: number, y: number): string {
  if (x < 0 || y < 0 || x >= MAP_W || y >= MAP_H) return "T";
  return TILE_ROWS[y][x];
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

function drawGrass(
  ctx: CanvasRenderingContext2D,
  tx: number,
  ty: number,
  under: string,
) {
  const ox = tx * TILE_PX;
  const oy = ty * TILE_PX;
  px(ctx, ox, oy, C.grass, TILE_PX, TILE_PX);
  if (under === "T") {
    // A round shadow under the tree's canopy.
    for (let y = 0; y < 16; y++)
      for (let x = 0; x < 16; x++)
        if (((x - 7.5) / 7.5) ** 2 + ((y - 9) / 6) ** 2 <= 1)
          px(ctx, ox + x, oy + y, C.grassShadow);
  }
  for (let i = 0; i < 7; i++) {
    const x = Math.floor(rand(tx, ty, i) * 16);
    const y = Math.floor(rand(tx, ty, i + 9) * 16);
    px(
      ctx,
      ox + x,
      oy + y,
      rand(tx, ty, i + 20) > 0.5 ? C.grassLight : C.grassDark,
    );
  }
  // Two small tufts per tile, in fixed but varied places.
  for (let i = 0; i < 2; i++) {
    const x = 1 + Math.floor(rand(tx, ty, 40 + i) * 12);
    const y = 2 + Math.floor(rand(tx, ty, 50 + i) * 11);
    const c = C.grassTuft;
    px(ctx, ox + x, oy + y + 1, c);
    px(ctx, ox + x + 1, oy + y, c);
    px(ctx, ox + x + 2, oy + y + 1, c);
    px(ctx, ox + x + 1, oy + y + 2, C.grassDark);
  }
}

function drawPath(ctx: CanvasRenderingContext2D, tx: number, ty: number) {
  const ox = tx * TILE_PX;
  const oy = ty * TILE_PX;
  px(ctx, ox, oy, C.path, TILE_PX, TILE_PX);
  for (let i = 0; i < 6; i++) {
    const x = Math.floor(rand(tx, ty, 60 + i) * 15);
    const y = Math.floor(rand(tx, ty, 70 + i) * 15);
    px(ctx, ox + x, oy + y, C.pathDark);
    if (i % 2) px(ctx, ox + x + 1, oy + y, C.pathLight);
  }
  // Soft edges where the path meets grass: a darker lip and a few blades poking in.
  const edges: [number, number, (i: number) => [number, number]][] = [
    [0, -1, (i) => [i, 0]],
    [0, 1, (i) => [i, 15]],
    [-1, 0, (i) => [0, i]],
    [1, 0, (i) => [15, i]],
  ];
  for (const [dx, dy, at] of edges) {
    if (PATHLIKE.has(tile(tx + dx, ty + dy))) continue;
    for (let i = 0; i < 16; i++) {
      const [x, y] = at(i);
      px(
        ctx,
        ox + x,
        oy + y,
        rand(tx * 3 + i, ty, dx + dy * 7) > 0.35 ? C.pathEdge : C.grass,
      );
      if (rand(tx + i, ty * 5, dx * 3 + dy) > 0.78) {
        const [ix, iy] = at(i);
        px(ctx, ox + ix - dx, oy + iy - dy, C.grassDark);
      }
    }
  }
}

function drawWater(
  ctx: CanvasRenderingContext2D,
  tx: number,
  ty: number,
  frame: 0 | 1,
) {
  const ox = tx * TILE_PX;
  const oy = ty * TILE_PX;
  px(ctx, ox, oy, C.water, TILE_PX, TILE_PX);
  // Ripples drift one step every frame.
  for (let i = 0; i < 3; i++) {
    const y = 3 + i * 5;
    const x = (Math.floor(rand(tx, ty, 80 + i) * 10) + frame * 2) % 12;
    px(ctx, ox + x, oy + y, C.waterLight, 4, 1);
    px(ctx, ox + x + 1, oy + y + 1, C.waterDark, 3, 1);
  }
  // Foam where water meets land, pulsing between two widths.
  const land = (dx: number, dy: number) => tile(tx + dx, ty + dy) !== "~";
  const foamW = frame === 0 ? 2 : 3;
  if (land(0, -1)) {
    px(ctx, ox, oy, C.foam, 16, foamW - 1);
    px(ctx, ox, oy + foamW - 1, C.foamShade, 16, 1);
  }
  if (land(0, 1)) px(ctx, ox, oy + 16 - foamW, C.foamShade, 16, foamW);
  if (land(-1, 0)) {
    px(ctx, ox, oy, C.foam, foamW - 1, 16);
    px(ctx, ox + foamW - 1, oy, C.foamShade, 1, 16);
  }
  if (land(1, 0)) {
    px(ctx, ox + 16 - foamW, oy, C.foamShade, 1, 16);
    px(ctx, ox + 17 - foamW, oy, C.foam, foamW - 1, 16);
  }
}

function drawFlowers(
  ctx: CanvasRenderingContext2D,
  tx: number,
  ty: number,
  frame: 0 | 1,
) {
  const ox = tx * TILE_PX;
  const oy = ty * TILE_PX;
  const petal = (tx + ty) % 2 ? C.flowerRed : C.flowerWhite;
  for (const [fx, fy] of [
    [3, 3],
    [11, 4],
    [6, 10],
    [13, 12],
  ] as const) {
    const sway = frame && (fx + fy) % 2 ? 1 : 0;
    const x = ox + fx + sway;
    const y = oy + fy;
    px(ctx, x, y - 1, petal);
    px(ctx, x - 1, y, petal);
    px(ctx, x + 1, y, petal);
    px(ctx, x, y + 1, petal);
    px(ctx, x, y, C.flowerCentre);
    px(ctx, ox + fx, y + 2, C.grassTuft);
  }
}

function drawMat(ctx: CanvasRenderingContext2D, tx: number, ty: number) {
  const ox = tx * TILE_PX;
  const oy = ty * TILE_PX;
  px(ctx, ox + 1, oy + 2, C.outline, 14, 12);
  px(ctx, ox + 2, oy + 3, C.mat, 12, 10);
  px(ctx, ox + 3, oy + 4, C.matLight, 10, 1);
  px(ctx, ox + 3, oy + 11, C.matLight, 10, 1);
  // A chevron pointing at the door.
  for (let i = 0; i < 4; i++) {
    px(ctx, ox + 4 + i, oy + 9 - i, C.matLight);
    px(ctx, ox + 11 - i, oy + 9 - i, C.matLight);
  }
}

/** The whole 24×24 ground baked into one texture; frame 1 moves the water and flowers. */
export function makeGroundTexture(frame: 0 | 1): THREE.CanvasTexture {
  const [c, ctx] = canvas(MAP_W * TILE_PX, MAP_H * TILE_PX);
  for (let y = 0; y < MAP_H; y++)
    for (let x = 0; x < MAP_W; x++) {
      const t = tile(x, y);
      if (t === "=" || t === "D") drawPath(ctx, x, y);
      else if (t === "M") {
        drawPath(ctx, x, y);
        drawMat(ctx, x, y);
      } else if (t === "~") drawWater(ctx, x, y, frame);
      else {
        drawGrass(ctx, x, y, t);
        if (t === ",") drawFlowers(ctx, x, y, frame);
      }
    }
  return pixelTexture(c);
}

/* ------------------------------------------------------------------ props */

/** Oak and pine trees, 24×32 px (1.5 × 2 tiles). */
export function makeTreeTexture(kind: "oak" | "pine"): THREE.CanvasTexture {
  const p = new Pix(24, 32);
  p.rect(10, 24, 13, 30, C.trunk);
  p.rect(12, 24, 13, 30, C.trunkDark);
  if (kind === "oak") {
    p.disc(11.5, 11, 9.5, C.leaf);
    p.disc(6, 16, 6, C.leaf);
    p.disc(17, 16, 6, C.leaf);
    p.disc(11.5, 19, 6.5, C.leaf);
    p.shade((x, y) => x + y > 30 || y > 20, C.leafDark);
    p.shade((x, y) => (x - 8) ** 2 + (y - 7) ** 2 < 14, C.leafLight);
    for (let i = 0; i < 14; i++) {
      const x = Math.floor(rand(i, 3) * 22) + 1;
      const y = Math.floor(rand(i, 7) * 22) + 2;
      if (p.get(x, y)) p.set(x, y, rand(i, 9) > 0.5 ? C.leafDark : C.leafLight);
    }
  } else {
    const tiers: [number, number, number][] = [
      [2, 10, 6],
      [8, 17, 9],
      [14, 25, 11],
    ];
    for (const [top, bottom, half] of tiers)
      for (let y = top; y <= bottom; y++) {
        const w = Math.round(((y - top) / (bottom - top)) * half) + 1;
        p.rect(12 - w, y, 11 + w, y, C.pine);
      }
    p.shade((x) => x > 13, C.pineDark);
    p.shade((x, y) => x < 10 && (y === 6 || y === 13 || y === 20), C.pineLight);
  }
  return p.outline().texture();
}

export function makeSignTexture(): THREE.CanvasTexture {
  const p = new Pix(16, 16);
  p.rect(7, 10, 8, 15, C.woodDark);
  p.rect(1, 2, 14, 9, C.wood);
  p.rect(1, 2, 14, 2, C.woodLight);
  p.rect(1, 9, 14, 9, C.woodDark);
  p.rect(3, 5, 11, 5, C.woodDark);
  p.rect(3, 7, 9, 7, C.woodDark);
  return p.outline().texture();
}

export function makeMailboxTexture(): THREE.CanvasTexture {
  const p = new Pix(16, 16);
  p.rect(7, 9, 8, 15, C.woodDark);
  p.rect(3, 4, 12, 9, "#5a8ce0");
  p.rect(4, 3, 11, 3, "#5a8ce0");
  p.rect(3, 8, 12, 9, "#3f68b0");
  p.rect(4, 4, 6, 4, "#9cc0f4");
  p.rect(13, 3, 13, 6, "#e8474c");
  p.rect(14, 3, 14, 3, "#e8474c");
  return p.outline().texture();
}

/** The Town Post Box (contact): a red pillar box, 16×20 px. */
export function makePostBoxTexture(): THREE.CanvasTexture {
  const p = new Pix(16, 20);
  p.rect(4, 4, 11, 18, "#e0473a");
  p.rect(5, 2, 10, 3, "#e0473a");
  p.rect(6, 1, 9, 1, "#e0473a");
  p.rect(10, 4, 11, 18, "#b23228");
  p.rect(5, 3, 6, 10, "#f27a6a");
  p.rect(5, 7, 10, 7, C.outline);
  p.rect(6, 6, 9, 6, "#f8d060");
  p.rect(6, 11, 9, 14, "#f6f0e0");
  p.rect(7, 12, 8, 12, "#b23228");
  p.rect(3, 18, 12, 18, "#8a2a22");
  return p.outline().texture();
}

export function makeFenceTexture(): THREE.CanvasTexture {
  const p = new Pix(16, 16);
  p.rect(0, 7, 15, 8, C.fence);
  p.rect(0, 11, 15, 12, C.fence);
  p.rect(0, 8, 15, 8, C.fenceShade);
  p.rect(0, 12, 15, 12, C.fenceShade);
  for (const x of [2, 10]) {
    p.rect(x, 3, x + 3, 15, C.fence);
    p.rect(x + 1, 2, x + 2, 2, C.fence);
    p.rect(x + 3, 4, x + 3, 15, C.fenceShade);
  }
  return p.outline().texture();
}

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

function drawWindow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  px(ctx, x - 1, y - 1, C.outline, w + 2, h + 2);
  px(ctx, x, y, "#7cc4f4", w, h);
  px(ctx, x, y, "#b8e2fc", w, 2);
  px(ctx, x + Math.floor(w / 2), y, "#f6f6f6", 1, h);
  px(ctx, x, y + Math.floor(h / 2), "#f6f6f6", w, 1);
  px(ctx, x + 1, y + 1, "#ffffff", 1, 1);
}

/** Front wall of a building: siding, windows, the door and its sign board. */
export function makeWallTexture(b: Building): THREE.CanvasTexture {
  const s = WALLS[b.id];
  const w = b.w * TILE_PX;
  const h = Math.round(b.h * TILE_PX);
  const [c, ctx] = canvas(w, h);
  px(ctx, 0, 0, s.wall, w, h);
  for (let y = 3; y < h; y += 4) px(ctx, 0, y, s.line, w, 1);
  px(ctx, 0, h - 2, s.trim, w, 2);
  px(ctx, 0, 0, s.trim, w, 1);

  const doorX = (b.door.x - b.x) * TILE_PX;
  const doorH = Math.min(h - 6, 18);
  // Windows on every tile column except the door's, and a second storey on tall buildings.
  const lowY = h - doorH + 1;
  for (let i = 0; i < b.w; i++) {
    if (i * TILE_PX !== doorX) drawWindow(ctx, i * TILE_PX + 4, lowY, 8, 8);
    if (h >= 40 && Math.abs(i * TILE_PX - doorX) > TILE_PX)
      drawWindow(ctx, i * TILE_PX + 4, lowY - 16, 8, 6);
  }
  // Door
  const dy = h - doorH;
  px(ctx, doorX + 1, dy - 1, C.outline, 14, doorH + 1);
  if (s.door === "wood") {
    px(ctx, doorX + 2, dy, C.wood, 12, doorH);
    px(ctx, doorX + 2, dy, C.woodLight, 12, 1);
    px(ctx, doorX + 7, dy + 1, C.woodDark, 1, doorH - 1);
    px(ctx, doorX + 10, dy + Math.floor(doorH / 2), "#f8d060", 1, 1);
  } else {
    px(ctx, doorX + 2, dy, "#8fd0f6", 12, doorH);
    px(ctx, doorX + 7, dy, C.outline, 2, doorH);
    px(ctx, doorX + 3, dy + 1, "#d8f0ff", 2, doorH - 3);
    px(ctx, doorX + 10, dy + 1, "#d8f0ff", 1, doorH - 3);
  }
  // Sign board with the building's name.
  if (b.label) {
    const boardW = b.label.length * 4 + 5;
    const bx = Math.round(w / 2 - boardW / 2);
    const by = h >= 40 ? 2 : Math.max(2, h - doorH - 11);
    px(ctx, bx - 1, by - 1, C.outline, boardW + 2, 9);
    px(ctx, bx, by, s.board ?? C.wood, boardW, 7);
    drawText(ctx, b.label, w / 2, by + 1, "#ffffff");
  }
  return pixelTexture(c);
}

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
  // Body
  const coat = look.extra === "coat";
  p.rect(4, 9, 11, 14, coat ? look.extraColor! : look.shirt);
  p.rect(10, 9, 11, 14, coat ? "#d6d6de" : look.shirtShade);
  if (coat && !back) p.rect(7, 9, 8, 14, look.shirt);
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
  p.rect(3, 13 + armL, 3, 13 + armL, look.skin);
  p.rect(
    12,
    9 + Math.max(0, -armL),
    12,
    12 - armL,
    coat ? "#d6d6de" : look.shirtShade,
  );
  p.rect(12, 13 - armL, 12, 13 - armL, look.skin);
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
  const coat = look.extra === "coat";
  p.rect(5, 9, 10, 14, coat ? look.extraColor! : look.shirt);
  p.rect(9, 9, 10, 14, coat ? "#d6d6de" : look.shirtShade);
  // One visible arm, swinging forward and back.
  const swing = step === 1 ? -1 : step === 2 ? 1 : 0;
  p.rect(7 + swing, 10, 8 + swing, 12, coat ? "#d6d6de" : look.shirtShade);
  p.rect(7 + swing, 13, 8 + swing, 13, look.skin);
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
