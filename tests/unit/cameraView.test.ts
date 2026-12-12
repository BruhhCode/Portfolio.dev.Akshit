import { describe, expect, it } from "vitest";
import * as THREE from "three";
import {
  ELEVATION,
  FOV,
  cameraDistance,
  clampTarget,
  groundFootprint,
  shadowBox,
} from "@/components/canvas/cameraMath";
import { BORDER } from "@/components/canvas/layout";
import { MAP_H, MAP_W } from "@/data/worldData";

const DIR = new THREE.Vector3(0, Math.sin(ELEVATION), Math.cos(ELEVATION));
const ASPECTS = [0.42, 0.46, 0.75, 1, 1.6, 1.78, 2.16, 2.4, 3.56];
const SPOTS = [
  [0, 0],
  [MAP_W - 1, MAP_H - 1],
  [0, MAP_H - 1],
  [MAP_W - 1, 0],
  [23, 23],
  [12, 12],
  [4, 7],
];

/** Where the four screen corners land on the ground, using a real three.js camera. */
function realCorners(x: number, z: number, aspect: number): number[][] {
  const distance = cameraDistance(aspect);
  const [tx, tz] = clampTarget(x, z, groundFootprint(distance, aspect));
  const cam = new THREE.PerspectiveCamera(FOV, aspect, 1, 120);
  cam.position.set(tx, 0, tz).addScaledVector(DIR, distance);
  cam.lookAt(tx, 0, tz);
  cam.updateMatrixWorld();
  return [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ].map(([nx, ny]) => {
    const p = new THREE.Vector3(nx, ny, 0.5).unproject(cam);
    const d = p.sub(cam.position).normalize();
    const t = -cam.position.y / d.y;
    return [cam.position.x + d.x * t, cam.position.z + d.z * t];
  });
}

describe("camera view on the real ground", () => {
  it("never shows past the border forest, at any aspect and any spot", () => {
    const lo = -0.5 - (BORDER - 1);
    const hiX = MAP_W - 0.5 + (BORDER - 1);
    const hiZ = MAP_H - 0.5 + (BORDER - 1);
    for (const aspect of ASPECTS)
      for (const [x, z] of SPOTS)
        for (const [cx, cz] of realCorners(x, z, aspect)) {
          expect(cx).toBeGreaterThanOrEqual(lo - 1e-6);
          expect(cx).toBeLessThanOrEqual(hiX + 1e-6);
          expect(cz).toBeGreaterThanOrEqual(lo - 1e-6);
          expect(cz).toBeLessThanOrEqual(hiZ + 1e-6);
        }
  });

  it("stays inside the map itself when the view fits (square screen)", () => {
    for (const [x, z] of SPOTS)
      for (const [cx, cz] of realCorners(x, z, 1)) {
        expect(cx).toBeGreaterThanOrEqual(-0.5 - 1e-6);
        expect(cx).toBeLessThanOrEqual(MAP_W - 0.5 + 1e-6);
        expect(cz).toBeGreaterThanOrEqual(-0.5 - 1e-6);
        expect(cz).toBeLessThanOrEqual(MAP_H - 0.5 + 1e-6);
      }
  });

  it("the sun's shadow box covers every visible corner", () => {
    for (const aspect of ASPECTS)
      for (const [x, z] of SPOTS) {
        const distance = cameraDistance(aspect);
        const fp = groundFootprint(distance, aspect);
        const [tx, tz] = clampTarget(x, z, fp);
        const box = shadowBox(tx, tz, fp);
        for (const [cx, cz] of realCorners(x, z, aspect))
          expect(Math.hypot(cx - box.x, cz - box.z)).toBeLessThanOrEqual(
            box.half - 1,
          );
      }
  });
});
