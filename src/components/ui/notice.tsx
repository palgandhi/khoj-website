import { type ReactNode } from "react";

type Tone = "info" | "warn" | "error";

const tones: Record<Tone, string> = {
  info: "border-teal bg-teal-wash text-ink",
  warn: "border-gold bg-gold-wash text-ink",
  error: "border-crit bg-surface text-ink",
};

const labelTones: Record<Tone, string> = {
  info: "text-teal",
  warn: "text-warn",
  error: "text-crit",
};

export function Notice({
  tone = "info",
  label,
  children,
}: {
  tone?: Tone;
  label?: string;
  children: ReactNode;
}) {
  return (
    <div className={`flex flex-col gap-1.5 border-l-[3px] px-4 py-3 text-sm ${tones[tone]}`}>
      {label ? (
        <span className={`font-mono text-[0.68rem] uppercase tracking-[0.12em] ${labelTones[tone]}`}>
          {label}
        </span>
      ) : null}
      <div className="[&_a]:text-teal [&_a]:underline [&_a]:underline-offset-2">{children}</div>
    </div>
  );
}
