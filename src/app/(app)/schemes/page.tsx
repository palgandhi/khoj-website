import type { Metadata } from "next";
import Link from "next/link";

import { PageHeader } from "@/components/shell/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardTitle } from "@/components/ui/card";
import { Notice } from "@/components/ui/notice";
import { KUSUM_TIMELINE_FACTS, allSchemes } from "@/lib/schemes";

export const metadata: Metadata = { title: "PM-KUSUM" };

export default function SchemesPage() {
  return (
    <>
      <PageHeader
        eyebrow="Pradhan Mantri Kisan Urja Suraksha evam Utthaan Mahabhiyan"
        title="PM-KUSUM, all three components"
        lede="One scheme, three different things it can do for you. Which one fits depends on whether you have a pump, whether it is on the grid, and how much spare land you hold."
      />

      <Notice tone="warn" label="About the March 2027 date">
        You may have heard PM-KUSUM was extended to 31 March 2027. That date is real, but it is the
        deadline for finishing projects that were <strong>already sanctioned</strong> — it does not reopen
        applications. The next window depends on PM-KUSUM 2.0, which has not yet gone to Cabinet.
      </Notice>

      <div className="grid gap-5 lg:grid-cols-3">
        {allSchemes.map((s) => (
          <Link
            key={s.slug}
            href={`/schemes/${s.slug}`}
            className="group flex flex-col gap-3 rounded border border-line bg-surface p-6 transition-colors hover:border-teal"
          >
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="teal">Component {s.component}</Badge>
              <Badge tone="warn">Window closed</Badge>
            </div>
            <h2 className="text-xl font-semibold leading-snug tracking-tight group-hover:text-teal">
              {s.shortName}
            </h2>
            <p className="text-sm text-ink-soft">{s.tagline}</p>
            <span className="mt-auto pt-2 text-sm text-teal">Read the full guide →</span>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardTitle hint="Current as of December 2026">The dates that actually matter</CardTitle>
          <ul className="flex flex-col">
            {KUSUM_TIMELINE_FACTS.map((f) => (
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
          <CardTitle>Which component is which</CardTitle>
          <dl className="flex flex-col gap-4 text-sm">
            <div className="flex flex-col gap-1">
              <dt className="font-medium">Component A — spare land</dt>
              <dd className="text-ink-soft">
                You have barren or fallow land near a substation. A solar plant goes on it and the power is
                sold to the DISCOM. Nothing to do with irrigation.
              </dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="font-medium">Component B — no grid</dt>
              <dd className="text-ink-soft">
                You pump with diesel, or have no pump. You get a new standalone solar pump that needs no
                electricity connection.
              </dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="font-medium">Component C — already on the grid</dt>
              <dd className="text-ink-soft">
                You have a working electric pump. Solar panels are added to it, and surplus power can be
                sold back.
              </dd>
            </div>
          </dl>
        </Card>
      </div>
    </>
  );
}
