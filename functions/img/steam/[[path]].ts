interface PagesContext {
  request: Request;
  params: {
    path?: string | string[];
  };
}

export async function onRequest(context: PagesContext): Promise<Response> {
  const { request, params } = context;

  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
        'Access-Control-Max-Age': '86400',
      },
    });
  }

  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response('Method Not Allowed', { status: 405 });
  }

  const rawPath = params.path;
  const subpath = Array.isArray(rawPath) ? rawPath.join('/') : rawPath || '';

  // Strictly allow only Steam store_item_assets paths
  if (!subpath || !subpath.startsWith('store_item_assets/')) {
    return new Response('Invalid Steam image path', { status: 400 });
  }

  const targetUrl = `https://shared.fastly.steamstatic.com/${subpath}`;

  try {
    const upstreamRes = await fetch(targetUrl, {
      method: request.method,
      headers: {
        'User-Agent': 'Hoshimusubi/1.2 (Friend-Request-Card)',
        Accept: 'image/avif,image/webp,image/apng,image/*,*/*;q=0.8',
      },
      redirect: 'follow',
      ...({ cf: { cacheTtl: 604800, cacheEverything: true } } as Record<string, unknown>),
    });

    const resHeaders = new Headers();
    resHeaders.set('Content-Type', upstreamRes.headers.get('Content-Type') || 'image/jpeg');
    const contentLength = upstreamRes.headers.get('Content-Length');
    if (contentLength) resHeaders.set('Content-Length', contentLength);
    resHeaders.set('Access-Control-Allow-Origin', '*');
    resHeaders.set(
      'Cache-Control',
      upstreamRes.ok ? 'public, max-age=604800, immutable' : 'public, max-age=300'
    );

    return new Response(upstreamRes.body, {
      status: upstreamRes.status,
      statusText: upstreamRes.statusText,
      headers: resHeaders,
    });
  } catch (err) {
    return new Response(
      `Steam image upstream failed: ${err instanceof Error ? err.message : String(err)}`,
      { status: 502 }
    );
  }
}
