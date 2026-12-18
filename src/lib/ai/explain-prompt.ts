import type { Assessment } from "@/lib/engine/types";
import type { Scheme } from "@/lib/schemes";

const money = (n: number) => `₹${n.toLocaleString("en-IN")}`;

/**
 * Build the prompt from an assessment that has already been computed.
 *
 * Every number the model is allowed to use is handed to it here. It is never
 * asked to calculate anything, which is what stops it inventing a subsidy figure.
 */
export function buildExplainPrompt(a: Assessment, primary: Scheme | null) {
  const ineligible = a.schemes.filter((s) => !s.eligible);

  const facts = [
    `Verdict: ${a.verdict}`,
    `Headline: ${a.headline}`,
    `State: ${a.stateName}${a.stateVerified ? "" : " (rates NOT verified for this state — only the central share is counted)"}`,
    `District: ${a.district}`,
    a.districtInstallations
      ? `Installations already completed in this district under PM-KUSUM Component B: ${a.districtInstallations.toLocaleString("en-IN")}`
      : null,
    a.discom ? `Electricity distribution company: ${a.discom}` : null,
    `Nodal agency: ${a.nodalAgency.name} (${a.nodalAgency.fullName})`,
    "",
    `Recommended system size: ${a.payback.recommendedHp} HP`,
    `Benchmark system cost: ${money(a.payback.systemCost)}`,
    `Subsidy: ${a.payback.subsidyPercent}% total — central ${money(a.payback.centralSubsidy)}, state ${money(a.payback.stateSubsidy)}`,
    `Farmer's own share: ${money(a.payback.farmerShare)}`,
    a.payback.paybackPossible
      ? `Estimated annual saving: ${money(a.payback.annualSavingLow)} to ${money(a.payback.annualSavingHigh)}`
      : "Estimated annual saving: negligible — this farmer reports almost no spending on irrigation energy",
    a.payback.paybackPossible
      ? `Estimated payback: ${a.payback.paybackYearsLow} to ${a.payback.paybackYearsHigh} years`
      : "Payback: not meaningful for this farmer",
    "",
    `Primary scheme: ${primary ? `${primary.name} — ${primary.tagline}` : "none matched"}`,
    primary?.status ? `Scheme status: ${primary.status.note}` : null,
    "",
    "Engine reasoning:",
    ...a.reasoning.map((r) => `- ${r}`),
    "",
    "Eligible schemes:",
    ...a.schemes.filter((s) => s.eligible).map((s) => `- ${s.name}: ${s.whyItMatters}`),
    "",
    "Schemes they do NOT currently qualify for:",
    ...(ineligible.length ? ineligible.map((s) => `- ${s.name}: ${s.whyItMatters}`) : ["- none"]),
  ]
    .filter((l): l is string => l !== null)
    .join("\n");

  const system = [
    "You are explaining a solar irrigation assessment to an Indian farmer who may have limited formal education.",
    "",
    "Hard rules:",
    "1. Use ONLY the figures given to you below. Never calculate, estimate, adjust or invent a number. If a number is not in the brief, do not state one.",
    "2. Never promise approval, a sanction, a timeline or a specific amount of money. These are estimates from benchmark rates, not sanctioned amounts.",
    "3. If the scheme status says the window is closed, say so plainly and early. Do not imply they can apply today when they cannot.",
    "4. Never suggest paying any fee to register. Official scheme sites end in .gov.in or .nic.in.",
    "5. Do not invent portal names, phone numbers, office addresses or deadlines.",
    "",
    "Style:",
    "- Short sentences. Plain words. Address the farmer directly as 'you'.",
    "- No jargon without explaining it in the same sentence.",
    "- Warm and matter-of-fact, never salesy. If the case is weak, say it is weak.",
    "- Around 180 to 260 words.",
    "",
    "Structure your answer as exactly three short paragraphs, with no headings:",
    "Paragraph 1 — what the result means for them, and why.",
    "Paragraph 2 — the money: their share, what they would save, how long to pay back. Use only the given figures.",
    "Paragraph 3 — what to do next, including the scheme's current status if it is closed or unclear.",
  ].join("\n");

  return { system, prompt: `Here is the assessment:\n\n${facts}` };
}

/**
 * Deterministic fallback used when no model is configured or the call fails.
 * Built from the same assessment, so the page is never empty.
 */
export function templateExplanation(a: Assessment, primary: Scheme | null): string {
  const parts: string[] = [];

  parts.push(`${a.headline}. ${a.reasoning.join(" ")}`);

  if (a.payback.paybackPossible) {
    parts.push(
      `A ${a.payback.recommendedHp} HP system costs about ${money(a.payback.systemCost)} at benchmark rates. ` +
        `With ${a.payback.subsidyPercent}% subsidy, your own share would be roughly ${money(a.payback.farmerShare)}. ` +
        `Against savings of about ${money(a.payback.annualSavingLow)} to ${money(a.payback.annualSavingHigh)} a year, ` +
        `that is a payback of roughly ${a.payback.paybackYearsLow} to ${a.payback.paybackYearsHigh} years.`,
    );
  } else {
    parts.push(
      `A ${a.payback.recommendedHp} HP system costs about ${money(a.payback.systemCost)} at benchmark rates, ` +
        `leaving roughly ${money(a.payback.farmerShare)} with you after subsidy. ` +
        `You reported very little spending on irrigation energy, so there is not much running cost for solar to save. ` +
        `The case here is reliability rather than savings.`,
    );
  }

  const next = primary
    ? `Your closest match is ${primary.name}. ${primary.status ? primary.status.note : ""} ` +
      `Applications go through ${a.nodalAgency.name}, not through any central portal.`
    : "No solar pump scheme matches your current setup, but the support schemes listed below are still worth applying for.";

  parts.push(
    `${next} Every figure here is an indicative estimate, not a sanctioned amount. ` +
      "Never pay a registration fee — official scheme sites end in .gov.in or .nic.in.",
  );

  return parts.join("\n\n");
}
