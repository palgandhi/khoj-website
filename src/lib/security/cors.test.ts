import { afterEach, describe, expect, it, vi } from "vitest";

import { checkCors, handlePreflight, readJsonBodyBounded } from "./cors";

describe("CORS & request guardrails", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("allows same-origin requests matching the Vercel host", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("VERCEL_URL", "khoj-website.vercel.app");

    const req = new Request("https://khoj-website.vercel.app/api/explain", {
      method: "POST",
      headers: {
        origin: "https://khoj-website.vercel.app",
        host: "khoj-website.vercel.app",
      },
    });

    const res = checkCors(req, { exposeHeaders: ["X-Khoj-Source"] });
    expect(res.allowed).toBe(true);
    expect(res.headers["Access-Control-Allow-Origin"]).toBe("https://khoj-website.vercel.app");
    expect(res.headers["Access-Control-Expose-Headers"]).toBe("X-Khoj-Source");
    expect(res.headers.Vary).toBe("Origin");
  });

  it("allows explicitly configured ALLOWED_ORIGINS", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("ALLOWED_ORIGINS", "https://khoj.org, https://app.khoj.org/");

    const req = new Request("https://khoj-website.vercel.app/api/assess", {
      method: "POST",
      headers: {
        origin: "https://app.khoj.org",
        host: "khoj-website.vercel.app",
      },
    });

    const res = checkCors(req);
    expect(res.allowed).toBe(true);
    expect(res.headers["Access-Control-Allow-Origin"]).toBe("https://app.khoj.org");
  });

  it("rejects unknown third-party origins in production", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("VERCEL_URL", "khoj-website.vercel.app");

    const req = new Request("https://khoj-website.vercel.app/api/explain", {
      method: "POST",
      headers: {
        origin: "https://evil.example.com",
        host: "khoj-website.vercel.app",
      },
    });

    const res = checkCors(req);
    expect(res.allowed).toBe(false);
    expect(res.headers["Access-Control-Allow-Origin"]).toBeUndefined();
  });

  it("handles OPTIONS preflight with 204 for allowed origins and 403 for disallowed origins", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("VERCEL_URL", "khoj-website.vercel.app");

    const okReq = new Request("https://khoj-website.vercel.app/api/explain", {
      method: "OPTIONS",
      headers: {
        origin: "https://khoj-website.vercel.app",
        host: "khoj-website.vercel.app",
      },
    });
    const okRes = handlePreflight(okReq, { exposeHeaders: ["X-Khoj-Source"] });
    expect(okRes.status).toBe(204);
    expect(okRes.headers.get("Access-Control-Allow-Methods")).toBe("POST, OPTIONS");

    const badReq = new Request("https://khoj-website.vercel.app/api/explain", {
      method: "OPTIONS",
      headers: {
        origin: "https://attacker.test",
        host: "khoj-website.vercel.app",
      },
    });
    const badRes = handlePreflight(badReq);
    expect(badRes.status).toBe(403);
  });

  it("rejects oversized request bodies with 413", async () => {
    const bigBody = JSON.stringify({ pad: "a".repeat(20_000) });
    const req = new Request("http://localhost:3000/api/assess", {
      method: "POST",
      body: bigBody,
    });

    const result = await readJsonBodyBounded(req, { Vary: "Origin" });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.response.status).toBe(413);
    }
  });
});
