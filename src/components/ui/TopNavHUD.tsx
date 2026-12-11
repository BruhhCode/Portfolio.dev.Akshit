"use client";

import { useGameStore } from "@/store/useGameStore";
import type { Section } from "@/data/worldData";
import { profile } from "@/data/portfolio";

const LINKS: [Section, string][] = [
  ["about", "About"],
  ["projects", "Projects"],
  ["skills", "Skills"],
  ["contact", "Contact"],
];

function SpeakerIcon({ on }: { on: boolean }) {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className="size-4" shapeRendering="crispEdges" fill="currentColor">
      <path d="M2 6h3l4-3v10l-4-3H2z" />
      {on ? <path d="M11 5h1v1h1v4h-1v1h-1v-1h1V6h-1z" /> : <path d="M11 6h1v1h1V6h1v1h-1v1h1v1h-1V8h-1v1h-1V8h1V7h-1z" />}
    </svg>
  );
}

/** Fast travel for busy visitors: every section is one click away. */
export function TopNavHUD() {
  const teleport = useGameStore((s) => s.teleport);
  const audio = useGameStore((s) => s.audio);
  const toggleAudio = useGameStore((s) => s.toggleAudio);

  return (
    <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-wrap items-start justify-between gap-3 p-3 md:p-4">
      <div className="rpg-window pointer-events-auto px-4 py-2">
        <h1 className="font-pixel text-lg leading-tight text-ink md:text-xl">{profile.name}</h1>
        <p className="text-sm text-muted">{profile.role}</p>
      </div>
      <nav aria-label="Sections" className="rpg-window pointer-events-auto flex items-center gap-1 p-1.5">
        {LINKS.map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => teleport(id)}
            className="font-pixel rounded-md px-2.5 py-1.5 text-base text-ink hover:bg-[#e0473a] hover:text-white focus-visible:bg-[#e0473a] focus-visible:text-white md:px-3"
          >
            {label}
          </button>
        ))}
        <button
          type="button"
          onClick={toggleAudio}
          aria-pressed={audio}
          className="font-pixel ml-1 flex items-center gap-1.5 rounded-md border-2 border-ink/20 px-2.5 py-1 text-base text-ink hover:bg-ink hover:text-white aria-pressed:bg-ink aria-pressed:text-white"
        >
          <SpeakerIcon on={audio} />
          <span>Audio</span>
        </button>
      </nav>
    </header>
  );
}
