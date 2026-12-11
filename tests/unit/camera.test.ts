import { describe, expect, it } from "vitest";
import {
  cameraDistance,
  clampTarget,
  groundFootprint,
  springStep,
  viewExtent,
} from "@/components/canvas/cameraMath";

describe("camera math", () => {
  it("camera target stays inside the map at any aspect", () => {
    for (const aspect of [0.45, 1, 1.6, 2.4]) {
      const fp = groundFootprint(cameraDistance(aspect), aspect);
      const w = 2 * Math.max(fp.farHalfW, fp.nearHalfW);
      for (const [x, z] of [
        [0, 0],
        [23, 23],
        [12, 12],
        [0, 23],
      ]) {
        const [cx, cz] = clampTarget(x, z, fp);
        if (w < 24) {
          expect(cx - w / 2).toBeGreaterThanOrEqual(-0.5 - 1e-9);
          expect(cx + w / 2).toBeLessThanOrEqual(23.5 + 1e-9);
        } else expect(cx).toBe(11.5);
        if (fp.near + fp.far < 24) {
          expect(cz - fp.far).toBeGreaterThanOrEqual(-0.5 - 1e-9);
          expect(cz + fp.near).toBeLessThanOrEqual(23.5 + 1e-9);
        } else expect(cz - fp.far + (cz + fp.near)).toBeCloseTo(23, 9);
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
