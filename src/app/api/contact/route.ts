import { NextResponse } from "next/server";
import { validateContact } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const MIN_FILL_MS = 3000;

// Best-effort, per-instance rate limit (serverless instances do not share memory).
// For stronger protection add Vercel WAF / Upstash rate limiting — see README.
const hits = new Map<string, number[]>();

function limited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) for (const [k, v] of hits) if (v.every((t) => now - t >= WINDOW_MS)) hits.delete(k);
  return false;
}

const env = () => ({
  key: process.env.RESEND_API_KEY?.trim() ?? "",
  to: process.env.CONTACT_TO_EMAIL?.trim() ?? "",
  from: process.env.CONTACT_FROM_EMAIL?.trim() ?? "",
});
const isConfigured = () => {
  const { key, to, from } = env();
  return !!(key && to && from);
};

/** Lets the form know, honestly, whether delivery is set up. */
export async function GET() {
  return NextResponse.json({ configured: isConfigured() }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  if (!isConfigured()) {
    return NextResponse.json(
      { error: "The contact form is not configured yet. Please email directly instead." },
      { status: 503 },
    );
  }

  // same-origin only
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (origin && host) {
    try {
      if (new URL(origin).host !== host) return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    } catch {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (limited(ip)) {
    return NextResponse.json({ error: "Too many messages. Please try again in a few minutes." }, { status: 429 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // honeypot: bots fill it. Answer 200 so they learn nothing; nothing is sent.
  if (typeof body.company === "string" && body.company.trim() !== "") {
    return NextResponse.json({ ok: true });
  }
  // humans take more than a few seconds to write a message
  if (typeof body.elapsed !== "number" || body.elapsed < MIN_FILL_MS) {
    return NextResponse.json({ error: "Please take a moment to review your message, then send again." }, { status: 400 });
  }

  const { valid, errors, values } = validateContact(body);
  if (!valid) {
    return NextResponse.json({ error: "Please fix the highlighted fields.", errors }, { status: 400 });
  }

  const { key, to, from } = env();
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: values.email,
        subject: `[Portfolio] ${values.subject}`,
        text: `From: ${values.name} <${values.email}>\n\n${values.message}`,
      }),
    });
    if (!res.ok) {
      console.error("Contact email failed:", res.status, await res.text().catch(() => ""));
      return NextResponse.json({ error: "Your message could not be sent. Please try again later." }, { status: 502 });
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("Contact email error:", e);
    return NextResponse.json({ error: "Your message could not be sent. Please try again later." }, { status: 502 });
  }
}
