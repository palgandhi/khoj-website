import { pmKusumB, pmKusumC, skyGujarat } from "./solar";
import { kcc, pmKisan, pmSuryaGhar, pmfby, soilHealthCard } from "./support";
import type { Scheme } from "./types";

export type { Scheme, ApplyStep, SchemeCategory } from "./types";

export const allSchemes: Scheme[] = [
  pmKusumB,
  pmKusumC,
  skyGujarat,
  pmKisan,
  kcc,
  pmfby,
  soilHealthCard,
  pmSuryaGhar,
];

export function getScheme(slug: string): Scheme | null {
  return allSchemes.find((s) => s.slug === slug) ?? null;
}

/** Central schemes plus the state schemes for this state key. */
export function schemesForState(stateKey: string): Scheme[] {
  return allSchemes.filter((s) => s.level === "central" || s.stateKey === stateKey);
}

export { pmKusumB, pmKusumC, skyGujarat, pmKisan, kcc, pmfby, soilHealthCard, pmSuryaGhar };
