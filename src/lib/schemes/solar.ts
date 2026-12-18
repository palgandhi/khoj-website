import type { Scheme } from "./types";

export const pmKusumB: Scheme = {
  slug: "pm-kusum-b",
  name: "PM-KUSUM Component B — standalone solar pump",
  shortName: "PM-KUSUM B",
  category: "solar",
  level: "central",
  tagline: "A new off-grid solar pump, with roughly 60% of the cost covered by subsidy.",
  what: [
    "Component B gives you a brand-new standalone solar irrigation pump. It runs on its own solar panels and needs no grid connection at all.",
    "It is meant for farmers who irrigate with diesel today, or who have no reliable electricity supply at the field.",
    "Pump sizes normally run from 2 HP to 10 HP. In Gujarat, 7.5 HP accounts for roughly three quarters of all installations.",
  ],
  benefit:
    "Central and state subsidy together normally cover about 60% of the benchmark cost, leaving roughly 40% with you. Once installed, your diesel or pumping bill for irrigation drops close to zero.",
  whoCanApply: [
    "Individual farmers, and also FPOs, cooperatives and panchayats",
    "You must own the land, or have documented rights to use it",
    "The pump must be for irrigation, not for a household or commercial supply",
    "Best suited where there is no grid connection, or supply is unreliable",
  ],
  documents: [
    "Aadhaar card",
    "Land record (7/12 utara in Gujarat) showing your name",
    "Bank passbook with an Aadhaar-linked account",
    "Passport-size photograph",
    "Caste certificate, if claiming an SC/ST benefit",
  ],
  howToApply: [
    {
      title: "Check whether your state's window is open",
      detail:
        "Applications are handled by your state nodal agency, not by the central portal. In Gujarat that is GEDA. There is no national form you can fill in.",
    },
    {
      title: "Register on the state portal",
      detail:
        "Create an account with the nodal agency or your DISCOM and fill in your land and pump details.",
    },
    {
      title: "Upload documents and submit",
      detail: "Land record, Aadhaar and bank passbook are the three that hold applications up most often.",
    },
    {
      title: "Wait for sanction, then pay your share",
      detail:
        "Only pay once you have a written sanction letter, and only through the official channel named in it.",
    },
    {
      title: "Installation by an empanelled vendor",
      detail:
        "The agency assigns an approved vendor. You do not buy the pump yourself on the open market.",
    },
  ],
  timeline:
    "Historically three to nine months from sanction to a working pump, depending on vendor load in your district.",
  officialUrl: "https://pmkusum.mnre.gov.in/",
  officialUrlLabel: "pmkusum.mnre.gov.in",
  status: {
    tone: "closed",
    note:
      "PM-KUSUM Phase 1 is closed to new applications. MNRE extended financial closure for already-sanctioned projects to 31 December 2026, with final completion by 31 March 2027. PM-KUSUM 2.0, with a proposed outlay of about ₹50,000 crore, has not yet gone to the Union Cabinet. Get your documents ready now and watch the GEDA site.",
  },
  matches: (p) => {
    const reasons: string[] = [];
    let score = 50;
    if (p.pumpType === "diesel") {
      score += 30;
      reasons.push("You irrigate with diesel today, which is exactly what Component B replaces.");
    }
    if (p.pumpType === "none") {
      score += 20;
      reasons.push("You have no pump yet, so a new standalone solar pump is the natural fit.");
    }
    if (!p.gridConnected) {
      score += 20;
      reasons.push("Your field has no grid connection, which is the case Component B is designed for.");
    } else {
      score -= 15;
      reasons.push("You already have a grid connection, so Component C may suit you better than B.");
    }
    if (p.landAcres >= 2) score += 5;
    const eligible = p.hasLandProof && p.landTenure !== "rented";
    if (!eligible) {
      reasons.push("Component B needs land you own or have documented rights to.");
    }
    return { eligible, score: Math.max(0, Math.min(100, score)), reasons };
  },
};

export const pmKusumC: Scheme = {
  slug: "pm-kusum-c",
  name: "PM-KUSUM Component C — solarise your existing pump",
  shortName: "PM-KUSUM C",
  category: "solar",
  level: "central",
  tagline: "Keep your existing electric pump, add solar panels, and sell surplus power back.",
  what: [
    "Component C puts solar panels on an electric pump you already own and use.",
    "Your pump keeps working as before. The difference is that it now runs on solar during the day, and you draw far less from the grid.",
    "Where the state allows it, surplus power can be exported to the DISCOM at a notified tariff, so the system can earn as well as save.",
  ],
  benefit:
    "Subsidy support is similar to Component B, usually around 60% between central and state. Your pumping bill falls, and surplus export can add a second income line.",
  whoCanApply: [
    "Farmers with an existing, working grid-connected electric agricultural pump",
    "The connection must be in your name and not in arrears",
    "Your DISCOM must be running a Component C programme in your area",
  ],
  documents: [
    "Aadhaar card",
    "Land record (7/12 utara in Gujarat)",
    "Recent electricity bill for the agricultural connection",
    "Bank passbook, Aadhaar-linked",
  ],
  howToApply: [
    {
      title: "Check with your DISCOM, not just the nodal agency",
      detail:
        "Component C runs through the distribution company. In Gujarat that is DGVCL, MGVCL, PGVCL or UGVCL depending on your district.",
    },
    {
      title: "Confirm your connection is clear",
      detail: "Pending arrears on the agricultural connection are the most common reason applications stall.",
    },
    { title: "Apply through the DISCOM or GEDA portal", detail: "Attach your latest bill along with the land record." },
    {
      title: "Feasibility check",
      detail: "The DISCOM verifies your connection load and whether the feeder can take export.",
    },
    { title: "Sanction, your share, then installation", detail: "An empanelled vendor installs and commissions." },
  ],
  timeline: "Typically three to six months, and often quicker than Component B because no new connection is needed.",
  officialUrl: "https://pmkusum.mnre.gov.in/",
  officialUrlLabel: "pmkusum.mnre.gov.in",
  status: {
    tone: "closed",
    note:
      "Same position as Component B: Phase 1 is closed to new applications and PM-KUSUM 2.0 is awaiting Cabinet approval. Existing sanctioned projects run to 31 March 2027.",
  },
  matches: (p) => {
    const reasons: string[] = [];
    let score = 40;
    if (p.pumpType === "electric" && p.gridConnected) {
      score += 45;
      reasons.push("You already run a grid-connected electric pump, which is exactly Component C's case.");
    } else {
      score -= 25;
      reasons.push("Component C only solarises an existing grid-connected electric pump.");
    }
    if (p.monthlyEnergySpendRs > 1500) {
      score += 15;
      reasons.push("Your pumping bill is high enough that cutting it would show up quickly.");
    }
    const eligible = p.pumpType === "electric" && p.gridConnected && p.hasLandProof;
    return { eligible, score: Math.max(0, Math.min(100, score)), reasons };
  },
};

export const skyGujarat: Scheme = {
  slug: "sky-gujarat",
  name: "Suryashakti Kisan Yojana (SKY)",
  shortName: "SKY",
  category: "solar",
  level: "state",
  stateKey: "gujarat",
  tagline: "Gujarat's own scheme for solarising grid-connected farm pumps, with surplus sold to the DISCOM.",
  what: [
    "SKY is Gujarat's state scheme, launched in 2018, for putting solar on existing grid-connected agricultural pumps.",
    "You use the solar power for irrigation during the day and sell what you do not use to your DISCOM at a notified tariff.",
    "It matters right now because it is a state programme, so it does not depend on PM-KUSUM 2.0 clearing the Union Cabinet.",
  ],
  benefit:
    "Subsidised solar capacity on your existing connection, plus payment for surplus units exported to the DISCOM over the contract period.",
  whoCanApply: [
    "Gujarat farmers with an existing grid-connected agricultural electricity connection",
    "The connection must be in your name",
    "Availability depends on the window your DISCOM currently has open",
  ],
  documents: [
    "Aadhaar card",
    "7/12 and 8-A land records",
    "Recent agricultural electricity bill",
    "Bank passbook, Aadhaar-linked",
  ],
  howToApply: [
    {
      title: "Contact your DISCOM office",
      detail: "DGVCL, MGVCL, PGVCL or UGVCL, depending on your district. Your bill shows which one you are on.",
    },
    { title: "Confirm the current window", detail: "SKY has run in phases. Ask the DISCOM or GEDA whether registration is open now." },
    { title: "Submit the application with land and connection proof", detail: "Through the DISCOM, or GEDA where directed." },
    { title: "Sign the power purchase arrangement", detail: "This sets the tariff at which your surplus units are bought." },
    { title: "Installation and meter change", detail: "A bidirectional meter is fitted so export can be measured." },
  ],
  timeline: "Varies by DISCOM and by phase. Ask for the current timeline when you register.",
  officialUrl: "https://geda.gujarat.gov.in/",
  officialUrlLabel: "geda.gujarat.gov.in",
  status: {
    tone: "unclear",
    note:
      "SKY has run in phases since 2018 and availability depends on your DISCOM's current window. Because it is a Gujarat state scheme, it does not depend on PM-KUSUM 2.0. Check the latest GEDA or DISCOM notice before applying.",
  },
  matches: (p) => {
    const reasons: string[] = [];
    if (p.state !== "gujarat") {
      return { eligible: false, score: 0, reasons: ["SKY is a Gujarat state scheme."] };
    }
    let score = 55;
    if (p.pumpType === "electric" && p.gridConnected) {
      score += 35;
      reasons.push("SKY is built for exactly your case: an existing grid-connected pump in Gujarat.");
    } else {
      score -= 30;
      reasons.push("SKY solarises existing grid-connected pumps, so it needs a working electricity connection.");
    }
    if (p.landAcres >= 1) score += 5;
    const eligible = p.state === "gujarat" && p.pumpType === "electric" && p.gridConnected;
    return { eligible, score: Math.max(0, Math.min(100, score)), reasons };
  },
};
