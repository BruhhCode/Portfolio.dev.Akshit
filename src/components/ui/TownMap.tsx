"use client";

import { useEffect, useRef } from "react";
import { useGameStore } from "@/store/useGameStore";
import { MAP_H, MAP_W, areaAt, type Section } from "@/data/worldData";
import { drawTownMap } from "@/utils/drawTownMap";
import { placeName, returnTo } from "@/data/interiors";

const PX = 18;

/** Places on the Town Map you can travel to, with the section each holds. */
const PLACES: { id: Section; place: string; what: string }[] = [
  { id: "about", place: "Home", what: "About Akshit" },
  { id: "lab", place: "Dev Lab", what: "Work in progress" },
  { id: "projects", place: "Project Gym", what: "Projects" },
  { id: "skills", place: "Tech Mart", what: "Skills" },
  { id: "contact", place: "Post Office", what: "Contact" },
];

/** The Town Map window: the whole town, where you are, and one-click travel to every landmark. */
export function TownMap() {
  const ref = useRef<HTMLCanvasElement>(null);
  const travel = useGameStore((s) => s.travel);
  const place = useGameStore((s) => s.place);
  const townPos = useGameStore((s) => s.pos);
  // Inside a building or the cave, you are where you would come out.
  const pos = place === "town" ? townPos : returnTo(place).at;
  const where = place === "town" ? areaAt(pos) : placeName(place);

  useEffect(() => {
    const g = ref.current?.getContext("2d");
    if (!g) return;
    drawTownMap(g, PX);
    g.fillStyle = "#ffffff";
    g.beginPath();
    g.arc(pos.x * PX + PX / 2, pos.y * PX + PX / 2, PX * 0.55, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#c4392e";
    g.beginPath();
    g.arc(pos.x * PX + PX / 2, pos.y * PX + PX / 2, PX * 0.38, 0, Math.PI * 2);
    g.fill();
  }, [pos]);

  return (
    <div className="grid gap-6 md:grid-cols-[auto_1fr] md:items-start">
      <figure className="mx-auto">
        <canvas
          ref={ref}
          width={MAP_W * PX}
          height={MAP_H * PX}
          style={{ imageRendering: "pixelated" }}
          className="w-full max-w-[432px] rounded-md border-4 border-ink"
          role="img"
          aria-label={`Map of Dev Town. You are in ${where}.`}
        />
        <figcaption className="mt-2 text-sm text-muted">
          You are in {where} (the red dot).
        </figcaption>
      </figure>
      <div>
        <p className="mb-4 text-ink">Pick a place to travel there.</p>
        <ul className="grid gap-2">
          {PLACES.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                onClick={() => travel(p.id)}
                className="flex w-full items-baseline justify-between gap-3 rounded-md border-2 border-ink bg-white px-4 py-2.5 text-left hover:bg-[#fbe9e7] focus-visible:bg-[#fbe9e7]"
              >
                <span className="font-pixel text-lg text-ink">{p.place}</span>
                <span className="text-sm text-muted">{p.what}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
