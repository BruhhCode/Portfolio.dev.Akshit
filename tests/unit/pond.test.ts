import { describe, expect, it } from "vitest";
import { LEVELS, pondUv } from "@/components/canvas/pondMask";

describe("recessed pond", () => {
  it("water sits below the grass and the earth bank below the water", () => {
    expect(LEVELS.water).toBeLessThan(LEVELS.grass);
    expect(LEVELS.bank).toBeLessThan(LEVELS.water);
    expect(LEVELS.grass - LEVELS.water).toBeGreaterThanOrEqual(0.06);
  });

  it("the bank is cut wider than the water, so a strip of earth shows on the far shore", () => {
    expect(LEVELS.bankCut).toBeLessThan(LEVELS.waterCut);
  });

  it("maps world tiles onto the pond mask the same way the shaders do", () => {
    const box = { x0: 10, x1: 14, y0: 4, y1: 6 };
    expect(pondUv(9.5, 3.5, box)).toEqual([0, 1]);
    expect(pondUv(14.5, 6.5, box)).toEqual([1, 0]);
    expect(pondUv(12, 5, box)).toEqual([0.5, 0.5]);
  });
});
