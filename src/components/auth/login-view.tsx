"use client";

import Link from "next/link";

import { LoginForm } from "@/components/auth/login-form";
import { LanguageSwitcher } from "@/components/shell/language-switcher";
import { useLanguage } from "@/lib/i18n/context";

export function LoginView() {
  const { t } = useLanguage();

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
          <Link
            href="/"
            className="font-mono text-xs uppercase tracking-[0.12em] text-ink-soft hover:text-ink"
          >
            {t.login.backHome}
          </Link>
          <LanguageSwitcher />
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-7 px-6 py-14">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-semibold tracking-tight">{t.login.title}</h1>
          <p className="text-sm leading-relaxed text-ink-soft">{t.login.subtitle}</p>
        </div>

        <LoginForm />
      </main>
    </div>
  );
}
