"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { PageHeader } from "@/components/shell/page-header";
import { Card, CardTitle } from "@/components/ui/card";
import { Notice } from "@/components/ui/notice";
import { Spinner } from "@/components/ui/spinner";
import { Stat } from "@/components/ui/stat";
import { getDistrictStats } from "@/lib/data/district-stats";
import { titleCaseDistrict } from "@/lib/data/districts";
import { assess } from "@/lib/engine/assess";
import type { Assessment, FarmProfile } from "@/lib/engine/types";
import { inr, num } from "@/lib/format";
import { useAuth } from "@/lib/firebase/auth-context";
import { loadFarmProfile, saveAssessment } from "@/lib/firebase/farm";
import { Explanation } from "./explanation";
import { PaybackCard } from "./payback-card";
import { SchemeList } from "./scheme-list";
import { VerdictCard } from "./verdict-card";

export function DashboardView() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<FarmProfile | null>(null);
  const [assessment, setAssessment] = useState<Assessment | null>(null);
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
          // The engine runs client-side too — it is pure, so there is no reason
          // to make a network round trip just to render the page.
          const a = assess(p);
          setAssessment(a);
          void saveAssessment(user.uid, a).catch(() => {
            // History is a nice-to-have; never block the dashboard on it.
          });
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

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Spinner label="Working out your result" />
      </div>
    );
  }

  if (!profile || !assessment) {
    return (
      <>
        <PageHeader title="Dashboard" lede="Tell us about your farm and we will work out where you stand." />
        <Card className="max-w-xl">
          <CardTitle>Nothing here yet</CardTitle>
          <p className="text-ink-soft">
            Fill in your farm details and we will tell you whether a solar pump makes sense, what it costs
            after subsidy, and which PM-KUSUM component fits.
          </p>
          <Link
            href="/onboarding"
            className="inline-flex w-fit items-center rounded-sm bg-teal px-5 py-2.5 text-sm font-medium text-white hover:opacity-90"
          >
            Enter your farm details
          </Link>
        </Card>
      </>
    );
  }

  const stats = getDistrictStats(assessment.district);

  return (
    <>
      <PageHeader
        eyebrow={`${titleCaseDistrict(assessment.district)} · ${assessment.stateName}${assessment.discom ? ` · ${assessment.discom}` : ""}`}
        title="Your result"
        lede="Computed from your details using benchmark subsidy rates. Every figure is indicative."
        actions={
          <Link
            href="/onboarding"
            className="inline-flex items-center rounded-sm border border-line bg-surface px-4 py-2 text-sm hover:bg-surface-sunk"
          >
            Edit details
          </Link>
        }
      />

      {!assessment.stateVerified ? (
        <Notice tone="warn" label="Rates not verified for your state">
          We only hold verified subsidy rates for Gujarat so far. For other states we count the central
          share only, so your real cost is likely lower than shown. Confirm with your state nodal agency.
        </Notice>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="flex flex-col gap-6 xl:col-span-2">
          <VerdictCard assessment={assessment} />
          <Explanation profile={profile} />
          <SchemeList schemes={assessment.schemes} />
        </div>

        <div className="flex flex-col gap-6">
          <PaybackCard payback={assessment.payback} />

          {stats ? (
            <Card>
              <CardTitle hint="Real PM-KUSUM Component B records">
                {titleCaseDistrict(assessment.district)} so far
              </CardTitle>
              <div className="grid grid-cols-2 gap-5">
                <Stat label="Installations" value={num(stats.installations)} tone="teal" />
                <Stat label="Villages covered" value={num(stats.villages_covered)} />
                <Stat label="Most common size" value={`${stats.median_pump_hp} HP`} />
                <Stat label="Typical bill before" value={inr(stats.median_monthly_bill_rs)} sub="per month" />
              </div>
              <Link href="/data" className="text-sm text-teal underline underline-offset-2">
                See the full dataset →
              </Link>
            </Card>
          ) : null}

          <Card>
            <CardTitle>Where you apply</CardTitle>
            <p className="text-sm text-ink-soft">
              Applications go through{" "}
              <a
                href={assessment.nodalAgency.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-teal underline underline-offset-2"
              >
                {assessment.nodalAgency.name}
              </a>
              {assessment.discom ? (
                <>
                  {" "}
                  and your distribution company, <strong className="text-ink">{assessment.discom}</strong>
                </>
              ) : null}
              . There is no central form you can fill in.
            </p>
            <ul className="flex list-disc flex-col gap-1.5 pl-4 text-xs text-ink-soft">
              {assessment.caveats.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </>
  );
}
