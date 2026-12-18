"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { useLanguage } from "@/lib/i18n/context";

export function Nav() {
  const pathname = usePathname();
  const { t } = useLanguage();

  const links = [
    { href: "/dashboard", label: t.nav.dashboard },
    { href: "/onboarding", label: t.nav.onboarding },
    { href: "/schemes", label: t.nav.schemes },
    { href: "/data", label: t.nav.data },
  ] as const;

  return (
    <nav className="flex flex-wrap items-center gap-1" aria-label="Main">
      {links.map((l) => {
        const active = pathname === l.href || pathname.startsWith(`${l.href}/`);
        return (
          <Link
            key={l.href}
            href={l.href}
            aria-current={active ? "page" : undefined}
            className={`rounded-sm px-3 py-1.5 text-sm transition-colors ${
              active ? "bg-surface-sunk font-medium text-ink" : "text-ink-soft hover:text-ink"
            }`}
          >
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}
