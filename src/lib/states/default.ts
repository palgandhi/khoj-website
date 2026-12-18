import type { StateConfig } from "./types";

/**
 * All-India fallback for states we have not researched.
 *
 * Central figures only, no state top-up assumed, and `verified: false` so the UI
 * shows a "confirm with your state nodal agency" banner instead of implying the
 * numbers are locally accurate. Adding a real state means adding a config file,
 * not editing the engine.
 */
export const defaultState: StateConfig = {
  key: "other",
  name: "Your state",
  verified: false,

  nodalAgency: {
    name: "State nodal agency",
    fullName: "State renewable energy development agency",
    url: "https://pmkusum.mnre.gov.in/",
  },

  discoms: [],
  districtDiscom: {},
  extraDistricts: [],

  pumpCostByHp: { 2: 125000, 3: 160000, 5: 240000, 7.5: 320000, 10: 410000 },

  subsidy: {
    centralPercent: 30,
    statePercent: 0,
    categoryTopUpPercent: 0,
    note:
      "Only the 30% central share is assumed here. Most states add their own " +
      "share, often another 30%, so your actual cost is likely lower than shown. " +
      "Check your state nodal agency.",
  },

  tariffRsPerUnit: { low: 4.5, typical: 6.5, high: 8.5 },
  dieselPriceRsPerLitre: 92,

  stateSchemeSlugs: [],

  sourceNote: "Central PM-KUSUM figures only. Not verified for any specific state.",
};
