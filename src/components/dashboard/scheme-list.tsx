"use client";

import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Card, CardTitle } from "@/components/ui/card";
import type { SchemeMatch } from "@/lib/engine/types";
import { formatMsg } from "@/lib/i18n";
import { useLanguage } from "@/lib/i18n/context";

export function SchemeList({ schemes }: { schemes: SchemeMatch[] }) {
  const { t } = useLanguage();
  const eligible = schemes.filter((s) => s.eligible);
  const rest = schemes.filter((s) => !s.eligible);

  return (
    <Card>
      <CardTitle
        hint={formatMsg(t.dashboard.schemesHint, {
          eligible: eligible.length,
          total: schemes.length,
        })}
      >
        {t.dashboard.schemesTitle}
      </CardTitle>

      {eligible.length ? (
        <ul className="flex flex-col divide-y divide-line">
          {eligible.map((s) => (
            <SchemeRow key={s.slug} scheme={s} />
          ))}
        </ul>
      ) : null}

      {rest.length ? (
        <details className="group" open={eligible.length === 0}>
          <summary className="cursor-pointer text-xs text-ink-faint hover:text-ink-soft">
            {formatMsg(t.dashboard.otherOptionsSummary, { count: rest.length })}
          </summary>
          <ul className="mt-3 flex flex-col divide-y divide-line">
            {rest.map((s) => (
              <SchemeRow key={s.slug} scheme={s} muted />
            ))}
          </ul>
        </details>
      ) : null}
    </Card>
  );
}

function SchemeRow({ scheme, muted = false }: { scheme: SchemeMatch; muted?: boolean }) {
  const { t } = useLanguage();

  return (
    <li className="py-4 first:pt-0 last:pb-0">
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`text-base font-semibold ${muted ? "text-ink-soft" : "text-ink"}`}>
              {scheme.shortName}
            </span>
            {scheme.eligible ? (
              <Badge tone="good">{t.dashboard.eligibleBadge}</Badge>
            ) : (
              <Badge tone="neutral">{t.dashboard.notEligibleBadge}</Badge>
            )}
          </div>
          <Link
            href={`/schemes/${scheme.slug}`}
            className="text-xs font-medium text-teal underline underline-offset-2 hover:opacity-80"
          >
            {t.dashboard.readGuide}
          </Link>
        </div>

        <p className="text-sm text-ink-soft">{scheme.whyItMatters}</p>

        {/* Eligibility & document checklist */}
        <ul className="grid gap-1.5 sm:grid-cols-2">
          {scheme.checks.map((c) => (
            <li
              key={c.label}
              className="flex items-start gap-2 rounded-sm bg-surface-sunk/50 px-2.5 py-2 text-xs"
            >
              <span
                aria-hidden="true"
                className={`mt-0.5 font-mono font-bold ${
                  c.passed ? "text-good" : c.blocking ? "text-crit" : "text-warn"
                }`}
              >
                {c.passed ? "✓" : "✕"}
              </span>
              <div className="flex flex-col gap-0.5">
                <span className="font-medium text-ink">{c.label}</span>
                <span className="text-ink-faint">{c.detail}</span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </li>
  );
}
