import type { FarmProfile } from "@/lib/engine/types";

export type SchemeCategory = "solar" | "income" | "credit" | "insurance" | "advisory";

export type ApplyStep = { title: string; detail: string };

export type Scheme = {
  slug: string;
  name: string;
  shortName: string;
  /** Which PM-KUSUM component this is. */
  component: "A" | "B" | "C";
  category: SchemeCategory;
  /** Central scheme, or a state scheme keyed to a state config. */
  level: "central" | "state";
  stateKey?: string;
  /** One line a farmer can read in two seconds. */
  tagline: string;
  /** What the scheme actually is, in plain language. */
  what: string[];
  benefit: string;
  whoCanApply: string[];
  documents: string[];
  howToApply: ApplyStep[];
  timeline: string;
  officialUrl: string;
  officialUrlLabel: string;
  /** Live status note, shown prominently when the window is closed. */
  status?: { tone: "open" | "closed" | "unclear"; note: string };
  /** Returns checks for this profile. Pure, no side effects. */
  matches: (p: FarmProfile) => { eligible: boolean; score: number; reasons: string[] };
};
