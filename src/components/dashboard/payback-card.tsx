import { Card, CardTitle } from "@/components/ui/card";
import { Stat } from "@/components/ui/stat";
import { inr, years } from "@/lib/format";
import type { PaybackEstimate } from "@/lib/engine/types";

export function PaybackCard({ payback }: { payback: PaybackEstimate }) {
  const subsidyShare = (payback.totalSubsidy / payback.systemCost) * 100;

  return (
    <Card>
      <CardTitle hint={`For a ${payback.recommendedHp} HP system`}>The money</CardTitle>

      <div className="grid grid-cols-2 gap-5">
        <Stat label="System cost" value={inr(payback.systemCost)} sub="Benchmark rate" />
        <Stat label="You pay" value={inr(payback.farmerShare)} tone="gold" sub={`After ${payback.subsidyPercent}% subsidy`} />
      </div>

      {/* Subsidy split, as a single proportional bar. */}
      <div className="flex flex-col gap-2">
        <div className="flex h-2.5 overflow-hidden rounded-full bg-surface-sunk" aria-hidden="true">
          <div className="bg-teal" style={{ width: `${(payback.centralSubsidy / payback.systemCost) * 100}%` }} />
          <div className="bg-good" style={{ width: `${(payback.stateSubsidy / payback.systemCost) * 100}%` }} />
          <div className="bg-gold" style={{ width: `${(payback.farmerShare / payback.systemCost) * 100}%` }} />
        </div>
        <dl className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-ink-soft">
          <div className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-teal" aria-hidden="true" />
            <dt>Central</dt>
            <dd className="tabular-nums">{inr(payback.centralSubsidy)}</dd>
          </div>
          {payback.stateSubsidy > 0 ? (
            <div className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-good" aria-hidden="true" />
              <dt>State</dt>
              <dd className="tabular-nums">{inr(payback.stateSubsidy)}</dd>
            </div>
          ) : null}
          <div className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-gold" aria-hidden="true" />
            <dt>You</dt>
            <dd className="tabular-nums">{inr(payback.farmerShare)}</dd>
          </div>
        </dl>
      </div>

      <hr className="border-line" />

      {payback.paybackPossible ? (
        <div className="grid grid-cols-2 gap-5">
          <Stat
            label="Saved each year"
            value={inr(payback.annualSavingLow)}
            sub={`to ${inr(payback.annualSavingHigh)}`}
            tone="good"
          />
          <Stat
            label="Pays back in"
            value={years(payback.paybackYearsLow, payback.paybackYearsHigh)}
            sub={`${Math.round(subsidyShare)}% of cost covered by subsidy`}
            tone="teal"
          />
        </div>
      ) : (
        <p className="text-sm text-ink-soft">
          You reported almost no spending on irrigation energy, so there is little running cost for solar to
          save. The case here is reliability rather than payback.
        </p>
      )}

      <details className="group">
        <summary className="cursor-pointer text-xs text-ink-faint hover:text-ink-soft">
          What this assumes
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
