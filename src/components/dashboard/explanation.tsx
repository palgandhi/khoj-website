"use client";

import { useEffect, useState } from "react";

import { Card, CardTitle } from "@/components/ui/card";
import type { FarmProfile } from "@/lib/engine/types";
import { useLanguage } from "@/lib/i18n/context";

/**
 * Streams the plain-language explanation from /api/explain in the farmer's
 * selected language.
 *
 * The endpoint always returns text — a model response when a gateway key is
 * configured, a deterministic template otherwise — so this never renders empty.
 */
export function Explanation({ profile }: { profile: FarmProfile }) {
  const { locale, t } = useLanguage();
  const [text, setText] = useState("");
  const [state, setState] = useState<"loading" | "done" | "error">("loading");

  useEffect(() => {
    const controller = new AbortController();

    async function run() {
      setText("");
      setState("loading");
      try {
        const res = await fetch("/api/explain", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...profile, locale }),
          signal: controller.signal,
        });
        if (!res.ok || !res.body) throw new Error(`explain failed: ${res.status}`);

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          setText((prev) => prev + decoder.decode(value, { stream: true }));
        }
        setState("done");
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        setState("error");
      }
    }

    void run();
    return () => controller.abort();
  }, [profile, locale]);

  return (
    <Card>
      <CardTitle hint={t.dashboard.explainHint}>{t.dashboard.explainTitle}</CardTitle>

      {state === "error" ? (
        <p className="text-sm text-ink-soft">{t.dashboard.explainError}</p>
      ) : (
        <div className="flex flex-col gap-3 leading-relaxed text-ink-soft">
          {text ? (
            text
              .split("\n\n")
              .filter(Boolean)
              .map((p, i) => <p key={i}>{p}</p>)
          ) : (
            <div className="flex flex-col gap-2" aria-hidden="true">
              <span className="h-3.5 w-full animate-pulse rounded bg-surface-sunk" />
              <span className="h-3.5 w-11/12 animate-pulse rounded bg-surface-sunk" />
              <span className="h-3.5 w-9/12 animate-pulse rounded bg-surface-sunk" />
            </div>
          )}
          {state === "loading" && text ? (
            <span className="inline-block h-4 w-1.5 animate-pulse bg-teal align-middle" aria-hidden="true" />
          ) : null}
        </div>
      )}

      {state === "done" ? <p className="text-xs text-ink-faint">{t.dashboard.explainNote}</p> : null}
    </Card>
  );
}
