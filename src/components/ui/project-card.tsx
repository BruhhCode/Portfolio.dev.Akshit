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
    <span className="inline-flex items-center gap-1.5 text-[0.8rem] font-medium text-muted">
      <span className={cn("size-2 rounded-[2px]", statusColor[project.status])} />
      {project.statusLabel}
    </span>
  );
}

const coverTones = [
  { bg: "bg-butter", block: "bg-ink/85" },
  { bg: "bg-mint", block: "bg-ink/85" },
  { bg: "bg-flamingo", block: "bg-ink/85" },
];

/** Branded cover for projects without screenshots yet: a colour panel with a game piece. */
export function CoverFallback({ project, className }: { project: Project; className?: string }) {
  const tone = coverTones[[...project.slug].reduce((n, c) => n + c.charCodeAt(0), 0) % coverTones.length];
  // An L-shaped piece, as in the game, set in the corner.
  const piece = [1, 0, 1, 0, 1, 1];
  return (
    <div className={cn("relative flex items-end overflow-hidden p-6", tone.bg, className)}>
      <div aria-hidden className="absolute top-6 right-6 grid grid-cols-2 gap-1">
        {piece.map((on, i) => (
          <span
            key={i}
            className={cn(
              "size-5 rounded-[4px] transition-transform duration-300 sm:size-6",
              on ? tone.block : "bg-transparent",
              "group-hover/spot:-translate-y-1",
            )}
            style={{ transitionDelay: `${i * 30}ms` }}
          />
        ))}
      </div>
      <p className="display relative text-[clamp(1.8rem,2.6vw,2.4rem)] !leading-none text-ink">
        {project.title}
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
            <span className="text-[0.8rem] text-muted">{project.kind}</span>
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
                  <dd className="font-display text-xl font-bold text-text-strong tabular-nums [font-stretch:110%]">{m.value}</dd>
                  <dt className="mt-0.5 text-[0.72rem] leading-snug text-muted">{m.label}</dt>
                </div>
              ))}
            </dl>
          )}
          {size === "lg" && project.aiNotes && (
            <p className="mt-2 text-sm leading-relaxed text-muted">
              <span className="font-semibold text-text-strong">How AI was used: </span>
              {project.aiNotes}
            </p>
          )}
          <ul className="mt-auto flex flex-wrap gap-1.5 pt-2">
            {project.stack.slice(0, 4).map((s) => (
              <li
                key={s}
                className="rounded-full border border-border px-2.5 py-0.5 text-[0.75rem] text-muted"
              >
                {s}
              </li>
            ))}
            {project.stack.length > 4 && (
              <li className="px-1 py-0.5 text-[0.75rem] text-muted">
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
        <p className="text-[0.8rem] text-muted">{project.kind}</p>
        <h3 className="mt-1 text-xl font-semibold tracking-tight">{project.title}</h3>
        <p className="mt-1 text-sm text-muted">Case study lands when the site goes live.</p>
      </div>
      <div className="flex gap-1" aria-hidden>
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <span key={i} className={cn("h-2 flex-1 rounded-[2px]", i < 5 ? "bg-accent" : "bg-surface-2")} />
        ))}
      </div>
    </div>
  );
}
