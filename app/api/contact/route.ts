import { NextResponse } from "next/server";
import { createGmailSender, buildMessage, getMailConfig } from "@/lib/contact/mailer";
import { rateLimit } from "@/lib/contact/rate-limit";
import { normalize, validateContact, LIMITS } from "@/lib/contact/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const json = (body: Record<string, unknown>, status = 200, headers?: Record<string, string>) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } });

function clientKey(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  return (fwd?.split(",")[0] ?? req.headers.get("x-real-ip") ?? "unknown").trim();
}

function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true; // non-browser clients / same-origin GET-less posts
  try {
    const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
    return !!host && new URL(origin).host === host;
  } catch {
    return false;
  }
}

export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ ok: false, code: "forbidden", error: "Request blocked." }, 403);

  const type = req.headers.get("content-type") ?? "";
  if (!type.includes("application/json")) return json({ ok: false, code: "bad_request", error: "Expected JSON." }, 415);

  let raw: Record<string, unknown>;
  try {
    const text = await req.text();
    if (text.length > LIMITS.message + 2000) return json({ ok: false, code: "too_large", error: "Message is too long." }, 413);
    raw = JSON.parse(text) as Record<string, unknown>;
  } catch {
    return json({ ok: false, code: "bad_request", error: "Invalid request." }, 400);
  }

  // Honeypot: real visitors never fill this. Pretend nothing happened to bots, but do NOT send anything.
  if (typeof raw.website === "string" && raw.website.trim() !== "") return json({ ok: true, ignored: true });

  const input = normalize(raw);
  const errors = validateContact(input);
  if (Object.keys(errors).length) return json({ ok: false, code: "invalid", errors }, 400);

  const limit = rateLimit(clientKey(req));
  if (!limit.ok)
    return json({ ok: false, code: "rate_limited", error: "Too many messages. Please try again later." }, 429, {
      "Retry-After": String(limit.retryAfter),
    });

  const cfg = getMailConfig();
  if (!cfg)
    return json(
      { ok: false, code: "not_configured", error: "Email delivery is not configured on this site yet." },
      503,
    );

  try {
    await createGmailSender(cfg)(buildMessage(cfg, input));
    return json({ ok: true });
  } catch (err) {
    console.error("[contact] send failed:", err instanceof Error ? err.message : err);
    return json({ ok: false, code: "send_failed", error: "The message could not be sent." }, 502);
  }
}

export function GET() {
  return json({ ok: false, code: "method_not_allowed" }, 405, { Allow: "POST" });
}
