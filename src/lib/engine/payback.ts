import type { StateConfig } from "@/lib/states";
import type { FarmProfile, PaybackEstimate } from "./types";

/** kW per horsepower. */
const KW_PER_HP = 0.746;
/** Months a pump is actually used in a year. Survey farms irrigate seasonally. */
const IRRIGATION_MONTHS = 8;
/** Median load factor measured in the KHOJ survey (n=66). */
const LOAD_FACTOR = 0.4;

/** Pump sizes a scheme will actually sanction. */
const STANDARD_HP = [2, 3, 5, 7.5, 10];

/**
 * Size the system.
 *
 * An existing pump's HP is the best signal. Without one, fall back to land area
 * using the acreage/HP relationship measured in the survey: roughly 1 acre at
 * 3 HP, 1.4 at 5 HP, 3.8 at 7.5 HP and 5.9 at 10 HP.
 */
export function recommendHp(profile: FarmProfile): number {
  if (profile.pumpHp > 0) return nearestStandardHp(profile.pumpHp);
  const acres = profile.landAcres;
  if (acres <= 1.2) return 3;
  if (acres <= 2.5) return 5;
  if (acres <= 5) return 7.5;
  return 10;
}

export function nearestStandardHp(hp: number): number {
  return STANDARD_HP.reduce((best, c) => (Math.abs(c - hp) < Math.abs(best - hp) ? c : best), STANDARD_HP[0]);
}

/** Interpolate a benchmark cost for a size the table does not list. */
export function systemCostForHp(state: StateConfig, hp: number): number {
  const table = state.pumpCostByHp;
  const exact = table[hp];
  if (exact) return exact;
  const sizes = Object.keys(table)
    .map(Number)
    .sort((a, b) => a - b);
  if (hp <= sizes[0]) return table[sizes[0]];
  if (hp >= sizes[sizes.length - 1]) return table[sizes[sizes.length - 1]];
  const upperIdx = sizes.findIndex((s) => s > hp);
  const lo = sizes[upperIdx - 1];
  const hi = sizes[upperIdx];
  const t = (hp - lo) / (hi - lo);
  return Math.round(table[lo] + t * (table[hi] - table[lo]));
}

/**
 * Annual running cost that solar would displace, as a low/high band.
 *
 * What the farmer reports they spend is the primary anchor — it is a real
 * number from their own pocket. A physics estimate from pump size and run
 * hours is computed as a cross-check, and the band spans both so a mis-stated
 * monthly figure cannot produce a wildly confident payback.
 */
export function annualRunningCost(
  profile: FarmProfile,
  state: StateConfig,
): { low: number; high: number; reported: number; modelled: number } {
  const reported = Math.max(0, profile.monthlyEnergySpendRs) * IRRIGATION_MONTHS;

  const hp = profile.pumpHp > 0 ? profile.pumpHp : recommendHp(profile);
  const unitsPerMonth = hp * KW_PER_HP * profile.pumpHoursPerDay * 30 * LOAD_FACTOR;

  const modelled =
    profile.pumpType === "diesel"
      ? // A diesel set burns roughly 0.25 l per kWh of useful output.
        unitsPerMonth * 0.25 * state.dieselPriceRsPerLitre * IRRIGATION_MONTHS
      : unitsPerMonth * state.tariffRsPerUnit.typical * IRRIGATION_MONTHS;

  const candidates = reported > 0 ? [reported, modelled] : [modelled];
  return {
    low: Math.round(Math.min(...candidates) * 0.85),
    high: Math.round(Math.max(...candidates) * 1.15),
    reported: Math.round(reported),
    modelled: Math.round(modelled),
  };
}

export function estimatePayback(profile: FarmProfile, state: StateConfig): PaybackEstimate {
  const recommendedHp = recommendHp(profile);
  const systemCost = systemCostForHp(state, recommendedHp);

  const categoryTopUp =
    profile.category === "sc_st" || profile.category === "marginal"
      ? state.subsidy.categoryTopUpPercent
      : 0;

  const centralPercent = state.subsidy.centralPercent;
  // The top-up rides on the state share, and the two together are capped so a
  // farmer is never shown a subsidy above 100% of the benchmark cost.
  const statePercent = Math.min(
    state.subsidy.statePercent + categoryTopUp,
    100 - centralPercent,
  );

  const centralSubsidy = Math.round((systemCost * centralPercent) / 100);
  const stateSubsidy = Math.round((systemCost * statePercent) / 100);
  const totalSubsidy = centralSubsidy + stateSubsidy;
  const farmerShare = Math.max(0, systemCost - totalSubsidy);
  const subsidyPercent = centralPercent + statePercent;

  const running = annualRunningCost(profile, state);

  // Solar does not remove every rupee: pumping still has maintenance, and some
  // farms keep a grid or diesel backup for cloudy spells.
  const displaceable = 0.85;
  const annualSavingLow = Math.round(running.low * displaceable);
  const annualSavingHigh = Math.round(running.high * displaceable);

  const paybackPossible = annualSavingLow > 0 && farmerShare > 0;

  // Low years pair with the HIGH saving, high years with the LOW saving.
  const paybackYearsLow = paybackPossible ? round1(farmerShare / annualSavingHigh) : 0;
  const paybackYearsHigh = paybackPossible ? round1(farmerShare / annualSavingLow) : 0;

  const assumptions = [
    `Benchmark installed cost for a ${recommendedHp} HP system in ${state.name}.`,
    `Subsidy taken as ${centralPercent}% central${statePercent > 0 ? ` plus ${statePercent}% state` : ""}.`,
    `Pump assumed to run ${profile.pumpHoursPerDay} hours a day for about ${IRRIGATION_MONTHS} months a year.`,
    `About ${Math.round(displaceable * 100)}% of your present running cost treated as displaceable; the rest covers maintenance and backup.`,
  ];
  if (categoryTopUp > 0) {
    assumptions.push(`Includes a ${categoryTopUp}% category top-up, subject to confirmation by the nodal agency.`);
  }
  if (running.reported > 0 && Math.abs(running.reported - running.modelled) / Math.max(running.reported, 1) > 0.6) {
    assumptions.push(
      "What you reported spending differs substantially from what a pump of this size would typically cost to run, so the range shown is deliberately wide.",
    );
  }

  return {
    recommendedHp,
    systemCost,
    centralSubsidy,
    stateSubsidy,
    totalSubsidy,
    farmerShare,
    subsidyPercent,
    annualSavingLow,
    annualSavingHigh,
    paybackYearsLow,
    paybackYearsHigh,
    paybackPossible,
    assumptions,
  };
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}
