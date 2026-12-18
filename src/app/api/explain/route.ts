import { gateway, streamText } from "ai";

import { buildExplainPrompt, templateExplanation } from "@/lib/ai/explain-prompt";
import { assess } from "@/lib/engine/assess";
import { parseFarmProfile } from "@/lib/engine/schema";
import { getScheme } from "@/lib/schemes";

/**
 * The language layer.
 *
 * It recomputes the assessment server-side rather than trusting numbers sent by
 * the client, then asks the model only to put that result into words. Streaming
 * runs on the default Node.js runtime — the Edge runtime is deprecated and is
 * not needed for streaming.
 *
 * With no AI_GATEWAY_API_KEY configured, or if the model call fails, it streams
 * a deterministic template built from the same assessment. The page is never
 * empty and the demo never depends on a working key.
 */

const MODEL = "anthropic/claude-sonnet-5";

function streamPlainText(text: string): Response {
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(new TextEncoder().encode(text));
      controller.close();
    },
  });
  return new Response(stream, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "X-Khoj-Source": "template" },
  });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Request body must be JSON." }, { status: 400 });
  }

  const parsed = parseFarmProfile(body);
  if (!parsed.ok) {
    return Response.json(
      { error: "Some answers need fixing.", fieldErrors: parsed.errors },
      { status: 422 },
    );
  }

  const assessment = assess(parsed.profile);
  const primary = assessment.primarySchemeSlug ? getScheme(assessment.primarySchemeSlug) : null;

  if (!process.env.AI_GATEWAY_API_KEY) {
    return streamPlainText(templateExplanation(assessment, primary));
  }

  const { system, prompt } = buildExplainPrompt(assessment, primary);

  try {
    const result = streamText({
      model: gateway(MODEL),
      system,
      prompt,
      temperature: 0.4,
      onError({ error }) {
        console.error("[khoj] explain stream failed:", error);
      },
    });
    return result.toTextStreamResponse({ headers: { "X-Khoj-Source": "model" } });
  } catch (error) {
    console.error("[khoj] explain call failed, serving template:", error);
    return streamPlainText(templateExplanation(assessment, primary));
  }
}
