"use client";

import { useLanguage } from "@/lib/i18n/context";
import { LOCALE_OPTIONS } from "@/lib/i18n/types";

export function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { locale, setLocale, t } = useLanguage();

  return (
    <div
      role="group"
      aria-label={t.common.languageLabel}
      className="inline-flex items-center rounded-sm border border-line bg-surface-sunk p-0.5"
    >
      {LOCALE_OPTIONS.map((opt) => {
        const active = locale === opt.code;
        return (
          <button
            key={opt.code}
            type="button"
            onClick={() => setLocale(opt.code)}
            aria-pressed={active}
            title={opt.nativeName}
            className={`cursor-pointer rounded-xs px-2.5 py-1 text-xs font-medium transition-colors ${
              active
                ? "bg-surface text-teal shadow-xs"
                : "text-ink-soft hover:text-ink"
            }`}
          >
            {compact ? opt.shortLabel : opt.nativeName}
          </button>
        );
      })}
    </div>
  );
}
