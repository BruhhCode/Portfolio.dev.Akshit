import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function SectionHeading({
  title,
  lead,
  action,
  className,
}: {
  /** @deprecated kept for call-site compatibility; headings no longer show index numbers. */
  index?: string;
  /** @deprecated kept for call-site compatibility; the title carries the meaning. */
  label?: string;
  title: ReactNode;
  lead?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mb-10 flex flex-col gap-6 md:mb-14 md:flex-row md:items-end md:justify-between", className)}>
      <div className="max-w-2xl">
        <h2 className="display text-[clamp(2.1rem,3.2vw+1rem,3.6rem)]">{title}</h2>
        {lead && <p className="mt-5 max-w-[60ch] text-lg leading-relaxed text-muted">{lead}</p>}
      </div>
      {action}
    </div>
  );
}
