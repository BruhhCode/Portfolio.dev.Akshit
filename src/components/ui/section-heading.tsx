import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Reveal } from "./motion";

export function SectionHeading({
  index,
  label,
  title,
  lead,
  action,
  className,
}: {
  index?: string;
  label: string;
  title: ReactNode;
  lead?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <Reveal className={cn("mb-10 flex flex-col gap-6 md:mb-14 md:flex-row md:items-end md:justify-between", className)}>
      <div className="max-w-2xl">
        <p className="eyebrow flex items-center gap-3">
          {index && <span className="text-accent">{index}</span>}
          <span className="h-px w-6 bg-border-strong" aria-hidden />
          {label}
        </p>
        <h2 className="mt-4 text-[clamp(1.9rem,2.6vw+1rem,3rem)] leading-[1.05] font-semibold tracking-[-0.03em]">
          {title}
        </h2>
        {lead && <p className="mt-4 text-lg leading-relaxed text-muted">{lead}</p>}
      </div>
      {action}
    </Reveal>
  );
}
