import type { Metadata } from "next";

import { OnboardingShell } from "@/components/farm/onboarding-shell";

export const metadata: Metadata = { title: "Your farm details" };

export default function OnboardingPage() {
  return <OnboardingShell />;
}
