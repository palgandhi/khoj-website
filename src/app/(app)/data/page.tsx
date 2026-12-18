import type { Metadata } from "next";

import { DataExplorerView } from "@/components/data/data-explorer-view";
import { districtStats, listDistricts, totalInstallations } from "@/lib/data/district-stats";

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

  const topRows = districts.slice(0, 14).map(({ district, installations }) => {
    const s = districtStats[district];
    return {
      district,
      installations,
      medianHp: s.median_pump_hp,
      villages: s.villages_covered,
      discom: Object.keys(s.discoms)[0] ?? "—",
    };
  });

  const topStats = districtStats[districts[0].district];

  return (
    <DataExplorerView
      total={total}
      districtCount={districts.length}
      villages={villages}
      topDistrict={districts[0]}
      topRows={topRows}
      yearRows={yearRows}
      peakYear={peakYear}
      topVendors={topVendors}
      topDistrictMedianLand={topStats.median_land_acres}
      topDistrictMedianBill={topStats.median_monthly_bill_rs}
    />
  );
}
