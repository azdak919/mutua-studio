# mutua-geocode-proxy

Cloudflare Worker (free tier) that proxies and caches the Nominatim
address/region-autocomplete lookups used by `generate.html`'s founder-journey
form (`mutua-generator.js`'s `nominatimSearch`).

## Problem

`web/assets/mutua-generator.js` used to call `nominatim.openstreetmap.org`
directly from every visitor's browser, with a `User-Agent` header set
client-side. Nominatim's usage policy caps unauthenticated use at roughly
1 request/second **for the whole app**, and requires a stable identifying
User-Agent — a value browsers don't reliably let JS control on `fetch()`
anyway.

## What this Worker does

- Centralizes the Nominatim-compliant `User-Agent` in one place (the Worker),
  instead of relying on N different browsers to set it correctly.
- Caches results at the edge (Cache API) keyed by `(sha256(q), lang,
  countrycodes)` for **24 hours** — deliberately conservative. Nominatim/ODbL
  usage terms on caching and redistributing results are stricter than a
  simple "data doesn't change" argument would suggest; this TTL was chosen to
  avoid taking on that risk without a closer legal read, not because 24h is
  the technical ceiling. Revisit only after checking Nominatim's current
  terms if you want to extend it.
- Validates input (`q` capped at 200 chars, `lang` limited to `fr`/`en`,
  `countrycodes` regex-checked) and hardcodes `format=json&addressdetails=1&limit=6`
  — none of these are accepted from the client.

**Shared-bottleneck note:** centralizing all visitor traffic behind one
Worker/identity makes Nominatim's ~1 req/sec cap tighter for the *uncached*
portion of traffic (many different simultaneous queries), not looser — the
cache only helps for repeated queries. A request-pacing/backoff mechanism in
the Worker is a reasonable future addition if Mutua's traffic grows, not
included in this v1.

This is a Mutua-only Worker. It is *inspired by* the conventions used in the
(unrelated, separate) le-radar project's Workers — same style, no shared code,
no shared Cloudflare resources.

## Endpoints

- `GET /v1/search?q=<query>&lang=<fr|en>&countrycodes=<cc[,cc...]>` → raw
  Nominatim `search` JSON array (unchanged shape, so client-side
  post-processing needs no changes).
- `GET /health` → `{ ok: true }`.

## Deploy (manual, run yourself)

```bash
cd workers/mutua-geocode-proxy
npx wrangler login      # once per machine, if not already done
npx wrangler deploy
```

This publishes to `mutua-geocode-proxy.<your-subdomain>.workers.dev`. Update
the geocode proxy URL constant in `web/assets/mutua-generator.js` with the
resulting URL.

## Verify

```bash
curl 'https://mutua-geocode-proxy.<subdomain>.workers.dev/health'
curl 'https://mutua-geocode-proxy.<subdomain>.workers.dev/v1/search?q=Montreal&lang=fr'
```

Check `Access-Control-Allow-Origin` and `CF-Cache-Status` headers on a second
identical request (should read `HIT`).

## Attribution reminder

Nominatim/OpenStreetMap results generally require an "© OpenStreetMap
contributors" credit wherever they're surfaced in the UI. `mutua-generator.js`
already shows a "détectée automatiquement (OpenStreetMap)" hint next to the
autofilled region field — keep that in place; don't remove the attribution
when wiring this Worker in.

## Account budget

Cloudflare free tier = 100,000 requests/day, shared across **all** Workers on
the account (not per-Worker). This Worker's cache is meant to shield
Nominatim from quota exhaustion and improve latency, not to reduce this
Worker's own request count (a cache hit is still one Worker invocation).
