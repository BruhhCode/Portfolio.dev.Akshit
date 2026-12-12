import { describe, expect, it } from "vitest";
import { BUILDINGS } from "@/data/worldData";
import { facade } from "@/components/canvas/buildingLayout";

describe("building facades", () => {
  it("every building has a label and its door on its front wall", () => {
    for (const b of BUILDINGS) {
      expect(b.label, b.id).not.toBe("");
      expect(b.door.y, b.id).toBe(b.y + b.d - 1);
      expect(b.door.x).toBeGreaterThanOrEqual(b.x);
      expect(b.door.x).toBeLessThan(b.x + b.w);
    }
  });

  it("windows sit on the wall, clear of the door, with a second row only on tall buildings", () => {
    for (const b of BUILDINGS) {
      const f = facade(b);
      const doorL = f.door.x - f.door.w / 2;
      const doorR = f.door.x + f.door.w / 2;
      for (const w of f.windows) {
        expect(w.x - w.w / 2, b.id).toBeGreaterThanOrEqual(b.x - 0.5);
        expect(w.x + w.w / 2, b.id).toBeLessThanOrEqual(b.x + b.w - 0.5);
        expect(w.y + w.h / 2, b.id).toBeLessThan(b.h);
        const overlapsDoor = w.x + w.w / 2 > doorL && w.x - w.w / 2 < doorR;
        if (overlapsDoor) expect(w.y - w.h / 2, b.id).toBeGreaterThan(f.door.h);
      }
      const rows = new Set(f.windows.map((w) => w.y.toFixed(2))).size;
      expect(rows, b.id).toBe(b.h >= 2.5 ? 2 : 1);
      expect(f.board.y - f.board.h / 2, b.id).toBeGreaterThanOrEqual(f.door.h);
      expect(f.board.y + f.board.h / 2, b.id).toBeLessThanOrEqual(b.h);
    }
  });
});

describe("chimney", () => {
  it("chimney smoke starts on top of the house chimney", async () => {
    const { chimneyTop } = await import("@/components/canvas/buildingLayout");
    const { BUILDINGS } = await import("@/data/worldData");
    const house = BUILDINGS.find((b) => b.id === "house")!;
    const top = chimneyTop(house);
    expect(top.x).toBeCloseTo(4.5);
    expect(top.z).toBeCloseTo(3.424);
    expect(top.y).toBeCloseTo(3.0625);
  });
});
