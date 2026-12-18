import { KUSUM_STATUS_NOTE } from "./status";
import type { Scheme } from "./types";

export const pmKusumA: Scheme = {
  slug: "pm-kusum-a",
  name: "PM-KUSUM Component A — solar plant on your spare land",
  shortName: "Component A",
  component: "A",
  category: "solar",
  level: "central",
  tagline: "Put a solar power plant on barren or fallow land and sell the power to your DISCOM.",
  what: [
    "Component A is not about pumping water. It is about turning land you cannot farm well into an income.",
    "A grid-connected solar plant between 500 kW and 2 MW is set up on barren, fallow or even cultivable land, and the electricity is sold to your distribution company under a long-term agreement.",
    "You can build the plant yourself, or lease your land to a developer who builds it and pays you rent. Most farmers take the lease route, because building it yourself needs serious capital.",
    "The land has to sit within about five kilometres of a DISCOM substation, otherwise the cost of connecting it makes the project unviable.",
  ],
  benefit:
    "A long-term income from land that earns little today — either payment for the power your plant exports, or lease rent if a developer builds on your land. Roughly 4 to 5 acres are needed per megawatt.",
  whoCanApply: [
    "Individual farmers, groups of farmers, cooperatives, panchayats and FPOs",
    "You need barren, fallow or cultivable land that you own",
    "The land should be within about 5 km of a DISCOM substation",
    "Enough contiguous area — roughly 4 to 5 acres per MW",
  ],
  documents: [
    "Aadhaar card",
    "Land record (7/12 utara in Gujarat) showing the parcel in your name",
    "Bank passbook, Aadhaar-linked",
    "Proof the land is barren or fallow, where that is claimed",
  ],
  howToApply: [
    {
      title: "Check the distance to the nearest substation",
      detail: "Beyond roughly 5 km the connection cost usually kills the project. Your DISCOM office can tell you.",
    },
    {
      title: "Decide: build it, or lease the land",
      detail:
        "Building it yourself means raising capital and taking the risk. Leasing means a developer pays you rent and carries the risk. Most farmers lease.",
    },
    {
      title: "Respond to a DISCOM tender",
      detail: "Component A runs through tenders your distribution company issues. There is no walk-in application.",
    },
    {
      title: "Sign the power purchase agreement",
      detail: "This fixes the tariff at which your power is bought, usually for 25 years.",
    },
    { title: "Build and commission", detail: "The plant is connected and metered, and payments begin." },
  ],
  timeline: "Tender-driven, so it depends entirely on when your DISCOM next issues one.",
  officialUrl: "https://pmkusum.mnre.gov.in/",
  officialUrlLabel: "pmkusum.mnre.gov.in",
  status: { tone: "closed", note: KUSUM_STATUS_NOTE },
  matches: (p) => {
    const reasons: string[] = [];
    let score = 20;

    // Component A needs real area — roughly 4 to 5 acres per MW, and the
    // smallest permitted plant is 500 kW.
    if (p.landAcres >= 5) {
      score += 45;
      reasons.push("You have enough land for a small solar plant, which is what Component A is for.");
    } else if (p.landAcres >= 2) {
      score += 15;
      reasons.push("Your holding is on the small side for Component A, which normally needs 4 to 5 acres per MW.");
    } else {
      score -= 10;
      reasons.push("Component A needs several acres of spare land, more than you have reported.");
    }

    if (p.landTenure === "own") {
      score += 10;
    } else {
      reasons.push("Component A needs land you own outright, since the agreement runs for decades.");
    }

    const eligible = p.landAcres >= 2 && p.landTenure === "own" && p.hasLandProof;
    if (!eligible && p.hasLandProof && p.landTenure === "own") {
      reasons.push("Worth revisiting if you acquire more land, or join with neighbours.");
    }
    return { eligible, score: Math.max(0, Math.min(100, score)), reasons };
  },
};

export const pmKusumB: Scheme = {
  slug: "pm-kusum-b",
  name: "PM-KUSUM Component B — standalone solar pump",
  shortName: "Component B",
  component: "B",
  category: "solar",
  level: "central",
  tagline: "A new off-grid solar pump, with roughly 60% of the cost covered by subsidy.",
  what: [
    "Component B gives you a brand-new standalone solar irrigation pump. It runs on its own solar panels and needs no grid connection at all.",
    "It is meant for farmers who irrigate with diesel today, or who have no reliable electricity supply at the field.",
    "Pump sizes normally run from 2 HP to 10 HP. In Gujarat, 7.5 HP accounts for roughly three quarters of all installations.",
    "Because it is off-grid, there is nothing to export and nothing to sell. The gain is that your diesel or pumping bill largely disappears.",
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
      detail: "Create an account with the nodal agency or your DISCOM and fill in your land and pump details.",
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
      detail: "The agency assigns an approved vendor. You do not buy the pump yourself on the open market.",
    },
  ],
  timeline:
    "Historically three to nine months from sanction to a working pump, depending on vendor load in your district.",
  officialUrl: "https://pmkusum.mnre.gov.in/",
  officialUrlLabel: "pmkusum.mnre.gov.in",
  status: { tone: "closed", note: KUSUM_STATUS_NOTE },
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
    if (!eligible) reasons.push("Component B needs land you own or have documented rights to.");
    return { eligible, score: Math.max(0, Math.min(100, score)), reasons };
  },
};

export const pmKusumC: Scheme = {
  slug: "pm-kusum-c",
  name: "PM-KUSUM Component C — solarise your existing pump",
  shortName: "Component C",
  component: "C",
  category: "solar",
  level: "central",
  tagline: "Keep your existing electric pump, add solar panels, and sell surplus power back.",
  what: [
    "Component C puts solar panels on an electric pump you already own and use.",
    "Your pump keeps working as before. The difference is that it now runs on solar during the day, and you draw far less from the grid.",
    "Where the state allows it, surplus power can be exported to the DISCOM at a notified tariff, so the system can earn as well as save.",
    "Component C also runs in a feeder-level form, where the DISCOM solarises an entire agricultural feeder rather than one farmer's pump. In that case you benefit from better daytime supply without installing anything yourself.",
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
  status: { tone: "closed", note: KUSUM_STATUS_NOTE },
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
