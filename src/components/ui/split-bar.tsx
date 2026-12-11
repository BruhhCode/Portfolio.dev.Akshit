import { cn } from "@/lib/utils";

type Contribution = { human: number; aiAssisted: number; aiGenerated: number };

const segments = [
  {
    key: "human",
    label: "Human",
    color: "bg-human",
    pattern: "",
    desc: "Designed, decided or hand-written by me.",
  },
  {
    key: "aiAssisted",
    label: "AI-assisted",
    color: "bg-ai-assisted",
    pattern:
      "bg-[repeating-linear-gradient(135deg,transparent_0_3px,oklch(0_0_0/0.25)_3px_5px)]",
    desc: "AI drafted it; I rewrote or reviewed it heavily.",
  },
  {
    key: "aiGenerated",
    label: "AI-generated",
    color: "bg-ai-generated",
    pattern: "bg-[radial-gradient(oklch(0_0_0/0.3)_1px,transparent_1.2px)] bg-[length:5px_5px]",
    desc: "AI produced it; I reviewed, tested and shipped it.",
  },
] as const;

/** Signature component: honest Human ⟷ AI contribution split. */
export function SplitBar({
  value,
  size = "mini",
  showLegend = false,
  className,
}: {
  value: Contribution;
  size?: "mini" | "full";
  showLegend?: boolean;
  className?: string;
}) {
  const label = `Human ${value.human}%, AI-assisted ${value.aiAssisted}%, AI-generated ${value.aiGenerated}%`;
  return (
    <div className={className}>
      <div
        role="img"
        aria-label={label}
        title={label}
        className={cn("flex w-full gap-[2px]", size === "mini" ? "h-1.5" : "h-3.5")}
      >
        {segments.map((s) => {
          const pct = value[s.key];
          if (!pct) return null;
          return (
            <span
              key={s.key}
              className={cn("h-full rounded-full", s.color)}
              style={{ width: `${pct}%` }}
            >
              <span className={cn("block h-full w-full rounded-full", s.pattern)} />
            </span>
          );
        })}
      </div>
      {showLegend && (
        <dl className="mt-4 grid gap-3 sm:grid-cols-3">
          {segments.map((s) => (
            <div key={s.key} className="flex gap-2.5">
              <span className={cn("mt-1.5 size-2.5 shrink-0 rounded-full", s.color)} aria-hidden />
              <div>
                <dt className="text-sm text-text-strong">
                  {s.label} <span className="font-mono text-muted">{value[s.key]}%</span>
                </dt>
                <dd className="text-xs text-muted">{s.desc}</dd>
              </div>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
