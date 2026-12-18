import type { Metadata } from "next";
import Link from "next/link";

import { Notice } from "@/components/ui/notice";

export const metadata: Metadata = { title: "Your farm details" };

export default function OnboardingPage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-6 py-12">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">Your farm details</h1>
        <p className="text-ink-soft">
          About ten questions. Your answers are saved to your account and you can edit them later.
        </p>
      </div>

      <Notice tone="info" label="Phase 3">
        The farm detail form lands here. Fields are already fixed by the survey schema: state and
        district, land acres, pump type and HP, run hours, monthly spend, grid status, land
        ownership proof, category, and bank account status.
      </Notice>

      <Link href="/dashboard" className="text-sm text-teal underline underline-offset-2">
        Skip to dashboard →
      </Link>
    </main>
  );
}
