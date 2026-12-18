/**
 * Shared PM-KUSUM status, current as of December 2026.
 *
 * The single most common misunderstanding about this scheme is that the
 * 31 March 2027 date reopens applications. It does not: it is the completion
 * deadline for projects already sanctioned. Every component page says so.
 *
 * Sources: MNRE office memorandum dated 25 November 2026; MNRE guidance
 * reported November 2026. Re-check before each academic submission.
 */
export const KUSUM_STATUS_NOTE =
  "PM-KUSUM Phase 1 is closed to new farmer applications. The 31 March 2027 date " +
  "you may have heard about is the completion deadline for projects already " +
  "sanctioned — those with a power purchase agreement or notice to proceed issued " +
  "on or before 31 December 2025. It does not reopen applications. Financial " +
  "closure for Components A and C was extended to 31 December 2026, and MNRE has " +
  "said there will be no extension beyond 31 March 2027. PM-KUSUM 2.0, with a " +
  "proposed outlay of about ₹50,000 crore, has not yet gone to the Union Cabinet. " +
  "Get your documents ready now and watch your state nodal agency for the new window.";

export const KUSUM_TIMELINE_FACTS = [
  { date: "31 Dec 2025", what: "Cut-off for a PPA or notice to proceed to qualify for the completion extension." },
  { date: "31 Dec 2026", what: "Financial closure deadline for sanctioned Component A and C projects." },
  { date: "31 Mar 2027", what: "Final completion deadline. MNRE has said there will be no further extension." },
  { date: "Not announced", what: "PM-KUSUM 2.0 Cabinet approval, and with it the next application window." },
];
