import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** A stop on the route: a ring that fills with sun-gold once the travelling dot reaches it. */
export function RouteMarker({ className }: { className?: string }) {
  return (
    <span
      data-route-point
      aria-hidden
      className={cn(
        "relative z-20 block size-[18px] rounded-full border-2 border-text-strong bg-transparent transition-[background-color,border-color,transform] duration-500",
        "data-[reached=true]:scale-110 data-[reached=true]:border-sun data-[reached=true]:bg-sun",
        className,
      )}
    />
  );
}

/**
 * One chapter of the journey. The section paints its own slice of sky (a top-to-bottom
 * gradient), so consecutive stops blend into one continuous day.
 *
 * Desktop: [big year | route | content], mirrored on alternate stops. Mobile: the route runs
 * down a narrow left gutter and the content sits beside it.
 */
export function Stop({
  id,
  sky,
  tone = "day",
  side = "right",
  big,
  label,
  title,
  children,
  className,
}: {
  id: string;
  sky: [string, string];
  tone?: "day" | "night";
  side?: "left" | "right";
  /** The milestone shown large: a year, or a word such as "Now". */
  big: string;
  /** Short label for the stop, e.g. "Where it started". */
  label: string;
  title: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  const contentCol = side === "right" ? "md:col-start-3" : "md:col-start-1 md:row-start-1";
  const bigCol = side === "right" ? "md:col-start-1 md:text-right" : "md:col-start-3 md:text-left";
  return (
    <section
      aria-labelledby={`${id}-title`}
      data-tone={tone}
      style={{ backgroundImage: `linear-gradient(to bottom, ${sky[0]}, ${sky[1]})` }}
      className={cn("relative", className)}
    >
      <div className="container-page grid grid-cols-[36px_1fr] gap-x-4 py-[clamp(72px,10vw,136px)] md:grid-cols-[1fr_200px_1fr] md:gap-x-0">
        <div className="col-start-1 row-start-1 flex justify-center pt-2 md:col-start-2">
          <RouteMarker />
        </div>
        <p
          aria-hidden
          className={cn(
            "hidden self-start text-[clamp(4rem,8vw,7.5rem)] leading-[0.85] font-extralight tracking-[-0.05em] text-text-strong tabular-nums md:row-start-1 md:block",
            bigCol,
          )}
        >
          {big}
        </p>
        <div className={cn("col-start-2 row-start-1 max-w-[520px]", contentCol)}>
          <p className="eyebrow">
            <span className="md:sr-only">{big}: </span>
            {label}
          </p>
          <h2 id={`${id}-title`} className="display mt-3 text-[clamp(2rem,3.2vw+0.8rem,3.25rem)]">
            {title}
          </h2>
          <div className="mt-6 text-[1.05rem] leading-relaxed text-text">{children}</div>
        </div>
      </div>
    </section>
  );
}
