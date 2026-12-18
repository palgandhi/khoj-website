import type { Assessment } from "@/lib/engine/types";
import type { Locale } from "@/lib/i18n/types";
import type { Scheme } from "@/lib/schemes";

const money = (n: number) => `₹${n.toLocaleString("en-IN")}`;

const LANGUAGE_INSTRUCTION: Record<Locale, string> = {
  en: "Write in clear, simple English.",
  gu: "Write your entire response in simple, everyday Gujarati (ગુજરાતી script). Keep ₹ amounts and numbers in standard digits.",
  hi: "Write your entire response in simple, everyday Hindi (हिन्दी / Devanagari script). Keep ₹ amounts and numbers in standard digits.",
};

/**
 * Build the prompt from an assessment that has already been computed.
 *
 * Every number the model is allowed to use is handed to it here. It is never
 * asked to calculate anything, which is what stops it inventing a subsidy figure.
 */
export function buildExplainPrompt(a: Assessment, primary: Scheme | null, locale: Locale = "en") {
  const ineligible = a.schemes.filter((s) => !s.eligible);

  const facts = [
    `Verdict: ${a.verdict}`,
    `Headline: ${a.headline}`,
    `State: ${a.stateName}${a.stateVerified ? "" : " (rates NOT verified for this state — only the central share is counted)"}`,
    `District: ${a.district}`,
    a.districtInstallations
      ? `Installations already completed in this district under PM-KUSUM Component B: ${a.districtInstallations.toLocaleString("en-IN")}`
      : null,
    a.discom ? `Electricity distribution company: ${a.discom}` : null,
    `Nodal agency: ${a.nodalAgency.name} (${a.nodalAgency.fullName})`,
    "",
    `Recommended system size: ${a.payback.recommendedHp} HP`,
    `Benchmark system cost: ${money(a.payback.systemCost)}`,
    `Subsidy: ${a.payback.subsidyPercent}% total — central ${money(a.payback.centralSubsidy)}, state ${money(a.payback.stateSubsidy)}`,
    `Farmer's own share: ${money(a.payback.farmerShare)}`,
    a.payback.paybackPossible
      ? `Estimated annual saving: ${money(a.payback.annualSavingLow)} to ${money(a.payback.annualSavingHigh)}`
      : "Estimated annual saving: negligible — this farmer reports almost no spending on irrigation energy",
    a.payback.paybackPossible
      ? `Estimated payback: ${a.payback.paybackYearsLow} to ${a.payback.paybackYearsHigh} years`
      : "Payback: not meaningful for this farmer",
    "",
    `Primary scheme: ${primary ? `${primary.name} — ${primary.tagline}` : "none matched"}`,
    primary?.status ? `Scheme status: ${primary.status.note}` : null,
    "",
    "Engine reasoning:",
    ...a.reasoning.map((r) => `- ${r}`),
    "",
    "Eligible schemes:",
    ...a.schemes.filter((s) => s.eligible).map((s) => `- ${s.name}: ${s.whyItMatters}`),
    "",
    "Schemes they do NOT currently qualify for:",
    ...(ineligible.length ? ineligible.map((s) => `- ${s.name}: ${s.whyItMatters}`) : ["- none"]),
  ]
    .filter((l): l is string => l !== null)
    .join("\n");

  const system = [
    "You are explaining a solar irrigation assessment to an Indian farmer who may have limited formal education.",
    LANGUAGE_INSTRUCTION[locale],
    "",
    "Hard rules:",
    "1. Use ONLY the figures given to you below. Never calculate, estimate, adjust or invent a number. If a number is not in the brief, do not state one.",
    "2. Never promise approval, a sanction, a timeline or a specific amount of money. These are estimates from benchmark rates, not sanctioned amounts.",
    "3. If the scheme status says the window is closed, say so plainly and early. Do not imply they can apply today when they cannot.",
    "4. Never suggest paying any fee to register. Official scheme sites end in .gov.in or .nic.in.",
    "5. Do not invent portal names, phone numbers, office addresses or deadlines.",
    "",
    "Style:",
    "- Short sentences. Plain words. Address the farmer directly as 'you'.",
    "- No jargon without explaining it in the same sentence.",
    "- Warm and matter-of-fact, never salesy. If the case is weak, say it is weak.",
    "- Around 160 to 240 words.",
    "",
    "Structure your answer as exactly three short paragraphs, with no headings:",
    "Paragraph 1 — what the result means for them, and why.",
    "Paragraph 2 — the money: their share, what they would save, how long to pay back. Use only the given figures.",
    "Paragraph 3 — what to do next, including the scheme's current status if it is closed or unclear.",
  ].join("\n");

  return { system, prompt: `Here is the assessment:\n\n${facts}` };
}

/**
 * Deterministic fallback used when no model is configured or the call fails.
 * Built from the same assessment, so the page is never empty.
 */
export function templateExplanation(
  a: Assessment,
  primary: Scheme | null,
  locale: Locale = "en",
): string {
  if (locale === "gu") {
    return guTemplate(a, primary);
  }
  if (locale === "hi") {
    return hiTemplate(a, primary);
  }

  const parts: string[] = [];

  parts.push(`${a.headline}. ${a.reasoning.join(" ")}`);

  if (primary?.slug === "pm-kusum-a") {
    parts.push(
      "Component A is a 500 kW to 2 MW solar power plant on barren or fallow land rather than a subsidised irrigation pump. " +
        "Most farmers lease their land to a developer for regular rent instead of paying installation costs themselves.",
    );
  } else if (a.payback.paybackPossible) {
    parts.push(
      `A ${a.payback.recommendedHp} HP system costs about ${money(a.payback.systemCost)} at benchmark rates. ` +
        `With ${a.payback.subsidyPercent}% subsidy, your own share would be roughly ${money(a.payback.farmerShare)}. ` +
        `Against savings of about ${money(a.payback.annualSavingLow)} to ${money(a.payback.annualSavingHigh)} a year, ` +
        `that is a payback of roughly ${a.payback.paybackYearsLow} to ${a.payback.paybackYearsHigh} years.`,
    );
  } else {
    parts.push(
      `A ${a.payback.recommendedHp} HP system costs about ${money(a.payback.systemCost)} at benchmark rates, ` +
        `leaving roughly ${money(a.payback.farmerShare)} with you after subsidy. ` +
        `You reported very little spending on irrigation energy, so there is not much running cost for solar to save. ` +
        `The case here is reliability rather than savings.`,
    );
  }

  const next = primary
    ? `Your closest match is ${primary.name}. ${primary.status ? primary.status.note : ""} ` +
      `Applications go through ${a.nodalAgency.name}, not through any central portal.`
    : "No PM-KUSUM component matches your current details yet. Review your land record or tenure details and check again.";

  parts.push(
    `${next} Every figure here is an indicative estimate, not a sanctioned amount. ` +
      "Never pay a registration fee — official scheme sites end in .gov.in or .nic.in.",
  );

  return parts.join("\n\n");
}

function guTemplate(a: Assessment, primary: Scheme | null): string {
  const parts: string[] = [];

  if (a.verdict === "not_yet") {
    parts.push(
      "પહેલા તમારા નામે જમીનનો 7/12 ઉતારો તૈયાર કરાવો. દરેક PM-KUSUM સોલાર યોજના માટે તમારા નામે જમીનનો દાખલો હોવો ફરજિયાત છે.",
    );
  } else if (!primary) {
    parts.push(
      "તમારી હાલની જમીન અને પંપની વિગતો મુજબ PM-KUSUM નો કોઈ ઘટક હમણાં લાગુ પડતો નથી.",
    );
  } else if (a.verdict === "strong") {
    parts.push(
      `તમારા ખેતર માટે સોલાર પંપ ખૂબ સારો વિકલ્પ છે. ${primary.shortName} તમારી પરિસ્થિતિ સાથે સૌથી વધુ મેળ ખાય છે.`,
    );
  } else if (a.verdict === "moderate") {
    parts.push(
      `તમારા ખેતર માટે સોલાર પંપ વિચારવા જેવો વિકલ્પ છે. ${primary.shortName} તમને લાગુ પડી શકે છે.`,
    );
  } else {
    parts.push(
      "તમારા હાલના વપરાશ મુજબ સોલાર પંપના પૈસા વસૂલ થતા થોડો વધારે સમય લાગી શકે છે.",
    );
  }

  if (primary?.slug === "pm-kusum-a") {
    parts.push(
      "ઘટક A એ સિંચાઈ પંપની સબસિડી નથી, પરંતુ પડતર જમીન પર 500 kW થી 2 MW નો સોલાર પ્લાન્ટ લગાવવાની યોજના છે. " +
        "મોટાભાગના ખેડૂતો જાતે ખર્ચ કરવાને બદલે ડેવલપરને જમીન ભાડે આપી નિયમિત આવક મેળવે છે.",
    );
  } else if (a.payback.paybackPossible) {
    parts.push(
      `${a.payback.recommendedHp} HP સિસ્ટમની અંદાજિત કિંમત ${money(a.payback.systemCost)} છે. ` +
        `${a.payback.subsidyPercent}% સબસિડી પછી તમારો હિસ્સો લગભગ ${money(a.payback.farmerShare)} થાય. ` +
        `દર વર્ષે અંદાજે ${money(a.payback.annualSavingLow)} થી ${money(a.payback.annualSavingHigh)} ની બચત સાથે, ` +
        `લગભગ ${a.payback.paybackYearsLow} થી ${a.payback.paybackYearsHigh} વર્ષમાં ખર્ચ વસૂલ થઈ શકે.`,
    );
  } else {
    parts.push(
      `${a.payback.recommendedHp} HP સિસ્ટમની અંદાજિત કિંમત ${money(a.payback.systemCost)} છે અને સબસિડી પછી તમારો હિસ્સો લગભગ ${money(a.payback.farmerShare)} થાય. ` +
        "તમે હાલ બિલ કે ઈંધણ ખર્ચ લગભગ શૂન્ય બતાવ્યો હોવાથી અહીં મુખ્ય ફાયદો દિવસે નિયમિત પાણી મળવાનો છે.",
    );
  }

  const windowInfo = primary
    ? `હાલમાં PM-KUSUM ફેઝ-1 ની નવી અરજીઓ બંધ છે (31 માર્ચ 2027 એ ફક્ત અગાઉ મંજૂર થયેલા કામ પૂરા કરવાની તારીખ છે). તમારા કાગળો તૈયાર રાખો અને ${a.nodalAgency.name} ની નવી જાહેરાત પર ધ્યાન રાખો.`
    : "તમારા 7/12 ઉતારા અને જમીન માલિકીની વિગતો તપાસી ફરી પ્રયાસ કરો.";

  parts.push(
    `${windowInfo} આ બધા આંકડા માત્ર અંદાજિત છે, મંજૂર રકમ નથી. ક્યારેય રજિસ્ટ્રેશન ફી ચૂકવશો નહીં — અસલી સરકારી સાઇટ .gov.in કે .nic.in પર જ હોય છે.`,
  );

  return parts.join("\n\n");
}

function hiTemplate(a: Assessment, primary: Scheme | null): string {
  const parts: string[] = [];

  if (a.verdict === "not_yet") {
    parts.push(
      "पहले अपने नाम जमीन का कागज (7/12) तैयार करवाएं। हर PM-KUSUM सोलर योजना के लिए आपके नाम जमीन होना जरूरी है।",
    );
  } else if (!primary) {
    parts.push(
      "आपकी मौजूदा जमीन और पंप की जानकारी के हिसाब से अभी PM-KUSUM का कोई घटक लागू नहीं होता है।",
    );
  } else if (a.verdict === "strong") {
    parts.push(
      `आपके खेत के लिए सोलर पंप बहुत अच्छा विकल्प है। ${primary.shortName} आपकी जरूरत से सबसे ज्यादा मेल खाता है।`,
    );
  } else if (a.verdict === "moderate") {
    parts.push(
      `आपके खेत के लिए सोलर पंप विचार करने लायक है। ${primary.shortName} आपके लिए उपयुक्त हो सकता है।`,
    );
  } else {
    parts.push(
      "आपके मौजूदा खर्च के हिसाब से सोलर पंप की लागत वसूल होने में थोड़ा ज्यादा समय लग सकता है।",
    );
  }

  if (primary?.slug === "pm-kusum-a") {
    parts.push(
      "घटक A सिंचाई पंप की सब्सिडी नहीं है, बल्कि खाली या बंजर जमीन पर 500 kW से 2 MW का सोलर प्लांट लगाने की योजना है। " +
        "ज्यादातर किसान खुद खर्च करने की बजाय डेवलपर को जमीन पट्टे पर देकर नियमित किराया कमाते हैं।",
    );
  } else if (a.payback.paybackPossible) {
    parts.push(
      `${a.payback.recommendedHp} HP सिस्टम की अनुमानित लागत ${money(a.payback.systemCost)} है। ` +
        `${a.payback.subsidyPercent}% सब्सिडी के बाद आपका हिस्सा लगभग ${money(a.payback.farmerShare)} होगा। ` +
        `सालाना करीब ${money(a.payback.annualSavingLow)} से ${money(a.payback.annualSavingHigh)} की बचत से ` +
        `लगभग ${a.payback.paybackYearsLow} से ${a.payback.paybackYearsHigh} साल में लागत वसूल हो सकती है।`,
    );
  } else {
    parts.push(
      `${a.payback.recommendedHp} HP सिस्टम की अनुमानित लागत ${money(a.payback.systemCost)} है और सब्सिडी के बाद आपका हिस्सा करीब ${money(a.payback.farmerShare)} होगा। ` +
        "आपने सिंचाई खर्च लगभग शून्य बताया है, इसलिए मुख्य लाभ दिन में भरोसेमंद पानी मिलना है।",
    );
  }

  const windowInfo = primary
    ? `अभी PM-KUSUM फेज-1 के नए आवेदन बंद हैं (31 मार्च 2027 केवल पहले से मंजूर काम पूरे करने की तारीख है)। अपने कागजात तैयार रखें और ${a.nodalAgency.name} की नई सूचना पर नजर रखें।`
    : "अपने जमीन के कागजात और विवरण जांचकर फिर प्रयास करें।";

  parts.push(
    `${windowInfo} ये सभी आंकड़े अनुमानित हैं, मंजूर रकम नहीं। कभी भी रजिस्ट्रेशन फीस न दें — असली सरकारी वेबसाइट .gov.in या .nic.in पर होती हैं।`,
  );

  return parts.join("\n\n");
}
