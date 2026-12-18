"use client";

import { FarmForm } from "@/components/farm/farm-form";
import { PageHeader } from "@/components/shell/page-header";
import { useLanguage } from "@/lib/i18n/context";

export function OnboardingShell() {
  const { t } = useLanguage();

  return (
    <>
      <PageHeader
        eyebrow={t.onboarding.eyebrow}
        title={t.onboarding.title}
        lede={t.onboarding.lede}
      />
      <FarmForm />
    </>
  );
}
