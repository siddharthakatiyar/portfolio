import { NextResponse } from "next/server";
import { rateLimit } from "@/lib/redis";

export const dynamic = "force-dynamic";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const SOURCE = /^[a-z0-9:_-]{1,60}$/;

type Result = "subscribed" | "already" | "invalid" | "rate_limited" | "unavailable" | "error";

function respond(result: Result, status: number) {
  return NextResponse.json({ result }, { status, headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  let body: { email?: unknown; source?: unknown; website?: unknown };
  try {
    body = await request.json();
  } catch {
    return respond("invalid", 400);
  }

  // Honeypot: bots fill the hidden "website" field. Pretend it worked.
  if (typeof body.website === "string" && body.website.length > 0) return respond("subscribed", 200);

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!EMAIL.test(email) || email.length > 254) return respond("invalid", 400);

  const source = typeof body.source === "string" && SOURCE.test(body.source) ? body.source : "unknown";

  const apiKey = process.env.BUTTONDOWN_API_KEY;
  if (!apiKey) return respond("unavailable", 503);

  if (!(await rateLimit(request, "subscribe", 5, 600))) return respond("rate_limited", 429);

  try {
    const res = await fetch("https://api.buttondown.com/v1/subscribers", {
      method: "POST",
      headers: { Authorization: `Token ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        email_address: email,
        tags: [`source:${source}`],
        referrer_url: request.headers.get("referer") ?? undefined,
      }),
    });
    if (res.ok) return respond("subscribed", 200);

    const detail = (await res.json().catch(() => null)) as { code?: string } | null;
    if (res.status === 409 || detail?.code === "email_already_exists") return respond("already", 200);
    if (res.status === 400) return respond("invalid", 400);
    console.error("subscribe: Buttondown responded", res.status, detail?.code);
    return respond("error", 502);
  } catch (error) {
    console.error("subscribe: request failed", error);
    return respond("error", 502);
  }
}
