"use client";

import type { Detail } from "@/data/details";
import { experience, labProjects, profile, projects } from "@/data/portfolio";
import { EmailCard, ProjectCard, SkillList } from "./cards";

function Bullets({ items }: { items: readonly string[] }) {
  return (
    <ul className="mt-2 space-y-2">
      {items.map((p) => (
        <li key={p} className="flex gap-3">
          <span aria-hidden className="mt-2 size-2 shrink-0 bg-[#e0473a]" />
          {p}
        </li>
      ))}
    </ul>
  );
}

function About({ index }: { index: number }) {
  switch (index) {
    case 0:
      return (
        <div className="space-y-4 text-lg leading-relaxed">
          <p>{profile.summary}</p>
          <p>{profile.availability}.</p>
        </div>
      );
    case 1:
      return (
        <div className="text-lg">
          <p className="font-pixel text-2xl text-ink">
            {profile.education.school}
          </p>
          <p className="mt-2">{profile.education.degree}</p>
          <p className="mt-1 text-muted">{profile.education.years}</p>
        </div>
      );
    case 2:
      return (
        <div className="text-lg">
          <p className="font-pixel text-2xl text-ink">{experience.org}</p>
          <p className="mt-1">
            {experience.role}{" "}
            <span className="text-muted">({experience.period})</span>
          </p>
          <Bullets items={experience.points} />
        </div>
      );
    default:
      return (
        <dl className="grid gap-3 text-lg sm:grid-cols-2">
          <div className="rounded-md border-2 border-ink/15 bg-white/60 p-3">
            <dt className="font-pixel text-sm text-[#b2392e]">Based in</dt>
            <dd className="mt-1">{profile.location}</dd>
          </div>
          <div className="rounded-md border-2 border-ink/15 bg-white/60 p-3">
            <dt className="font-pixel text-sm text-[#b2392e]">Speaks</dt>
            <dd className="mt-1">{profile.languages.join(", ")}</dd>
          </div>
        </dl>
      );
  }
}

function Social({ href, label }: { href: string; label: string }) {
  return (
    <div className="space-y-5 text-lg">
      <p className="break-all">{href.replace(/^https:\/\/(www\.)?/, "")}</p>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="rpg-button inline-flex"
      >
        Open {label} ↗
      </a>
    </div>
  );
}

/** One item opened from a piece of furniture inside a building. */
export function DetailPanel({ detail }: { detail: Detail }) {
  const { section, index } = detail;
  switch (section) {
    case "about":
      return <About index={index} />;
    case "projects":
      return <ProjectCard p={projects[index]} live />;
    case "skills":
      return <SkillList index={index} />;
    case "lab": {
      const p = labProjects[index];
      return (
        <div className="text-lg">
          <p>{p.kind}</p>
          <p className="mt-2 font-semibold text-[#8a5a00]">{p.status}</p>
        </div>
      );
    }
    case "contact":
      if (index === 0)
        return <Social href={profile.linkedin} label="LinkedIn" />;
      if (index === 1) return <Social href={profile.github} label="GitHub" />;
      return <EmailCard />;
  }
}
