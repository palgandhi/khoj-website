import { describe, expect, it } from "vitest";

import { gujarat, defaultState } from "@/lib/states";
import type { FarmProfile } from "./types";
import { annualRunningCost, estimatePayback, nearestStandardHp, recommendHp, systemCostForHp } from "./payback";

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

describe("pump sizing", () => {
  it("snaps an odd HP to the nearest sanctionable size", () => {
    expect(nearestStandardHp(6)).toBe(5);
    expect(nearestStandardHp(8)).toBe(7.5);
    expect(nearestStandardHp(12)).toBe(10);
  });

  it("uses the existing pump size when there is one", () => {
    expect(recommendHp(profile({ pumpHp: 5 }))).toBe(5);
  });

  it("falls back to land area when there is no pump", () => {
    expect(recommendHp(profile({ pumpHp: 0, pumpType: "none", landAcres: 1 }))).toBe(3);
    expect(recommendHp(profile({ pumpHp: 0, pumpType: "none", landAcres: 2 }))).toBe(5);
    expect(recommendHp(profile({ pumpHp: 0, pumpType: "none", landAcres: 4 }))).toBe(7.5);
    expect(recommendHp(profile({ pumpHp: 0, pumpType: "none", landAcres: 12 }))).toBe(10);
  });

  it("sizes monotonically with land", () => {
    const sizes = [0.5, 1, 2, 3, 6, 20].map((a) =>
      recommendHp(profile({ pumpHp: 0, pumpType: "none", landAcres: a })),
    );
    for (let i = 1; i < sizes.length; i++) expect(sizes[i]).toBeGreaterThanOrEqual(sizes[i - 1]);
  });
});

describe("system cost", () => {
  it("reads the benchmark table exactly", () => {
    expect(systemCostForHp(gujarat, 7.5)).toBe(310000);
    expect(systemCostForHp(gujarat, 10)).toBe(395000);
  });

  it("interpolates between listed sizes", () => {
    const c = systemCostForHp(gujarat, 6);
    expect(c).toBeGreaterThan(230000);
    expect(c).toBeLessThan(310000);
  });

  it("clamps outside the table instead of extrapolating to nonsense", () => {
    expect(systemCostForHp(gujarat, 0.5)).toBe(120000);
    expect(systemCostForHp(gujarat, 50)).toBe(395000);
  });
});

describe("subsidy split", () => {
  it("applies 30% central + 30% state in Gujarat, leaving 40% with the farmer", () => {
    const r = estimatePayback(profile(), gujarat);
    expect(r.subsidyPercent).toBe(60);
    expect(r.centralSubsidy).toBe(93000);
    expect(r.stateSubsidy).toBe(93000);
    expect(r.farmerShare).toBe(310000 - 186000);
  });

  it("adds the category top-up for SC/ST and marginal farmers", () => {
    const general = estimatePayback(profile({ category: "general" }), gujarat);
    const scst = estimatePayback(profile({ category: "sc_st" }), gujarat);
    expect(scst.subsidyPercent).toBe(65);
    expect(scst.farmerShare).toBeLessThan(general.farmerShare);
  });

  it("never lets subsidy exceed the system cost", () => {
    const r = estimatePayback(profile({ category: "sc_st" }), gujarat);
    expect(r.totalSubsidy).toBeLessThanOrEqual(r.systemCost);
    expect(r.farmerShare).toBeGreaterThanOrEqual(0);
  });

  it("counts only the central share for an unverified state", () => {
    const r = estimatePayback(profile({ state: "other" }), defaultState);
    expect(r.subsidyPercent).toBe(30);
    expect(r.stateSubsidy).toBe(0);
  });

  it("keeps the arithmetic internally consistent", () => {
    const r = estimatePayback(profile(), gujarat);
    expect(r.centralSubsidy + r.stateSubsidy).toBe(r.totalSubsidy);
    expect(r.totalSubsidy + r.farmerShare).toBe(r.systemCost);
  });
});

describe("running cost", () => {
  it("spans both the reported and modelled figures", () => {
    const r = annualRunningCost(profile({ monthlyEnergySpendRs: 3000 }), gujarat);
    expect(r.low).toBeLessThanOrEqual(Math.min(r.reported, r.modelled));
    expect(r.high).toBeGreaterThanOrEqual(Math.max(r.reported, r.modelled));
  });

  it("rates diesel above grid power for the same pump", () => {
    const d = annualRunningCost(profile({ pumpType: "diesel", monthlyEnergySpendRs: 0 }), gujarat);
    const e = annualRunningCost(profile({ pumpType: "electric", monthlyEnergySpendRs: 0 }), gujarat);
    expect(d.modelled).toBeGreaterThan(e.modelled);
  });

  it("still models a cost when the farmer reports nothing", () => {
    const r = annualRunningCost(profile({ monthlyEnergySpendRs: 0 }), gujarat);
    expect(r.modelled).toBeGreaterThan(0);
    expect(r.high).toBeGreaterThan(0);
  });
});

describe("payback", () => {
  it("orders the band low <= high", () => {
    const r = estimatePayback(profile(), gujarat);
    expect(r.paybackYearsLow).toBeLessThanOrEqual(r.paybackYearsHigh);
    expect(r.annualSavingLow).toBeLessThanOrEqual(r.annualSavingHigh);
  });

  it("pays back sooner when running costs are higher", () => {
    const low = estimatePayback(profile({ monthlyEnergySpendRs: 800 }), gujarat);
    const high = estimatePayback(profile({ monthlyEnergySpendRs: 6000 }), gujarat);
    expect(high.paybackYearsHigh).toBeLessThan(low.paybackYearsHigh);
  });

  it("reports no payback when there is no running cost to displace", () => {
    const r = estimatePayback(
      profile({ monthlyEnergySpendRs: 0, pumpType: "none", pumpHp: 0, pumpHoursPerDay: 0 }),
      gujarat,
    );
    expect(r.paybackPossible).toBe(false);
    expect(r.paybackYearsLow).toBe(0);
  });

  it("never divides by zero or returns a non-finite number", () => {
    for (const spend of [0, 1, 100000]) {
      for (const hours of [0, 0.5, 24]) {
        const r = estimatePayback(profile({ monthlyEnergySpendRs: spend, pumpHoursPerDay: hours }), gujarat);
        expect(Number.isFinite(r.paybackYearsLow)).toBe(true);
        expect(Number.isFinite(r.paybackYearsHigh)).toBe(true);
        expect(r.paybackYearsLow).toBeGreaterThanOrEqual(0);
      }
    }
  });

  it("is deterministic", () => {
    const a = estimatePayback(profile(), gujarat);
    const b = estimatePayback(profile(), gujarat);
    expect(a).toEqual(b);
  });
});
