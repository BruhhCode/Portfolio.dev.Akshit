"use client";

import { useMemo, useState } from "react";
import type { Project } from "@/lib/content";
import { ProjectCard } from "@/components/ui/project-card";
import { cn } from "@/lib/utils";

const filters = [
  { id: "all", label: "All", match: () => true },
  { id: "game", label: "Games", match: (p: Project) => /game/i.test(p.kind) },
  { id: "web", label: "Web platforms", match: (p: Project) => /web platform/i.test(p.kind) },
  { id: "ai", label: "AI & automation", match: (p: Project) => /automation/i.test(p.kind) },
  { id: "client", label: "Client sites", match: (p: Project) => /company website/i.test(p.kind) },
] as const;

export function WorkGrid({ projects }: { projects: Project[] }) {
  const [active, setActive] = useState<(typeof filters)[number]["id"]>("all");
  const shown = useMemo(
    () => projects.filter(filters.find((f) => f.id === active)!.match),
    [projects, active],
  );
  return (
    <>
      <div role="toolbar" aria-label="Filter projects" className="mb-8 flex flex-wrap gap-2">
        {filters.map((f) => {
          const count = projects.filter(f.match).length;
          return (
            <button
              key={f.id}
              type="button"
              aria-pressed={active === f.id}
              onClick={() => setActive(f.id)}
              className={cn(
                "rounded-full border px-4 py-1.5 text-sm transition-colors",
                active === f.id
                  ? "border-accent bg-accent text-accent-fg"
                  : "border-border text-muted hover:border-border-strong hover:text-text-strong",
              )}
            >
              {f.label} <span className="ml-1 font-mono text-xs opacity-70">{count}</span>
            </button>
          );
        })}
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((p) => (
          <ProjectCard key={p.slug} project={p} />
        ))}
      </div>
    </>
  );
}
