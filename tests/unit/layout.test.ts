import { MAP_H, MAP_W } from "@/data/worldData";
import { describe, expect, it } from "vitest";
import { TILE_ROWS } from "@/data/worldData";
import { propLayout, tilesWhere } from "@/components/canvas/layout";

const count = (c: string) => TILE_ROWS.join("").split(c).length - 1;

describe("prop layout", () => {
  it("prop layout matches the map", () => {
    const l = propLayout();
    expect(l.trees.length).toBe(count("T"));
    expect(l.fences.length).toBe(count("f"));
    expect(l.water.length).toBe(count("~") + count("k"));
    expect(l.paths.length).toBe(count("="));
    expect(l.flowers.length).toBe(count(","));
    expect(tilesWhere("s").length).toBe(count("s"));
    expect(propLayout()).toEqual(l);
  });

  it("puts a ring of border trees outside the map, so the edge never shows", () => {
    const l = propLayout();
    expect(l.border.length).toBeGreaterThan(0);
    for (const t of l.border) {
      const outside = t.at.x < 0 || t.at.y < 0 || t.at.x >= MAP_W || t.at.y >= MAP_H;
      expect(outside).toBe(true);
    }
  });

  it("joins fence pickets to their fence neighbours", () => {
    const l = propLayout();
    const run = l.fences.find((f) => f.at.x === 18 && f.at.y === 14)!;
    expect(run.east && run.west).toBe(true);
  });
});

describe("scattered decor", () => {
  it("layout scatters lilies on water and tufts on grass only", () => {
    const l = propLayout();
    expect(l.lilies.length).toBeGreaterThan(2);
    expect(l.tufts.length).toBeGreaterThan(20);
    for (const p of l.lilies) expect(TILE_ROWS[p.y][p.x]).toBe("~");
    for (const p of l.tufts)
      expect(".,".includes(TILE_ROWS[p.y][p.x])).toBe(true);
    expect(l.water.length).toBe(count("~") + count("k"));
    expect(l.lamps.length).toBe(count("l"));
    expect(l.dock.length).toBe(count("k"));
  });
});
