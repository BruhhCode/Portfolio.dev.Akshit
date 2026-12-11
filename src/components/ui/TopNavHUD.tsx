"use client";

import type { MouseEvent } from "react";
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
    <svg
      aria-hidden
      viewBox="0 0 16 16"
      className="size-4"
      shapeRendering="crispEdges"
      fill="currentColor"
    >
      <path d="M2 6h3l4-3v10l-4-3H2z" />
      {on ? (
        <path d="M11 5h1v1h1v4h-1v1h-1v-1h1V6h-1z" />
      ) : (
        <path d="M11 6h1v1h1V6h1v1h-1v1h1v1h-1V8h-1v1h-1V8h1V7h-1z" />
      )}
    </svg>
  );
}

/** Fast travel for busy visitors: every section is one click away. */
/**
 * After a mouse or touch click, hand focus back to the page so Space talks to the town instead
 * of clicking this button again. Keyboard clicks (detail 0) keep focus where the user put it.
 */
function releaseFocus(e: MouseEvent<HTMLButtonElement>) {
  if (e.detail > 0) e.currentTarget.blur();
}

export function TopNavHUD() {
  const teleport = useGameStore((s) => s.teleport);
  const isMuted = useGameStore((s) => s.isMuted);
  const toggleMute = useGameStore((s) => s.toggleMute);

  return (
    <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-wrap items-start justify-between gap-2 p-2 sm:gap-3 sm:p-3 md:p-4">
      <div className="rpg-window pointer-events-auto px-3 py-1.5 sm:px-4 sm:py-2">
        <h1 className="font-pixel text-base leading-tight text-ink sm:text-lg md:text-xl">
          {profile.name}
        </h1>
        <p className="text-xs text-muted sm:text-sm">{profile.role}</p>
      </div>
      <nav
        aria-label="Sections"
        className="rpg-window pointer-events-auto flex w-full items-center justify-between gap-0.5 p-1 sm:w-auto sm:justify-start sm:gap-1 sm:p-1.5"
      >
        {LINKS.map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={(e) => {
              releaseFocus(e);
              teleport(id);
            }}
            className="font-pixel rounded-md px-2 py-1.5 text-sm text-ink sm:px-2.5 sm:text-base hover:bg-[#c4392e] hover:text-white focus-visible:bg-[#c4392e] focus-visible:text-white md:px-3"
          >
            {label}
          </button>
        ))}
        <button
          type="button"
          onClick={(e) => {
            releaseFocus(e);
            toggleMute();
          }}
          aria-pressed={!isMuted}
          aria-label="Audio"
          className="font-pixel flex items-center gap-1.5 rounded-md border-2 border-ink/20 px-2 py-1 text-sm text-ink sm:ml-1 sm:px-2.5 sm:text-base hover:bg-ink hover:text-white aria-pressed:bg-ink aria-pressed:text-white"
        >
          <SpeakerIcon on={!isMuted} />
          <span aria-hidden className="hidden sm:inline">
            Audio
          </span>
        </button>
      </nav>
    </header>
  );
}
