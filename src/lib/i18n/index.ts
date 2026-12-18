import type { Assessment, FarmProfile } from "@/lib/engine/types";
import { getStateConfig } from "@/lib/states";
import { en, type Messages } from "./dictionaries/en";
import { gu } from "./dictionaries/gu";
import { hi } from "./dictionaries/hi";
import type { Locale } from "./types";

export { DEFAULT_LOCALE, LOCALE_OPTIONS, isLocale, type Locale } from "./types";
export type { Messages };

export const dictionaries: Record<Locale, Messages> = { en, gu, hi };

export function getMessages(locale: Locale): Messages {
  return dictionaries[locale] ?? en;
}

/** Replace `{token}` placeholders in a translated string. */
export function formatMsg(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k: string) =>
    k in vars ? String(vars[k]) : `{${k}}`,
  );
}

const inrStr = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;

/**
 * Translate deterministic engine output into the farmer's chosen language
 * without changing any calculated numbers or eligibility outcomes.
 */
export function localizeAssessment(
  assessment: Assessment,
  profile: FarmProfile,
  locale: Locale,
): Assessment {
  const m = getMessages(locale);
  const e = m.engine;
  const state = getStateConfig(profile.state);

  // Headline & reasoning
  let headline: string;
  const reasoning: string[] = [];

  if (!profile.hasLandProof) {
    headline = e.verdicts.notYetLandProof;
    reasoning.push(e.reasoning.noLandProof);
  } else if (!assessment.primarySchemeSlug) {
    headline = e.verdicts.weakNoMatch;
    reasoning.push(e.reasoning.noMatch);
  } else {
    if (profile.pumpType === "diesel") reasoning.push(e.reasoning.diesel);
    else if (profile.pumpType === "electric") reasoning.push(e.reasoning.electric);
    else reasoning.push(e.reasoning.none);

    if (!assessment.payback.paybackPossible) {
      headline = e.verdicts.moderateReliability;
      reasoning.push(e.reasoning.noPayback);
    } else {
      reasoning.push(
        formatMsg(e.reasoning.shareVsSaving, {
          share: inrStr(assessment.payback.farmerShare),
          low: inrStr(assessment.payback.annualSavingLow),
          high: inrStr(assessment.payback.annualSavingHigh),
        }),
      );
      if (assessment.verdict === "strong") {
        headline = e.verdicts.strong;
        reasoning.push(e.reasoning.paybackStrong);
      } else if (assessment.verdict === "moderate") {
        headline = e.verdicts.moderateSpend;
        reasoning.push(e.reasoning.paybackModerate);
      } else {
        headline = e.verdicts.weakLongPayback;
        reasoning.push(e.reasoning.paybackWeak);
      }
    }
  }

  // Schemes + checks
  const schemes = assessment.schemes.map((s) => {
    const schemeCopy = m.schemes.items[s.slug];
    const checks = s.checks.map((c, idx) => {
      if (idx === 0) {
        return {
          ...c,
          label: e.checks.landProofLabel,
          detail: c.passed ? e.checks.landProofPass : e.checks.landProofFail,
        };
      }
      if (idx === 1) {
        return {
          ...c,
          label: e.checks.bankLabel,
          detail: c.passed ? e.checks.bankPass : e.checks.bankFail,
        };
      }
      if (s.slug === "pm-kusum-c" && idx === 2) {
        return {
          ...c,
          label: e.checks.gridLabel,
          detail: c.passed ? e.checks.gridPass : e.checks.gridFail,
        };
      }
      if (s.slug === "pm-kusum-a" && idx === 2) {
        return {
          ...c,
          label: e.checks.landAreaLabel,
          detail: c.passed ? e.checks.landAreaPass : e.checks.landAreaFail,
        };
      }
      if (s.slug === "pm-kusum-a" && idx === 3) {
        return {
          ...c,
          label: e.checks.substationLabel,
          detail: e.checks.substationDetail,
        };
      }
      if (s.slug === "pm-kusum-b" && idx === 2) {
        return {
          ...c,
          label: e.checks.offGridLabel,
          detail: c.passed ? e.checks.offGridPass : e.checks.offGridFail,
        };
      }
      return c;
    });

    return {
      ...s,
      name: schemeCopy?.name ?? s.name,
      shortName: schemeCopy?.shortName ?? s.shortName,
      whyItMatters: e.whyMatters[s.slug] ?? s.whyItMatters,
      checks,
    };
  });

  // Assumptions
  const categoryTopUp =
    profile.category === "sc_st" || profile.category === "marginal"
      ? state.subsidy.categoryTopUpPercent
      : 0;
  const centralPercent = state.subsidy.centralPercent;
  const statePercent = Math.min(state.subsidy.statePercent + categoryTopUp, 100 - centralPercent);
  const stateName = state.verified ? (locale === "gu" ? "ગુજરાત" : locale === "hi" ? "गुजरात" : state.name) : m.onboarding.otherState;

  const assumptions = [
    formatMsg(e.assumptions.cost, { hp: assessment.payback.recommendedHp, state: stateName }),
    formatMsg(e.assumptions.subsidy, {
      central: centralPercent,
      statePart: statePercent > 0 ? formatMsg(e.assumptions.subsidyStatePart, { state: statePercent }) : "",
    }),
    formatMsg(e.assumptions.usage, { hours: profile.pumpHoursPerDay }),
    e.assumptions.displaceable,
  ];
  if (categoryTopUp > 0) {
    assumptions.push(formatMsg(e.assumptions.topUp, { percent: categoryTopUp }));
  }
  if (assessment.payback.assumptions.length > (categoryTopUp > 0 ? 5 : 4)) {
    assumptions.push(e.assumptions.wideRange);
  }

  const caveats = [e.caveats.indicative, e.caveats.tenders];
  if (!state.verified) caveats.push(e.caveats.unverified);
  caveats.push(e.caveats.feeWarning);

  return {
    ...assessment,
    headline,
    reasoning,
    schemes,
    stateName,
    payback: { ...assessment.payback, assumptions },
    caveats,
  };
}
