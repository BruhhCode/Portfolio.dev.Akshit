import { describe, expect, it } from "vitest";
import { FIGURE, FIGURE_SCALE, figureTop } from "@/components/canvas/figure";

const EXTRAS = [undefined, "glasses", "coat", "cap", "bun"] as const;

describe("figure proportions", () => {
  it("top stays under the hint", () => {
    for (const e of EXTRAS) expect(figureTop(e) * FIGURE_SCALE).toBeLessThan(1.95 - 0.15);
  });
  it("feet on the ground", () => {
    expect(FIGURE.hipY - FIGURE.legLength - FIGURE.shoeH / 2).toBeCloseTo(0, 2);
  });
  it("arms reach past the hips", () => {
    expect(FIGURE.shoulderY - FIGURE.armLength).toBeLessThan(FIGURE.hipY);
  });
  it("head is not chibi", () => {
    expect((FIGURE.headR * 2 * FIGURE.headStretch) / figureTop()).toBeLessThanOrEqual(0.36);
  });
  it("torso tapers", () => {
    expect(FIGURE.shoulderW).toBeGreaterThan(FIGURE.waistW);
  });
});
