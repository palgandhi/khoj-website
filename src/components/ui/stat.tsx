import type { ReactNode } from "react";

export function Stat({
  label,
  value,
  sub,
  tone = "default",
}: {
  label: string;
  value: ReactNode;
  sub?: string;
  tone?: "default" | "gold" | "teal" | "good";
}) {
  const tones = {
    default: "text-ink",
    gold: "text-gold",
    teal: "text-teal",
    good: "text-good",
  } as const;

  return (
    <div className="flex flex-col gap-1">
      <span className="font-mono text-[0.68rem] uppercase tracking-[0.1em] text-ink-faint">{label}</span>
      <span className={`text-2xl font-semibold tabular-nums tracking-tight ${tones[tone]}`}>{value}</span>
      {sub ? <span className="text-xs text-ink-soft">{sub}</span> : null}
    </div>
  );
}
