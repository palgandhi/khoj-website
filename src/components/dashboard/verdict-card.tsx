"use client";

import { Badge } from "@/components/ui/badge";
import type { Assessment, Verdict } from "@/lib/engine/types";
import { formatMsg } from "@/lib/i18n";
import { useLanguage } from "@/lib/i18n/context";
import { inr } from "@/lib/format";

const verdictStyle: Record<Verdict, { tone: "good" | "warn" | "crit" | "teal"; bar: string }> = {
  strong: { tone: "good", bar: "bg-good" },
  moderate: { tone: "teal", bar: "bg-teal" },
  weak: { tone: "warn", bar: "bg-warn" },
  not_yet: { tone: "crit", bar: "bg-crit" },
};

export function VerdictCard({ assessment }: { assessment: Assessment }) {
  const { t } = useLanguage();
  const style = verdictStyle[assessment.verdict];
  const primary = assessment.schemes.find((s) => s.slug === assessment.primarySchemeSlug) ?? null;
  const isCompAOnly = assessment.primarySchemeSlug === "pm-kusum-a" && !assessment.payback.paybackPossible;

  const paybackText = isCompAOnly
    ? t.dashboard.kpiLandBased
    : assessment.payback.paybackPossible
      ? assessment.payback.paybackYearsLow === assessment.payback.paybackYearsHigh
        ? formatMsg(t.dashboard.yearsSingle, { low: assessment.payback.paybackYearsLow })
        : formatMsg(t.dashboard.yearsRange, {
            low: assessment.payback.paybackYearsLow,
            high: assessment.payback.paybackYearsHigh,
          })
      : "—";

  return (
    <section className="relative overflow-hidden rounded border border-line bg-surface">
      <div className={`absolute inset-x-0 top-0 h-1.5 ${style.bar}`} aria-hidden="true" />
      <div className="flex flex-col gap-5 p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-3">
          <Badge tone={style.tone}>{t.dashboard.verdictBadges[assessment.verdict]}</Badge>
          {assessment.districtInstallations ? (
            <span className="text-xs text-ink-faint">
              {formatMsg(t.dashboard.farmersInstalled, {
                count: assessment.districtInstallations.toLocaleString("en-IN"),
                district: assessment.district.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase()),
              })}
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

        {/* At-a-glance 3-item summary strip */}
        <div className="grid gap-3 rounded-sm border border-line bg-surface-sunk/50 p-4 sm:grid-cols-3">
          <div className="flex flex-col gap-0.5">
            <span className="text-xs text-ink-faint">{t.dashboard.kpiBestOption}</span>
            <span className="text-base font-semibold text-teal">
              {primary ? primary.shortName : t.dashboard.kpiNoMatch}
            </span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-xs text-ink-faint">{t.dashboard.kpiYourCost}</span>
            <span className="font-mono text-base font-semibold tabular-nums text-ink">
              {isCompAOnly ? t.dashboard.kpiLandBased : inr(assessment.payback.farmerShare)}
            </span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-xs text-ink-faint">{t.dashboard.kpiPayback}</span>
            <span className="font-mono text-base font-semibold tabular-nums text-ink">
              {paybackText}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
