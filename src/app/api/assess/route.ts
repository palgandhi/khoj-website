import { NextResponse } from "next/server";

import { assess } from "@/lib/engine/assess";
import { parseFarmProfile } from "@/lib/engine/schema";
import { checkCors, handlePreflight, readJsonBodyBounded } from "@/lib/security/cors";

export async function OPTIONS(request: Request) {
  return handlePreflight(request);
}

/**
 * The deterministic endpoint. No model, no network, no randomness — the same
 * profile always returns the same assessment. The AI layer consumes this.
 */
export async function POST(request: Request) {
  const cors = checkCors(request);
  if (!cors.allowed) {
    return NextResponse.json(
      { error: "Origin not allowed." },
      { status: 403, headers: cors.headers },
    );
  }

  const bodyRes = await readJsonBodyBounded(request, cors.headers);
  if (!bodyRes.ok) return bodyRes.response;

  const parsed = parseFarmProfile(bodyRes.data);
  if (!parsed.ok) {
    return NextResponse.json(
      { error: "Some answers need fixing.", fieldErrors: parsed.errors },
      { status: 422, headers: cors.headers },
    );
  }

  return NextResponse.json(
    { assessment: assess(parsed.profile) },
    { headers: cors.headers },
  );
}
