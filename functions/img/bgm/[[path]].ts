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

  // Restrict proxy to Bangumi image paths only
  if (!subpath || (!subpath.startsWith('r/') && !subpath.startsWith('pic/'))) {
    return new Response('Invalid Bangumi image path', { status: 400 });
  }

  const targetUrl = `https://lain.bgm.tv/${subpath}`;

  try {
    const upstreamRes = await fetch(targetUrl, {
      method: request.method,
      headers: {
        'User-Agent': 'Hoshimusubi/1.1 (Friend-Request-Card)',
        Accept: 'image/avif,image/webp,image/apng,image/*,*/*;q=0.8',
      },
      redirect: 'follow',
      // Cloudflare Workers/Pages edge cache hint
      ...({ cf: { cacheTtl: 604800, cacheEverything: true } } as Record<string, unknown>),
    });

    const resHeaders = new Headers();
    const contentType = upstreamRes.headers.get('Content-Type') || 'image/jpeg';
    resHeaders.set('Content-Type', contentType);
    const contentLength = upstreamRes.headers.get('Content-Length');
    if (contentLength) {
      resHeaders.set('Content-Length', contentLength);
    }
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
      `Bangumi image upstream failed: ${err instanceof Error ? err.message : String(err)}`,
      { status: 502 }
    );
  }
}
