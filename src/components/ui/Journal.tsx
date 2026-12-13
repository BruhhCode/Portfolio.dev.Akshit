"use client";

import { useEffect, useId, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  CREATURES,
  JOURNAL_ORDER,
  PARTNERS,
  type CreatureId,
} from "@/data/creatures";
import { useGameStore } from "@/store/useGameStore";

/** Where the journal and partner are kept between visits. */
const SAVE_KEY = "dev-town-journal";

const INK = "#22283a";

/** Two dot eyes centred on `cx`, `gap` apart. */
function Eyes({ cx, cy, gap }: { cx: number; cy: number; gap: number }) {
  return (
    <>
      {[-1, 1].map((s) => (
        <g key={s}>
          <circle cx={cx + (s * gap) / 2} cy={cy} r={2.6} fill={INK} />
          <circle
            cx={cx + (s * gap) / 2 + 0.9}
            cy={cy - 0.9}
            r={0.9}
            fill="#fff"
          />
        </g>
      ))}
    </>
  );
}

/** Each creature drawn small and flat, the way it looks in the town. */
const FACES: Record<CreatureId, ReactNode> = {
  mossmop: (
    <>
      <ellipse cx={32} cy={40} rx={20} ry={15} fill="#5fa043" />
      <circle cx={22} cy={34} r={3} fill="#4a8a35" />
      <circle cx={42} cy={45} r={3} fill="#4a8a35" />
      <path d="M32 26 V16" stroke="#4a8a35" strokeWidth={2.4} />
      <ellipse
        cx={27}
        cy={15}
        rx={6}
        ry={2.6}
        fill="#8ed16a"
        transform="rotate(-25 27 15)"
      />
      <ellipse
        cx={37}
        cy={15}
        rx={6}
        ry={2.6}
        fill="#8ed16a"
        transform="rotate(25 37 15)"
      />
      <Eyes cx={32} cy={38} gap={11} />
    </>
  ),
  dandefluff: (
    <>
      <circle cx={32} cy={40} r={16} fill="#f4efe2" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <circle
          key={i}
          cx={32 + Math.cos((i / 6) * Math.PI * 2) * 15}
          cy={40 + Math.sin((i / 6) * Math.PI * 2) * 15}
          r={5}
          fill="#f4efe2"
        />
      ))}
      <path d="M32 24 V14" stroke="#8a7a52" strokeWidth={1.6} />
      <circle cx={32} cy={12} r={5} fill="#fff7c9" stroke="#e6d58a" />
      <Eyes cx={32} cy={39} gap={10} />
    </>
  ),
  cogwhistle: (
    <>
      <rect x={14} y={26} width={36} height={28} rx={9} fill="#c7863a" />
      <circle
        cx={32}
        cy={20}
        r={6}
        fill="none"
        stroke="#8c6a3a"
        strokeWidth={2.4}
      />
      <circle
        cx={46}
        cy={44}
        r={5}
        fill="#e2b061"
        stroke="#8c6a3a"
        strokeWidth={1.4}
      />
      <Eyes cx={28} cy={38} gap={11} />
    </>
  ),
  thistlehog: (
    <>
      {[16, 24, 32, 40, 48].map((x, i) => (
        <path
          key={x}
          d={`M${x - 5} 36 L${x} ${i % 2 ? 18 : 22} L${x + 5} 36 Z`}
          fill={i % 2 ? "#a06bc8" : "#7a4aa8"}
        />
      ))}
      <ellipse cx={32} cy={42} rx={19} ry={12} fill="#b98a62" />
      <Eyes cx={32} cy={42} gap={11} />
    </>
  ),
  kettlesnail: (
    <>
      <path d="M8 52 Q10 44 22 46 L54 46 Q58 52 52 54 Z" fill="#b9c46a" />
      <circle cx={36} cy={34} r={14} fill="#5f7fa8" />
      <circle
        cx={36}
        cy={34}
        r={7}
        fill="none"
        stroke="#3e5c82"
        strokeWidth={2.4}
      />
      <path
        d="M44 20 Q48 14 44 10"
        stroke="#dfe6f2"
        strokeWidth={3}
        fill="none"
      />
      <Eyes cx={14} cy={42} gap={6} />
    </>
  ),
  glimmoth: (
    <>
      <ellipse cx={18} cy={34} rx={13} ry={10} fill="#f2c14e" />
      <ellipse cx={46} cy={34} rx={13} ry={10} fill="#f2c14e" />
      <ellipse cx={18} cy={34} rx={6} ry={4.5} fill="#ffe08a" />
      <ellipse cx={46} cy={34} rx={6} ry={4.5} fill="#ffe08a" />
      <ellipse cx={32} cy={36} rx={6} ry={13} fill="#6b5a8e" />
      <circle cx={32} cy={24} r={6} fill="#d8cff0" />
      <Eyes cx={32} cy={24} gap={5} />
    </>
  ),
  pondlet: (
    <>
      <ellipse cx={32} cy={44} rx={19} ry={12} fill="#5bb37a" />
      <ellipse cx={32} cy={48} rx={11} ry={6} fill="#c9ecb0" />
      <circle cx={23} cy={33} r={6.5} fill="#5bb37a" />
      <circle cx={41} cy={33} r={6.5} fill="#5bb37a" />
      <path
        d="M14 24 Q32 12 50 24 Q32 30 14 24 Z"
        fill="#2f8f5a"
        stroke="#1f6b41"
        strokeWidth={1.2}
      />
      <path d="M32 18 L36 26" stroke="#1f6b41" strokeWidth={1.4} />
      <Eyes cx={32} cy={34} gap={18} />
    </>
  ),
  barkbun: (
    <>
      <ellipse
        cx={24}
        cy={18}
        rx={5}
        ry={13}
        fill="#8a5a36"
        transform="rotate(-12 24 18)"
      />
      <ellipse
        cx={40}
        cy={18}
        rx={5}
        ry={13}
        fill="#8a5a36"
        transform="rotate(12 40 18)"
      />
      <path
        d="M22 12 Q24 18 22 24 M42 12 Q40 18 42 24"
        stroke="#5e3a20"
        strokeWidth={1.2}
        fill="none"
      />
      <ellipse cx={32} cy={42} rx={17} ry={14} fill="#efe6d6" />
      <circle cx={32} cy={46} r={2} fill="#e48a9a" />
      <Eyes cx={32} cy={40} gap={12} />
    </>
  ),
  embermote: (
    <>
      <circle cx={32} cy={38} r={22} fill="#ffb347" opacity={0.25} />
      <path
        d="M32 8 Q44 24 46 36 Q46 52 32 54 Q18 52 18 36 Q20 24 32 8 Z"
        fill="#ff8a3d"
      />
      <path
        d="M32 22 Q40 32 40 40 Q38 50 32 50 Q26 50 24 40 Q24 32 32 22 Z"
        fill="#ffd36b"
      />
      <Eyes cx={32} cy={40} gap={9} />
    </>
  ),
  gearbolt: (
    <>
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <rect
          key={i}
          x={29}
          y={8}
          width={6}
          height={8}
          fill="#7d8796"
          transform={`rotate(${i * 45} 32 26)`}
        />
      ))}
      <circle cx={32} cy={26} r={12} fill="#9aa4b2" />
      <circle cx={32} cy={26} r={4} fill="#5d6675" />
      <ellipse cx={32} cy={44} rx={20} ry={12} fill="#3f6fa8" />
      <path d="M32 33 V56" stroke="#2c5282" strokeWidth={2} />
      <path d="M14 52 L8 58 M50 52 L56 58" stroke="#2c5282" strokeWidth={2.4} />
      <Eyes cx={32} cy={44} gap={12} />
    </>
  ),
  glimcap: (
    <>
      <rect x={25} y={32} width={14} height={22} rx={6} fill="#efe2c4" />
      <path d="M8 34 Q32 4 56 34 Z" fill="#33b3a2" />
      <circle cx={22} cy={26} r={2.6} fill="#c9fff4" />
      <circle cx={38} cy={20} r={2.6} fill="#c9fff4" />
      <circle cx={44} cy={29} r={2.2} fill="#c9fff4" />
      <Eyes cx={32} cy={42} gap={7} />
    </>
  ),
  shardpill: (
    <>
      <path d="M18 34 L22 18 L26 34 Z" fill="#b18cff" />
      <path d="M30 32 L34 14 L38 32 Z" fill="#6ec8ff" />
      <path d="M42 34 L46 20 L50 34 Z" fill="#ff7eb6" />
      <ellipse cx={34} cy={42} rx={22} ry={12} fill="#5b5f86" />
      <path
        d="M24 32 V52 M34 30 V54 M44 32 V52"
        stroke="#474b6e"
        strokeWidth={1.4}
      />
      <ellipse cx={12} cy={44} rx={7} ry={6} fill="#474b6e" />
      <Eyes cx={11} cy={43} gap={5} />
    </>
  ),
  tidelume: (
    <>
      <circle cx={32} cy={36} r={22} fill="#7fd8ff" opacity={0.3} />
      <path d="M32 8 Q40 20 38 26 Q32 22 26 26 Q24 20 32 8 Z" fill="#b9ecff" />
      <ellipse cx={32} cy={38} rx={14} ry={15} fill="#86d6ff" />
      <ellipse cx={32} cy={44} rx={8} ry={6} fill="#d8f4ff" />
      <Eyes cx={32} cy={36} gap={9} />
    </>
  ),
};

/** The Project Badge: a gold gear with a teal stone. */
export function Badge({ size = 40 }: { size?: number }) {
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect
          key={i}
          x={17}
          y={2}
          width={6}
          height={8}
          rx={1}
          fill="#c9982c"
          transform={`rotate(${i * 60} 20 20)`}
        />
      ))}
      <circle
        cx={20}
        cy={20}
        r={13}
        fill="#f2c14e"
        stroke="#c9982c"
        strokeWidth={2}
      />
      <path d="M20 11 L27 20 L20 29 L13 20 Z" fill="#2fa8a0" />
      <path d="M20 11 L23 20 L20 29" fill="#7fd8cf" />
    </svg>
  );
}

/** A creature's portrait; a dark shape with a question mark until you have met it. */
export function Portrait({
  id,
  met,
  size = 64,
}: {
  id: CreatureId;
  met: boolean;
  size?: number;
}) {
  const dark = useId();
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      aria-hidden
      className={met ? undefined : "opacity-90"}
    >
      {met ? (
        FACES[id]
      ) : (
        <>
          {/* An SVG filter, not a CSS one: Safari ignores CSS filters inside an SVG. */}
          <filter id={dark}>
            <feColorMatrix
              type="matrix"
              values="0 0 0 0 0.13  0 0 0 0 0.16  0 0 0 0 0.23  0 0 0 0.85 0"
            />
          </filter>
          <g filter={`url(#${dark})`}>{FACES[id]}</g>
          <text
            x={32}
            y={44}
            textAnchor="middle"
            fontSize={22}
            fill="#fff"
            className="font-pixel"
          >
            ?
          </text>
        </>
      )}
    </svg>
  );
}

const byId = (id: CreatureId) => CREATURES.find((c) => c.id === id)!;

/** The field journal: every creature you have met, with where to find it and a note. */
export function Journal() {
  const met = useGameStore((s) => s.met);
  const partner = useGameStore((s) => s.partner);
  const badge = useGameStore((s) => s.badge);
  const [picked, setPicked] = useState<CreatureId | null>(null);
  const shown = picked ?? met[met.length - 1] ?? null;
  const c = shown && byId(shown);
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">
        <span className="font-pixel text-2xl text-ink">
          {met.length} / {JOURNAL_ORDER.length}
        </span>{" "}
        met.{" "}
        {met.length < JOURNAL_ORDER.length &&
          "Say hello to creatures around town, in the Wild Meadow and in the Crystal Cave to fill it in."}
      </p>
      {badge && (
        <p className="flex items-center gap-3 rounded-lg border-2 border-ink/15 bg-[#fff3c4] p-3 text-ink">
          <Badge size={36} />
          <span>
            <strong>Project Badge</strong>: you beat the Gym Leader.
          </span>
        </p>
      )}
      <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5 md:grid-cols-7">
        {JOURNAL_ORDER.map((id, i) => {
          const known = met.includes(id);
          return (
            <li key={id}>
              <button
                type="button"
                disabled={!known}
                aria-pressed={known && shown === id}
                aria-label={
                  known ? byId(id).name : `Entry ${i + 1}: not met yet`
                }
                onClick={() => setPicked(id)}
                className="flex w-full flex-col items-center rounded-lg border-2 border-ink/15 bg-white/70 p-1.5 enabled:hover:border-ink aria-pressed:border-ink aria-pressed:bg-[#fff3c4] disabled:bg-ink/5"
              >
                <Portrait id={id} met={known} size={52} />
                <span className="font-pixel text-sm text-ink">
                  {known ? byId(id).name : `No. ${i + 1}`}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {c ? (
        <article className="flex gap-4 rounded-lg border-2 border-ink/15 bg-white/70 p-4">
          <Portrait id={c.id} met size={88} />
          <div>
            <h3 className="font-pixel text-2xl text-ink">
              {c.name}
              {partner === c.id && (
                <span className="ml-2 rounded bg-[#23774a] px-2 py-0.5 align-middle text-sm text-white">
                  Your partner
                </span>
              )}
            </h3>
            <p className="text-sm text-muted">{c.habitat}</p>
            <p className="mt-2 leading-relaxed">{c.note}</p>
          </div>
        </article>
      ) : (
        <p className="rounded-lg border-2 border-dashed border-ink/25 p-4 text-muted">
          No entries yet. The meadow is east of the town square.
        </p>
      )}
    </div>
  );
}

/** The Professor's offer: pick one of the three friendly creatures to walk with you. */
export function PartnerPicker() {
  const choose = useGameStore((s) => s.choosePartner);
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">
        Pick a partner to walk with you around Dev Town, into every building and
        down into the cave.
      </p>
      <ul className="grid gap-3 sm:grid-cols-3">
        {PARTNERS.map((id) => {
          const c = byId(id);
          return (
            <li
              key={id}
              className="flex flex-col items-center rounded-lg border-2 border-ink/15 bg-white/70 p-4 text-center"
            >
              <Portrait id={id} met size={96} />
              <h3 className="font-pixel text-2xl text-ink">{c.name}</h3>
              <p className="mt-1 flex-1 text-sm leading-relaxed">{c.note}</p>
              <button
                type="button"
                onClick={() => choose(id)}
                className="font-pixel mt-3 rounded-md border-2 border-ink bg-[#c4392e] px-4 py-1.5 text-white hover:bg-[#a52e25]"
              >
                Choose {c.name}
              </button>
            </li>
          );
        })}
      </ul>
      <p className="text-sm text-muted">
        Not now? Close this window and talk to the Professor again later.
      </p>
    </div>
  );
}

/** "New journal entry" for a moment after you meet a creature for the first time. */
export function JournalToast() {
  const entry = useGameStore((s) => s.newEntry);
  const [gone, setGone] = useState(0);
  useEffect(() => {
    if (!entry) return;
    const t = setTimeout(() => setGone(entry.n), 2800);
    return () => clearTimeout(t);
  }, [entry]);
  const show = entry !== null && entry.n !== gone;
  return (
    <div
      role="status"
      className="pointer-events-none absolute inset-x-0 top-20 z-30 flex justify-center sm:top-24"
    >
      <AnimatePresence>
        {show && (
          <motion.p
            key={entry.n}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="glass flex items-center gap-2 rounded-full py-1 pr-4 pl-1.5 text-ink"
          >
            <span className="grid size-9 place-items-center rounded-full bg-white">
              <Portrait id={entry.id} met size={30} />
            </span>
            <span>
              New journal entry: <strong>{byId(entry.id).name}</strong>
              <span className="kbd ml-2 hidden md:inline">J</span>
            </span>
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Keeps the journal and your partner between visits, on this device only. */
export function JournalSync() {
  useEffect(() => {
    try {
      useGameStore.getState().loadSaved(localStorage.getItem(SAVE_KEY));
    } catch {
      // Storage is off (private mode, blocked cookies): play without saving.
    }
    return useGameStore.subscribe((s, prev) => {
      if (
        s.met === prev.met &&
        s.partner === prev.partner &&
        s.badge === prev.badge
      )
        return;
      try {
        localStorage.setItem(
          SAVE_KEY,
          JSON.stringify({ met: s.met, partner: s.partner, badge: s.badge }),
        );
      } catch {
        // Full or blocked storage: keep playing.
      }
    });
  }, []);
  return null;
}
