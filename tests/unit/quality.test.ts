import { describe, expect, it } from "vitest";
import { pickTier } from "@/components/canvas/quality";

describe("pickTier", () => {
  it("touch, reduced motion or few cores pick the low tier", () => {
    const desk = pickTier({
      coarsePointer: false,
      reducedMotion: false,
      cores: 8,
    });
    expect(desk).toEqual({
      level: "high",
      shadowMapSize: 4096,
      sparkles: true,
      sway: true,
      maxDpr: 2,
    });
    const phone = pickTier({
      coarsePointer: true,
      reducedMotion: false,
      cores: 8,
    });
    expect(phone.level).toBe("low");
    expect(phone.shadowMapSize).toBe(2048);
    expect(phone.sparkles).toBe(false);
    expect(phone.maxDpr).toBe(1.5);
    expect(
      pickTier({ coarsePointer: false, reducedMotion: false, cores: 4 }).level,
    ).toBe("low");
    const calm = pickTier({
      coarsePointer: false,
      reducedMotion: true,
      cores: 8,
    });
    expect(calm.level).toBe("low");
    expect(calm.shadowMapSize).toBe(2048);
    expect(calm.maxDpr).toBe(1.5);
    expect(calm.sparkles).toBe(false);
    expect(calm.sway).toBe(false);
  });
});
