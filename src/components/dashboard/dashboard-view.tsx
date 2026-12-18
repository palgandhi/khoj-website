"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { PageHeader } from "@/components/shell/page-header";
import { Card, CardTitle } from "@/components/ui/card";
import { Notice } from "@/components/ui/notice";
import { Spinner } from "@/components/ui/spinner";
import { Stat } from "@/components/ui/stat";
import { getDistrictStats } from "@/lib/data/district-stats";
import { titleCaseDistrict } from "@/lib/data/districts";
import { assess } from "@/lib/engine/assess";
import type { Assessment, FarmProfile } from "@/lib/engine/types";
import { useAuth } from "@/lib/firebase/auth-context";
import { loadFarmProfile, saveAssessment } from "@/lib/firebase/farm";
import { inr, num } from "@/lib/format";
import { formatMsg, localizeAssessment } from "@/lib/i18n";
import { useLanguage } from "@/lib/i18n/context";
import { getDiscomName, getStateConfig } from "@/lib/states";
import { Explanation } from "./explanation";
import { PaybackCard } from "./payback-card";
import { SchemeList } from "./scheme-list";
import { VerdictCard } from "./verdict-card";

export function DashboardView() {
  const { user } = useAuth();
  const { locale, t } = useLanguage();
  const [profile, setProfile] = useState<FarmProfile | null>(null);
  const [rawAssessment, setRawAssessment] = useState<Assessment | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function run() {
      if (!user) return;
      try {
        const p = await loadFarmProfile(user.uid);
        if (cancelled) return;
        setProfile(p);
        if (p) {
          const a = assess(p);
          setRawAssessment(a);

          // Avoid appending duplicate assessment logs on plain page reloads.
          const hash = JSON.stringify(p);
          const sessionKey = `khoj_saved_${user.uid}`;
          const prevHash =
            typeof window !== "undefined" ? window.sessionStorage.getItem(sessionKey) : null;
          if (prevHash !== hash) {
            if (typeof window !== "undefined") window.sessionStorage.setItem(sessionKey, hash);
            void saveAssessment(user.uid, a).catch(() => {
              // History is a nice-to-have; never block the dashboard on it.
            });
          }
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void run();
    return () => {
      cancelled = true;
    };
  }, [user]);

  const assessment = useMemo(() => {
    if (!rawAssessment || !profile) return null;
    return localizeAssessment(rawAssessment, profile, locale);
  }, [rawAssessment, profile, locale]);

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Spinner label={t.dashboard.loadingLabel} />
      </div>
    );
  }

  if (!profile || !assessment) {
    return (
      <>
        <PageHeader title={t.dashboard.title} lede={t.dashboard.emptyBody} />
        <Card className="max-w-xl">
          <CardTitle>{t.dashboard.emptyTitle}</CardTitle>
          <p className="text-ink-soft">{t.dashboard.emptyBody}</p>
          <Link
            href="/onboarding"
            className="inline-flex w-fit items-center rounded-sm bg-teal px-5 py-2.5 text-sm font-medium text-white hover:opacity-90"
          >
            {t.dashboard.emptyCta}
          </Link>
        </Card>
      </>
    );
  }

  const stats = getDistrictStats(assessment.district);
  const stateCfg = getStateConfig(assessment.stateKey);
  const discomFull = getDiscomName(stateCfg, assessment.discom);
  const isComponentAOnly =
    assessment.primarySchemeSlug === "pm-kusum-a" && profile.pumpType === "none";

  return (
    <>
      <PageHeader
        eyebrow={`${titleCaseDistrict(assessment.district)} · ${assessment.stateName}${assessment.discom ? ` · ${assessment.discom}` : ""}`}
        title={t.dashboard.title}
        lede={t.dashboard.lede}
        actions={
          <Link
            href="/onboarding"
            className="inline-flex items-center rounded-sm border border-line bg-surface px-4 py-2 text-sm font-medium hover:bg-surface-sunk"
          >
            {t.common.editDetails}
          </Link>
        }
      />

      {!assessment.stateVerified ? (
        <Notice tone="warn" label={t.dashboard.unverifiedTitle}>
          {t.dashboard.unverifiedBody}
        </Notice>
      ) : null}

      <Notice tone="warn" label={t.dashboard.windowNoticeTitle}>
        {t.dashboard.windowNoticeShort}
      </Notice>

      <div className="grid gap-6 lg:grid-cols-[1.45fr_1fr]">
        <div className="flex flex-col gap-6">
          <VerdictCard assessment={assessment} />
          <Explanation profile={profile} />
          <SchemeList schemes={assessment.schemes} />
        </div>

        <div className="flex flex-col gap-6">
          <PaybackCard
            payback={assessment.payback}
            isComponentAOnly={isComponentAOnly}
            landAcres={profile.landAcres}
          />

          {stats ? (
            <Card>
              <CardTitle hint={t.dashboard.districtHint}>
                {formatMsg(t.dashboard.districtTitle, {
                  district: titleCaseDistrict(assessment.district),
                })}
              </CardTitle>
              <div className="grid grid-cols-2 gap-5">
                <Stat label={t.dashboard.statInstallations} value={num(stats.installations)} tone="teal" />
                <Stat label={t.dashboard.statVillages} value={num(stats.villages_covered)} />
                <Stat label={t.dashboard.statCommonSize} value={`${stats.median_pump_hp} HP`} />
                <Stat
                  label={t.dashboard.statTypicalBill}
                  value={inr(stats.median_monthly_bill_rs)}
                  sub={t.dashboard.perMonthSub}
                />
              </div>
              <Link href="/data" className="text-sm text-teal underline underline-offset-2">
                {t.dashboard.seeFullData}
              </Link>
            </Card>
          ) : null}

          <Card>
            <CardTitle>{t.dashboard.applyTitle}</CardTitle>
            <p className="text-sm text-ink-soft">
              {t.dashboard.applyBodyPrefix}
              <a
                href={assessment.nodalAgency.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-teal underline underline-offset-2"
              >
                {assessment.nodalAgency.name}
              </a>
              {assessment.discom ? (
                <>
                  {t.dashboard.applyBodyDiscom}
                  <strong className="text-ink">
                    {assessment.discom}
                    {discomFull && discomFull !== assessment.discom ? ` (${discomFull})` : ""}
                  </strong>
                </>
              ) : null}
              {t.dashboard.applyBodySuffix}
            </p>
            <div className="border-t border-line pt-3">
              <p className="mb-1.5 text-xs font-medium text-ink">{t.dashboard.importantNotes}</p>
              <ul className="flex list-disc flex-col gap-1.5 pl-4 text-xs text-ink-soft">
                {assessment.caveats.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
