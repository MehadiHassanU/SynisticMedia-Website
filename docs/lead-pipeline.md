# Lead pipeline — setup & operations

The browser never talks to the database. Flow:

```
Browser form ──POST──▶ Supabase Edge Function `submit-lead` ──▶ leads table
                              │
                              ├─ Zod validation (mirrors src/lib/validation.ts)
                              ├─ Honeypot + ≥2.5s fill-time check
                              ├─ Cloudflare Turnstile verification
                              ├─ Rate limit (5/hour, 20/day per hashed IP, rolling, fail-closed)
                              └─ Optional webhook notification (Slack/Zapier/CRM)
```

## Deploy (one-time)

> Shortcut (Windows): after `npx supabase login` once, run
> `.\scripts\deploy-supabase.ps1` — it links the project from `.env.local`,
> prompts for secrets, deploys the function, pushes the migration, and
> verifies the function is live. Manual steps below remain the reference.

1. **Database**: run `supabase/migrations/20261211_lead_pipeline.sql` in the
   Supabase SQL editor (or `supabase db push`). This drops the old public
   insert policy — do this _after_ the function is live, or the form breaks.
2. **Function**: `supabase functions deploy submit-lead --no-verify-jwt`
   (JWT verification must be off because Turnstile, not Supabase Auth,
   is the bot gate — the function verifies it server-side itself).
3. **Secrets** (Supabase dashboard → Edge Functions → Secrets):
   - `TURNSTILE_SECRET` — from your Cloudflare dashboard (**required**:
     without it and without the dev flag, the function fails closed).
   - `ALLOWED_ORIGINS` — e.g. `https://synisticmedia.com,https://www.synisticmedia.com`
   - `LEAD_WEBHOOK_URL` — optional; a Slack incoming webhook, Zapier/Make
     URL, or CRM endpoint. Receives `{ text, lead: {...} }` JSON.
   - `LEAD_IP_SALT` — optional random string; salts the daily IP hash.
4. **Frontend env** (`.env`, see `.env.example`):
   - `VITE_SUPABASE_URL` — function URL is derived automatically
     (`<url>/functions/v1/submit-lead`), or set `VITE_LEAD_ENDPOINT` directly.
   - `VITE_SUPABASE_ANON_KEY` — sent as `apikey`/`Authorization` headers
     (the gateway expects it even with `--no-verify-jwt`). It cannot read
     or write any table: RLS has no anon grants after the migration.
   - `VITE_TURNSTILE_SITE_KEY` — the public site key matching the secret.
5. **Verify**: submit the production form, confirm a row lands in `leads`
   (Supabase dashboard → Table Editor) and the webhook fires.

## Temporary fallback (not a launch configuration)

If Edge Functions genuinely can't be deployed yet, the old anon-insert path
can be kept alive temporarily. That **waives** the "no anon DB access"
guarantee (public insert + anon key in the bundle) and must be replaced by
the pipeline above before running paid traffic. The QA report marks the
security gate accordingly.

## Responses (all generic — no server internals reach the browser)

| Status | Meaning                           | UI message                                    |
| ------ | --------------------------------- | --------------------------------------------- |
| 202    | Lead stored                       | Success panel                                 |
| 400    | Validation / honeypot / too-fast  | "review the highlighted fields"               |
| 403    | Turnstile failed                  | Generic failure + email fallback              |
| 429    | Rate limited (`Retry-After: 600`) | "Too many attempts…"                          |
| 500    | Internal                          | Generic failure + correlation via server logs |

## Privacy notes

- Raw IPs are never stored — only `sha256(IP|salt)[:32]` with a per-deployment salt. The client IP is taken from `cf-connecting-ip`, else the last `x-forwarded-for` hop (never the spoofable first hop).
- Rate-limit rows older than 2 days can be deleted (SQL in the migration).
- Leads retention: 24 months per the Privacy Policy; delete by `status`/date
  from the dashboard or a scheduled job.
