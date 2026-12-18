"use client";

import Link from "next/link";

import { PageHeader } from "@/components/shell/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardTitle } from "@/components/ui/card";
import { Notice } from "@/components/ui/notice";
import { useLanguage } from "@/lib/i18n/context";

export function SchemeDetailView({
  slug,
  component,
  statusTone,
  officialUrl,
  officialUrlLabel,
}: {
  slug: string;
  component: "A" | "B" | "C";
  statusTone?: "open" | "closed" | "unclear";
  officialUrl: string;
  officialUrlLabel: string;
}) {
  const { t } = useLanguage();
  const item = t.schemes.items[slug];
  if (!item) return null;

  const noticeTone = statusTone === "closed" ? "error" : "warn";

  return (
    <>
      <PageHeader
        eyebrow={`PM-KUSUM · ${item.shortName || `Component ${component}`}`}
        title={item.name}
        lede={item.tagline}
        actions={
          <Link
            href="/schemes"
            className="inline-flex items-center rounded-sm border border-line bg-surface px-4 py-2 text-sm hover:bg-surface-sunk"
          >
            {t.schemes.allComponentsBtn}
          </Link>
        }
      />

      {statusTone ? (
        <Notice
          tone={noticeTone}
          label={statusTone === "closed" ? t.schemes.notOpenLabel : t.schemes.checkLabel}
        >
          {t.schemes.marchBody}
        </Notice>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[1.45fr_1fr]">
        <div className="flex flex-col gap-6">
          <Card>
            <CardTitle>{t.schemes.whatItIs}</CardTitle>
            <div className="flex flex-col gap-3 leading-relaxed text-ink-soft">
              {item.what.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </Card>

          <Card>
            <CardTitle>{t.schemes.howToApply}</CardTitle>
            <ol className="flex flex-col gap-0">
              {item.howToApply.map((step, i) => (
                <li
                  key={step.title}
                  className="grid grid-cols-[2rem_1fr] gap-x-3 border-b border-line py-3 first:pt-0 last:border-none last:pb-0"
                >
                  <span className="pt-0.5 font-mono text-sm tabular-nums text-gold">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div className="flex flex-col gap-1">
                    <span className="font-medium text-ink">{step.title}</span>
                    <span className="text-sm text-ink-soft">{step.detail}</span>
                  </div>
                </li>
              ))}
            </ol>
          </Card>

          <Card>
            <CardTitle>{t.schemes.whoCanApply}</CardTitle>
            <ul className="flex list-disc flex-col gap-1.5 pl-4 text-ink-soft">
              {item.whoCanApply.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          </Card>
        </div>

        <div className="flex flex-col gap-6">
          <Card>
            <CardTitle>{t.schemes.whatYouGet}</CardTitle>
            <p className="text-sm leading-relaxed text-ink-soft">{item.benefit}</p>
          </Card>

          <Card>
            <CardTitle>{t.schemes.documentsTitle}</CardTitle>
            <ul className="flex flex-col gap-2">
              {item.documents.map((d) => (
                <li key={d} className="flex items-start gap-2 text-sm text-ink-soft">
                  <span className="mt-[0.45rem] size-1.5 shrink-0 rounded-full bg-gold" aria-hidden="true" />
                  {d}
                </li>
              ))}
            </ul>
          </Card>

          <Card>
            <CardTitle>{t.schemes.timelineTitle}</CardTitle>
            <p className="text-sm text-ink-soft">{item.timeline}</p>
          </Card>

          <Card>
            <CardTitle hint={t.schemes.datesHint}>{t.schemes.datesTitle}</CardTitle>
            <ul className="flex flex-col">
              {t.schemes.timelineFacts.map((f) => (
                <li
                  key={f.date}
                  className="flex flex-col gap-0.5 border-b border-line py-2.5 first:pt-0 last:border-none last:pb-0"
                >
                  <span className="font-mono text-xs tabular-nums text-gold">{f.date}</span>
                  <span className="text-xs text-ink-soft">{f.what}</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card>
            <CardTitle>{t.schemes.officialSite}</CardTitle>
            <a
              href={officialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-medium text-teal underline underline-offset-2"
            >
              {officialUrlLabel} →
            </a>
            <div className="flex flex-col gap-2 border-t border-line pt-3">
              <Badge tone="crit">{t.schemes.feeWarningBadge}</Badge>
              <p className="text-xs leading-relaxed text-ink-soft">{t.schemes.feeWarningBody}</p>
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
