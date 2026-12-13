"use client";

import { useEffect, useRef, useState } from "react";
import { CREATURES, type CreatureId } from "@/data/creatures";
import {
  FOE_HP,
  FOE_NAME,
  MOVES,
  MOVE_ORDER,
  YOU_HP,
  type MoveId,
} from "@/data/battle";
import { useGameStore } from "@/store/useGameStore";
import { Badge, Portrait } from "./Journal";

/** How long the move buttons rest after a turn, so one quick double press can't play two. */
const TURN_MS = 450;

function Side({
  id,
  name,
  hp,
  max,
  label,
}: {
  id: CreatureId;
  name: string;
  hp: number;
  max: number;
  label: string;
}) {
  const pct = (hp / max) * 100;
  const colour = pct > 50 ? "#2f9e5a" : pct > 20 ? "#e0a526" : "#c4392e";
  return (
    <div className="flex flex-1 items-center gap-3 rounded-lg border-2 border-ink/15 bg-white/70 p-3">
      <Portrait id={id} met size={72} />
      <div className="min-w-0 flex-1">
        <p className="text-sm text-muted">{label}</p>
        <h3 className="font-pixel truncate text-2xl text-ink">{name}</h3>
        <div
          role="meter"
          aria-label={`${name} health`}
          aria-valuemin={0}
          aria-valuemax={max}
          aria-valuenow={hp}
          aria-valuetext={`${hp} of ${max}`}
          className="mt-1 h-3 overflow-hidden rounded-full border-2 border-ink bg-ink/10"
        >
          <div
            className="h-full motion-safe:transition-[width] motion-safe:duration-500"
            style={{ width: `${pct}%`, background: colour }}
          />
        </div>
        <p className="font-pixel mt-0.5 text-sm text-ink">
          {hp} / {max}
        </p>
      </div>
    </div>
  );
}

/** The Project Gym battle: your partner against the Gym Leader's Gearbolt. */
export function Battle() {
  const battle = useGameStore((s) => s.battle);
  const partner = useGameStore((s) => s.partner);
  const move = useGameStore((s) => s.battleMove);
  const rematch = useGameStore((s) => s.startBattle);
  const close = useGameStore((s) => s.close);
  const [busy, setBusy] = useState(false);
  // When a phase ends, the buttons that had focus go away: put focus on what replaces them.
  const phase = battle?.phase;
  const next = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    next.current?.focus();
  }, [phase]);
  if (!battle || !partner) return null;
  const mate = CREATURES.find((c) => c.id === partner)!;

  const play = (m: MoveId) => {
    if (busy) return;
    move(m);
    setBusy(true);
    setTimeout(() => setBusy(false), TURN_MS);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <Side
          id={partner}
          name={mate.name}
          hp={battle.you}
          max={YOU_HP}
          label="Your partner"
        />
        <Side
          id="gearbolt"
          name={FOE_NAME}
          hp={battle.foe}
          max={FOE_HP}
          label="The Gym Leader's"
        />
      </div>

      <div
        aria-live="polite"
        className="min-h-16 rounded-lg border-2 border-ink bg-[#fffaf0] px-4 py-2 leading-relaxed text-ink"
      >
        {battle.log.slice(battle.phase === "lost" ? -3 : -2).map((line, i) => (
          <p key={`${battle.foeTurn}-${i}`}>{line}</p>
        ))}
      </div>

      {battle.phase === "choose" && (
        <ul className="grid gap-2 sm:grid-cols-2">
          {MOVE_ORDER.map((id, i) => (
            <li key={id}>
              {/* aria-disabled, not disabled: a disabled button drops keyboard focus. */}
              <button
                ref={i === 0 ? next : undefined}
                type="button"
                aria-disabled={busy}
                onClick={() => play(id)}
                className="w-full rounded-lg border-2 border-ink bg-white px-3 py-2 text-left hover:bg-[#fff3c4] aria-disabled:opacity-60"
              >
                <span className="font-pixel block text-xl text-ink">
                  {MOVES[id].name}
                </span>
                <span className="block text-sm text-muted">
                  {MOVES[id].text}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {battle.phase === "won" && (
        <div className="flex flex-wrap items-center gap-3 rounded-lg border-2 border-ink/15 bg-[#fff3c4] p-3 text-ink">
          <Badge size={48} />
          <p className="flex-1">
            <strong>Project Badge</strong> earned! It is kept in your Field
            Journal. Something warm is stirring in the meadow&rsquo;s south end.
          </p>
          <button
            ref={next}
            type="button"
            onClick={close}
            className="font-pixel rounded-md border-2 border-ink bg-[#c4392e] px-4 py-1.5 text-white hover:bg-[#a52e25]"
          >
            Close
          </button>
        </div>
      )}

      {battle.phase === "lost" && (
        <div className="flex flex-wrap items-center gap-3">
          <p className="flex-1 text-ink">
            {mate.name} needs a rest. Try Data Shield before a big hit.
          </p>
          <button
            ref={next}
            type="button"
            onClick={rematch}
            className="font-pixel rounded-md border-2 border-ink bg-[#c4392e] px-4 py-1.5 text-white hover:bg-[#a52e25]"
          >
            Rematch
          </button>
          <button
            type="button"
            onClick={close}
            className="font-pixel rounded-md border-2 border-ink bg-white px-4 py-1.5 text-ink hover:bg-ink/5"
          >
            Leave
          </button>
        </div>
      )}
    </div>
  );
}
