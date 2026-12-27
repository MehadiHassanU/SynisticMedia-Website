import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Browser Supabase client for this Vite SPA (the equivalent of the
 * @supabase/ssr browser client in Next.js guides — no server client or
 * middleware needed here; supabase-js refreshes sessions in-browser).
 * Returns null when env is unconfigured so the site renders without a
 * backend. The lead form does not use this — it posts to the submit-lead
 * Edge Function via src/lib/lead.ts.
 */
let client: SupabaseClient | null | undefined;

export function getSupabaseClient(): SupabaseClient | null {
  if (client !== undefined) return client;
  const url = import.meta.env.VITE_SUPABASE_URL?.trim();
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();
  client = url && key ? createClient(url, key) : null;
  return client;
}
