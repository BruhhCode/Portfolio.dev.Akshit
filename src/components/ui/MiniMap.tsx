"use client";

import { useEffect, useRef } from "react";
import { useGameStore } from "@/store/useGameStore";
import { MAP_H, MAP_W } from "@/data/worldData";
import { drawTownMap } from "@/utils/drawTownMap";

const PX = 6;

/** A small corner map of the town with a "you are here" dot; clicking it opens the Town Map. */
export function MiniMap() {
  const base = useRef<HTMLCanvasElement>(null);
  const dot = useRef<HTMLSpanElement>(null);
  const started = useGameStore((s) => s.started);
  const inTown = useGameStore((s) => s.place === "town");
  const openModal = useGameStore((s) => s.openModal);

  useEffect(() => {
    const g = base.current?.getContext("2d");
    if (g) drawTownMap(g, PX);
  }, [started, inTown]);

  useEffect(() => {
    const place = (p: { x: number; y: number }) => {
      const el = dot.current;
      if (el) el.style.transform = `translate(${p.x * PX}px, ${p.y * PX}px)`;
    };
    place(useGameStore.getState().pos);
    return useGameStore.subscribe((s, prev) => {
      if (s.pos !== prev.pos) place(s.pos);
    });
  }, [started, inTown]);

  if (!started || !inTown) return null;
  return (
    <button
      type="button"
      onClick={(e) => {
        if (e.detail > 0) e.currentTarget.blur();
        openModal("map");
      }}
      aria-label="Open the town map"
      className="glass absolute right-4 bottom-4 z-10 hidden rounded-xl p-1.5 md:block [@media(pointer:coarse)]:hidden"
    >
      <span className="relative block overflow-hidden rounded-md">
        <canvas
          ref={base}
          width={MAP_W * PX}
          height={MAP_H * PX}
          className="block"
          style={{ imageRendering: "pixelated" }}
        />
        <span
          ref={dot}
          aria-hidden
          className="absolute top-0 left-0 block size-1.5 transition-transform duration-150"
          style={{ width: PX, height: PX }}
        >
          <span className="block size-full scale-150 rounded-full bg-[#c4392e] ring-2 ring-white" />
        </span>
      </span>
    </button>
  );
}
