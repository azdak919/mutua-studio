/**
 * MUTUA — Translation cache proxy (Cloudflare Worker, free tier)
 *
 * Proxies short-text translation lookups used by generate.html's on-the-fly
 * UI/document translation, with a shared edge cache and a server-side
 * gtx -> MyMemory fallback chain.
 *
 * Why:
 *   - translate.googleapis.com/translate_a/single is an unofficial/undocumented
 *     Google endpoint; api.mymemory.translated.net has a per-IP/day anonymous
 *     quota. Every visitor's browser calling these directly means every
 *     visitor shares (and can exhaust) the same quota independently.
 *   - One edge cache, keyed by (text, target language), collapses repeat
 *     lookups for the same string across all visitors into a single upstream
 *     call, and moves the MyMemory identity from "every browser IP" to
 *     "one Worker" — much less likely to get throttled/blocked.
 *
 * Not shared with, and does not depend on, the le-radar project's Workers.
 * Same conventions (Cache API, CORS allowlist, /health), independent code.
 *
 * Endpoints:
 *   GET /v1/translate?q=<text>&tl=<target lang>
 *   GET /health
 */

const ALLOWED_ORIGINS = new Set([
  'https://azdak919.github.io',
  'https://mutua-studio.le-radar.ca',
  'https://mutua.le-radar.ca',
]);

const CACHE_TTL_SECONDS = 30 * 24 * 60 * 60; // 30 days — a fixed (text, lang) translation is stable
const MAX_TEXT_CHARS = 2000;
const FETCH_TIMEOUT_MS = 8000;
const TL_RE = /^[a-z]{2}(-[A-Z]{2})?$/;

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

function cleanTranslation(text) {
  return String(text || '').replace(/\s+/g, ' ').trim();
}

async function translateViaGtx(text, tl) {
  const url = 'https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl='
    + encodeURIComponent(tl) + '&dt=t&q=' + encodeURIComponent(text);
  const res = await withTimeout((signal) => fetch(url, { signal }), FETCH_TIMEOUT_MS);
  if (!res.ok) throw new Error('gtx ' + res.status);
  const data = await res.json();
  const chunks = (data && data[0]) || [];
  const out = cleanTranslation(chunks.map((c) => c[0] || '').join(''));
  if (!out) throw new Error('gtx empty');
  return out;
}

async function translateViaMyMemory(text, tl) {
  const url = 'https://api.mymemory.translated.net/get?q='
    + encodeURIComponent(text.slice(0, 450))
    + '&langpair=autodetect|' + encodeURIComponent(tl);
  const res = await withTimeout((signal) => fetch(url, { signal }), FETCH_TIMEOUT_MS);
  if (!res.ok) throw new Error('mymemory ' + res.status);
  const data = await res.json();
  const t = data && data.responseData && data.responseData.translatedText;
  if (!t) throw new Error('mymemory empty');
  return cleanTranslation(t);
}

async function translate(text, tl) {
  try {
    return { text: await translateViaGtx(text, tl), source: 'gtx' };
  } catch (_) { /* try fallback */ }
  return { text: await translateViaMyMemory(text, tl), source: 'mymemory' };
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

    if (url.pathname !== '/v1/translate' || request.method !== 'GET') {
      return json({ error: 'not_found' }, request, 404);
    }

    const q = (url.searchParams.get('q') || '').trim();
    const tl = (url.searchParams.get('tl') || '').trim();

    if (!q) return json({ error: 'missing_q' }, request, 400);
    if (q.length > MAX_TEXT_CHARS) return json({ error: 'q_too_long' }, request, 400);
    if (!TL_RE.test(tl)) return json({ error: 'invalid_tl' }, request, 400);

    const hash = await sha256Hex(q);
    const cacheKeyUrl = `https://mutua-translate-proxy.internal/v1?tl=${encodeURIComponent(tl)}&h=${hash}`;
    const cacheKey = new Request(cacheKeyUrl);
    const cache = caches.default;

    const cached = await cache.match(cacheKey);
    if (cached) {
      const body = await cached.json();
      return json(body, request, 200, { 'CF-Cache-Status': 'HIT' });
    }

    let result;
    try {
      result = await translate(q, tl);
    } catch (err) {
      return json({ error: 'upstream_failed', detail: String(err && err.message || err) }, request, 502);
    }

    const cacheResponse = new Response(JSON.stringify(result), {
      headers: { 'Content-Type': 'application/json', 'Cache-Control': `public, max-age=${CACHE_TTL_SECONDS}` },
    });
    ctx.waitUntil(cache.put(cacheKey, cacheResponse));

    return json(result, request, 200, { 'CF-Cache-Status': 'MISS' });
  },
};
