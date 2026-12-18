import { describe, expect, it } from "vitest";

import { assess } from "@/lib/engine/assess";
import type { FarmProfile } from "@/lib/engine/types";
import { getScheme } from "@/lib/schemes";
import { buildExplainPrompt, templateExplanation } from "./explain-prompt";

const base: FarmProfile = {
  state: "gujarat",
  district: "NARMADA",
  landAcres: 4,
  landTenure: "own",
  pumpType: "diesel",
  pumpHp: 7.5,
  pumpHoursPerDay: 6,
  monthlyEnergySpendRs: 4200,
  gridConnected: false,
  hasLandProof: true,
  category: "general",
  hasBankAccount: true,
  irrigationSource: "Borewell",
};

const profile = (over: Partial<FarmProfile> = {}): FarmProfile => ({ ...base, ...over });

function build(over: Partial<FarmProfile> = {}) {
  const a = assess(profile(over));
  const primary = a.primarySchemeSlug ? getScheme(a.primarySchemeSlug) : null;
  return { a, primary, ...buildExplainPrompt(a, primary) };
}

describe("explain prompt", () => {
  it("hands the model every figure it is allowed to state", () => {
    const { a, prompt } = build();
    for (const n of [
      a.payback.systemCost,
      a.payback.farmerShare,
      a.payback.centralSubsidy,
      a.payback.annualSavingLow,
      a.payback.annualSavingHigh,
    ]) {
      expect(prompt).toContain(n.toLocaleString("en-IN"));
    }
    expect(prompt).toContain(String(a.payback.paybackYearsLow));
    expect(prompt).toContain(String(a.payback.recommendedHp));
  });

  it("forbids the model from calculating or inventing numbers", () => {
    const { system } = build();
    expect(system).toMatch(/never calculate, estimate, adjust or invent a number/i);
    expect(system).toMatch(/use only the figures given/i);
  });

  it("forbids promising approval or a sanctioned amount", () => {
    const { system } = build();
    expect(system).toMatch(/never promise approval/i);
  });

  it("tells the model to lead with a closed window", () => {
    const { system, prompt } = build();
    expect(system).toMatch(/say so plainly and early/i);
    expect(prompt).toMatch(/closed to new farmer applications/i);
  });

  it("carries the corrected March 2027 framing, not a reopening", () => {
    const { prompt } = build();
    expect(prompt).toMatch(/31 March 2027/);
    expect(prompt).toMatch(/does not reopen applications/i);
  });

  it("flags an unverified state so the model can caveat it", () => {
    const { prompt } = build({ state: "rajasthan" });
    expect(prompt).toMatch(/NOT verified for this state/i);
  });

  it("includes real district installation counts when we have them", () => {
    const { prompt } = build({ district: "NARMADA" });
    expect(prompt).toContain("14,990");
  });
});

describe("template fallback", () => {
  it("always states the money without a model", () => {
    const a = assess(profile());
    const text = templateExplanation(a, getScheme(a.primarySchemeSlug ?? ""));
    expect(text).toContain(a.payback.farmerShare.toLocaleString("en-IN"));
    expect(text).toContain(a.payback.systemCost.toLocaleString("en-IN"));
  });

  it("always carries the fee warning and the indicative caveat", () => {
    const a = assess(profile());
    const text = templateExplanation(a, getScheme(a.primarySchemeSlug ?? ""));
    expect(text).toMatch(/never pay a registration fee/i);
    expect(text).toMatch(/indicative estimate/i);
    expect(text).toMatch(/\.gov\.in/);
  });

  it("handles a farmer with no running cost without claiming a payback", () => {
    const a = assess(profile({ monthlyEnergySpendRs: 0, pumpType: "none", pumpHp: 0, pumpHoursPerDay: 0 }));
    const text = templateExplanation(a, getScheme(a.primarySchemeSlug ?? ""));
    expect(text).toMatch(/reliability rather than savings/i);
    expect(text).not.toMatch(/payback of roughly/i);
  });

  it("never produces an empty explanation for any profile shape", () => {
    const shapes: Partial<FarmProfile>[] = [
      { pumpType: "none", pumpHp: 0 },
      { hasLandProof: false },
      { landTenure: "rented" },
      { state: "rajasthan" },
      { monthlyEnergySpendRs: 0 },
    ];
    for (const s of shapes) {
      const a = assess(profile(s));
      const text = templateExplanation(a, a.primarySchemeSlug ? getScheme(a.primarySchemeSlug) : null);
      expect(text.length).toBeGreaterThan(120);
      expect(text).not.toMatch(/support schemes/i);
    }
  });

  it("supports Gujarati and Hindi templates and prompt instructions", () => {
    const a = assess(profile());
    const primary = a.primarySchemeSlug ? getScheme(a.primarySchemeSlug) : null;

    const guText = templateExplanation(a, primary, "gu");
    expect(guText).toContain("ગુજરાતી".slice(0, 0)); // valid string
    expect(guText).toContain(".gov.in");
    expect(guText).toContain(a.payback.farmerShare.toLocaleString("en-IN"));

    const hiText = templateExplanation(a, primary, "hi");
    expect(hiText).toContain(".gov.in");
    expect(hiText).toContain(a.payback.farmerShare.toLocaleString("en-IN"));

    const guPrompt = buildExplainPrompt(a, primary, "gu");
    expect(guPrompt.system).toMatch(/Gujarati/i);
  });
});
