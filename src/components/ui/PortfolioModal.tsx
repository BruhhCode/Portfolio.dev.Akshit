"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useGameStore } from "@/store/useGameStore";
import type { Section } from "@/data/worldData";
import {
  experience,
  inProgress,
  labProjects,
  profile,
  projects,
  skillGroups,
} from "@/data/portfolio";
import { makeCharacterFrames } from "@/utils/pixelArtGenerator";
import { TownMap } from "./TownMap";

const TITLES: Record<Section | "map", string> = {
  map: "Town Map",
  about: "Dev Card",
  projects: "Project Gym",
  skills: "Tech Mart: the Bag",
  contact: "Town Post Box",
  lab: "Dev Lab",
};

/** The player's pixel sprite, drawn large, as the portrait on the Dev Card. */
function Portrait() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const frames = makeCharacterFrames("player");
    const ctx = ref.current?.getContext("2d");
    if (ctx) ctx.drawImage(frames.down[0].image as HTMLCanvasElement, 0, 0);
    Object.values(frames).forEach((f) => f.forEach((t) => t.dispose()));
  }, []);
  return (
    <div className="grid size-28 shrink-0 place-items-center rounded-lg border-4 border-ink bg-[linear-gradient(#b8e2fc,#8ccf66_70%)]">
      <canvas
        ref={ref}
        width={16}
        height={20}
        aria-hidden
        className="h-20 w-16 [image-rendering:pixelated]"
      />
    </div>
  );
}

function Tag({ children }: { children: ReactNode }) {
  return (
    <li className="rounded border-2 border-ink/80 bg-[#fffaf0] px-2 py-0.5 text-sm">
      {children}
    </li>
  );
}

function About() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <Portrait />
        <div>
          <p className="font-pixel text-3xl leading-none text-ink">
            {profile.name}
          </p>
          <p className="mt-2 text-lg">{profile.role}</p>
          <p className="mt-1 text-muted">{profile.location}</p>
        </div>
      </div>
      <p className="text-lg leading-relaxed">{profile.summary}</p>
      <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
        {[
          [
            "Now",
            `${experience.role}, ${experience.org} (${experience.period})`,
          ],
          [
            "Education",
            `${profile.education.degree}, ${profile.education.school}, ${profile.education.years}`,
          ],
          ["Open to", profile.availability],
          ["Speaks", profile.languages.join(", ")],
        ].map(([k, v]) => (
          <div
            key={k}
            className="rounded-md border-2 border-ink/15 bg-white/60 p-3"
          >
            <dt className="font-pixel text-sm text-[#b2392e]">{k}</dt>
            <dd className="mt-1">{v}</dd>
          </div>
        ))}
      </dl>
      <div>
        <h3 className="font-pixel text-lg text-ink">At {experience.org}</h3>
        <ul className="mt-2 space-y-2">
          {experience.points.map((p) => (
            <li key={p} className="flex gap-3">
              <span aria-hidden className="mt-2 size-2 shrink-0 bg-[#e0473a]" />
              {p}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function UnderConstruction() {
  return (
    <>
      <p className="font-pixel mt-6 text-sm text-muted">Under construction</p>
      <ul className="mt-2 space-y-1 pl-3 text-muted">
        {inProgress.map((n) => (
          <li key={n}>{n}</li>
        ))}
      </ul>
    </>
  );
}

function Projects() {
  const [active, setActive] = useState(0);
  const p = projects[active];
  return (
    <div className="grid gap-6 md:grid-cols-[220px_1fr]">
      <div>
        <ul
          className="flex flex-wrap gap-2 md:block md:space-y-2"
          aria-label="Projects"
        >
          {projects.map((proj, i) => (
            <li key={proj.slug}>
              <button
                type="button"
                aria-pressed={i === active}
                onClick={() => setActive(i)}
                className="font-pixel flex w-full items-center gap-2 rounded-md border-2 border-ink/20 px-3 py-1.5 text-left text-base aria-pressed:border-ink aria-pressed:bg-white md:border-transparent md:py-2 md:text-lg"
              >
                <span
                  aria-hidden
                  className={i === active ? "text-[#e0473a]" : "invisible"}
                >
                  ▶
                </span>
                {proj.title}
              </button>
            </li>
          ))}
        </ul>
        <div className="hidden md:block">
          <UnderConstruction />
        </div>
      </div>
      <article
        aria-live="polite"
        className="rounded-lg border-2 border-ink/15 bg-white/70 p-5"
      >
        <p className="text-sm text-muted">
          {p.kind} <span className="mx-1">/</span>{" "}
          <span className="font-semibold text-[#2f7a3e]">{p.status}</span>
        </p>
        <h3 className="font-pixel mt-1 text-3xl text-ink">{p.title}</h3>
        <p className="mt-3 text-lg leading-relaxed">{p.summary}</p>
        <ul className="mt-4 space-y-2">
          {p.highlights.map((h) => (
            <li key={h} className="flex gap-3">
              <span aria-hidden className="mt-2 size-2 shrink-0 bg-[#3f68b0]" />
              {h}
            </li>
          ))}
        </ul>
        <ul className="mt-5 flex flex-wrap gap-2" aria-label="Built with">
          {p.stack.map((s) => (
            <Tag key={s}>{s}</Tag>
          ))}
        </ul>
        {p.live && (
          <a
            href={p.live}
            target="_blank"
            rel="noreferrer"
            className="rpg-button mt-6 inline-flex"
          >
            Visit {new URL(p.live).hostname} ↗
          </a>
        )}
      </article>
      <div className="md:hidden">
        <UnderConstruction />
      </div>
    </div>
  );
}

// Dark enough for white text at 4.5:1 or better.
const POCKET_COLOURS = [
  "#c4392e",
  "#3a5ea6",
  "#23774a",
  "#a85a1c",
  "#7a4aa8",
  "#1f6f8a",
];

function Skills() {
  const [active, setActive] = useState(0);
  const group = skillGroups[active];
  return (
    <div>
      <div
        role="tablist"
        aria-label="Skill pockets"
        className="flex flex-wrap gap-2"
      >
        {skillGroups.map((g, i) => (
          <button
            key={g.group}
            role="tab"
            id={`pocket-${i}`}
            aria-selected={i === active}
            aria-controls="pocket-panel"
            onClick={() => setActive(i)}
            className="font-pixel rounded-md border-2 border-ink px-3 py-1.5 aria-selected:text-white"
            style={i === active ? { background: POCKET_COLOURS[i] } : undefined}
          >
            {g.group}
          </button>
        ))}
      </div>
      <div
        id="pocket-panel"
        role="tabpanel"
        aria-labelledby={`pocket-${active}`}
        className="mt-5"
      >
        <ul className="grid gap-2 sm:grid-cols-2">
          {group.items.map((item) => (
            <li
              key={item}
              className="flex items-center gap-3 rounded-md border-2 border-ink/15 bg-white/70 px-3 py-2.5 text-lg"
            >
              <span
                aria-hidden
                className="size-4 shrink-0 border-2 border-ink"
                style={{ background: POCKET_COLOURS[active] }}
              />
              {item}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Contact() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };
  return (
    <div className="space-y-6">
      <p className="text-lg leading-relaxed">
        {profile.availability}. Write about a product, an automation, a game, or
        a team that needs an AI-fluent engineer.
      </p>
      <div className="rounded-lg border-2 border-ink/15 bg-white/70 p-5">
        <p className="font-pixel text-sm text-[#b2392e]">Email</p>
        <p className="mt-1 text-xl break-all">{profile.email}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <a href={`mailto:${profile.email}`} className="rpg-button">
            Write an email
          </a>
          <button
            type="button"
            onClick={copy}
            className="rpg-button rpg-button-light"
          >
            {copied ? "Copied!" : "Copy email"}
          </button>
        </div>
        <p className="sr-only" aria-live="polite">
          {copied ? "Email address copied" : ""}
        </p>
      </div>
      <a
        href={profile.linkedin}
        target="_blank"
        rel="noreferrer"
        className="inline-flex text-lg underline underline-offset-4"
      >
        Find me on LinkedIn ↗
      </a>
    </div>
  );
}

function Lab() {
  return (
    <div className="space-y-5">
      <p className="text-lg leading-relaxed">
        On the workbench right now: websites for three companies. They go on the
        Project Gym wall once they launch.
      </p>
      <ul className="grid gap-3 sm:grid-cols-3">
        {labProjects.map((p) => (
          <li
            key={p.name}
            className="rounded-lg border-2 border-ink/15 bg-white/70 p-4"
          >
            <h3 className="font-pixel text-xl text-ink">{p.name}</h3>
            <p className="mt-1 text-muted">{p.kind}</p>
            <p className="mt-2 text-sm font-semibold text-[#8a5a00]">
              {p.status}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

const PANELS: Record<Section | "map", () => ReactNode> = {
  map: TownMap,
  about: About,
  projects: Projects,
  skills: Skills,
  contact: Contact,
  lab: Lab,
};

export function PortfolioModal() {
  const modal = useGameStore((s) => s.modal);
  const close = useGameStore((s) => s.close);
  const panel = useRef<HTMLDivElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);

  // Move focus into the window when it opens, keep Tab inside it, and give focus back on close.
  useEffect(() => {
    if (!modal) return;
    returnTo.current = document.activeElement as HTMLElement | null;
    const el = panel.current;
    el?.focus();
    const trap = (e: KeyboardEvent) => {
      if (e.key !== "Tab" || !el) return;
      const items = el.querySelectorAll<HTMLElement>(
        "a[href], button:not([disabled]), [tabindex='0']",
      );
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (
        e.shiftKey &&
        (document.activeElement === first || document.activeElement === el)
      ) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", trap);
    return () => {
      document.removeEventListener("keydown", trap);
      returnTo.current?.focus?.();
    };
  }, [modal]);

  const Panel = modal ? PANELS[modal] : null;

  return (
    <AnimatePresence>
      {modal && Panel && (
        <motion.div
          key="modal"
          className="absolute inset-0 z-40 grid place-items-center bg-[#10142a]/55 p-3 md:p-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={(e) => e.target === e.currentTarget && close()}
        >
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            tabIndex={-1}
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ type: "spring", stiffness: 420, damping: 32 }}
            className="rpg-window flex max-h-full w-full max-w-4xl flex-col overflow-hidden outline-none"
          >
            <header className="flex items-center justify-between gap-4 border-b-4 border-ink bg-[#c4392e] px-5 py-3 text-white">
              <h2 id="modal-title" className="font-pixel text-2xl">
                {TITLES[modal]}
              </h2>
              <button
                type="button"
                onClick={close}
                className="font-pixel rounded-md border-2 border-white/80 px-3 py-1 text-sm hover:bg-white/15"
              >
                Close (Esc)
              </button>
            </header>
            <div className="overflow-y-auto px-5 py-6 md:px-8">
              <Panel />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
