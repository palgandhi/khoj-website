import type { Metadata } from "next";
import Link from "next/link";

import { PageHeader } from "@/components/shell/page-header";
import { Badge } from "@/components/ui/badge";
import { allSchemes } from "@/lib/schemes";

export const metadata: Metadata = { title: "Schemes" };

const categoryLabels: Record<string, string> = {
  solar: "Solar",
  income: "Income support",
  credit: "Credit",
  insurance: "Insurance",
  advisory: "Advisory",
};

export default function SchemesPage() {
  return (
    <>
      <PageHeader
        eyebrow="Reference"
        title="Schemes"
        lede="What each scheme actually is, who can apply, what paperwork you need, and exactly where to apply. Written for farmers, not for officials."
      />

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {allSchemes.map((s) => (
          <Link
            key={s.slug}
            href={`/schemes/${s.slug}`}
            className="group flex flex-col gap-3 rounded border border-line bg-surface p-5 transition-colors hover:border-teal"
          >
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="neutral">{categoryLabels[s.category] ?? s.category}</Badge>
              {s.level === "state" ? <Badge tone="teal">Gujarat</Badge> : null}
              {s.status?.tone === "closed" ? <Badge tone="warn">Window closed</Badge> : null}
              {s.status?.tone === "unclear" ? <Badge tone="warn">Check status</Badge> : null}
            </div>
            <h2 className="text-lg font-semibold leading-snug tracking-tight group-hover:text-teal">
              {s.shortName}
            </h2>
            <p className="text-sm text-ink-soft">{s.tagline}</p>
          </Link>
        ))}
      </div>
    </>
  );
}
