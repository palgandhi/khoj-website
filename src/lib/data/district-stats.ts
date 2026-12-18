/**
 * Real PM-KUSUM Component-B installation statistics, by district.
 *
 * Shipped as static JSON in the repo (19 KB) rather than stored in Firestore:
 * it is read-only reference data, so this costs zero database reads and is
 * served from the CDN. Regenerate with `npm run seed:build`.
 *
 * Installation counts, HP mix, DISCOM split, vendors and years are real.
 * Median land and bill figures are modelled — see data/seed/DATA_DICTIONARY.md.
 */

import raw from "../../../data/seed/district_stats.json";

export type DistrictStats = {
  installations: number;
  female_share: number;
  median_pump_hp: number;
  pump_hp_mix: Record<string, number>;
  median_land_acres: number;
  median_monthly_bill_rs: number;
  median_monthly_units_kwh: number;
  discoms: Record<string, number>;
  top_vendors: Record<string, number>;
  installs_by_year: Record<string, number>;
  villages_covered: number;
};

const districtStats = raw as Record<string, DistrictStats>;

/** Districts carrying real installation records, most installations first. */
export function listDistricts(): { district: string; installations: number }[] {
  return Object.entries(districtStats)
    .map(([district, s]) => ({ district, installations: s.installations }))
    .sort((a, b) => b.installations - a.installations);
}

/** Case- and spacing-insensitive lookup, since form input will not match the CSV casing. */
export function getDistrictStats(district: string): DistrictStats | null {
  if (!district) return null;
  const key = district.trim().toUpperCase();
  const direct = districtStats[key];
  if (direct) return direct;
  const match = Object.keys(districtStats).find(
    (d) => d.toUpperCase().replace(/\s+/g, "") === key.replace(/\s+/g, ""),
  );
  return match ? districtStats[match] : null;
}

export function totalInstallations(): number {
  return Object.values(districtStats).reduce((sum, s) => sum + s.installations, 0);
}

export { districtStats };
