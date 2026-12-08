interface PagesContext {
  request: Request;
  params: {
    path?: string | string[];
  };
}

const ALLOWED_METHODS = new Set(['GET', 'POST', 'HEAD', 'OPTIONS']);

function buildCorsHeaders(): Headers {
  const headers = new Headers();
  headers.set('Access-Control-Allow-Origin', '*');
  headers.set('Access-Control-Allow-Methods', 'GET, POST, HEAD, OPTIONS');
  headers.set('Access-Control-Allow-Headers', 'Content-Type, Accept');
  headers.set('Access-Control-Max-Age', '86400');
  return headers;
}

export async function onRequest(context: PagesContext): Promise<Response> {
  const { request, params } = context;

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: buildCorsHeaders() });
  }

  if (!ALLOWED_METHODS.has(request.method)) {
    return new Response('Method Not Allowed', { status: 405 });
  }

  const rawPath = params.path;
  const subpath = Array.isArray(rawPath) ? rawPath.join('/') : rawPath || '';
  if (!subpath) {
    return new Response('Missing Bangumi API path', { status: 400 });
  }

  const incomingUrl = new URL(request.url);
  const targetUrl = `https://api.bgm.tv/${subpath}${incomingUrl.search}`;

  const upstreamHeaders = new Headers();
  upstreamHeaders.set('User-Agent', 'Hoshimusubi/1.1 (Friend-Request-Card)');
  upstreamHeaders.set('Accept', 'application/json');
  const contentType = request.headers.get('Content-Type');
  if (contentType) {
    upstreamHeaders.set('Content-Type', contentType);
  }

  const hasBody = request.method !== 'GET' && request.method !== 'HEAD';

  try {
    const upstreamRes = await fetch(targetUrl, {
      method: request.method,
      headers: upstreamHeaders,
      body: hasBody ? request.body : undefined,
      redirect: 'follow',
    });

    const resHeaders = new Headers(upstreamRes.headers);
    resHeaders.set('Access-Control-Allow-Origin', '*');
    resHeaders.set('Cache-Control', 'no-store');
    resHeaders.delete('set-cookie');

    return new Response(upstreamRes.body, {
      status: upstreamRes.status,
      statusText: upstreamRes.statusText,
      headers: resHeaders,
    });
  } catch (err) {
    return new Response(
      JSON.stringify({
        error: 'Bangumi API upstream request failed',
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
