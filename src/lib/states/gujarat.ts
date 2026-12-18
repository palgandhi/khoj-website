import type { StateConfig } from "./types";

/**
 * Gujarat configuration.
 *
 * Costs and subsidy percentages are planning figures drawn from PM-KUSUM
 * Component-B benchmark rates. They move between tenders and between years, so
 * every number surfaced from here is labelled indicative in the UI and must be
 * confirmed against the GEDA notice current at the time of applying.
 */
export const gujarat: StateConfig = {
  key: "gujarat",
  name: "Gujarat",
  verified: true,

  nodalAgency: {
    name: "GEDA",
    fullName: "Gujarat Energy Development Agency",
    url: "https://geda.gujarat.gov.in/",
  },

  discoms: [
    { code: "DGVCL", name: "Dakshin Gujarat Vij Company Ltd" },
    { code: "MGVCL", name: "Madhya Gujarat Vij Company Ltd" },
    { code: "PGVCL", name: "Paschim Gujarat Vij Company Ltd" },
    { code: "UGVCL", name: "Uttar Gujarat Vij Company Ltd" },
  ],

  // Derived from the licence areas the beneficiary records actually fall in.
  districtDiscom: {
    NARMADA: "DGVCL", SURAT: "DGVCL", TAPI: "DGVCL", VALSAD: "DGVCL",
    NAVSARI: "DGVCL", DANG: "DGVCL", BHARUCH: "DGVCL",
    VADODARA: "MGVCL", ANAND: "MGVCL", KHEDA: "MGVCL", PANCHMAHAL: "MGVCL",
    MAHISAGAR: "MGVCL", CHHOTAUDEPUR: "MGVCL", DAHOD: "MGVCL", DOHAD: "MGVCL",
    RAJKOT: "PGVCL", JAMNAGAR: "PGVCL", JUNAGADH: "PGVCL", AMRELI: "PGVCL",
    BHAVNAGAR: "PGVCL", SURENDRANAGAR: "PGVCL", PORBANDAR: "PGVCL",
    MORBI: "PGVCL", BOTAD: "PGVCL", "GIR SOMNATH": "PGVCL",
    "DEVBHUMI DWARKA": "PGVCL", KACHCHH: "PGVCL", KUTCH: "PGVCL",
    MEHSANA: "UGVCL", MAHESANA: "UGVCL", PATAN: "UGVCL", "BANAS KANTHA": "UGVCL",
    BANASKANTHA: "UGVCL", "SABAR KANTHA": "UGVCL", SABARKANTHA: "UGVCL",
    ARVALLI: "UGVCL", ARAVALLI: "UGVCL", GANDHINAGAR: "UGVCL",
    AHMEDABAD: "UGVCL",
  },

  // Every other Gujarat district already appears in the installation records.
  extraDistricts: ["BOTAD"],

  pumpCostByHp: { 2: 120000, 3: 155000, 5: 230000, 7.5: 310000, 10: 395000 },

  subsidy: {
    centralPercent: 30,
    statePercent: 30,
    categoryTopUpPercent: 5,
    note:
      "Component B is normally 30% central plus 30% state, leaving roughly 40% " +
      "with the farmer. Gujarat has at times required a smaller upfront share " +
      "with the balance financed. Confirm the split in the current GEDA notice.",
  },

  tariffRsPerUnit: { low: 5.07, typical: 6.44, high: 7.92 },
  dieselPriceRsPerLitre: 92,

  stateSchemeSlugs: ["sky-gujarat"],

  sourceNote:
    "Figures reflect PM-KUSUM Component-B benchmark rates and the tariff band " +
    "observed in the KHOJ farmer survey (n=66). Indicative only.",
};
