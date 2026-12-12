import { describe, expect, it } from "vitest";
import {
  cameraDistance,
  clampTarget,
  groundFootprint,
  springStep,
  viewExtent,
} from "@/components/canvas/cameraMath";
import { MAP_H, MAP_W } from "@/data/worldData";

describe("camera math", () => {
  it("camera target stays inside the map at any aspect", () => {
    for (const aspect of [0.45, 1, 1.6, 2.4]) {
      const fp = groundFootprint(cameraDistance(aspect), aspect);
      const w = 2 * Math.max(fp.farHalfW, fp.nearHalfW);
      for (const [x, z] of [
        [0, 0],
        [MAP_W - 1, MAP_H - 1],
        [12, 12],
        [0, MAP_H - 1],
      ]) {
        const [cx, cz] = clampTarget(x, z, fp);
        if (w < MAP_W) {
          expect(cx - w / 2).toBeGreaterThanOrEqual(-0.5 - 1e-9);
          expect(cx + w / 2).toBeLessThanOrEqual(MAP_W - 0.5 + 1e-9);
        } else expect(cx).toBe((MAP_W - 1) / 2);
        if (fp.near + fp.far < MAP_H) {
          expect(cz - fp.far).toBeGreaterThanOrEqual(-0.5 - 1e-9);
          expect(cz + fp.near).toBeLessThanOrEqual(MAP_H - 0.5 + 1e-9);
        } else expect(cz - fp.far + (cz + fp.near)).toBeCloseTo(MAP_H - 1, 9);
      }
    }
  });

  it("cameraDistance grows on narrow screens and shows about 14 tiles on wide ones", () => {
    expect(cameraDistance(0.45)).toBeGreaterThan(cameraDistance(1.6));
    expect(viewExtent(cameraDistance(1.6), 1.6).d).toBeCloseTo(14, 0);
    expect(viewExtent(cameraDistance(0.45), 0.45).w).toBeGreaterThanOrEqual(
      9 - 1e-9,
    );
  });

  it("spring reaches the goal without overshoot", () => {
    let pos = 0;
    let vel = 0;
    let max = 0;
    for (let i = 0; i < 120; i++) {
      [pos, vel] = springStep(pos, vel, 10, 1 / 60);
      max = Math.max(max, pos);
    }
    expect(Math.abs(pos - 10)).toBeLessThan(0.01);
    expect(max).toBeLessThanOrEqual(10.001);
  });
});

describe("camera jumps", () => {
  it("snaps when the goal jumps more than 2 tiles (fast travel), springs for normal steps", async () => {
    const { shouldSnap } = await import("@/components/canvas/cameraMath");
    expect(shouldSnap(4, 7, 5, 7)).toBe(false);
    expect(shouldSnap(4, 7, 4.9, 7.9)).toBe(false);
    expect(shouldSnap(4, 7, 15, 7)).toBe(true);
    expect(shouldSnap(4, 7, 4, 10)).toBe(true);
  });

  it("math helpers can write into a reused object instead of allocating", async () => {
    const m = await import("@/components/canvas/cameraMath");
    const fp = { near: 0, far: 0, nearHalfW: 0, farHalfW: 0 };
    expect(m.groundFootprint(20, 1.6, fp)).toBe(fp);
    const xz: [number, number] = [0, 0];
    expect(m.clampTarget(3, 3, fp, xz)).toBe(xz);
    const sv: [number, number] = [0, 0];
    expect(m.springStep(0, 0, 1, 0.016, 60, sv)).toBe(sv);
    const box = { x: 0, z: 0, half: 0 };
    expect(m.shadowBox(3, 3, fp, box)).toBe(box);
  });
  it("clampTarget centres a small room", () => {
    const fp = groundFootprint(cameraDistance(16 / 9, 9), 16 / 9);
    // The visible ground (target - far .. target + near) is centred on the room.
    const [cx, cz] = clampTarget(1, 5, fp, [0, 0], 10, 7);
    expect(cx).toBe(4.5);
    expect((cz - fp.far + cz + fp.near) / 2).toBeCloseTo(3);
  });
});
