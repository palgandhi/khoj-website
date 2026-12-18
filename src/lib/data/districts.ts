import { getStateConfig } from "@/lib/states";
import { listDistricts } from "./district-stats";

/** Title case for display: "BANAS KANTHA" -> "Banas Kantha". */
export function titleCaseDistrict(d: string): string {
  return d
    .toLowerCase()
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

/**
 * District options for a state.
 *
 * Built from the districts that appear in the real installation records, whose
 * spellings are canonical because district statistics are keyed by them, plus
 * any district the state config lists as having no records of its own.
 *
 * The DISCOM map is deliberately NOT used here: it carries spelling aliases
 * (KACHCHH/KUTCH, DOHAD/DAHOD) so lookups succeed either way, and rendering it
 * would show each district twice.
 */
export function districtsForState(stateKey: string): string[] {
  const state = getStateConfig(stateKey);
  if (!state.verified) return [];

  const fromRecords = listDistricts().map((d) => d.district.toUpperCase());
  return Array.from(new Set([...fromRecords, ...state.extraDistricts])).sort();
}

export const irrigationSources = [
  "Borewell",
  "Open well",
  "Canal",
  "Borewell and canal",
  "River or pond",
  "Rain only",
];
