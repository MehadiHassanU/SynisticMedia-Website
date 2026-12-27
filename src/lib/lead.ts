import { env } from "./env";
import { site } from "../content/site";
import { isTooFast, leadSchema, type LeadPayload } from "./validation";

export type SubmitResult =
  | { ok: true; id: string }
  | {
      ok: false;
      code: "validation" | "spam" | "rate-limited" | "network" | "server" | "unconfigured";
      message: string;
    };

const GENERIC = `Something went wrong on our side. Please email us at ${site.contact.email} and we will pick this up right away.`;

/**
 * Submits a lead to the Supabase Edge Function (see docs/lead-pipeline.md).
 * The browser never talks to the database directly and never sees server
 * error text — every failure is mapped to a safe, generic message.
 */
export async function submitLead(input: LeadPayload): Promise<SubmitResult> {
  // Honeypot: silently refuse bots.
  if (input.website && input.website.trim().length > 0) {
    return { ok: false, code: "spam", message: GENERIC };
  }
  if (isTooFast(input.formStartedAt)) {
    return { ok: false, code: "spam", message: GENERIC };
  }

  const parsed = leadSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      code: "validation",
      message: "Please review the highlighted fields and try again.",
    };
  }

  const endpoint = env.leadEndpoint();
  if (!endpoint) {
    if (import.meta.env.DEV) {
      // Local demo only: lets `npm run dev` exercise the success UI without
      // a deployed backend. Never active in a production build.
      await new Promise((r) => setTimeout(r, 500));
      return { ok: true, id: `dev-${Date.now().toString(36)}` };
    }
    return {
      ok: false,
      code: "unconfigured",
      message: `Our booking form is not connected yet. Please email ${site.contact.email} or call ${site.contact.phoneDisplay} — we reply within one business day.`,
    };
  }

  const headers: Record<string, string> = { "Content-Type": "application/json" };
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();
  if (anonKey) {
    headers.apikey = anonKey;
    headers.Authorization = `Bearer ${anonKey}`;
  }

  let res: Response;
  try {
    res = await fetch(endpoint, {
      method: "POST",
      headers,
      body: JSON.stringify(parsed.data),
    });
  } catch {
    return {
      ok: false,
      code: "network",
      message: "We could not reach the server. Check your connection and try again.",
    };
  }

  if (res.status === 202 || res.status === 200) {
    try {
      const body = (await res.json()) as { id?: string };
      return { ok: true, id: body.id ?? "received" };
    } catch {
      return { ok: true, id: "received" };
    }
  }
  if (res.status === 429) {
    return {
      ok: false,
      code: "rate-limited",
      message: "Too many attempts just now. Please wait a few minutes, then try again.",
    };
  }
  if (res.status === 400) {
    return {
      ok: false,
      code: "validation",
      message: "Please review the highlighted fields and try again.",
    };
  }
  if (import.meta.env.DEV) console.error("[lead] unexpected status", res.status);
  return { ok: false, code: "server", message: GENERIC };
}
