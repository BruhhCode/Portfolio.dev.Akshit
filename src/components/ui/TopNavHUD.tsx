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

const initials = profile.name
  .split(" ")
  .map((w) => w[0])
  .join("");

export function TopNavHUD() {
  const teleport = useGameStore((s) => s.teleport);
  const isMuted = useGameStore((s) => s.isMuted);
  const toggleMute = useGameStore((s) => s.toggleMute);
  const openModal = useGameStore((s) => s.openModal);
  const openJournal = useGameStore((s) => s.openJournal);

  return (
    <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-wrap items-start justify-between gap-2 p-2 sm:gap-3 sm:p-3 md:p-4">
      <div className="glass pointer-events-auto flex items-center gap-2.5 rounded-2xl py-1.5 pr-4 pl-1.5 sm:gap-3 sm:py-2 sm:pl-2">
        <span
          aria-hidden
          className="hex font-pixel grid size-9 shrink-0 place-items-center bg-[#c4392e] text-sm text-white sm:size-11 sm:text-base"
        >
          {initials}
        </span>
        <div>
          <h1 className="font-pixel text-base leading-tight text-ink sm:text-lg md:text-xl">
            {profile.name}
          </h1>
          <p className="text-xs text-muted sm:text-sm">{profile.role}</p>
        </div>
      </div>
      <nav
        aria-label="Sections"
        className="glass pointer-events-auto flex w-full items-center justify-between gap-0.5 rounded-full p-1 sm:w-auto sm:justify-start sm:gap-1 sm:p-1.5"
      >
        {LINKS.map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={(e) => {
              releaseFocus(e);
              teleport(id);
            }}
            className="font-pixel rounded-full px-2.5 py-1.5 text-sm text-ink transition-colors sm:px-3 sm:text-base hover:bg-[#c4392e] hover:text-white focus-visible:bg-[#c4392e] focus-visible:text-white md:px-3.5"
          >
            {label}
          </button>
        ))}
        <button
          type="button"
          onClick={(e) => {
            releaseFocus(e);
            openModal("map");
          }}
          className="font-pixel rounded-full px-2.5 py-1.5 text-sm text-ink transition-colors sm:px-3 sm:text-base hover:bg-[#c4392e] hover:text-white focus-visible:bg-[#c4392e] focus-visible:text-white md:px-3.5"
        >
          Map
        </button>
        <button
          type="button"
          onClick={(e) => {
            releaseFocus(e);
            openJournal();
          }}
          className="font-pixel rounded-full px-2.5 py-1.5 text-sm text-ink transition-colors sm:px-3 sm:text-base hover:bg-[#c4392e] hover:text-white focus-visible:bg-[#c4392e] focus-visible:text-white md:px-3.5"
        >
          Journal
        </button>
        <button
          type="button"
          onClick={(e) => {
            releaseFocus(e);
            toggleMute();
          }}
          aria-pressed={!isMuted}
          aria-label="Audio"
          className="grid size-11 shrink-0 place-items-center rounded-full border-2 border-ink/25 text-ink ring-2 ring-white transition-colors sm:ml-1 hover:bg-ink hover:text-white aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white"
        >
          <SpeakerIcon on={!isMuted} />
        </button>
      </nav>
    </header>
  );
}
