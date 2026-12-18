import { describe, expect, it } from "vitest";

import { DEMO_PROFILES } from "@/lib/data/demo-profiles";
import { assess } from "@/lib/engine/assess";
import { getMessages, localizeAssessment } from "./index";

describe("i18n", () => {
  it("localizes every demo profile into English, Gujarati, and Hindi", () => {
    for (const profile of Object.values(DEMO_PROFILES)) {
      const base = assess(profile);
      for (const locale of ["en", "gu", "hi"] as const) {
        const loc = localizeAssessment(base, profile, locale);
        expect(loc.headline.length).toBeGreaterThan(5);
        expect(loc.reasoning.length).toBeGreaterThan(0);
        expect(loc.schemes.length).toBe(3);
        expect(loc.caveats.length).toBeGreaterThanOrEqual(3);
      }
    }
  });

  it("provides scheme copy for all three PM-KUSUM components in every locale", () => {
    for (const locale of ["en", "gu", "hi"] as const) {
      const m = getMessages(locale);
      for (const slug of ["pm-kusum-a", "pm-kusum-b", "pm-kusum-c"]) {
        const item = m.schemes.items[slug];
        expect(item).toBeDefined();
        expect(item.howToApply.length).toBeGreaterThan(0);
        expect(item.documents.length).toBeGreaterThan(0);
      }
    }
  });
});
