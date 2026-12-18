import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Card, CardTitle } from "@/components/ui/card";
import type { SchemeMatch } from "@/lib/engine/types";

export function SchemeList({ schemes }: { schemes: SchemeMatch[] }) {
  const eligible = schemes.filter((s) => s.eligible);
  const rest = schemes.filter((s) => !s.eligible);

  return (
    <Card>
      <CardTitle hint={`${eligible.length} of ${schemes.length} components match your details`}>
        Which PM-KUSUM component fits
      </CardTitle>

      <ul className="flex flex-col divide-y divide-line">
        {eligible.map((s) => (
          <SchemeRow key={s.slug} scheme={s} />
        ))}
      </ul>

      {rest.length ? (
        <details className="group">
          <summary className="cursor-pointer text-xs text-ink-faint hover:text-ink-soft">
            {rest.length} you do not qualify for yet
          </summary>
          <ul className="mt-2 flex flex-col divide-y divide-line">
            {rest.map((s) => (
              <SchemeRow key={s.slug} scheme={s} muted />
            ))}
          </ul>
        </details>
      ) : null}
    </Card>
  );
}

function SchemeRow({ scheme, muted = false }: { scheme: SchemeMatch; muted?: boolean }) {
  return (
    <li className="py-3 first:pt-0 last:pb-0">
      <Link
        href={`/schemes/${scheme.slug}`}
        className="group flex flex-col gap-1.5 rounded-sm focus-visible:outline-none"
      >
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`font-medium group-hover:text-teal ${muted ? "text-ink-faint" : "text-ink"}`}
          >
            {scheme.shortName}
          </span>
          {scheme.eligible ? <Badge tone="good">Eligible</Badge> : <Badge tone="neutral">Not yet</Badge>}
        </div>
        <p className="text-sm text-ink-soft">{scheme.whyItMatters}</p>
      </Link>
    </li>
  );
}
