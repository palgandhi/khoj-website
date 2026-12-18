"use client";

import Link from "next/link";
import type { ReactNode } from "react";

import { RouteGuard } from "@/components/auth/route-guard";
import { UserMenu } from "@/components/auth/user-menu";
import { LanguageSwitcher } from "@/components/shell/language-switcher";
import { Nav } from "@/components/shell/nav";
import { useLanguage } from "@/lib/i18n/context";

export function AppShell({ children }: { children: ReactNode }) {
  const { t } = useLanguage();

  return (
    <RouteGuard>
      <div className="flex min-h-full flex-1 flex-col">
        <header className="sticky top-0 z-20 border-b border-line bg-surface/95 backdrop-blur">
          <div className="mx-auto flex w-full max-w-5xl items-center gap-4 px-5 py-3 sm:px-8">
            <Link
              href="/dashboard"
              className="shrink-0 font-mono text-sm font-semibold tracking-[0.14em] text-ink hover:text-teal"
            >
              {t.common.brand}
            </Link>
            <div className="hidden flex-1 md:block">
              <Nav />
            </div>
            <div className="ml-auto flex items-center gap-3">
              <LanguageSwitcher compact />
              <UserMenu />
            </div>
          </div>
          <div className="border-t border-line px-5 py-2 md:hidden">
            <Nav />
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-5 py-8 sm:px-8 sm:py-10">
          {children}
        </main>

        <footer className="border-t border-line bg-surface">
          <div className="mx-auto flex w-full max-w-5xl flex-col gap-1 px-5 py-5 text-xs text-ink-faint sm:px-8">
            <p>{t.common.disclaimerProject}</p>
            <p>
              <span className="font-medium text-warn">{t.common.disclaimerFee}</span>{" "}
              {t.common.disclaimerOfficial}
            </p>
          </div>
        </footer>
      </div>
    </RouteGuard>
  );
}
