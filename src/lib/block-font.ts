/**
 * 5×7 block font for the hero wall. Each glyph is 7 rows of 5 cells ("#" = block).
 * Only the characters the hero words use are defined.
 */
const GLYPHS: Record<string, string[]> = {
  A: [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  B: ["####.", "#...#", "#...#", "####.", "#...#", "#...#", "####."],
  C: [".####", "#....", "#....", "#....", "#....", "#....", ".####"],
  D: ["####.", "#...#", "#...#", "#...#", "#...#", "#...#", "####."],
  E: ["#####", "#....", "#....", "####.", "#....", "#....", "#####"],
  H: ["#...#", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  I: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "#####"],
  K: ["#...#", "#..#.", "#.#..", "##...", "#.#..", "#..#.", "#...#"],
  L: ["#....", "#....", "#....", "#....", "#....", "#....", "#####"],
  O: [".###.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  S: [".####", "#....", "#....", ".###.", "....#", "....#", "####."],
  T: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."],
  U: ["#...#", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  W: ["#...#", "#...#", "#...#", "#.#.#", "#.#.#", "##.##", "#...#"],
  "+": [".....", "..#..", "..#..", "#####", "..#..", "..#..", "....."],
};

export const GLYPH_ROWS = 7;
const GLYPH_COLS = 5;
const SPACE_COLS = 3;

export type Cell = { col: number; row: number; letter: number };

/** Block cells for a word, laid out left to right with one empty column between letters. */
export function layoutWord(word: string): { cells: Cell[]; cols: number } {
  const cells: Cell[] = [];
  let x = 0;
  let letter = 0;
  [...word.toUpperCase()].forEach((ch, i) => {
    if (i > 0) x += 1;
    if (ch === " ") {
      x += SPACE_COLS;
      return;
    }
    const glyph = GLYPHS[ch];
    if (!glyph) throw new Error(`block-font: no glyph for "${ch}"`);
    glyph.forEach((line, row) => {
      [...line].forEach((c, col) => {
        if (c === "#") cells.push({ col: x + col, row, letter });
      });
    });
    x += GLYPH_COLS;
    letter += 1;
  });
  return { cells, cols: x };
}
