"use client";

import { useEffect, useRef, useState } from "react";

import { Card, CardTitle } from "@/components/ui/card";
import type { FarmProfile } from "@/lib/engine/types";

/**
 * Streams the plain-language explanation from /api/explain.
 *
 * The endpoint always returns text — a model response when a gateway key is
 * configured, a deterministic template otherwise — so this never renders empty.
 */
export function Explanation({ profile }: { profile: FarmProfile }) {
  const [text, setText] = useState("");
  const [state, setState] = useState<"loading" | "done" | "error">("loading");
  const [source, setSource] = useState<string | null>(null);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const controller = new AbortController();

    async function run() {
      try {
        const res = await fetch("/api/explain", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(profile),
          signal: controller.signal,
        });
        if (!res.ok || !res.body) throw new Error(`explain failed: ${res.status}`);
        setSource(res.headers.get("X-Khoj-Source"));

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          setText((t) => t + decoder.decode(value, { stream: true }));
        }
        setState("done");
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        setState("error");
      }
    }

    void run();
    return () => controller.abort();
  }, [profile]);

  return (
    <Card>
      <CardTitle hint="Written from the figures above — no number here is invented">
        What this means for you
      </CardTitle>

      {state === "error" ? (
        <p className="text-sm text-ink-soft">
          The explanation could not be loaded. The figures above are unaffected — they are computed
          here, not by a model.
        </p>
      ) : (
        <div className="flex flex-col gap-3 text-ink-soft">
          {text
            ? text
                .split("\n\n")
                .filter(Boolean)
                .map((p, i) => <p key={i}>{p}</p>)
            : (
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

      {state === "done" && source === "template" ? (
        <p className="text-xs text-ink-faint">
          Generated from the rules engine. Add an AI gateway key to get this written by a model.
        </p>
      ) : null}
    </Card>
  );
}
