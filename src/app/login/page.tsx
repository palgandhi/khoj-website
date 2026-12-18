import type { Metadata } from "next";
import Link from "next/link";

import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-8 px-6 py-16">
      <div className="flex flex-col gap-2">
        <Link
          href="/"
          className="font-mono text-[0.7rem] uppercase tracking-[0.14em] text-ink-faint hover:text-ink"
        >
          ← KHOJ
        </Link>
        <h1 className="text-3xl font-semibold tracking-tight">Sign in</h1>
        <p className="text-ink-soft">
          Your farm details stay private to your account. Nothing is shared with any government
          platform.
        </p>
      </div>

      <LoginForm />
    </main>
  );
}
