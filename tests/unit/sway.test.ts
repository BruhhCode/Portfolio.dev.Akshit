import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { SWAY_MAX, swayMatrix, swayTilt } from "@/components/canvas/sway";

describe("tree sway", () => {
  it("tilts gently, never past SWAY_MAX, and changes over time", () => {
    const seen = new Set<string>();
    for (let t = 0; t < 20; t += 0.37) {
      const { x, z } = swayTilt(t, 1.3);
      expect(Math.abs(x)).toBeLessThanOrEqual(SWAY_MAX);
      expect(Math.abs(z)).toBeLessThanOrEqual(SWAY_MAX);
      seen.add(x.toFixed(3));
    }
    expect(seen.size).toBeGreaterThan(10);
    expect(SWAY_MAX).toBeLessThanOrEqual(0.05);
  });

  it("bends about the trunk base: the base stays put, the crown moves a little", () => {
    const base = new THREE.Matrix4().makeTranslation(5, 1.2, 7);
    const out = new THREE.Matrix4();
    swayMatrix(base, 5, 7, { x: SWAY_MAX, z: -SWAY_MAX }, out);
    const crown = new THREE.Vector3().applyMatrix4(out);
    const still = new THREE.Vector3().applyMatrix4(base);
    const moved = crown.distanceTo(still);
    expect(moved).toBeGreaterThan(0.01);
    expect(moved).toBeLessThan(0.1);
    const foot = new THREE.Matrix4().makeTranslation(5, 0, 7);
    swayMatrix(foot, 5, 7, { x: SWAY_MAX, z: SWAY_MAX }, out);
    expect(
      new THREE.Vector3()
        .applyMatrix4(out)
        .distanceTo(new THREE.Vector3(5, 0, 7)),
    ).toBeLessThan(1e-9);
  });
});
