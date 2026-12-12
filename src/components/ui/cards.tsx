"use client";

import { useState, type ReactNode } from "react";
import { profile, skillGroups, type Project } from "@/data/portfolio";

export function Tag({ children }: { children: ReactNode }) {
  return (
    <li className="rounded border-2 border-ink/80 bg-[#fffaf0] px-2 py-0.5 text-sm">
      {children}
    </li>
  );
}

// Dark enough for white text at 4.5:1 or better.
export const POCKET_COLOURS = [
  "#c4392e",
  "#3a5ea6",
  "#23774a",
  "#a85a1c",
  "#7a4aa8",
  "#1f6f8a",
];

/** One project: kind and status, summary, highlights, stack and (optionally) its live link. */
export function ProjectCard({
  p,
  live = false,
}: {
  p: Project;
  live?: boolean;
}) {
  return (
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
      {live && p.live && (
        <a
          href={p.live}
          target="_blank"
          rel="noopener noreferrer"
          className="rpg-button mt-6 inline-flex"
        >
          Visit {new URL(p.live).hostname} ↗
        </a>
      )}
    </article>
  );
}

/** The skills in one group, each with its pocket colour. */
export function SkillList({ index }: { index: number }) {
  const group = skillGroups[index];
  const active = index;
  return (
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
  );
}

/** The email address with write and copy buttons. */
export function EmailCard() {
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
  );
}

/** LinkedIn and GitHub, opening in a new tab. */
export function SocialLinks() {
  return (
    <ul className="flex flex-wrap gap-x-6 gap-y-2 text-lg">
      <li>
        <a
          href={profile.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-4"
        >
          Find me on LinkedIn ↗
        </a>
      </li>
      <li>
        <a
          href={profile.github}
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-4"
        >
          Code on GitHub ↗
        </a>
      </li>
    </ul>
  );
}
