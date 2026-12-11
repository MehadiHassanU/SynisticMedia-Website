// Supabase Edge Function: submit-lead
// The ONLY path from the browser to the leads table. The anon key gets no
// direct table access (see migration 20261211_lead_pipeline.sql).
//
// Required secrets (Supabase dashboard → Edge Functions → Secrets):
//   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY (auto-provided by the platform)
//   TURNSTILE_SECRET        — Cloudflare Turnstile secret key
//   ALLOWED_ORIGINS         — comma-separated browser origins, e.g.
//                             https://synisticmedia.com,https://www.synisticmedia.com
// Optional:
//   LEAD_WEBHOOK_URL        — POST leads to Slack/Zapier/CRM as JSON
//   LEAD_IP_SALT            — daily-rotating salt source for IP hashing
//   ALLOW_NO_TURNSTILE=true — dev only. NEVER in production.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://esm.sh/zod@3.23.8";

const leadSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().toLowerCase().max(254).pipe(z.string().email()),
  daycareName: z.string().trim().min(2).max(120),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9\s().-]{0,20}$/)
    .optional()
    .default(""),
  message: z.string().trim().max(2000).optional().default(""),
  step: z.enum(["you", "center", "goal"]),
  website: z.string().max(200).optional().default(""),
  formStartedAt: z.number().optional(),
  turnstileToken: z.string().optional().default(""),
});

function corsHeaders(req: Request): Record<string, string> {
  const origin = req.headers.get("Origin") ?? "";
  const allowed = (Deno.env.get("ALLOWED_ORIGINS") ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const allowOrigin = allowed.includes(origin) ? origin : "";
  return {
    ...(allowOrigin ? { "Access-Control-Allow-Origin": allowOrigin } : {}),
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization, apikey",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

function json(
  req: Request,
  status: number,
  body: unknown,
  extra: Record<string, string> = {},
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...corsHeaders(req), ...extra },
  });
}

async function sha256Hex(input: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function verifyTurnstile(token: string, ip: string): Promise<boolean> {
  const secret = Deno.env.get("TURNSTILE_SECRET");
  if (!secret) return Deno.env.get("ALLOW_NO_TURNSTILE") === "true";
  if (!token) return false;
  const body = new FormData();
  body.set("secret", secret);
  body.set("response", token);
  if (ip) body.set("remoteip", ip);
  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    body,
  });
  if (!res.ok) return false;
  const data = (await res.json()) as { success?: boolean };
  return data.success === true;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders(req) });
  }
  if (req.method !== "POST") {
    return json(req, 405, { error: "method_not_allowed" });
  }

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return json(req, 400, { error: "invalid_request" });
  }

  const parsed = leadSchema.safeParse(raw);
  if (!parsed.success) {
    return json(req, 400, { error: "invalid_request" });
  }
  const lead = parsed.data;

  // Honeypot + minimum fill time (bots are instant).
  if (lead.website.trim().length > 0) {
    return json(req, 400, { error: "invalid_request" });
  }
  if (lead.formStartedAt && Date.now() - lead.formStartedAt < 2500) {
    return json(req, 400, { error: "invalid_request" });
  }

  // Trust cf-connecting-ip (set by Cloudflare at the edge); otherwise take
  // the LAST x-forwarded-for hop (appended by our nearest proxy). The first
  // hop is client-spoofable and must never be trusted for rate limiting.
  const forwarded = (req.headers.get("x-forwarded-for") ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const ip = req.headers.get("cf-connecting-ip")?.trim() || forwarded[forwarded.length - 1] || "";

  const turnstileOk = await verifyTurnstile(lead.turnstileToken, ip);
  if (!turnstileOk) {
    return json(req, 403, { error: "verification_failed" });
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
  );

  // Rate limit: 5/hour and 20/day per hashed IP, rolling windows. The hash
  // keys ONLY on IP (+ deployment salt): including UA or the calendar date
  // would let attackers rotate identities and reset their daily budget.
  const salt = Deno.env.get("LEAD_IP_SALT") ?? Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  const ipHash = (await sha256Hex(`${ip}|${salt}`)).slice(0, 32);

  // Insert-then-count (fail closed): a missing/broken table must never
  // silently disable limiting, and counting after insert narrows the race.
  const { error: rlInsertError } = await supabase
    .from("lead_rate_limits")
    .insert({ ip_hash: ipHash });
  if (rlInsertError) {
    console.error("[submit-lead] rate-limit insert failed", rlInsertError.message);
    return json(req, 500, { error: "internal" });
  }

  const hourAgo = new Date(Date.now() - 3600_000).toISOString();
  const dayAgo = new Date(Date.now() - 86400_000).toISOString();
  const { count: hourCount, error: hourError } = await supabase
    .from("lead_rate_limits")
    .select("*", { count: "exact", head: true })
    .eq("ip_hash", ipHash)
    .gte("created_at", hourAgo);
  const { count: dayCount, error: dayError } = await supabase
    .from("lead_rate_limits")
    .select("*", { count: "exact", head: true })
    .eq("ip_hash", ipHash)
    .gte("created_at", dayAgo);
  if (hourError || dayError) {
    console.error("[submit-lead] rate-limit query failed", hourError?.message ?? dayError?.message);
    return json(req, 500, { error: "internal" });
  }
  if ((hourCount ?? 0) > 5 || (dayCount ?? 0) > 20) {
    return json(req, 429, { error: "rate_limited" }, { "Retry-After": "600" });
  }

  const { data: inserted, error } = await supabase
    .from("leads")
    .insert({
      name: lead.name,
      email: lead.email,
      daycare_name: lead.daycareName,
      phone: lead.phone || null,
      message: lead.message,
      status: "new",
      ip_hash: ipHash,
    })
    .select("id")
    .single();

  if (error || !inserted) {
    console.error("[submit-lead] insert failed", error?.message);
    return json(req, 500, { error: "internal" });
  }

  // Optional notification (Slack/Discord/Zapier/CRM webhook). Fire-and-forget:
  // a dead webhook must never lose the lead.
  const webhook = Deno.env.get("LEAD_WEBHOOK_URL");
  if (webhook) {
    try {
      await fetch(webhook, {
        method: "POST",
        signal: AbortSignal.timeout(3000),
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: `New Synistic lead: ${lead.daycareName} (${lead.name})`,
          lead: {
            id: inserted.id,
            name: lead.name,
            email: lead.email,
            phone: lead.phone || null,
            daycareName: lead.daycareName,
            message: lead.message,
          },
        }),
      });
    } catch (err) {
      console.error(
        "[submit-lead] webhook failed",
        err instanceof Error ? err.message : String(err),
      );
    }
  }

  return json(req, 202, { id: String(inserted.id) });
});
