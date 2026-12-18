import type { Metadata } from "next";

import { Notice } from "@/components/ui/notice";
import { getDistrictStats, listDistricts, totalInstallations } from "@/lib/data/district-stats";

export const metadata: Metadata = { title: "Dashboard" };

export default function DashboardPage() {
  const districts = listDistricts();
  const total = totalInstallations();

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-6 py-12">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-ink-soft">
          Your recommendation, payback estimate and matched schemes will appear here.
        </p>
      </div>

      <Notice tone="info" label="Phase 4 and 5">
        The rules engine fills this in: eligibility verdict, cost after subsidy, payback range, and
        matched schemes — all computed before any AI is involved.
      </Notice>

      <section className="flex flex-col gap-3">
        <h2 className="font-mono text-[0.72rem] uppercase tracking-[0.1em] text-teal">
          Reference data loaded
        </h2>
        <p className="text-sm text-ink-soft">
          {total.toLocaleString("en-IN")} real installations across {districts.length} districts,
          read from static JSON — zero Firestore reads.
        </p>
        <div className="overflow-x-auto rounded-sm border border-line bg-surface">
          <table className="w-full min-w-[32rem] text-sm">
            <thead>
              <tr className="bg-surface-sunk text-left font-mono text-[0.68rem] uppercase tracking-[0.1em] text-ink-faint">
                <th className="px-3 py-2">District</th>
                <th className="px-3 py-2">Installations</th>
                <th className="px-3 py-2">Median HP</th>
                <th className="px-3 py-2">Villages</th>
              </tr>
            </thead>
            <tbody>
              {districts.slice(0, 8).map(({ district, installations }) => {
                const s = getDistrictStats(district);
                return (
                  <tr key={district} className="border-t border-line">
                    <td className="px-3 py-2 capitalize">{district.toLowerCase()}</td>
                    <td className="px-3 py-2 tabular-nums">
                      {installations.toLocaleString("en-IN")}
                    </td>
                    <td className="px-3 py-2 tabular-nums">{s?.median_pump_hp ?? "—"}</td>
                    <td className="px-3 py-2 tabular-nums">{s?.villages_covered ?? "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
