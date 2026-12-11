"use client";

import { useEffect, useRef } from "react";
import { GLYPH_ROWS, layoutWord } from "@/lib/block-font";

/** Words the wall cycles through on click: "Akshit builds with AI + code". */
export const WALL_WORDS = ["AKSHIT", "BUILDS", "WITH AI", "+ CODE"] as const;

const COLORS = ["#ff77b7", "#ffd448", "#4fe0b0", "#f4f3fb"];
const MAX_COLS = Math.max(...WALL_WORDS.map((w) => layoutWord(w).cols));
/** Empty rows above and below the letters, so bounces and pushes have room. */
const PAD_ROWS = 1.5;
export const WALL_ASPECT = `${MAX_COLS} / ${GLYPH_ROWS + PAD_ROWS * 2}`;

type Block = {
  hx: number; // home position, in cell units
  hy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  vr: number;
  color: string;
  delay: number; // frames before it starts falling
  alpha: number;
  dying: boolean;
  hxOffset?: number; // x offset of the word the block belonged to when it burst
};

function buildBlocks(word: string, drop: boolean): Block[] {
  const { cells } = layoutWord(word);
  return cells.map((c) => {
    const hx = c.col;
    const hy = c.row + PAD_ROWS;
    return {
      hx,
      hy,
      x: hx,
      y: drop ? hy - GLYPH_ROWS - PAD_ROWS * 2 - 2 - Math.random() * 3 : hy,
      vx: 0,
      vy: 0,
      r: drop ? (Math.random() - 0.5) * 0.6 : 0,
      vr: 0,
      color: COLORS[c.letter % COLORS.length],
      delay: drop ? c.col * 1.1 + (GLYPH_ROWS - c.row) * 0.6 : 0,
      alpha: 1,
      dying: false,
    };
  });
}

/**
 * The hero's one big motion moment: the visitor's view of "building", made of game blocks.
 * Blocks drop into a word, dodge the pointer, and burst and rebuild into the next word on click.
 */
export function BlockWall({ onWordChange }: { onWordChange?: (word: string) => void }) {
  const wrapRef = useRef<HTMLButtonElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const api = useRef<{ next: (px?: number, py?: number) => void } | null>(null);

  useEffect(() => {
    const wrap = wrapRef.current!;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

    let wordIndex = 0;
    let blocks = buildBlocks(WALL_WORDS[0], !reduce);
    let cell = 10;
    let offsetX = 0;
    let dpr = 1;
    let raf = 0;
    // The canvas overhangs the wall so bursting blocks fly across the panel instead of being
    // clipped at the wall's edges. The hero panel's overflow-hidden is the real clip.
    let bleedX = 0;
    let bleedY = 0;
    let visible = true;
    const pointer = { x: -999, y: -999, active: false };

    function resize() {
      const rect = wrap.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cell = rect.width / MAX_COLS;
      bleedX = cell * 6;
      bleedY = cell * 10;
      const w = rect.width + bleedX * 2;
      const h = rect.height + bleedY * 2;
      canvas.style.left = `${-bleedX}px`;
      canvas.style.top = `${-bleedY}px`;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      wake();
    }

    function wordOffset() {
      // Centre narrower words within the widest word's columns.
      const cols = layoutWord(WALL_WORDS[wordIndex]).cols;
      return ((MAX_COLS - cols) / 2) * cell;
    }

    function step() {
      let moving = false;
      const R = 3.2; // pointer radius, in cells
      for (const b of blocks) {
        if (b.dying) {
          b.vy += 0.035;
          b.x += b.vx;
          b.y += b.vy;
          b.r += b.vr;
          b.alpha -= 0.012;
          moving = true;
          continue;
        }
        if (b.delay > 0) {
          b.delay -= 1;
          moving = true;
          continue;
        }
        // Spring toward home: stiff enough to snap in, loose enough to bounce once.
        b.vx += (b.hx - b.x) * 0.075 - b.vx * 0.2;
        b.vy += (b.hy - b.y) * 0.075 - b.vy * 0.2;
        b.vr += -b.r * 0.08 - b.vr * 0.2;
        if (pointer.active) {
          const dx = b.x + 0.5 - pointer.x;
          const dy = b.y + 0.5 - pointer.y;
          const d = Math.hypot(dx, dy);
          if (d < R && d > 0.001) {
            const f = (1 - d / R) * 0.55;
            b.vx += (dx / d) * f;
            b.vy += (dy / d) * f;
            b.vr += (dx / d) * f * 0.06;
          }
        }
        b.x += b.vx;
        b.y += b.vy;
        b.r += b.vr;
        if (
          Math.abs(b.vx) + Math.abs(b.vy) > 0.002 ||
          Math.abs(b.x - b.hx) + Math.abs(b.y - b.hy) > 0.004 ||
          Math.abs(b.r) > 0.002
        ) {
          moving = true;
        }
      }
      blocks = blocks.filter((b) => !b.dying || (b.alpha > 0 && b.y < GLYPH_ROWS + PAD_ROWS * 2 + 14));
      return moving || pointer.active;
    }

    function draw() {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(dpr, 0, 0, dpr, bleedX * dpr, bleedY * dpr);
      const size = cell * 0.9;
      const radius = cell * 0.16;
      for (const b of blocks) {
        if (b.alpha <= 0) continue;
        const ox = b.dying ? b.hxOffset ?? offsetX : offsetX;
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, b.alpha));
        ctx.translate(ox + b.x * cell + cell / 2, b.y * cell + cell / 2);
        ctx.rotate(b.r);
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.roundRect(-size / 2, -size / 2, size, size, radius);
        ctx.fill();
        // Bevel: light top edge, shaded bottom edge — reads as a game piece, not a pixel.
        ctx.fillStyle = "rgb(255 255 255 / 0.38)";
        ctx.beginPath();
        ctx.roundRect(-size / 2, -size / 2, size, size * 0.2, [radius, radius, 0, 0]);
        ctx.fill();
        ctx.fillStyle = "rgb(23 21 63 / 0.22)";
        ctx.beginPath();
        ctx.roundRect(-size / 2, size / 2 - size * 0.16, size, size * 0.16, [0, 0, radius, radius]);
        ctx.fill();
        ctx.restore();
      }
    }

    function frame() {
      const moving = step();
      draw();
      raf = moving && visible ? requestAnimationFrame(frame) : 0;
    }

    function wake() {
      offsetX = wordOffset();
      if (reduce) {
        draw();
        return;
      }
      if (!raf && visible) raf = requestAnimationFrame(frame);
    }

    function next(px?: number, py?: number) {
      const cx = px ?? (MAX_COLS / 2) * cell;
      const cy = py ?? ((GLYPH_ROWS + PAD_ROWS * 2) / 2) * cell;
      wordIndex = (wordIndex + 1) % WALL_WORDS.length;
      onWordChange?.(WALL_WORDS[wordIndex]);
      if (reduce) {
        blocks = buildBlocks(WALL_WORDS[wordIndex], false);
        wake();
        return;
      }
      const oldOffset = offsetX;
      for (const b of blocks) {
        if (b.dying) continue;
        b.dying = true;
        b.hxOffset = oldOffset;
        const dx = oldOffset + (b.x + 0.5) * cell - cx;
        const dy = (b.y + 0.5) * cell - cy;
        const d = Math.hypot(dx, dy) || 1;
        const burst = 0.35 + Math.random() * 0.35;
        b.vx = (dx / d) * burst + (Math.random() - 0.5) * 0.2;
        b.vy = (dy / d) * burst - 0.35 - Math.random() * 0.3;
        b.vr = (Math.random() - 0.5) * 0.3;
      }
      blocks = blocks.concat(
        buildBlocks(WALL_WORDS[wordIndex], true).map((b) => ({ ...b, delay: b.delay + 14 })),
      );
      wake();
    }
    api.current = { next };

    function toLocal(e: PointerEvent) {
      const rect = wrap.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    }
    function onMove(e: PointerEvent) {
      if (e.pointerType === "touch") return; // touch: tap to rebuild, no hover push
      const p = toLocal(e);
      pointer.x = (p.x - offsetX) / cell;
      pointer.y = p.y / cell;
      pointer.active = true;
      wake();
    }
    function onLeave() {
      pointer.active = false;
      wake();
    }

    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) wake();
    });
    io.observe(wrap);
    wrap.addEventListener("pointermove", onMove);
    wrap.addEventListener("pointerleave", onLeave);
    resize();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      wrap.removeEventListener("pointermove", onMove);
      wrap.removeEventListener("pointerleave", onLeave);
      api.current = null;
    };
  }, [onWordChange]);

  return (
    <button
      ref={wrapRef}
      type="button"
      aria-label="Rebuild the block wall into the next word"
      onClick={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        // Keyboard clicks report 0,0: burst from the centre instead.
        const fromPointer = e.detail > 0;
        api.current?.next(
          fromPointer ? e.clientX - rect.left : undefined,
          fromPointer ? e.clientY - rect.top : undefined,
        );
      }}
      className="relative block w-full cursor-pointer touch-manipulation rounded-[var(--radius-md)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-butter"
      style={{ aspectRatio: WALL_ASPECT }}
    >
      <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute inset-0 size-full" />
    </button>
  );
}
