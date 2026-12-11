"use client";

import { RotateCcw, Trophy } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import {
  SHAPES,
  SIZE,
  canPlaceAnywhere,
  emptyBoard,
  fits,
  place,
  scoreMove,
  type Cell,
  type Piece,
} from "@/lib/mini-blocks";

/*
 * A tiny browser take on BLOCKLY's core loop. As in the real game, a logical board is the
 * single source of truth: rendering only reads it, and placement rules never look at the DOM.
 */

const COLORS = ["", "bg-accent", "bg-ai-assisted", "bg-human", "bg-ai-generated", "bg-text-strong/85"];

let nextId = 1;
function randomPiece(): Piece {
  return {
    id: nextId++,
    shape: SHAPES[Math.floor(Math.random() * SHAPES.length)],
    color: 1 + Math.floor(Math.random() * (COLORS.length - 1)),
  };
}
// Fixed opening tray so the server render and first client render match (no Math.random at render time).
const startTray = (): Piece[] => [
  { id: nextId++, shape: SHAPES[5], color: 1 },
  { id: nextId++, shape: SHAPES[6], color: 2 },
  { id: nextId++, shape: SHAPES[3], color: 3 },
];

export function MiniBlocks() {
  const [board, setBoard] = useState<Cell[]>(emptyBoard);
  const [tray, setTray] = useState<(Piece | null)[]>(startTray);
  const [selected, setSelected] = useState<number | null>(0);
  const [hover, setHover] = useState<[number, number] | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState(0);
  const [flash, setFlash] = useState<Set<number>>(new Set());
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    // Hydrate the saved best score after mount (localStorage isn't available on the server).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setBest(Number(localStorage.getItem("mini-blocks-best") ?? 0));
  }, []);

  const piece = selected !== null ? tray[selected] : null;
  const gameOver = useMemo(
    () => tray.every((p) => !p || !canPlaceAnywhere(board, p.shape)) && tray.some(Boolean),
    [tray, board],
  );

  const preview = useMemo(() => {
    if (!piece || !hover) return null;
    const ok = fits(board, piece.shape, hover[0], hover[1]);
    const cells = new Set(
      piece.shape
        .map(([dr, dc]) => [hover[0] + dr, hover[1] + dc])
        .filter(([r, c]) => r < SIZE && c < SIZE)
        .map(([r, c]) => r * SIZE + c),
    );
    return { ok, cells };
  }, [piece, hover, board]);

  const tryPlace = useCallback(
    (r: number, c: number) => {
      if (!piece || selected === null || !fits(board, piece.shape, r, c)) return;
      const res = place(board, piece, r, c);
      const { streak: newStreak, multiplier: mult, points } = scoreMove(piece.shape.length, res.lines, streak);
      const newScore = score + points;
      setBoard(res.board);
      setScore(newScore);
      setStreak(newStreak);
      if (res.lines) {
        setFlash(res.cleared);
        setTimeout(() => setFlash(new Set()), 350);
        setToast(res.lines > 1 ? `Combo ×${res.lines}!` : newStreak > 1 ? `Streak ×${mult}` : "Clear!");
        setTimeout(() => setToast(null), 900);
      }
      if (newScore > best) {
        setBest(newScore);
        localStorage.setItem("mini-blocks-best", String(newScore));
      }
      const nextTray = tray.map((p, i) => (i === selected ? null : p));
      const refreshed = nextTray.every((p) => !p) ? [randomPiece(), randomPiece(), randomPiece()] : nextTray;
      setTray(refreshed);
      const nextSel = refreshed.findIndex(Boolean);
      setSelected(nextSel === -1 ? null : nextSel);
      setHover(null);
    },
    [piece, selected, board, streak, score, best, tray],
  );

  function reset() {
    setBoard(emptyBoard());
    setTray([randomPiece(), randomPiece(), randomPiece()]);
    setSelected(0);
    setScore(0);
    setStreak(0);
  }

  return (
    <div className="mx-auto w-full max-w-[460px]">
      <div className="mb-4 flex items-end justify-between">
        <div>
          <p className="eyebrow">Score</p>
          <p className="font-display text-3xl font-bold [font-stretch:110%] text-text-strong tabular-nums" aria-live="polite">
            {score}
          </p>
        </div>
        <div className="text-right">
          <p className="eyebrow flex items-center justify-end gap-1">
            <Trophy className="size-3 text-accent" /> Best
          </p>
          <p className="font-display text-xl font-bold text-muted [font-stretch:110%] tabular-nums">{best}</p>
        </div>
      </div>

      <div className="relative">
        <div
          role="group"
          aria-label="Puzzle board, 8 by 8. Choose a cell to place the selected piece with its top-left block there."
          className="grid grid-cols-8 gap-1 rounded-[var(--radius-lg)] border border-border bg-surface-1 p-2"
          onPointerLeave={() => setHover(null)}
        >
          {board.map((cell, idx) => {
            const r = Math.floor(idx / SIZE);
            const c = idx % SIZE;
            const inPreview = preview?.cells.has(idx);
            return (
              <button
                key={idx}
                type="button"
                aria-label={`Row ${r + 1}, column ${c + 1}${cell ? ", filled" : ""}`}
                onPointerEnter={() => setHover([r, c])}
                onFocus={() => setHover([r, c])}
                onClick={() => tryPlace(r, c)}
                className={cn(
                  "aspect-square rounded-[5px] transition-[background,transform] duration-150",
                  cell ? COLORS[cell] : "bg-surface-2",
                  cell && "shadow-[inset_0_-3px_0_oklch(0_0_0/0.2),inset_0_1px_0_oklch(1_0_0/0.25)]",
                  inPreview && !cell && (preview!.ok ? cn(COLORS[piece!.color], "opacity-50") : "bg-danger/40"),
                  flash.has(idx) && "scale-75 bg-text-strong",
                )}
              />
            );
          })}
        </div>

        <AnimatePresence>
          {toast && (
            <motion.p
              key={toast}
              initial={{ opacity: 0, scale: 0.8, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 text-center text-4xl font-semibold tracking-tight text-accent drop-shadow-[0_4px_20px_rgb(0_0_0/0.5)]"
            >
              {toast}
            </motion.p>
          )}
        </AnimatePresence>

        {gameOver && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 rounded-[var(--radius-lg)] bg-bg/85 backdrop-blur-sm">
            <p className="text-2xl font-semibold">No moves left</p>
            <p className="text-muted">
              Final score <span className="font-mono text-text-strong">{score}</span>
            </p>
            <button
              type="button"
              onClick={reset}
              className="inline-flex h-11 items-center gap-2 rounded-[var(--radius-md)] bg-accent px-5 font-medium text-accent-fg"
            >
              <RotateCcw className="size-4" /> Play again
            </button>
          </div>
        )}
      </div>

      <div className="mt-4 grid grid-cols-3 gap-3" role="radiogroup" aria-label="Pieces">
        {tray.map((p, i) => (
          <button
            key={p?.id ?? `empty-${i}`}
            type="button"
            role="radio"
            aria-checked={selected === i}
            aria-label={p ? `Piece ${i + 1}, ${p.shape.length} blocks` : "Used"}
            disabled={!p}
            onClick={() => setSelected(i)}
            className={cn(
              "flex aspect-[4/3] items-center justify-center rounded-[var(--radius-md)] border transition-colors",
              selected === i ? "border-accent bg-accent-soft" : "border-border bg-surface-1 hover:border-border-strong",
              p && !canPlaceAnywhere(board, p.shape) && "opacity-40",
            )}
          >
            {p && <PieceView piece={p} />}
          </button>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between text-xs text-muted">
        <span>Pick a piece, then tap the board. Clear rows & columns.</span>
        <button type="button" onClick={reset} className="inline-flex items-center gap-1 hover:text-text-strong">
          <RotateCcw className="size-3" /> Restart
        </button>
      </div>
    </div>
  );
}

function PieceView({ piece }: { piece: Piece }) {
  const rows = Math.max(...piece.shape.map(([r]) => r)) + 1;
  const cols = Math.max(...piece.shape.map(([, c]) => c)) + 1;
  const set = new Set(piece.shape.map(([r, c]) => `${r}-${c}`));
  return (
    <div className="grid gap-0.5" style={{ gridTemplateColumns: `repeat(${cols}, 14px)` }} aria-hidden>
      {Array.from({ length: rows * cols }, (_, i) => {
        const r = Math.floor(i / cols);
        const c = i % cols;
        return (
          <span
            key={i}
            className={cn("size-3.5 rounded-[3px]", set.has(`${r}-${c}`) ? COLORS[piece.color] : "bg-transparent")}
          />
        );
      })}
    </div>
  );
}
