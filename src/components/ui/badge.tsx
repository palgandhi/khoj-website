import type { ReactNode } from "react";

type Tone = "neutral" | "good" | "warn" | "crit" | "teal";

const tones: Record<Tone, string> = {
  neutral: "border-line text-ink-soft",
  good: "border-good/40 text-good",
  warn: "border-warn/40 text-warn",
  crit: "border-crit/40 text-crit",
  teal: "border-teal/40 text-teal",
};

export function Badge({ tone = "neutral", children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 font-mono text-[0.66rem] uppercase tracking-[0.08em] ${tones[tone]}`}
    >
      {children}
    </span>
  );
}
