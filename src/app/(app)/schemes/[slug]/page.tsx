import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { PageHeader } from "@/components/shell/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardTitle } from "@/components/ui/card";
import { Notice } from "@/components/ui/notice";
import { KUSUM_TIMELINE_FACTS, allSchemes, getScheme } from "@/lib/schemes";

export function generateStaticParams() {
  return allSchemes.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const scheme = getScheme(slug);
  return { title: scheme ? scheme.shortName : "Scheme" };
}

export default async function SchemePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const scheme = getScheme(slug);
  if (!scheme) notFound();

  const statusTone = scheme.status?.tone === "closed" ? "error" : "warn";

  return (
    <>
      <PageHeader
        eyebrow={`PM-KUSUM · Component ${scheme.component}`}
        title={scheme.name}
        lede={scheme.tagline}
        actions={
          <Link
            href="/schemes"
            className="inline-flex items-center rounded-sm border border-line bg-surface px-4 py-2 text-sm hover:bg-surface-sunk"
          >
            All components
          </Link>
        }
      />

      {scheme.status ? (
        <Notice tone={statusTone} label={scheme.status.tone === "closed" ? "Not open right now" : "Check before applying"}>
          {scheme.status.note}
        </Notice>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="flex flex-col gap-6 xl:col-span-2">
          <Card>
            <CardTitle>What it is</CardTitle>
            <div className="flex flex-col gap-3 text-ink-soft">
              {scheme.what.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </Card>

          <Card>
            <CardTitle>How to apply</CardTitle>
            <ol className="flex flex-col gap-0">
              {scheme.howToApply.map((step, i) => (
                <li
                  key={step.title}
                  className="grid grid-cols-[2rem_1fr] gap-x-3 border-b border-line py-3 last:border-none last:pb-0 first:pt-0"
                >
                  <span className="pt-0.5 font-mono text-sm tabular-nums text-gold">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div className="flex flex-col gap-1">
                    <span className="font-medium">{step.title}</span>
                    <span className="text-sm text-ink-soft">{step.detail}</span>
                  </div>
                </li>
              ))}
            </ol>
          </Card>

          <Card>
            <CardTitle>Who can apply</CardTitle>
            <ul className="flex list-disc flex-col gap-1.5 pl-4 text-ink-soft">
              {scheme.whoCanApply.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          </Card>
        </div>

        <div className="flex flex-col gap-6">
          <Card>
            <CardTitle>What you get</CardTitle>
            <p className="text-ink-soft">{scheme.benefit}</p>
          </Card>

          <Card>
            <CardTitle>Documents to keep ready</CardTitle>
            <ul className="flex flex-col gap-2">
              {scheme.documents.map((d) => (
                <li key={d} className="flex items-start gap-2 text-sm text-ink-soft">
                  <span className="mt-[0.45rem] size-1.5 shrink-0 rounded-full bg-gold" aria-hidden="true" />
                  {d}
                </li>
              ))}
            </ul>
          </Card>

          <Card>
            <CardTitle>How long it takes</CardTitle>
            <p className="text-sm text-ink-soft">{scheme.timeline}</p>
          </Card>

          <Card>
            <CardTitle hint="Current as of December 2026">Key dates</CardTitle>
            <ul className="flex flex-col">
              {KUSUM_TIMELINE_FACTS.map((f) => (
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
            <CardTitle>Official site</CardTitle>
            <a
              href={scheme.officialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-teal underline underline-offset-2"
            >
              {scheme.officialUrlLabel} →
            </a>
            <div className="flex flex-col gap-2 border-t border-line pt-3">
              <Badge tone="crit">Fee warning</Badge>
              <p className="text-xs text-ink-soft">
                Never pay a registration fee for this scheme. Any site asking for one is not official.
                Genuine scheme websites end in .gov.in or .nic.in.
              </p>
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
