import type { Metadata } from "next";

import { FarmForm } from "@/components/farm/farm-form";
import { PageHeader } from "@/components/shell/page-header";

export const metadata: Metadata = { title: "Your farm details" };

export default function OnboardingPage() {
  return (
    <>
      <PageHeader
        eyebrow="Step 1 of 2"
        title="Your farm details"
        lede="Ten questions, one screen. Your answers are saved to your account, and you can change them whenever you like."
      />
      <FarmForm />
    </>
  );
}
