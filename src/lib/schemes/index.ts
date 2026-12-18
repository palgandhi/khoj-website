import { pmKusumA, pmKusumB, pmKusumC } from "./kusum";
import type { Scheme } from "./types";

export type { Scheme, ApplyStep, SchemeCategory } from "./types";
export { KUSUM_STATUS_NOTE, KUSUM_TIMELINE_FACTS } from "./status";

/**
 * PM-KUSUM only. The scheme has exactly three components, and this app covers
 * all three rather than mixing in unrelated farmer schemes.
 */
export const allSchemes: Scheme[] = [pmKusumA, pmKusumB, pmKusumC];

export function getScheme(slug: string): Scheme | null {
  return allSchemes.find((s) => s.slug === slug) ?? null;
}

/** All three components are central, so every state sees the same three. */
export function schemesForState(): Scheme[] {
  return allSchemes;
}

export { pmKusumA, pmKusumB, pmKusumC };
