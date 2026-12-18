import type { Metadata } from "next";

import { PageHeader } from "@/components/shell/page-header";
import { Card, CardTitle } from "@/components/ui/card";
import { Notice } from "@/components/ui/notice";
import { Stat } from "@/components/ui/stat";
import { districtStats, listDistricts, totalInstallations } from "@/lib/data/district-stats";
import { titleCaseDistrict } from "@/lib/data/districts";
import { inr, num } from "@/lib/format";

export const metadata: Metadata = { title: "Data" };

export default function DataPage() {
  const districts = listDistricts();
  const total = totalInstallations();
  const villages = Object.values(districtStats).reduce((s, d) => s + d.villages_covered, 0);

  const years: Record<string, number> = {};
  const vendors: Record<string, number> = {};
  for (const d of Object.values(districtStats)) {
    for (const [y, n] of Object.entries(d.installs_by_year)) years[y] = (years[y] ?? 0) + n;
    for (const [v, n] of Object.entries(d.top_vendors)) vendors[v] = (vendors[v] ?? 0) + n;
  }
  const yearRows = Object.entries(years)
    .filter(([y]) => Number(y) >= 2021)
    .sort(([a], [b]) => a.localeCompare(b));
  const peakYear = Math.max(...yearRows.map(([, n]) => n));
  const topVendors = Object.entries(vendors)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 6);

  return (
    <>
      <PageHeader
        eyebrow="Reference data"
        title="What Gujarat has actually installed"
        lede="Real PM-KUSUM Component B beneficiary records. This is what grounds the guidance — not a national average."
      />

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <Stat label="Installations" value={num(total)} tone="teal" sub="Component B, Gujarat" />
        </Card>
        <Card>
          <Stat label="Districts" value={num(districts.length)} />
        </Card>
        <Card>
          <Stat label="Villages reached" value={num(villages)} />
        </Card>
        <Card>
          <Stat label="Largest district" value={titleCaseDistrict(districts[0].district)} tone="gold" sub={`${num(districts[0].installations)} installations`} />
        </Card>
      </div>

      <Notice tone="warn" label="Read this before quoting any figure">
        Installation counts, districts, villages, pump sizes, vendors and years are <strong>real</strong>,
        taken from the published beneficiary list. Land size and bill figures are <strong>modelled</strong>{" "}
        from the KHOJ farmer survey (n=66), because the beneficiary list does not collect them. Farmer
        names are deliberately not stored anywhere in this project.
      </Notice>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardTitle hint="Districts with the most completed installations">By district</CardTitle>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[42rem] text-sm">
              <thead>
                <tr className="border-b border-line text-left font-mono text-[0.66rem] uppercase tracking-[0.1em] text-ink-faint">
                  <th className="py-2 pr-3 font-normal">District</th>
                  <th className="py-2 pr-3 font-normal">Installations</th>
                  <th className="py-2 pr-3 font-normal">Share</th>
                  <th className="py-2 pr-3 font-normal">Median HP</th>
                  <th className="py-2 pr-3 font-normal">Villages</th>
                  <th className="py-2 font-normal">DISCOM</th>
                </tr>
              </thead>
              <tbody>
                {districts.slice(0, 14).map(({ district, installations }) => {
                  const s = districtStats[district];
                  const share = (installations / total) * 100;
                  return (
                    <tr key={district} className="border-b border-line last:border-none">
                      <td className="py-2 pr-3 capitalize">{district.toLowerCase()}</td>
                      <td className="py-2 pr-3 tabular-nums">{num(installations)}</td>
                      <td className="py-2 pr-3">
                        <div className="flex items-center gap-2">
                          <span className="h-1.5 w-20 overflow-hidden rounded-full bg-surface-sunk">
                            <span className="block h-full bg-teal" style={{ width: `${Math.max(share, 1)}%` }} />
                          </span>
                          <span className="tabular-nums text-xs text-ink-faint">{share.toFixed(1)}%</span>
                        </div>
                      </td>
                      <td className="py-2 pr-3 tabular-nums">{s.median_pump_hp}</td>
                      <td className="py-2 pr-3 tabular-nums">{num(s.villages_covered)}</td>
                      <td className="py-2 font-mono text-xs text-ink-soft">
                        {Object.keys(s.discoms)[0] ?? "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>

        <div className="flex flex-col gap-6">
          <Card>
            <CardTitle hint="Installations commissioned each year">Pace of rollout</CardTitle>
            <ul className="flex flex-col gap-2">
              {yearRows.map(([year, n]) => (
                <li key={year} className="flex items-center gap-3">
                  <span className="w-10 shrink-0 font-mono text-xs tabular-nums text-ink-faint">{year}</span>
                  <span className="h-4 flex-1 overflow-hidden rounded-sm bg-surface-sunk">
                    <span className="block h-full bg-gold" style={{ width: `${(n / peakYear) * 100}%` }} />
                  </span>
                  <span className="w-14 shrink-0 text-right font-mono text-xs tabular-nums text-ink-soft">
                    {num(n)}
                  </span>
                </li>
              ))}
            </ul>
          </Card>

          <Card>
            <CardTitle hint="Empanelled vendors by volume">Who installs them</CardTitle>
            <ul className="flex flex-col gap-2 text-sm">
              {topVendors.map(([vendor, n]) => (
                <li key={vendor} className="flex items-baseline justify-between gap-3 border-b border-line pb-2 last:border-none last:pb-0">
                  <span className="text-ink-soft">{vendor}</span>
                  <span className="shrink-0 font-mono text-xs tabular-nums text-ink-faint">{num(n)}</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card>
            <CardTitle>Typical farm in the records</CardTitle>
            <div className="grid grid-cols-2 gap-4">
              <Stat
                label="Median land"
                value={`${districtStats[districts[0].district].median_land_acres} acres`}
                sub="modelled"
              />
              <Stat
                label="Median bill"
                value={inr(districtStats[districts[0].district].median_monthly_bill_rs)}
                sub="modelled, per month"
              />
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
