"use client";

import Link from "next/link";

import { LanguageSwitcher } from "@/components/shell/language-switcher";
import { titleCaseDistrict } from "@/lib/data/districts";
import { num } from "@/lib/format";
import { formatMsg } from "@/lib/i18n";
import { useLanguage } from "@/lib/i18n/context";

export function LandingView({
  total,
  districtCount,
  villages,
  topDistricts,
}: {
  total: number;
  districtCount: number;
  villages: number;
  topDistricts: { district: string; installations: number }[];
}) {
  const { t } = useLanguage();

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <header className="sticky top-0 z-20 border-b border-line bg-surface/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-5 py-3.5 sm:px-8">
          <span className="font-mono text-sm font-semibold tracking-[0.14em]">{t.common.brand}</span>
          <div className="flex items-center gap-2.5 sm:gap-3">
            <LanguageSwitcher />
            <Link
              href="/login"
              className="rounded-sm border border-line bg-surface px-4 py-1.5 text-sm font-medium hover:bg-surface-sunk"
            >
              {t.common.signIn}
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-5 sm:px-8">
        {/* Hero */}
        <section className="grid gap-10 border-b border-line py-12 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:py-20">
          <div className="flex flex-col gap-5">
            <p className="font-mono text-[0.72rem] uppercase tracking-[0.12em] text-teal">
              {t.landing.eyebrow}
            </p>
            <h1 className="text-balance text-3xl font-semibold leading-[1.12] tracking-tight sm:text-5xl">
              {t.landing.heroTitle}
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-ink-soft sm:text-lg">
              {t.landing.heroSubtitle}
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/login"
                className="inline-flex items-center rounded-sm bg-teal px-6 py-3 text-sm font-medium text-white hover:opacity-90"
              >
                {t.landing.ctaStart}
              </Link>
              <Link
                href="#how"
                className="inline-flex items-center rounded-sm border border-line bg-surface px-6 py-3 text-sm font-medium hover:bg-surface-sunk"
              >
                {t.landing.ctaHow}
              </Link>
            </div>
          </div>

          <div className="flex flex-col gap-px overflow-hidden rounded border border-line bg-line">
            <div className="flex flex-col gap-1 bg-surface px-6 py-5">
              <span className="font-mono text-[0.68rem] uppercase tracking-[0.1em] text-ink-faint">
                {t.landing.recordsLabel}
              </span>
              <span className="font-mono text-4xl tabular-nums text-gold">{num(total)}</span>
              <span className="text-sm text-ink-soft">
                {formatMsg(t.landing.recordsSub, {
                  districts: districtCount,
                  villages: num(villages),
                })}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-px bg-line sm:grid-cols-3">
              {topDistricts.map((d) => (
                <div key={d.district} className="flex flex-col gap-0.5 bg-surface px-4 py-3">
                  <span className="font-mono text-lg tabular-nums text-ink">{num(d.installations)}</span>
                  <span className="text-xs text-ink-faint">{titleCaseDistrict(d.district)}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how" className="grid gap-8 border-b border-line py-12 lg:grid-cols-3 lg:py-16">
          {t.landing.howSteps.map((s) => (
            <div key={s.n} className="flex flex-col gap-2.5 rounded border border-line bg-surface p-5">
              <span className="font-mono text-sm tabular-nums text-gold">{s.n}</span>
              <h2 className="text-lg font-semibold tracking-tight">{s.t}</h2>
              <p className="text-sm leading-relaxed text-ink-soft">{s.d}</p>
            </div>
          ))}
        </section>

        {/* Honesty & scam warning */}
        <section className="grid gap-8 py-12 lg:grid-cols-2 lg:py-16">
          <div className="flex flex-col gap-4">
            <h2 className="text-2xl font-semibold tracking-tight">{t.landing.willNotTitle}</h2>
            <ul className="flex flex-col gap-3 text-sm leading-relaxed text-ink-soft">
              {t.landing.willNotItems.map((item) => (
                <li key={item.bold}>
                  <strong className="text-ink">{item.bold}</strong> {item.text}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col justify-center gap-3 rounded border-l-[3px] border-gold bg-gold-wash p-6">
            <span className="font-mono text-[0.7rem] uppercase tracking-[0.12em] text-warn">
              {t.landing.scamEyebrow}
            </span>
            <p className="font-medium text-ink">{t.landing.scamTitle}</p>
            <p className="text-sm leading-relaxed text-ink-soft">{t.landing.scamBody}</p>
          </div>
        </section>
      </main>

      <footer className="border-t border-line bg-surface">
        <div className="mx-auto w-full max-w-5xl px-5 py-6 text-xs text-ink-faint sm:px-8">
          {t.landing.footerNote}
        </div>
      </footer>
    </div>
  );
}
