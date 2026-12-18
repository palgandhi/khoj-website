import { NextResponse } from "next/server";

const MAX_BODY_BYTES = 16 * 1024;

function normalizeOrigin(raw: string): string | null {
  try {
    const url = new URL(raw.trim());
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.origin;
  } catch {
    return null;
  }
}

/**
 * Build the set of origins permitted to call /api/* routes cross-origin.
 *
 * Includes the deployment's own Vercel URLs, any comma-separated origins in
 * ALLOWED_ORIGINS / NEXT_PUBLIC_APP_URL, and localhost in non-production.
 */
export function getAllowedOrigins(request?: Request): Set<string> {
  const allowed = new Set<string>();

  const envHosts = [
    process.env.VERCEL_URL,
    process.env.VERCEL_BRANCH_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
  ];
  for (const host of envHosts) {
    if (host) {
      const normalized = normalizeOrigin(`https://${host}`);
      if (normalized) allowed.add(normalized);
    }
  }

  if (process.env.NEXT_PUBLIC_APP_URL) {
    const normalized = normalizeOrigin(process.env.NEXT_PUBLIC_APP_URL);
    if (normalized) allowed.add(normalized);
  }

  if (process.env.ALLOWED_ORIGINS) {
    for (const item of process.env.ALLOWED_ORIGINS.split(",")) {
      const normalized = normalizeOrigin(item);
      if (normalized) allowed.add(normalized);
    }
  }

  if (process.env.NODE_ENV !== "production") {
    allowed.add("http://localhost:3000");
    allowed.add("http://127.0.0.1:3000");
    allowed.add("http://localhost:3001");
  }

  // Always allow the request's own host origin (same-origin calls on Vercel
  // preview URLs or custom domains).
  if (request) {
    const reqHost = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
    if (reqHost) {
      const proto =
        request.headers.get("x-forwarded-proto") ??
        (reqHost.startsWith("localhost") || reqHost.startsWith("127.0.0.1") ? "http" : "https");
      const normalized = normalizeOrigin(`${proto}://${reqHost}`);
      if (normalized) allowed.add(normalized);
    }
  }

  return allowed;
}

export type CorsCheck = {
  allowed: boolean;
  headers: Record<string, string>;
};

export function checkCors(
  request: Request,
  options: { exposeHeaders?: string[] } = {},
): CorsCheck {
  const baseHeaders: Record<string, string> = {
    Vary: "Origin",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  };

  const rawOrigin = request.headers.get("origin");
  if (!rawOrigin) {
    return { allowed: true, headers: baseHeaders };
  }

  const origin = normalizeOrigin(rawOrigin);
  if (!origin) {
    return { allowed: false, headers: baseHeaders };
  }

  const allowedOrigins = getAllowedOrigins(request);
  if (!allowedOrigins.has(origin)) {
    return { allowed: false, headers: baseHeaders };
  }

  const headers: Record<string, string> = {
    ...baseHeaders,
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Max-Age": "86400",
  };

  if (options.exposeHeaders?.length) {
    headers["Access-Control-Expose-Headers"] = options.exposeHeaders.join(", ");
  }

  return { allowed: true, headers };
}

export function handlePreflight(
  request: Request,
  options: { exposeHeaders?: string[] } = {},
): Response {
  const cors = checkCors(request, options);
  if (!cors.allowed) {
    return NextResponse.json(
      { error: "Origin not allowed." },
      { status: 403, headers: cors.headers },
    );
  }
  return new Response(null, { status: 204, headers: cors.headers });
}

export async function readJsonBodyBounded(
  request: Request,
  headers: Record<string, string>,
): Promise<{ ok: true; data: unknown } | { ok: false; response: Response }> {
  const contentLength = request.headers.get("content-length");
  if (contentLength && Number(contentLength) > MAX_BODY_BYTES) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Request payload too large." },
        { status: 413, headers },
      ),
    };
  }

  let text: string;
  try {
    text = await request.text();
  } catch {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Could not read request body." },
        { status: 400, headers },
      ),
    };
  }

  if (Buffer.byteLength(text, "utf8") > MAX_BODY_BYTES) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Request payload too large." },
        { status: 413, headers },
      ),
    };
  }

  try {
    return { ok: true, data: JSON.parse(text) as unknown };
  } catch {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Request body must be JSON." },
        { status: 400, headers },
      ),
    };
  }
}
