import { Badge } from "@/components/ui/badge";
import type { Assessment, Verdict } from "@/lib/engine/types";

const verdictMeta: Record<Verdict, { label: string; tone: "good" | "warn" | "crit" | "teal"; bar: string }> = {
  strong: { label: "Strong fit", tone: "good", bar: "bg-good" },
  moderate: { label: "Worth considering", tone: "teal", bar: "bg-teal" },
  weak: { label: "Weak case", tone: "warn", bar: "bg-warn" },
  not_yet: { label: "Not yet", tone: "crit", bar: "bg-crit" },
};

export function VerdictCard({ assessment }: { assessment: Assessment }) {
  const meta = verdictMeta[assessment.verdict];

  return (
    <section className="relative overflow-hidden rounded border border-line bg-surface">
      <div className={`absolute inset-x-0 top-0 h-1 ${meta.bar}`} aria-hidden="true" />
      <div className="flex flex-col gap-4 p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-3">
          <Badge tone={meta.tone}>{meta.label}</Badge>
          {assessment.districtInstallations ? (
            <span className="text-xs text-ink-faint">
              {assessment.districtInstallations.toLocaleString("en-IN")} farmers in{" "}
              {assessment.district.toLowerCase()} have already installed
            </span>
          ) : null}
        </div>

        <h2 className="text-balance text-2xl font-semibold tracking-tight sm:text-3xl">
          {assessment.headline}
        </h2>

        <div className="flex flex-col gap-2 text-ink-soft">
          {assessment.reasoning.map((r) => (
            <p key={r}>{r}</p>
          ))}
        </div>
      </div>
    </section>
  );
}
