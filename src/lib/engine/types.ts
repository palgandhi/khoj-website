/** Domain types shared by the rules engine, the form and the UI. */

export type PumpType = "diesel" | "electric" | "none";
export type LandTenure = "own" | "both" | "rented";
export type FarmerCategory = "general" | "sc_st" | "small" | "marginal";

/** What the farmer tells us. Mirrors the KHOJ survey schema, trimmed to what drives a decision. */
export type FarmProfile = {
  state: string;
  district: string;
  landAcres: number;
  landTenure: LandTenure;
  pumpType: PumpType;
  /** 0 when there is no pump. */
  pumpHp: number;
  pumpHoursPerDay: number;
  /** Diesel or electricity, whichever they actually pay for irrigation. */
  monthlyEnergySpendRs: number;
  gridConnected: boolean;
  hasLandProof: boolean;
  category: FarmerCategory;
  hasBankAccount: boolean;
  irrigationSource: string;
};

export type Verdict = "strong" | "moderate" | "weak" | "not_yet";

export type EligibilityCheck = {
  label: string;
  passed: boolean;
  /** Blocking checks make a scheme ineligible; advisory ones only weaken it. */
  blocking: boolean;
  detail: string;
};

export type SchemeMatch = {
  slug: string;
  name: string;
  shortName: string;
  eligible: boolean;
  /** 0-100, used only for ordering the list. */
  score: number;
  checks: EligibilityCheck[];
  whyItMatters: string;
};

export type Money = number;

export type PaybackEstimate = {
  recommendedHp: number;
  systemCost: Money;
  centralSubsidy: Money;
  stateSubsidy: Money;
  totalSubsidy: Money;
  farmerShare: Money;
  subsidyPercent: number;
  annualSavingLow: Money;
  annualSavingHigh: Money;
  paybackYearsLow: number;
  paybackYearsHigh: number;
  /** Null when no sensible payback exists (no running cost to save). */
  paybackPossible: boolean;
  assumptions: string[];
};

export type Assessment = {
  verdict: Verdict;
  headline: string;
  reasoning: string[];
  payback: PaybackEstimate;
  schemes: SchemeMatch[];
  primarySchemeSlug: string | null;
  stateKey: string;
  stateName: string;
  stateVerified: boolean;
  district: string;
  districtInstallations: number | null;
  nodalAgency: { name: string; fullName: string; url: string };
  discom: string | null;
  caveats: string[];
  generatedAt: string;
};
