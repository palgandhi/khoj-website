import { describe, expect, it } from "vitest";

import { assess } from "./assess";
import type { FarmProfile } from "./types";

const base: FarmProfile = {
  state: "gujarat",
  district: "NARMADA",
  landAcres: 4,
  landTenure: "own",
  pumpType: "diesel",
  pumpHp: 7.5,
  pumpHoursPerDay: 6,
  monthlyEnergySpendRs: 3000,
  gridConnected: false,
  hasLandProof: true,
  category: "general",
  hasBankAccount: true,
  irrigationSource: "Borewell",
};

const profile = (over: Partial<FarmProfile> = {}): FarmProfile => ({ ...base, ...over });

describe("verdict", () => {
  it("blocks on a missing land record whatever the economics say", () => {
    const r = assess(profile({ hasLandProof: false, monthlyEnergySpendRs: 9000 }));
    expect(r.verdict).toBe("not_yet");
    expect(r.headline).toMatch(/land record/i);
  });

  it("favours a diesel farmer with high running costs", () => {
    const r = assess(profile({ pumpType: "diesel", monthlyEnergySpendRs: 7000 }));
    expect(r.verdict).toBe("strong");
  });

  it("cools off when there is barely any running cost to save", () => {
    const r = assess(profile({ monthlyEnergySpendRs: 150, pumpHoursPerDay: 2 }));
    expect(["weak", "moderate"]).toContain(r.verdict);
  });
});

describe("scheme matching", () => {
  it("routes an off-grid diesel farmer to Component B", () => {
    const r = assess(profile({ pumpType: "diesel", gridConnected: false }));
    expect(r.primarySchemeSlug).toBe("pm-kusum-b");
  });

  it("routes a grid-connected electric farmer away from Component B", () => {
    const r = assess(profile({ pumpType: "electric", gridConnected: true }));
    expect(r.primarySchemeSlug).not.toBe("pm-kusum-b");
    expect(["pm-kusum-c", "sky-gujarat"]).toContain(r.primarySchemeSlug);
  });

  it("offers SKY only in Gujarat", () => {
    const guj = assess(profile({ state: "gujarat", pumpType: "electric", gridConnected: true }));
    expect(guj.schemes.some((s) => s.slug === "sky-gujarat")).toBe(true);

    const other = assess(profile({ state: "rajasthan", pumpType: "electric", gridConnected: true }));
    expect(other.schemes.some((s) => s.slug === "sky-gujarat")).toBe(false);
  });

  it("always offers the support schemes regardless of pump setup", () => {
    const r = assess(profile({ pumpType: "none", pumpHp: 0 }));
    const slugs = r.schemes.map((s) => s.slug);
    expect(slugs).toContain("pm-kisan");
    expect(slugs).toContain("kisan-credit-card");
    expect(slugs).toContain("pm-fasal-bima-yojana");
  });

  it("lists eligible schemes before ineligible ones", () => {
    const r = assess(profile());
    const firstIneligible = r.schemes.findIndex((s) => !s.eligible);
    if (firstIneligible !== -1) {
      expect(r.schemes.slice(firstIneligible).every((s) => !s.eligible)).toBe(true);
    }
  });

  it("drops PM-KISAN eligibility for rented-only land", () => {
    const r = assess(profile({ landTenure: "rented" }));
    expect(r.schemes.find((s) => s.slug === "pm-kisan")?.eligible).toBe(false);
  });
});

describe("state handling", () => {
  it("resolves Gujarat district to the right DISCOM", () => {
    expect(assess(profile({ district: "NARMADA" })).discom).toBe("DGVCL");
    expect(assess(profile({ district: "BANAS KANTHA" })).discom).toBe("UGVCL");
    expect(assess(profile({ district: "RAJKOT" })).discom).toBe("PGVCL");
    expect(assess(profile({ district: "VADODARA" })).discom).toBe("MGVCL");
  });

  it("returns no DISCOM for an unknown district rather than guessing", () => {
    expect(assess(profile({ district: "NOWHERE" })).discom).toBeNull();
  });

  it("flags an unverified state and warns in the caveats", () => {
    const r = assess(profile({ state: "rajasthan" }));
    expect(r.stateVerified).toBe(false);
    expect(r.caveats.some((c) => /only the central share/i.test(c))).toBe(true);
  });

  it("attaches real district installation counts", () => {
    expect(assess(profile({ district: "NARMADA" })).districtInstallations).toBe(14990);
  });
});

describe("safety", () => {
  it("always carries the fee warning and the indicative-figures caveat", () => {
    const r = assess(profile());
    expect(r.caveats.some((c) => /never pay a registration fee/i.test(c))).toBe(true);
    expect(r.caveats.some((c) => /indicative estimate/i.test(c))).toBe(true);
  });

  it("is deterministic apart from the timestamp", () => {
    const a = assess(profile());
    const b = assess(profile());
    expect({ ...a, generatedAt: "" }).toEqual({ ...b, generatedAt: "" });
  });

  it("survives absurd input without throwing or going non-finite", () => {
    const wild = profile({ landAcres: 0, pumpHp: 0, pumpHoursPerDay: 0, monthlyEnergySpendRs: 0 });
    const r = assess(wild);
    expect(Number.isFinite(r.payback.farmerShare)).toBe(true);
    expect(r.payback.farmerShare).toBeGreaterThanOrEqual(0);
  });
});
