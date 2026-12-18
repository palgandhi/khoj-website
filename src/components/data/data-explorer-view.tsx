"use client";

import { PageHeader } from "@/components/shell/page-header";
import { Card, CardTitle } from "@/components/ui/card";
import { Notice } from "@/components/ui/notice";
import { Stat } from "@/components/ui/stat";
import { titleCaseDistrict } from "@/lib/data/districts";
import { inr, num } from "@/lib/format";
import { formatMsg } from "@/lib/i18n";
import { useLanguage } from "@/lib/i18n/context";

type DistrictRow = {
  district: string;
  installations: number;
  medianHp: number;
  villages: number;
  discom: string;
};

export function DataExplorerView({
  total,
  districtCount,
  villages,
  topDistrict,
  topRows,
  yearRows,
  peakYear,
  topVendors,
  topDistrictMedianLand,
  topDistrictMedianBill,
}: {
  total: number;
  districtCount: number;
  villages: number;
  topDistrict: { district: string; installations: number };
  topRows: DistrictRow[];
  yearRows: [string, number][];
  peakYear: number;
  topVendors: [string, number][];
  topDistrictMedianLand: number;
  topDistrictMedianBill: number;
}) {
  const { t } = useLanguage();
  const topDistrictName = titleCaseDistrict(topDistrict.district);

  return (
    <>
      <PageHeader
        eyebrow={t.dataPage.eyebrow}
        title={t.dataPage.title}
        lede={t.dataPage.lede}
      />

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <Stat
            label={t.dataPage.statInstallations}
            value={num(total)}
            tone="teal"
            sub={t.dataPage.statInstallationsSub}
          />
        </Card>
        <Card>
          <Stat label={t.dataPage.statDistricts} value={num(districtCount)} />
        </Card>
        <Card>
          <Stat label={t.dataPage.statVillages} value={num(villages)} />
        </Card>
        <Card>
          <Stat
            label={t.dataPage.statLargest}
            value={topDistrictName}
            tone="gold"
            sub={formatMsg(t.dataPage.statLargestSub, { count: num(topDistrict.installations) })}
          />
        </Card>
      </div>

      <Notice tone="warn" label={t.dataPage.noticeLabel}>
        {t.dataPage.noticeBody}
      </Notice>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <Card>
          <CardTitle hint={t.dataPage.byDistrictHint}>{t.dataPage.byDistrictTitle}</CardTitle>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[36rem] text-sm">
              <thead>
                <tr className="border-b border-line text-left font-mono text-[0.66rem] uppercase tracking-[0.1em] text-ink-faint">
                  <th className="py-2 pr-3 font-normal">{t.dataPage.colDistrict}</th>
                  <th className="py-2 pr-3 font-normal">{t.dataPage.colInstallations}</th>
                  <th className="py-2 pr-3 font-normal">{t.dataPage.colShare}</th>
                  <th className="py-2 pr-3 font-normal">{t.dataPage.colMedianHp}</th>
                  <th className="py-2 pr-3 font-normal">{t.dataPage.colVillages}</th>
                  <th className="py-2 font-normal">{t.dataPage.colDiscom}</th>
                </tr>
              </thead>
              <tbody>
                {topRows.map((row) => {
                  const share = (row.installations / total) * 100;
                  return (
                    <tr key={row.district} className="border-b border-line last:border-none">
                      <td className="py-2 pr-3">{titleCaseDistrict(row.district)}</td>
                      <td className="py-2 pr-3 tabular-nums">{num(row.installations)}</td>
                      <td className="py-2 pr-3">
                        <div className="flex items-center gap-2">
                          <span className="h-1.5 w-16 overflow-hidden rounded-full bg-surface-sunk">
                            <span
                              className="block h-full bg-teal"
                              style={{ width: `${Math.max(share, 1)}%` }}
                            />
                          </span>
                          <span className="tabular-nums text-xs text-ink-faint">
                            {share.toFixed(1)}%
                          </span>
                        </div>
                      </td>
                      <td className="py-2 pr-3 tabular-nums">{row.medianHp}</td>
                      <td className="py-2 pr-3 tabular-nums">{num(row.villages)}</td>
                      <td className="py-2 font-mono text-xs text-ink-soft">{row.discom}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>

        <div className="flex flex-col gap-6">
          <Card>
            <CardTitle hint={t.dataPage.paceHint}>{t.dataPage.paceTitle}</CardTitle>
            <ul className="flex flex-col gap-2">
              {yearRows.map(([year, n]) => (
                <li key={year} className="flex items-center gap-3">
                  <span className="w-10 shrink-0 font-mono text-xs tabular-nums text-ink-faint">
                    {year}
                  </span>
                  <span className="h-4 flex-1 overflow-hidden rounded-sm bg-surface-sunk">
                    <span
                      className="block h-full bg-gold"
                      style={{ width: `${(n / peakYear) * 100}%` }}
                    />
                  </span>
                  <span className="w-14 shrink-0 text-right font-mono text-xs tabular-nums text-ink-soft">
                    {num(n)}
                  </span>
                </li>
              ))}
            </ul>
          </Card>

          <Card>
            <CardTitle hint={t.dataPage.vendorsHint}>{t.dataPage.vendorsTitle}</CardTitle>
            <ul className="flex flex-col gap-2 text-sm">
              {topVendors.map(([vendor, n]) => (
                <li
                  key={vendor}
                  className="flex items-baseline justify-between gap-3 border-b border-line pb-2 last:border-none last:pb-0"
                >
                  <span className="text-ink-soft">{vendor}</span>
                  <span className="shrink-0 font-mono text-xs tabular-nums text-ink-faint">
                    {num(n)}
                  </span>
                </li>
              ))}
            </ul>
          </Card>

          <Card>
            <CardTitle hint={t.dataPage.typicalHint}>
              {formatMsg(t.dataPage.typicalTitle, { district: topDistrictName })}
            </CardTitle>
            <div className="grid grid-cols-2 gap-4">
              <Stat
                label={t.dataPage.typicalLand}
                value={`${topDistrictMedianLand} ${t.common.acresUnit}`}
              />
              <Stat
                label={t.dataPage.typicalBill}
                value={inr(topDistrictMedianBill)}
                sub={t.dataPage.typicalBillSub}
              />
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
