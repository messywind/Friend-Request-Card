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
  if (!subpath || !subpath.startsWith('api/storesearch')) {
    return new Response('Invalid Steam API path', { status: 400 });
  }

  const incomingUrl = new URL(request.url);
  const targetUrl = `https://store.steampowered.com/${subpath}${incomingUrl.search}`;

  try {
    const upstreamRes = await fetch(targetUrl, {
      method: request.method,
      headers: {
        'User-Agent': 'Hoshimusubi/1.2 (Friend-Request-Card)',
        Accept: 'application/json',
      },
      redirect: 'follow',
    });

    const resHeaders = new Headers(upstreamRes.headers);
    resHeaders.set('Access-Control-Allow-Origin', '*');
    resHeaders.set('Cache-Control', 'public, max-age=300');
    resHeaders.delete('set-cookie');

    return new Response(upstreamRes.body, {
      status: upstreamRes.status,
      statusText: upstreamRes.statusText,
      headers: resHeaders,
    });
  } catch (err) {
    return new Response(
      JSON.stringify({
        error: 'Steam API upstream request failed',
        detail: err instanceof Error ? err.message : String(err),
      }),
      {
        status: 502,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Access-Control-Allow-Origin': '*',
        },
      }
    );
  }
}
