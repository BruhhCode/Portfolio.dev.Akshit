import { describe, expect, it } from "vitest";
import { birdShouldFlee, butterflyPath } from "@/utils/critters";

describe("critters", () => {
  it("birds flee within two tiles", () => {
    const bird = { x: 10, y: 10 };
    expect(birdShouldFlee(bird, { x: 12, y: 12 })).toBe(true);
    expect(birdShouldFlee(bird, { x: 10, y: 8 })).toBe(true);
    expect(birdShouldFlee(bird, { x: 13, y: 10 })).toBe(false);
    expect(birdShouldFlee(bird, { x: 10, y: 15 })).toBe(false);
  });

  it("butterflies stay near their flowers", () => {
    const home = { x: 7, y: 19 };
    for (let t = 0; t < 30; t += 0.13) {
      const p = butterflyPath(t, 2.7, home);
      expect(Math.hypot(p.x - home.x, p.z - home.y)).toBeLessThanOrEqual(0.8);
      expect(p.y).toBeGreaterThan(0.15);
      expect(p.y).toBeLessThan(0.7);
    }
  });
});
