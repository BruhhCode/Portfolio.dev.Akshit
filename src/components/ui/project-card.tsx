import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Lock } from "lucide-react";
import type { Project } from "@/lib/content";
import { cn } from "@/lib/utils";
import { SpotlightCard } from "./motion";
import { SplitBar } from "./split-bar";

const statusColor: Record<Project["status"], string> = {
  live: "bg-success",
  production: "bg-success",
  "release-candidate": "bg-accent",
  "in-progress": "bg-muted",
};

export function StatusBadge({ project }: { project: Project }) {
  return (
    <span className="inline-flex items-center gap-1.5 font-mono text-[0.7rem] tracking-wide text-muted uppercase">
      <span className={cn("size-1.5 rounded-full", statusColor[project.status])} />
      {project.statusLabel}
    </span>
  );
}

/** Branded cover for projects without screenshots yet. */
export function CoverFallback({ project, className }: { project: Project; className?: string }) {
  return (
    <div
      className={cn(
        "grid-bg relative flex items-end overflow-hidden bg-surface-2 p-6 [background-size:32px_32px]",
        className,
      )}
    >
      <div className="absolute -top-16 -right-10 size-56 rounded-full bg-accent opacity-20 blur-3xl" />
      <div className="absolute top-5 right-5 flex gap-1.5">
        {project.stack.slice(0, 3).map((s) => (
          <span
            key={s}
            className="rounded-full border border-border bg-surface-1/80 px-2 py-0.5 font-mono text-[0.62rem] text-muted"
          >
            {s}
          </span>
        ))}
      </div>
      <p className="relative text-[clamp(1.8rem,3vw,2.6rem)] leading-none font-semibold tracking-[-0.04em] text-text-strong">
        {project.title}
        <span className="text-accent">.</span>
      </p>
    </div>
  );
}

export function ProjectCard({
  project,
  size = "md",
}: {
  project: Project;
  size?: "md" | "lg";
}) {
  if (project.comingSoon) return <ComingSoonCard project={project} />;
  return (
    <SpotlightCard className="h-full">
      <Link href={`/work/${project.slug}`} className="flex h-full flex-col">
        <div className={cn("relative overflow-hidden", size === "lg" ? "aspect-[16/10]" : "aspect-[16/9]")}>
          {project.cover ? (
            <Image
              src={project.cover}
              alt={project.coverAlt ?? ""}
              fill
              sizes={size === "lg" ? "(min-width: 1024px) 720px, 100vw" : "(min-width: 1024px) 400px, 100vw"}
              className="object-cover transition-transform duration-500 group-hover/spot:scale-[1.03]"
            />
          ) : (
            <CoverFallback project={project} className="absolute inset-0" />
          )}
        </div>
        <div className="flex flex-1 flex-col gap-3 border-t border-border p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <StatusBadge project={project} />
            <span className="font-mono text-[0.7rem] text-muted">{project.kind}</span>
          </div>
          <h3 className="flex items-start justify-between gap-3 text-xl font-semibold tracking-tight">
            {project.title}
            <ArrowUpRight className="mt-1 size-4 shrink-0 text-muted transition-all group-hover/spot:translate-x-0.5 group-hover/spot:-translate-y-0.5 group-hover/spot:text-accent" />
          </h3>
          <p className="line-clamp-2 text-sm text-muted">{project.tagline}</p>
          {size === "lg" && project.metrics && (
            <dl className="mt-3 grid grid-cols-2 gap-px overflow-hidden rounded-[var(--radius-md)] border border-border bg-border sm:grid-cols-4">
              {project.metrics.map((m) => (
                <div key={m.label} className="bg-surface-1 p-3.5">
                  <dd className="font-mono text-lg font-medium text-text-strong tabular-nums">{m.value}</dd>
                  <dt className="mt-0.5 text-[0.72rem] leading-snug text-muted">{m.label}</dt>
                </div>
              ))}
            </dl>
          )}
          {size === "lg" && project.aiNotes && (
            <p className="mt-2 text-sm leading-relaxed text-muted">
              <span className="text-text-strong">How AI was used — </span>
              {project.aiNotes}
            </p>
          )}
          <ul className="mt-auto flex flex-wrap gap-1.5 pt-2">
            {project.stack.slice(0, 4).map((s) => (
              <li
                key={s}
                className="rounded-[var(--radius-sm)] border border-border bg-surface-2 px-2 py-0.5 font-mono text-[0.68rem] text-muted"
              >
                {s}
              </li>
            ))}
            {project.stack.length > 4 && (
              <li className="px-1 py-0.5 font-mono text-[0.68rem] text-muted">
                +{project.stack.length - 4}
              </li>
            )}
          </ul>
          {project.contribution && <SplitBar value={project.contribution} className="pt-1" />}
        </div>
      </Link>
    </SpotlightCard>
  );
}

export function ComingSoonCard({ project }: { project: Project }) {
  return (
    <div className="flex h-full flex-col justify-between gap-6 rounded-[var(--radius-lg)] border border-dashed border-border-strong p-5 sm:p-6">
      <div className="flex items-center justify-between">
        <StatusBadge project={project} />
        <Lock className="size-4 text-muted" aria-hidden />
      </div>
      <div>
        <p className="font-mono text-[0.7rem] text-muted">{project.kind}</p>
        <h3 className="mt-1 text-xl font-semibold tracking-tight">{project.title}</h3>
        <p className="mt-1 text-sm text-muted">Case study lands when the site goes live.</p>
      </div>
      <div className="h-1 overflow-hidden rounded-full bg-surface-2" aria-hidden>
        <div className="h-full w-2/3 animate-pulse rounded-full bg-gradient-to-r from-accent/20 via-accent to-accent/20" />
      </div>
    </div>
  );
}
