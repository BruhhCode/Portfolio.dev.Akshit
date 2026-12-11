import { describe, expect, it } from "vitest";
import {
  MAX_MULTIPLIER,
  SHAPES,
  SIZE,
  canPlaceAnywhere,
  emptyBoard,
  fits,
  place,
  scoreMove,
} from "@/lib/mini-blocks";

const line4: [number, number][] = [[0, 0], [0, 1], [0, 2], [0, 3]];

describe("fits", () => {
  it("accepts a piece on an empty board", () => {
    expect(fits(emptyBoard(), SHAPES[5], 0, 0)).toBe(true);
  });
  it("rejects pieces that leave the board", () => {
    expect(fits(emptyBoard(), line4, 0, SIZE - 3)).toBe(false);
    expect(fits(emptyBoard(), [[0, 0]], -1, 0)).toBe(false);
    expect(fits(emptyBoard(), [[0, 0], [1, 0]], SIZE - 1, 0)).toBe(false);
  });
  it("rejects overlap with filled cells", () => {
    const b = emptyBoard();
    b[0] = 1;
    expect(fits(b, [[0, 0]], 0, 0)).toBe(false);
    expect(fits(b, [[0, 0]], 0, 1)).toBe(true);
  });
});

describe("place", () => {
  it("writes the piece colour without touching other cells", () => {
    const { board, lines } = place(emptyBoard(), { shape: SHAPES[5], color: 3 }, 2, 2);
    expect(lines).toBe(0);
    expect(board.filter(Boolean)).toHaveLength(4);
    expect(board[2 * SIZE + 2]).toBe(3);
    expect(board[3 * SIZE + 3]).toBe(3);
  });
  it("does not mutate the input board", () => {
    const before = emptyBoard();
    place(before, { shape: [[0, 0]], color: 1 }, 0, 0);
    expect(before.every((c) => c === 0)).toBe(true);
  });
  it("clears a completed row", () => {
    const b = emptyBoard();
    for (let c = 0; c < 4; c++) b[c] = 2;
    const res = place(b, { shape: line4, color: 1 }, 0, 4);
    expect(res.lines).toBe(1);
    expect(res.board.slice(0, SIZE).every((c) => c === 0)).toBe(true);
    expect(res.cleared.size).toBe(SIZE);
  });
  it("clears a row and a column together and counts both", () => {
    const b = emptyBoard();
    for (let c = 1; c < SIZE; c++) b[c] = 2; // row 0 missing col 0
    for (let r = 1; r < SIZE; r++) b[r * SIZE] = 2; // col 0 missing row 0
    const res = place(b, { shape: [[0, 0]], color: 1 }, 0, 0);
    expect(res.lines).toBe(2);
    expect(res.cleared.size).toBe(SIZE * 2 - 1);
    expect(res.board.every((c) => c === 0)).toBe(true);
  });
});

describe("canPlaceAnywhere", () => {
  it("is false when the board is full", () => {
    expect(canPlaceAnywhere(Array(SIZE * SIZE).fill(1), [[0, 0]])).toBe(false);
  });
  it("is true when a single gap fits a single block", () => {
    const b = Array(SIZE * SIZE).fill(1);
    b[27] = 0;
    expect(canPlaceAnywhere(b, [[0, 0]])).toBe(true);
    expect(canPlaceAnywhere(b, [[0, 0], [0, 1]])).toBe(false);
  });
});

describe("scoreMove", () => {
  it("gives one point per block and resets the streak on no clear", () => {
    expect(scoreMove(4, 0, 3)).toEqual({ streak: 0, multiplier: 1, points: 4 });
  });
  it("scores a single clear at ×1", () => {
    expect(scoreMove(4, 1, 0)).toEqual({ streak: 1, multiplier: 1, points: 14 });
  });
  it("adds a combo bonus for multiple lines", () => {
    expect(scoreMove(1, 2, 0).points).toBe(1 + 2 * 10 + 2 * 5);
  });
  it("caps the streak multiplier", () => {
    expect(scoreMove(1, 1, 20).multiplier).toBe(MAX_MULTIPLIER);
  });
});
