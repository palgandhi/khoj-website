"use client";

import { Card, CardTitle } from "@/components/ui/card";
import { Stat } from "@/components/ui/stat";
import type { PaybackEstimate } from "@/lib/engine/types";
import { inr, years } from "@/lib/format";
import { formatMsg } from "@/lib/i18n";
import { useLanguage } from "@/lib/i18n/context";

export function PaybackCard({
  payback,
  isComponentAOnly = false,
  landAcres,
}: {
  payback: PaybackEstimate;
  isComponentAOnly?: boolean;
  landAcres: number;
}) {
  const { t } = useLanguage();

  if (isComponentAOnly) {
    return (
      <Card>
        <CardTitle>{t.dashboard.compATitle}</CardTitle>
        <p className="text-sm text-ink-soft">{t.dashboard.compABody}</p>
        <p className="text-xs text-ink-faint">
          {formatMsg(t.dashboard.compACapacityNote, { acres: landAcres })}
        </p>
      </Card>
    );
  }

  const subsidyShare = (payback.totalSubsidy / payback.systemCost) * 100;

  return (
    <Card>
      <CardTitle hint={formatMsg(t.dashboard.moneyHint, { hp: payback.recommendedHp })}>
        {t.dashboard.moneyTitle}
      </CardTitle>

      <div className="grid grid-cols-2 gap-5">
        <Stat
          label={t.dashboard.systemCost}
          value={inr(payback.systemCost)}
          sub={t.dashboard.benchmarkSub}
        />
        <Stat
          label={t.dashboard.youPay}
          value={inr(payback.farmerShare)}
          tone="gold"
          sub={formatMsg(t.dashboard.afterSubsidySub, { percent: payback.subsidyPercent })}
        />
      </div>

      {/* Subsidy split proportional bar */}
      <div className="flex flex-col gap-2">
        <div className="flex h-2.5 overflow-hidden rounded-full bg-surface-sunk" aria-hidden="true">
          <div className="bg-teal" style={{ width: `${(payback.centralSubsidy / payback.systemCost) * 100}%` }} />
          <div className="bg-good" style={{ width: `${(payback.stateSubsidy / payback.systemCost) * 100}%` }} />
          <div className="bg-gold" style={{ width: `${(payback.farmerShare / payback.systemCost) * 100}%` }} />
        </div>
        <dl className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-soft">
          <div className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-teal" aria-hidden="true" />
            <dt>{t.dashboard.centralLabel}</dt>
            <dd className="tabular-nums">{inr(payback.centralSubsidy)}</dd>
          </div>
          {payback.stateSubsidy > 0 ? (
            <div className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-good" aria-hidden="true" />
              <dt>{t.dashboard.stateLabel}</dt>
              <dd className="tabular-nums">{inr(payback.stateSubsidy)}</dd>
            </div>
          ) : null}
          <div className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-gold" aria-hidden="true" />
            <dt>{t.dashboard.youLabel}</dt>
            <dd className="tabular-nums">{inr(payback.farmerShare)}</dd>
          </div>
        </dl>
      </div>

      <hr className="border-line" />

      {payback.paybackPossible ? (
        <div className="grid grid-cols-2 gap-5">
          <Stat
            label={t.dashboard.savedEachYear}
            value={inr(payback.annualSavingLow)}
            sub={formatMsg(t.dashboard.toAmount, { amount: inr(payback.annualSavingHigh) })}
            tone="good"
          />
          <Stat
            label={t.dashboard.paysBackIn}
            value={years(payback.paybackYearsLow, payback.paybackYearsHigh)}
            sub={formatMsg(t.dashboard.subsidyCovered, { percent: Math.round(subsidyShare) })}
            tone="teal"
          />
        </div>
      ) : (
        <p className="text-sm text-ink-soft">{t.dashboard.noSavingNote}</p>
      )}

      <details className="group">
        <summary className="cursor-pointer text-xs text-ink-faint hover:text-ink-soft">
          {t.dashboard.howCalculated}
        </summary>
        <ul className="mt-2 flex list-disc flex-col gap-1 pl-4 text-xs text-ink-soft">
          {payback.assumptions.map((a) => (
            <li key={a}>{a}</li>
          ))}
        </ul>
      </details>
    </Card>
  );
}
