import { describe, expect, it } from "vitest";
import { limbSwing, stepPhase, turnToward } from "@/components/canvas/limbs";

describe("limbSwing", () => {
  it("is still when idle", () => {
    expect(limbSwing(1.3, false)).toEqual({
      armL: 0,
      armR: 0,
      legL: 0,
      legR: 0,
      bob: 0,
    });
  });

  it("swings each arm against its leg, within 0.7 rad", () => {
    for (let p = 0.1; p < 6.3; p += 0.37) {
      const s = limbSwing(p, true);
      if (Math.abs(s.legL) > 1e-6)
        expect(Math.sign(s.armL)).toBe(-Math.sign(s.legL));
      expect(s.armR).toBeCloseTo(-s.armL);
      for (const v of [s.armL, s.armR, s.legL, s.legR])
        expect(Math.abs(v)).toBeLessThanOrEqual(0.7);
      expect(s.bob).toBeGreaterThanOrEqual(0);
    }
  });

  it("alternates the leading leg on every other step", () => {
    const a = limbSwing(stepPhase(0.5, 1), true);
    const b = limbSwing(stepPhase(0.5, 2), true);
    expect(Math.sign(a.legL)).toBe(-Math.sign(b.legL));
  });
});

describe("turnToward", () => {
  it("turns the short way round", () => {
    const next = turnToward(Math.PI * 0.9, -Math.PI * 0.9, 0.1);
    expect(next).toBeGreaterThan(Math.PI * 0.9);
  });
  it("lands exactly once close", () => {
    expect(turnToward(1, 1.0001, 0.5)).toBe(1.0001);
  });
});
