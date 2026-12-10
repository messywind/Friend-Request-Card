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
  waitUntil: (task: Promise<void>) => void;
}
const rasterType = /^image\/(?:jpeg|jpg|png|webp|gif|avif)$/i;

export async function proxyRequest(route: Route, { request, params, waitUntil }: Context) {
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
  const cache = (globalThis.caches as (CacheStorage & { default?: Cache }) | undefined)?.default;
  let key: Request | undefined;
  let body: string | undefined;
  if (search) {
    try {
      const json = await request.json() as { keyword: string };
      json.keyword = json.keyword.trim();
      body = JSON.stringify(json);
    } catch { return new Response('Invalid search', { status: 400 }); }
    if (cache) {
      const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(target.href + '\n' + body));
      key = new Request(incoming.origin + '/__bgm_search/' + Array.from(new Uint8Array(hash), b => b.toString(16).padStart(2, '0')).join(''));
      const hit = await cache.match(key);
      if (hit) return hit;
    }
  }

  try {
    const ttl = image ? 604800 : search ? 900 : route === 'api/bgm' ? 86400 : 600;
    const response = await fetch(target, {
      method: request.method, body, redirect: 'manual',
      headers: { Accept: image ? 'image/*' : 'application/json', 'User-Agent': 'Hoshimusubi/1.3 (Friend-Request-Card)', ...(search && { 'Content-Type': 'application/json' }) },
      signal: AbortSignal.timeout(image ? 10000 : 8000),
      ...(!search && { cf: { cacheTtl: ttl, cacheEverything: true } }),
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
    const result = new Response(response.body, { status: response.status, headers: {
      'Content-Type': image ? mime : 'application/json; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': 'sandbox',
      'Cache-Control': response.ok ? 'public, max-age=' + (ttl === 86400 ? 3600 : ttl) : 'no-store',
    } });
    if (cache && key && result.ok) waitUntil(cache.put(key, result.clone()));
    return result;
  } catch (error) {
    console.warn('Proxy request failed', route, error instanceof Error ? error.message : 'network error');
    return new Response('Upstream unavailable', { status: 502 });
  }
}
