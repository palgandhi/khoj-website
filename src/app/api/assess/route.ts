import { NextResponse } from "next/server";

import { assess } from "@/lib/engine/assess";
import { parseFarmProfile } from "@/lib/engine/schema";

/**
 * The deterministic endpoint. No model, no network, no randomness — the same
 * profile always returns the same assessment. The AI layer consumes this.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be JSON." }, { status: 400 });
  }

  const parsed = parseFarmProfile(body);
  if (!parsed.ok) {
    return NextResponse.json(
      { error: "Some answers need fixing.", fieldErrors: parsed.errors },
      { status: 422 },
    );
  }

  return NextResponse.json({ assessment: assess(parsed.profile) });
}
