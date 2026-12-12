import * as THREE from "three";
import type { Vec2 } from "@/utils/grid";

/** Heights of the town's ground layers (the forest floor outside the town is a separate ring),
 * and where the soft pond mask is cut. The pond is sunk into
 * the grass: the water sits below it, and a wider earth bank below the water shows as the
 * far shore's wall from the tilted camera. */
export const LEVELS = {
  grass: 0,
  water: -0.14,
  bank: -0.24,
  /** Mask value where water starts (and grass is cut away). */
  waterCut: 0.42,
  /** Mask value where the earth bank starts: 0, the whole box, so every gap under the grass edge
   * shows earth. The grass hides the rest. */
  bankCut: 0,
} as const;

/** Tile bounds of the pond plus a one-tile margin. */
export type PondBox = { x0: number; x1: number; y0: number; y1: number };

export function pondBox(water: Vec2[]): PondBox {
  const xs = water.map((w) => w.x);
  const ys = water.map((w) => w.y);
  return {
    x0: Math.min(...xs) - 1,
    x1: Math.max(...xs) + 1,
    y0: Math.min(...ys) - 1,
    y1: Math.max(...ys) + 1,
  };
}

/** World (x, z) to mask UV. The shaders use the same formula; v runs up the canvas (flipY). */
export function pondUv(x: number, z: number, box: PondBox): [number, number] {
  const w = box.x1 - box.x0 + 1;
  const h = box.y1 - box.y0 + 1;
  return [(x - (box.x0 - 0.5)) / w, 1 - (z - (box.y0 - 0.5)) / h];
}

/** `vec4(left, top, width, height)` of the box in world units, for the shaders. */
export function pondRect(box: PondBox): THREE.Vector4 {
  return new THREE.Vector4(
    box.x0 - 0.5,
    box.y0 - 0.5,
    box.x1 - box.x0 + 1,
    box.y1 - box.y0 + 1,
  );
}

/** Soft white blob over the water tiles: 1 in the middle, fading out past the shore. */
export function makePondMask(water: Vec2[], box: PondBox): THREE.CanvasTexture {
  const S = 8;
  const c = document.createElement("canvas");
  c.width = (box.x1 - box.x0 + 1) * S;
  c.height = (box.y1 - box.y0 + 1) * S;
  const g = c.getContext("2d")!;
  g.filter = "blur(3px)";
  g.fillStyle = "#fff";
  for (const t of water)
    g.fillRect((t.x - box.x0) * S, (t.y - box.y0) * S, S, S);
  const mask = new THREE.CanvasTexture(c);
  mask.minFilter = THREE.LinearFilter;
  return mask;
}

/** GLSL: mask value at a world position, 0 outside the box. Needs uPondMask and uPondRect. */
export const POND_MASK_GLSL = /* glsl */ `
  uniform sampler2D uPondMask;
  uniform vec4 uPondRect;
  float pondMaskAt(vec3 world) {
    vec2 uv = vec2((world.x - uPondRect.x) / uPondRect.z, 1.0 - (world.z - uPondRect.y) / uPondRect.w);
    if (uv.x <= 0.0 || uv.x >= 1.0 || uv.y <= 0.0 || uv.y >= 1.0) return 0.0;
    return texture2D(uPondMask, uv).r;
  }
`;
