import { getDistrictStats } from "@/lib/data/district-stats";
import { schemesForState } from "@/lib/schemes";
import { getDiscom, getStateConfig } from "@/lib/states";
import { estimatePayback } from "./payback";
import type { Assessment, FarmProfile, SchemeMatch, Verdict } from "./types";

/**
 * The rules engine.
 *
 * Deterministic and pure: the same profile always produces the same assessment.
 * No model is involved here. The AI layer only turns this output into prose.
 */
export function assess(profile: FarmProfile): Assessment {
  const state = getStateConfig(profile.state);
  const payback = estimatePayback(profile, state);

  const schemes: SchemeMatch[] = schemesForState()
    .map((scheme) => {
      const m = scheme.matches(profile);
      return {
        slug: scheme.slug,
        name: scheme.name,
        shortName: scheme.shortName,
        eligible: m.eligible,
        score: m.score,
        whyItMatters: m.reasons[0] ?? scheme.tagline,
        checks: buildChecks(profile, scheme.slug, m.eligible),
      };
    })
    // Eligible first, then by score.
    .sort((a, b) => Number(b.eligible) - Number(a.eligible) || b.score - a.score);

  // All three components are solar, so the best eligible match is simply the
  // highest-scoring eligible scheme.
  const primary = schemes.find((s) => s.eligible) ?? null;

  const { verdict, headline, reasoning } = judge(profile, payback, primary);

  const districtStats = getDistrictStats(profile.district);
  const discom = getDiscom(state, profile.district);

  const caveats: string[] = [
    "Every figure here is an indicative estimate, not a sanctioned amount.",
    "Subsidy rates and benchmark costs change between tenders. Confirm with your nodal agency before you commit money.",
  ];
  if (!state.verified) {
    caveats.push(
      `We do not yet hold verified rates for ${profile.state || "your state"}, so only the central share is counted. Your real cost is likely lower.`,
    );
  }
  caveats.push(
    "Never pay a registration fee for PM-KUSUM. Official scheme sites end in .gov.in or .nic.in.",
  );

  return {
    verdict,
    headline,
    reasoning,
    payback,
    schemes,
    primarySchemeSlug: primary?.slug ?? null,
    stateKey: state.key,
    stateName: state.name,
    stateVerified: state.verified,
    district: profile.district,
    districtInstallations: districtStats?.installations ?? null,
    nodalAgency: state.nodalAgency,
    discom,
    caveats,
    generatedAt: new Date().toISOString(),
  };
}

function buildChecks(profile: FarmProfile, slug: string, eligible: boolean) {
  const checks = [
    {
      label: "Land ownership proof",
      passed: profile.hasLandProof,
      blocking: true,
      detail: profile.hasLandProof
        ? "You have a land record in your name."
        : "You will need a land record (7/12 in Gujarat) in your name.",
    },
    {
      label: "Aadhaar-linked bank account",
      passed: profile.hasBankAccount,
      blocking: false,
      detail: profile.hasBankAccount
        ? "Subsidy and payments can reach you."
        : "Open or link one before applying — subsidy is paid directly to it.",
    },
  ];

  if (slug === "pm-kusum-c") {
    checks.push({
      label: "Existing grid connection",
      passed: profile.gridConnected && profile.pumpType === "electric",
      blocking: true,
      detail:
        profile.gridConnected && profile.pumpType === "electric"
          ? "You have a working electric pump to solarise."
          : "This scheme solarises an existing grid-connected electric pump.",
    });
  }

  if (slug === "pm-kusum-a") {
    checks.push({
      label: "Enough spare land",
      passed: profile.landAcres >= 2,
      blocking: true,
      detail:
        profile.landAcres >= 2
          ? "You have enough area for a small plant, subject to a site check."
          : "Component A normally needs 4 to 5 acres per MW, with 500 kW the smallest plant allowed.",
    });
    checks.push({
      label: "Near a substation",
      passed: true,
      blocking: false,
      detail: "The land should sit within about 5 km of a DISCOM substation. Confirm this locally.",
    });
  }

  if (slug === "pm-kusum-b") {
    checks.push({
      label: "Suited to off-grid use",
      passed: !profile.gridConnected || profile.pumpType === "diesel" || profile.pumpType === "none",
      blocking: false,
      detail: profile.gridConnected
        ? "You already have grid supply, so Component C may suit you better."
        : "No reliable grid supply, which is what Component B is for.",
    });
  }

  void eligible;
  return checks;
}

function judge(
  profile: FarmProfile,
  payback: ReturnType<typeof estimatePayback>,
  primary: SchemeMatch | null,
): { verdict: Verdict; headline: string; reasoning: string[] } {
  const reasoning: string[] = [];

  if (!profile.hasLandProof) {
    reasoning.push(
      "Every solar pump scheme needs a land record in your name. Without it an application cannot move, whatever the economics look like.",
    );
    return {
      verdict: "not_yet",
      headline: "Sort out your land record first",
      reasoning,
    };
  }

  if (!primary) {
    reasoning.push(
      "Your current setup does not match the solar pump schemes we check. The support schemes below are still worth applying for.",
    );
    return {
      verdict: "weak",
      headline: "Solar is not the obvious next step for you",
      reasoning,
    };
  }

  const years = payback.paybackYearsHigh;

  if (profile.pumpType === "diesel") {
    reasoning.push(
      "You irrigate with diesel, which is the most expensive way to pump water. This is where solar makes the clearest difference.",
    );
  } else if (profile.pumpType === "electric") {
    reasoning.push(
      "You run an electric pump, so solarising what you already have is usually simpler than replacing it.",
    );
  } else {
    reasoning.push("You have no pump yet, so a new solar pump starts you off without a running fuel bill.");
  }

  if (!payback.paybackPossible) {
    reasoning.push(
      "You reported almost no spending on irrigation energy, so there is little running cost for solar to save. The case here is reliability, not payback.",
    );
    return { verdict: "moderate", headline: "Worth it for reliability, not for savings", reasoning };
  }

  reasoning.push(
    `Your share would be about ₹${payback.farmerShare.toLocaleString("en-IN")} after subsidy, against roughly ₹${payback.annualSavingLow.toLocaleString("en-IN")} to ₹${payback.annualSavingHigh.toLocaleString("en-IN")} saved each year.`,
  );

  let verdict: Verdict;
  let headline: string;
  if (years <= 5) {
    verdict = "strong";
    headline = "Solar looks like a strong fit for your farm";
    reasoning.push("A payback inside five years is good for a system that should last far longer than that.");
  } else if (years <= 9) {
    verdict = "moderate";
    headline = "Solar is worth considering for your farm";
    reasoning.push("The payback is moderate. It works, but it is not dramatic — weigh it against other uses of the money.");
  } else {
    verdict = "weak";
    headline = "The numbers are not strongly in favour yet";
    reasoning.push(
      "On your current usage the payback is long. If you expect to irrigate more, or diesel gets dearer, the case improves.",
    );
  }

  return { verdict, headline, reasoning };
}
