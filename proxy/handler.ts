import { cachedBgmResponse, type BgmStore, type PendingQueries } from './bgmCache.ts';

const routes = {
  'api/bgm': { origin: 'https://api.bgm.tv', path: /^v0\/(?:search\/(?:subjects|characters)|subjects\/\d+\/characters)$/, prefix: '/v0/' },
  'api/itunes': { origin: 'https://itunes.apple.com', path: /^search$/, prefix: '/search' },
  'api/steam': { origin: 'https://store.steampowered.com', path: /^api\/storesearch\/?$/, prefix: '/api/storesearch' },
  'img/bgm': { origin: 'https://lain.bgm.tv', path: /^(?:r\/\d+\/)?pic\/.+$/, prefix: '/' },
  'img/itunes': { origin: 'https://is1-ssl.mzstatic.com', path: /^image\/thumb\/.+$/, prefix: '/image/thumb/' },
  'img/steam': { origin: 'https://shared.fastly.steamstatic.com', path: /^store_item_assets\/steam\/apps\/\d+\/.+$/, prefix: '/store_item_assets/steam/apps/' },
};
export type Route = keyof typeof routes;
interface Context {
  request: Request;
  params: { path?: string | string[] };
  store?: BgmStore;
  pending?: PendingQueries;
  waitUntil: (task: Promise<void>) => void;
}
const rasterType = /^image\/(?:jpeg|jpg|png|webp|gif|avif)$/i;

async function hashKey(value: string) {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join('');
}

export async function proxyRequest(route: Route, { request, params, waitUntil, store, pending }: Context) {
  const incoming = new URL(request.url);
  const raw = Array.isArray(params.path) ? params.path.join('/') : params.path ?? '';
  let path: string;
  try { path = decodeURIComponent(raw); }
  catch { return new Response('Invalid path', { status: 400 }); }
  if (path.includes('..') || /[\\%?#\u0000-\u001f]/.test(path)) return new Response('Invalid path', { status: 400 });
  const rule = routes[route];
  if (!rule.path.test(path)) return new Response('Invalid path', { status: route.startsWith('img/') ? 400 : 403 });
  const target = new URL('/' + raw, rule.origin);
  if (target.origin !== rule.origin || !target.pathname.startsWith(rule.prefix) || !rule.path.test(decodeURIComponent(target.pathname.slice(1)))) {
    return new Response('Invalid destination', { status: 403 });
  }
  const image = route.startsWith('img/');
  const search = route === 'api/bgm' && path.startsWith('v0/search/');
  const methods = search ? ['POST'] : ['GET', 'HEAD'];
  if (!methods.includes(request.method)) return new Response('Method not allowed', { status: 405, headers: { Allow: methods.join(', ') } });
  if (!image) target.search = incoming.search;
  if (route === 'api/bgm') target.searchParams.sort();
  const cache = (globalThis.caches as (CacheStorage & { default?: Cache }) | undefined)?.default;
  let edgeKey: Request | undefined;
  let body: string | undefined;
  if (search) {
    try {
      const json = await request.json() as { keyword: string };
      json.keyword = json.keyword.trim();
      body = JSON.stringify(json, (_, value) =>
        value && typeof value === 'object' && !Array.isArray(value)
          ? Object.fromEntries(Object.keys(value).sort().map(key => [key, value[key]]))
          : value);
    } catch { return new Response('Invalid search', { status: 400 }); }
    if (cache && !store) {
      const hash = await hashKey(target.href + '\n' + body);
      edgeKey = new Request(incoming.origin + '/__bgm_search/' + hash);
      const hit = await cache.match(edgeKey);
      if (hit) return hit;
    }
  }

  const persistent = route === 'api/bgm' && request.method !== 'HEAD' ? store : undefined;
  async function upstream() {
    const ttl = image ? 604800 : search ? 900 : route === 'api/bgm' ? 86400 : 600;
    const response = await fetch(target, {
      method: request.method, body, redirect: 'manual',
      headers: { Accept: image ? 'image/*' : 'application/json', 'User-Agent': 'Hoshimusubi/1.3 (Friend-Request-Card)', ...(search && { 'Content-Type': 'application/json' }) },
      signal: AbortSignal.timeout(image ? 10000 : 8000),
      ...(!search && !persistent && { cf: { cacheTtl: ttl, cacheEverything: true } }),
    });
    if (response.status >= 300 && response.status < 400) {
      await response.body?.cancel();
      return new Response('Upstream redirect refused', { status: 502 });
    }
    const mime = response.headers.get('content-type')?.split(';')[0].trim() ?? '';
    if (image && !rasterType.test(mime)) {
      await response.body?.cancel();
      return new Response('Unsupported upstream image', { status: 415, headers: { 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': 'sandbox' } });
    }
    return new Response(response.body, { status: response.status, headers: {
      'Content-Type': image ? mime : 'application/json; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': 'sandbox',
      'Cache-Control': response.ok ? 'public, max-age=' + (ttl === 86400 ? 3600 : ttl) : 'no-store',
    } });
  }
  try {
    if (persistent) {
      const key = await hashKey(target.href + '\n' + (body ?? ''));
      return await cachedBgmResponse(persistent, key, search, upstream, pending);
    }
    const result = await upstream();
    if (cache && edgeKey && result.ok) waitUntil(cache.put(edgeKey, result.clone()));
    return result;
  } catch (error) {
    console.warn('Proxy request failed', route, error instanceof Error ? error.message : 'network error');
    return new Response('Upstream unavailable', { status: 502 });
  }
}
