import type { IncomingMessage, ServerResponse } from 'node:http';
import { Readable } from 'node:stream';
import { proxyRequest, type Route } from '../proxy/handler.ts';
import type { PendingQueries } from '../proxy/bgmCache.ts';
import { sqliteStore } from './sqlite.ts';

const pending: PendingQueries = new Map();

export async function proxyMiddleware(req: IncomingMessage, res: ServerResponse, next: (error?: unknown) => void) {
  const match = /^\/(api|img)\/(bgm|itunes|steam)\/([^?]*)/.exec(req.url ?? '');
  if (!match) return next();
  try {
    const url = new URL(req.url!, 'http://localhost');
    const method = req.method ?? 'GET';
    const init: RequestInit & { duplex?: 'half' } = { method };
    if (method === 'POST') {
      init.body = Readable.toWeb(req) as ReadableStream<Uint8Array>;
      init.duplex = 'half';
    }
    const response = await proxyRequest(`${match[1]}/${match[2]}` as Route, {
      store: match[2] === 'bgm' && match[1] === 'api' ? sqliteStore : undefined, pending,
      request: new Request(url, init), params: { path: match[3] }, waitUntil: () => {},
    });
    res.writeHead(response.status, Object.fromEntries(response.headers));
    if (response.body) Readable.from(response.body).on('error', () => res.destroy()).pipe(res);
    else res.end();
  } catch (error) { next(error); }
}
