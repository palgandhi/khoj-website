import { z } from "zod";

import type { FarmProfile } from "./types";

/** Validation shared by the form and the API, so both reject the same things. */
export const farmProfileSchema = z.object({
  state: z.string().min(1, "Choose your state"),
  district: z.string().min(1, "Choose your district"),
  landAcres: z.number().positive("Land must be more than zero").max(1000, "That is larger than we can handle"),
  landTenure: z.enum(["own", "both", "rented"]),
  pumpType: z.enum(["diesel", "electric", "none"]),
  pumpHp: z.number().min(0).max(50, "Pump size looks too large"),
  pumpHoursPerDay: z.number().min(0).max(24, "There are only 24 hours in a day"),
  monthlyEnergySpendRs: z.number().min(0).max(1000000),
  gridConnected: z.boolean(),
  hasLandProof: z.boolean(),
  category: z.enum(["general", "sc_st", "small", "marginal"]),
  hasBankAccount: z.boolean(),
  irrigationSource: z.string().min(1, "Choose your water source"),
});

export type FarmProfileInput = z.infer<typeof farmProfileSchema>;

export function parseFarmProfile(data: unknown):
  | { ok: true; profile: FarmProfile }
  | { ok: false; errors: Record<string, string> } {
  const result = farmProfileSchema.safeParse(data);
  if (result.success) return { ok: true, profile: result.data };

  const errors: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const key = issue.path.join(".") || "form";
    if (!errors[key]) errors[key] = issue.message;
  }
  return { ok: false, errors };
}
