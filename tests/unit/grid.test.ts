import { describe, expect, it } from "vitest";
import { ahead, inBounds, tileToWorld } from "@/utils/grid";

describe("grid", () => {
  it("steps one tile in the facing direction", () => {
    expect(ahead({ x: 3, y: 3 }, "up")).toEqual({ x: 3, y: 2 });
    expect(ahead({ x: 3, y: 3 }, "right")).toEqual({ x: 4, y: 3 });
    expect(ahead({ x: 3, y: 3 }, "down")).toEqual({ x: 3, y: 4 });
    expect(ahead({ x: 3, y: 3 }, "left")).toEqual({ x: 2, y: 3 });
  });
  it("knows the map bounds", () => {
    expect(inBounds({ x: -1, y: 0 }, 24, 24)).toBe(false);
    expect(inBounds({ x: 24, y: 0 }, 24, 24)).toBe(false);
    expect(inBounds({ x: 23, y: 23 }, 24, 24)).toBe(true);
  });
  it("maps a tile to a world position", () => {
    expect(tileToWorld({ x: 2, y: 5 })).toEqual([2, 0, 5]);
  });
});
