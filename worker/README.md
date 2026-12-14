# Artios API (Cloudflare Worker)

Endpoints, all `POST` with JSON and CORS limited to `ALLOWED_ORIGINS`:

| Path | Does | Needs |
| --- | --- | --- |
| `/enquiry` | Validates booking, contact and owner forms, checks honeypot, optional Turnstile, rate-limits (5 per 10 min per IP), appends a row to the leads Google Sheet, optionally emails the team. Returns `{ ok, ref }`. | `SHEET_WEBHOOK_URL`, `SHEET_WEBHOOK_TOKEN`; optional `TURNSTILE_SECRET`, `RESEND_API_KEY`, `RATE` KV |
| `/chat` | Villa assistant. Claude answers only from `src/_data/villas.json`, never quotes prices or availability, and hands off to WhatsApp. 30 messages/hour per IP. | `ANTHROPIC_API_KEY` |
| `/health` | `GET`, returns `{ ok: true }` | — |

Tested locally with `wrangler dev` on 2026-12-14: valid booking stored with a reference, invalid input rejected, unknown origin blocked, `/chat` refuses cleanly with no key.

## Set up (only with the owner's approval; free tiers cover expected traffic)

1. **Leads sheet:** create a Google Sheet with a `Leads` tab. Extensions → Apps Script → paste `apps-script.gs`. Project Settings → Script properties → add `TOKEN` (any long random string). Deploy → Web app → execute as me, access *Anyone* → copy the URL.
2. **Worker:**
   ```bash
   cd worker && npm install
   npx wrangler login
   npx wrangler kv namespace create RATE      # paste the id into wrangler.toml and uncomment
   npx wrangler secret put SHEET_WEBHOOK_URL
   npx wrangler secret put SHEET_WEBHOOK_TOKEN
   npx wrangler secret put TURNSTILE_SECRET   # optional
   npx wrangler secret put ANTHROPIC_API_KEY  # only if turning on the AI assistant
   npx wrangler deploy
   ```
3. **Domain (needs DNS approval):** uncomment `routes` in `wrangler.toml` for `api.theartiosstays.com` and deploy again.
4. **Switch the site over:** in `src/_data/site.json` set `integrations.enquiryApi: true` (and `chatApi: true` for the assistant), rebuild, deploy.

## Model and cost

`ANTHROPIC_MODEL` defaults to `claude-opus-5-5` (low effort, refusal fallback on, system prompt cached). For a cheaper assistant set it to `claude-haiku-5-5`. Rough cost at 2,000 messages a month: about $1 on Haiku, about $45 on Opus. Set a monthly spend limit in the Anthropic Console.

Local development: put secrets in `worker/.dev.vars` (git-ignored) and run `npm run dev`.
