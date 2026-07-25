# mutua-translate-proxy

Cloudflare Worker (free tier) that proxies and caches the short-text translation
lookups used by `generate.html`'s on-the-fly UI/document translation.

## Problem

`web/assets/translate.js` used to call `translate.googleapis.com/translate_a/single`
(an unofficial/undocumented Google endpoint) directly from every visitor's
browser, falling back to `api.mymemory.translated.net` (which has a per-IP/day
anonymous quota) on failure. Every visitor independently risks exhausting or
tripping rate limits on these upstreams, and there is no cache shared across
visitors.

## What this Worker does

- Tries `gtx` first, falls back to MyMemory server-side — the client only ever
  makes one call and gets back `{ text, source }`.
- Caches results at the edge (Cache API) keyed by `(sha256(text), targetLang)`
  for 30 days — a translation of a fixed string into a fixed language is
  stable, so this collapses repeat lookups (across all visitors, not just one
  session) into a single upstream call.
- Validates input (`q` capped at 2000 chars, `tl` must match `^[a-z]{2}(-[A-Z]{2})?$`)
  before forwarding anything upstream.

This is a Mutua-only Worker. It is *inspired by* the conventions used in the
(unrelated, separate) le-radar project's Workers — same style, no shared code,
no shared Cloudflare resources.

## Endpoints

- `GET /v1/translate?q=<text>&tl=<lang>` → `{ text, source }` where `source`
  is `"gtx"` or `"mymemory"`.
- `GET /health` → `{ ok: true }`.

## Deploy (manual, run yourself)

```bash
cd workers/mutua-translate-proxy
npx wrangler login      # once per machine
npx wrangler deploy
```

This publishes to `mutua-translate-proxy.<your-subdomain>.workers.dev`. Update
`NOMINATIM_PROXY`/`TRANSLATE_PROXY` constant in the client code with the
resulting URL (see `web/assets/translate.js`).

## Verify

```bash
curl 'https://mutua-translate-proxy.<subdomain>.workers.dev/health'
curl 'https://mutua-translate-proxy.<subdomain>.workers.dev/v1/translate?q=Bonjour&tl=en'
```

Check `Access-Control-Allow-Origin` and `CF-Cache-Status` headers on a second
identical request (should read `HIT`).

## Account budget

Cloudflare free tier = 100,000 requests/day, shared across **all** Workers on
the account (not per-Worker). This Worker's long cache TTL is meant to shield
Google/MyMemory from quota exhaustion and reduce latency — it does not, by
itself, reduce this Worker's own request count (a cache hit is still one
Worker invocation).
