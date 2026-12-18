import type { Scheme } from "./types";

export const pmKisan: Scheme = {
  slug: "pm-kisan",
  name: "PM-KISAN — income support",
  shortName: "PM-KISAN",
  category: "income",
  level: "central",
  tagline: "₹6,000 a year, paid straight into your bank account in three instalments.",
  what: [
    "PM-KISAN pays landholding farmer families ₹6,000 per year, in three instalments of ₹2,000.",
    "The money goes directly to your Aadhaar-linked bank account. No middleman is involved at any point.",
    "It is unconditional: you do not have to spend it on anything in particular.",
  ],
  benefit: "₹6,000 per year per farmer family, paid in three instalments of ₹2,000.",
  whoCanApply: [
    "Landholding farmer families, with cultivable land in their name",
    "Excludes income-tax payers, serving and retired government employees above certain ranks, and professionals",
    "Aadhaar and e-KYC must be completed, or instalments stop",
  ],
  documents: ["Aadhaar card", "Land record showing your holding", "Bank passbook, Aadhaar-linked"],
  howToApply: [
    { title: "Register on the PM-KISAN portal", detail: "Use the Farmers Corner on pmkisan.gov.in, or ask your village CSC." },
    { title: "Complete e-KYC", detail: "This is the single most common reason payments stop. Do it, and redo it if asked." },
    { title: "Verify your land record is linked", detail: "The land record must match your Aadhaar name." },
    { title: "Track instalments on the portal", detail: "Beneficiary status shows whether each instalment has been released." },
  ],
  timeline: "Instalments are released roughly every four months once you are approved.",
  officialUrl: "https://pmkisan.gov.in/",
  officialUrlLabel: "pmkisan.gov.in",
  matches: (p) => {
    const reasons: string[] = [];
    let score = 70;
    if (p.landTenure === "own" || p.landTenure === "both") {
      score += 20;
      reasons.push("You hold land in your own name, which is the main condition.");
    } else {
      score -= 40;
      reasons.push("PM-KISAN is for landholding families, so rented-only land usually does not qualify.");
    }
    if (!p.hasBankAccount) reasons.push("You will need an Aadhaar-linked bank account before payments can start.");
    const eligible = p.landTenure !== "rented";
    return { eligible, score: Math.max(0, Math.min(100, score)), reasons };
  },
};

export const kcc: Scheme = {
  slug: "kisan-credit-card",
  name: "Kisan Credit Card",
  shortName: "KCC",
  category: "credit",
  level: "central",
  tagline: "Cheap short-term credit — as low as 4% a year if you repay on time.",
  what: [
    "A KCC gives you a running credit limit for crop and farm expenses, drawn from a bank like an overdraft.",
    "Interest is subsidised. The headline rate is 7%, and prompt repayment brings it down to about 4%.",
    "It is directly relevant to solar: your share of a solar pump can often be financed through a KCC or allied term loan rather than paid in a lump sum.",
  ],
  benefit: "Short-term credit at an effective rate near 4% a year with prompt repayment. Limits are set from your landholding and cropping pattern.",
  whoCanApply: [
    "Farmers who own or cultivate land, including tenant farmers and sharecroppers in many states",
    "Also open to those in allied activity such as dairy or fisheries",
  ],
  documents: ["Aadhaar card", "Land record or tenancy proof", "Passport-size photograph", "Bank account details"],
  howToApply: [
    { title: "Go to your own bank branch", detail: "Whichever bank already holds your account is the easiest route." },
    { title: "Ask for the KCC application", detail: "Many banks also offer it online through internet banking." },
    { title: "Submit land and identity documents", detail: "The limit is calculated from your land and the crops you grow." },
    { title: "Collect the card and use it", detail: "Keep repayment prompt — that is what gets you the lower rate." },
  ],
  timeline: "Usually two to four weeks from a complete application.",
  officialUrl: "https://www.myscheme.gov.in/schemes/kcc",
  officialUrlLabel: "myscheme.gov.in",
  matches: (p) => {
    const reasons: string[] = [];
    let score = 60;
    if (p.landAcres > 0) score += 15;
    reasons.push("A KCC can finance your share of a solar pump instead of paying it all upfront.");
    if (p.monthlyEnergySpendRs > 2000) {
      score += 10;
      reasons.push("Your irrigation running costs are high, so lower-cost credit is worth having.");
    }
    return { eligible: true, score: Math.max(0, Math.min(100, score)), reasons };
  },
};

export const pmfby: Scheme = {
  slug: "pm-fasal-bima-yojana",
  name: "Pradhan Mantri Fasal Bima Yojana",
  shortName: "PMFBY",
  category: "insurance",
  level: "central",
  tagline: "Crop insurance at 2% premium for kharif, 1.5% for rabi.",
  what: [
    "PMFBY insures your standing crop against drought, flood, pest attack and other notified risks.",
    "You pay a small share of the premium — 2% of the sum insured for kharif crops, 1.5% for rabi, 5% for commercial and horticultural crops. Government pays the rest.",
    "Claims are assessed against crop-cutting experiments in your notified area, not on your field alone.",
  ],
  benefit: "Compensation for notified crop loss, with you paying only 1.5% to 5% of the sum insured as premium.",
  whoCanApply: [
    "All farmers growing notified crops in notified areas, including tenant and sharecropper farmers",
    "Enrolment is voluntary",
  ],
  documents: ["Aadhaar card", "Land record or tenancy agreement", "Bank passbook", "Sowing certificate or declaration"],
  howToApply: [
    { title: "Enrol before the cut-off date", detail: "Cut-offs are strict and fall near the start of each season. Missing it means waiting a full season." },
    { title: "Apply through a bank, CSC or the national portal", detail: "If you have a crop loan, enrolment may be handled by the bank." },
    { title: "Keep the premium receipt", detail: "You will need it if you have to follow up on a claim." },
    { title: "Report loss within 72 hours", detail: "Use the Crop Insurance app or the insurer's helpline if your crop is damaged." },
  ],
  timeline: "Enrol each season before the notified cut-off. Claims are settled after the season's yield data is in.",
  officialUrl: "https://pmfby.gov.in/",
  officialUrlLabel: "pmfby.gov.in",
  matches: (p) => {
    const reasons: string[] = [];
    let score = 55;
    if (p.irrigationSource.toLowerCase().includes("rain")) {
      score += 25;
      reasons.push("You depend on rain, so a bad monsoon hits you directly. This is the cover that matters most.");
    }
    if (p.landAcres >= 2) score += 10;
    return { eligible: true, score: Math.max(0, Math.min(100, score)), reasons };
  },
};

export const soilHealthCard: Scheme = {
  slug: "soil-health-card",
  name: "Soil Health Card",
  shortName: "Soil Health Card",
  category: "advisory",
  level: "central",
  tagline: "Free soil testing, with fertiliser recommendations for your actual field.",
  what: [
    "Your soil is tested and you get a card showing its nutrient status along with crop-wise fertiliser recommendations.",
    "The point is to stop over-applying fertiliser you do not need, which usually cuts input cost.",
    "It is free, and it is the cheapest first step of the schemes on this list.",
  ],
  benefit: "Free soil analysis and a tailored fertiliser plan, which normally reduces input spend.",
  whoCanApply: ["Any farmer with cultivable land"],
  documents: ["Aadhaar card", "Land record"],
  howToApply: [
    { title: "Contact your Krishi Vigyan Kendra or agriculture office", detail: "They collect samples and arrange testing." },
    { title: "Provide a soil sample", detail: "Staff will tell you how to take it so the result is meaningful." },
    { title: "Collect the card and act on it", detail: "Take the recommendations to whoever supplies your fertiliser." },
  ],
  timeline: "Usually a few weeks from sample collection to card.",
  officialUrl: "https://soilhealth.dac.gov.in/",
  officialUrlLabel: "soilhealth.dac.gov.in",
  matches: () => ({
    eligible: true,
    score: 35,
    reasons: ["Free, quick, and it usually lowers your fertiliser bill."],
  }),
};

export const pmSuryaGhar: Scheme = {
  slug: "pm-surya-ghar",
  name: "PM Surya Ghar — rooftop solar for your home",
  shortName: "PM Surya Ghar",
  category: "solar",
  level: "central",
  tagline: "Rooftop solar for your house, separate from anything to do with your pump.",
  what: [
    "This is for your home's electricity, not your irrigation. It is worth knowing about because the two are often confused.",
    "Central subsidy supports a rooftop system on your house, with free units up to a monthly cap and surplus exported to the grid.",
    "You can hold this alongside a PM-KUSUM pump. They are separate connections and separate schemes.",
  ],
  benefit: "Subsidy on a rooftop system for your home, plus a cut in your household electricity bill.",
  whoCanApply: [
    "Households with their own roof and a domestic electricity connection",
    "The connection should be in the applicant's name",
  ],
  documents: ["Aadhaar card", "Domestic electricity bill", "Bank passbook", "Proof of roof ownership"],
  howToApply: [
    { title: "Register on the national portal", detail: "pmsuryaghar.gov.in, selecting your state and DISCOM." },
    { title: "Apply for feasibility approval", detail: "Your DISCOM checks whether your connection can take it." },
    { title: "Get it installed by a registered vendor", detail: "Choose from the vendors listed on the portal." },
    { title: "Net meter and subsidy release", detail: "After inspection, subsidy is credited to your bank account." },
  ],
  timeline: "Commonly one to three months end to end.",
  officialUrl: "https://pmsuryaghar.gov.in/",
  officialUrlLabel: "pmsuryaghar.gov.in",
  matches: (p) => ({
    eligible: true,
    score: p.gridConnected ? 30 : 20,
    reasons: ["This covers your house, not your pump. Listed so the two do not get mixed up."],
  }),
};
