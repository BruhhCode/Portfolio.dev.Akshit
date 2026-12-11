/*
 * Rules for the Lab's Mini Blocks game. Pure functions over a logical board — the single
 * source of truth — so the rules can be unit-tested without any rendering.
 */

export const SIZE = 8;
export type Cell = number; // 0 = empty, otherwise a colour index
export type Shape = [number, number][]; // [row, col] offsets
export type Piece = { id: number; shape: Shape; color: number };

export const SHAPES: Shape[] = [
  [[0, 0]],
  [[0, 0], [0, 1]],
  [[0, 0], [1, 0]],
  [[0, 0], [0, 1], [0, 2]],
  [[0, 0], [1, 0], [2, 0]],
  [[0, 0], [0, 1], [1, 0], [1, 1]],
  [[0, 0], [0, 1], [0, 2], [1, 1]],
  [[0, 0], [1, 0], [2, 0], [2, 1]],
  [[0, 1], [1, 1], [2, 1], [2, 0]],
  [[0, 0], [0, 1], [1, 1], [1, 2]],
  [[0, 0], [0, 1], [0, 2], [0, 3]],
  [[0, 0], [1, 0], [1, 1]],
];

export const MAX_MULTIPLIER = 5;

export const emptyBoard = (): Cell[] => Array.from({ length: SIZE * SIZE }, () => 0);

export function fits(board: Cell[], shape: Shape, r: number, c: number) {
  return shape.every(([dr, dc]) => {
    const rr = r + dr;
    const cc = c + dc;
    return rr >= 0 && rr < SIZE && cc >= 0 && cc < SIZE && board[rr * SIZE + cc] === 0;
  });
}

export function canPlaceAnywhere(board: Cell[], shape: Shape) {
  for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) if (fits(board, shape, r, c)) return true;
  return false;
}

/** Places a piece (caller must check `fits` first) and clears any full rows and columns. */
export function place(board: Cell[], piece: Pick<Piece, "shape" | "color">, r: number, c: number) {
  const next = [...board];
  for (const [dr, dc] of piece.shape) next[(r + dr) * SIZE + (c + dc)] = piece.color;
  const rows: number[] = [];
  const cols: number[] = [];
  for (let i = 0; i < SIZE; i++) {
    let rowFull = true;
    let colFull = true;
    for (let j = 0; j < SIZE; j++) {
      if (!next[i * SIZE + j]) rowFull = false;
      if (!next[j * SIZE + i]) colFull = false;
    }
    if (rowFull) rows.push(i);
    if (colFull) cols.push(i);
  }
  const cleared = new Set<number>();
  for (const i of rows) for (let j = 0; j < SIZE; j++) cleared.add(i * SIZE + j);
  for (const i of cols) for (let j = 0; j < SIZE; j++) cleared.add(j * SIZE + i);
  for (const idx of cleared) next[idx] = 0;
  return { board: next, lines: rows.length + cols.length, cleared };
}

/**
 * Scoring: 1 point per block placed; each cleared line is worth 10 × the streak multiplier
 * (capped at ×5); clearing several lines at once adds a 5-point combo bonus per line.
 * A move that clears nothing resets the streak.
 */
export function scoreMove(blocks: number, lines: number, prevStreak: number) {
  const streak = lines ? prevStreak + 1 : 0;
  const multiplier = Math.min(Math.max(streak, 1), MAX_MULTIPLIER);
  const points = blocks + lines * 10 * multiplier + (lines > 1 ? lines * 5 : 0);
  return { streak, multiplier, points };
}
