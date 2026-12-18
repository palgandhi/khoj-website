"use client";

import Link from "next/link";

import { PageHeader } from "@/components/shell/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardTitle } from "@/components/ui/card";
import { Notice } from "@/components/ui/notice";
import { useLanguage } from "@/lib/i18n/context";

export function SchemesIndexView({
  schemes,
}: {
  schemes: { slug: string; component: "A" | "B" | "C" }[];
}) {
  const { t } = useLanguage();

  return (
    <>
      <PageHeader eyebrow={t.schemes.eyebrow} title={t.schemes.title} lede={t.schemes.lede} />

      <Notice tone="warn" label={t.schemes.marchTitle}>
        {t.schemes.marchBody}
      </Notice>

      <div className="grid gap-5 md:grid-cols-3">
        {schemes.map((s) => {
          const item = t.schemes.items[s.slug];
          return (
            <Link
              key={s.slug}
              href={`/schemes/${s.slug}`}
              className="group flex flex-col gap-3 rounded border border-line bg-surface p-6 transition-colors hover:border-teal"
            >
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="teal">{item?.shortName ?? `Component ${s.component}`}</Badge>
                <Badge tone="warn">{t.schemes.windowClosed}</Badge>
              </div>
              <h2 className="text-lg font-semibold leading-snug tracking-tight group-hover:text-teal">
                {item?.shortName ?? s.component}
              </h2>
              <p className="text-sm leading-relaxed text-ink-soft">{item?.tagline}</p>
              <span className="mt-auto pt-2 text-sm font-medium text-teal">
                {t.schemes.readFullGuide}
              </span>
            </Link>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardTitle hint={t.schemes.datesHint}>{t.schemes.datesTitle}</CardTitle>
          <ul className="flex flex-col">
            {t.schemes.timelineFacts.map((f) => (
              <li
                key={f.date}
                className="grid grid-cols-[7.5rem_1fr] gap-x-4 border-b border-line py-3 first:pt-0 last:border-none last:pb-0"
              >
                <span className="font-mono text-xs tabular-nums text-gold">{f.date}</span>
                <span className="text-sm text-ink-soft">{f.what}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <CardTitle>{t.schemes.whichTitle}</CardTitle>
          <dl className="flex flex-col gap-4 text-sm">
            {t.schemes.quickComparison.map((c) => (
              <div key={c.title} className="flex flex-col gap-1">
                <dt className="font-medium text-ink">{c.title}</dt>
                <dd className="text-ink-soft">{c.desc}</dd>
              </div>
            ))}
          </dl>
        </Card>
      </div>
    </>
  );
}
