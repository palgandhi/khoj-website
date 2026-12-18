export type Discom = { code: string; name: string };

export type StateConfig = {
  key: string;
  name: string;
  /** False for the all-India fallback, which uses central figures only. */
  verified: boolean;
  nodalAgency: { name: string; fullName: string; url: string };
  discoms: Discom[];
  /**
   * District (upper case) -> DISCOM code, for LOOKUP only.
   * Deliberately contains spelling aliases (KACHCHH/KUTCH, DOHAD/DAHOD) so a
   * lookup succeeds whichever spelling arrives. Never render this as a list.
   */
  districtDiscom: Record<string, string>;
  /** Districts to OFFER that have no installation records of their own. */
  extraDistricts: string[];
  /** Benchmark installed cost by pump HP, in rupees. */
  pumpCostByHp: Record<number, number>;
  subsidy: {
    centralPercent: number;
    statePercent: number;
    /** Extra points for SC/ST and small/marginal farmers, where the state offers it. */
    categoryTopUpPercent: number;
    note: string;
  };
  /** Agricultural tariff band, rupees per unit. */
  tariffRsPerUnit: { low: number; typical: number; high: number };
  dieselPriceRsPerLitre: number;
  /** Scheme slugs offered on top of the central ones. */
  stateSchemeSlugs: string[];
  sourceNote: string;
};
