/**
 * MUTUA — Nominatim geocoding cache proxy (Cloudflare Worker, free tier)
 *
 * Proxies the address/region-autocomplete lookups used by generate.html's
 * founder-journey form, with a shared edge cache and a centralized,
 * Nominatim-usage-policy-compliant User-Agent.
 *
 * Why:
 *   - nominatim.openstreetmap.org's usage policy caps unauthenticated use at
 *     ~1 req/sec for the whole app and requires a stable identifying
 *     User-Agent. Every visitor's browser calling it directly means N
 *     different (and unreliable, since browsers don't let JS fully control
 *     User-Agent) identities hitting the same shared limit.
 *   - One edge cache (24h — conservative, see README for the ODbL/caching
 *     rationale) collapses repeat lookups for the same query into a single
 *     upstream call, and centralizes the identifying header in one place.
 *
 * Not shared with, and does not depend on, the le-radar project's Workers.
 * Same conventions (Cache API, CORS allowlist, /health), independent code.
 *
 * Endpoints:
 *   GET /v1/search?q=<query>&lang=<fr|en>&countrycodes=<cc[,cc...]>
 *   GET /health
 */

const ALLOWED_ORIGINS = new Set([
  'https://azdak919.github.io',
  'https://mutua-studio.le-radar.ca',
  'https://mutua.le-radar.ca',
]);

const CACHE_TTL_SECONDS = 24 * 60 * 60; // 24h — conservative re: Nominatim/ODbL caching terms
const MAX_QUERY_CHARS = 200;
const FETCH_TIMEOUT_MS = 8000;
const LANG_RE = /^(fr|en)$/;
const CC_RE = /^[a-z]{2}(,[a-z]{2})*$/;
const NOMINATIM_UA = 'Mutua-Studio/1.0 (open cooperative handbook; contact: github.com/azdak919/mutua)';

function corsHeaders(request) {
  const origin = request.headers.get('Origin');
  let allow = 'https://azdak919.github.io';
  if (ALLOWED_ORIGINS.has(origin)) allow = origin;
  else if (origin && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)) {
    allow = origin;
  }
  return {
    'Access-Control-Allow-Origin': allow,
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

function json(value, request, status = 200, extra = {}) {
  return new Response(JSON.stringify(value), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...corsHeaders(request),
      ...extra,
    },
  });
}

async function withTimeout(promise, ms) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    return await promise(controller.signal);
  } finally {
    clearTimeout(timer);
  }
}

async function sha256Hex(text) {
  const data = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function nominatimSearch(q, lang, countrycodes) {
  const params = new URLSearchParams({
    format: 'json',
    addressdetails: '1',
    limit: '6',
    'accept-language': lang,
    q,
  });
  if (countrycodes) params.set('countrycodes', countrycodes);
  const url = 'https://nominatim.openstreetmap.org/search?' + params.toString();
  const res = await withTimeout(
    (signal) => fetch(url, { signal, headers: { Accept: 'application/json', 'User-Agent': NOMINATIM_UA } }),
    FETCH_TIMEOUT_MS,
  );
  if (!res.ok) throw new Error('nominatim ' + res.status);
  return res.json();
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders(request) });
    }

    if (url.pathname === '/health') {
      return json({ ok: true }, request);
    }

    if (url.pathname !== '/v1/search' || request.method !== 'GET') {
      return json({ error: 'not_found' }, request, 404);
    }

    const q = (url.searchParams.get('q') || '').trim();
    const lang = (url.searchParams.get('lang') || 'fr').trim();
    const countrycodes = (url.searchParams.get('countrycodes') || '').trim().toLowerCase();

    if (!q) return json({ error: 'missing_q' }, request, 400);
    if (q.length > MAX_QUERY_CHARS) return json({ error: 'q_too_long' }, request, 400);
    if (!LANG_RE.test(lang)) return json({ error: 'invalid_lang' }, request, 400);
    if (countrycodes && !CC_RE.test(countrycodes)) return json({ error: 'invalid_countrycodes' }, request, 400);

    const hash = await sha256Hex(q);
    const cacheKeyUrl = `https://mutua-geocode-proxy.internal/v1?lang=${lang}&cc=${countrycodes}&h=${hash}`;
    const cacheKey = new Request(cacheKeyUrl);
    const cache = caches.default;

    const cached = await cache.match(cacheKey);
    if (cached) {
      const body = await cached.json();
      return json(body, request, 200, { 'CF-Cache-Status': 'HIT' });
    }

    let results;
    try {
      results = await nominatimSearch(q, lang, countrycodes);
    } catch (err) {
      return json({ error: 'upstream_failed', detail: String(err && err.message || err) }, request, 502);
    }

    const cacheResponse = new Response(JSON.stringify(results), {
      headers: { 'Content-Type': 'application/json', 'Cache-Control': `public, max-age=${CACHE_TTL_SECONDS}` },
    });
    ctx.waitUntil(cache.put(cacheKey, cacheResponse));

    return json(results, request, 200, { 'CF-Cache-Status': 'MISS' });
  },
};
