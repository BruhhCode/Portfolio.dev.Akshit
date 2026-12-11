import { describe, expect, it } from "vitest";
import { GLYPH_ROWS, layoutWord } from "@/lib/block-font";
import { WALL_WORDS } from "@/components/hero/block-wall";

describe("block font", () => {
  it("lays out every hero word inside the glyph rows", () => {
    for (const word of WALL_WORDS) {
      const { cells, cols } = layoutWord(word);
      expect(cells.length).toBeGreaterThan(20);
      for (const c of cells) {
        expect(c.row).toBeGreaterThanOrEqual(0);
        expect(c.row).toBeLessThan(GLYPH_ROWS);
        expect(c.col).toBeLessThan(cols);
      }
    }
  });

  it("puts one empty column between letters", () => {
    expect(layoutWord("I").cols).toBe(5);
    expect(layoutWord("II").cols).toBe(11);
    expect(layoutWord("I I").cols).toBe(5 + 1 + 3 + 1 + 5);
  });

  it("refuses characters it cannot draw", () => {
    expect(() => layoutWord("?")).toThrow();
  });
});
