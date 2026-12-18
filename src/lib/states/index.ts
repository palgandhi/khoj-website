import { defaultState } from "./default";
import { gujarat } from "./gujarat";
import type { StateConfig } from "./types";

export type { StateConfig, Discom } from "./types";

/**
 * State registry. State is a config lookup, never a branch in the engine —
 * adding a state is a new file plus one line here.
 */
const registry: Record<string, StateConfig> = {
  [gujarat.key]: gujarat,
};

export const supportedStates = Object.values(registry);

export function getStateConfig(key: string | undefined | null): StateConfig {
  if (!key) return defaultState;
  return registry[key.trim().toLowerCase()] ?? defaultState;
}

/** DISCOM code for a district, or null when unknown. */
export function getDiscom(state: StateConfig, district: string): string | null {
  if (!district) return null;
  return state.districtDiscom[district.trim().toUpperCase()] ?? null;
}

export function getDiscomName(state: StateConfig, code: string | null): string | null {
  if (!code) return null;
  return state.discoms.find((d) => d.code === code)?.name ?? code;
}

export { defaultState, gujarat };
