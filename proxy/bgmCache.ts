export interface CacheRow {
  body: string;
  fresh_until: number;
  discard_after: number;
}

export interface BgmStore {
  read(key: string): Promise<CacheRow | null>;
  write(key: string, row: CacheRow): Promise<void>;
}

export const readSql = 'SELECT body, fresh_until, discard_after FROM bgm_cache WHERE key = ?';
export const writeSql = 'INSERT INTO bgm_cache (key, body, fresh_until, discard_after) VALUES (?, ?, ?, ?) ON CONFLICT(key) DO UPDATE SET body = excluded.body, fresh_until = excluded.fresh_until, discard_after = excluded.discard_after';
export const pruneSql = 'DELETE FROM bgm_cache WHERE key IN (SELECT key FROM bgm_cache WHERE discard_after <= ? LIMIT 100)';

type Reply = { status: number; body: string; source: 'HIT' | 'MISS' | 'STALE' };
export type PendingQueries = Map<string, Promise<Reply>>;

async function load(store: BgmStore, key: string, search: boolean, upstream: () => Promise<Response>): Promise<Reply> {
  let previous: CacheRow | null = null;
  try {
    previous = await store.read(key);
  } catch (error) {
    console.warn('Bangumi cache read failed', error);
  }
  if (previous && previous.fresh_until > Date.now()) {
    return { status: 200, body: previous.body, source: 'HIT' };
  }

  let status = 502;
  let body = '{"error":"Bangumi unavailable"}';
  try {
    const response = await upstream();
    const payload = await response.text();
    status = response.status;
    body = payload;
    if (status === 200) {
      const json = JSON.parse(body);
      const items = search ? json?.data : json;
      if (!Array.isArray(items)) throw new Error('Unexpected Bangumi result');
      const now = Date.now();
      const freshUntil = now + (items.length ? 86400 : 300) * 1000;
      try {
        await store.write(key, {
          body, fresh_until: freshUntil,
          discard_after: items.length ? now + 7 * 86400000 : freshUntil,
        });
      } catch (error) {
        console.warn('Bangumi cache write failed', error);
      }
    }
  } catch (error) {
    console.warn('Bangumi response unavailable', error);
    status = 502;
    body = '{"error":"Invalid or unavailable Bangumi response"}';
  }
  if ((status === 429 || status >= 500) && previous && previous.discard_after > Date.now()) {
    return { status: 200, body: previous.body, source: 'STALE' };
  }
  return { status, body, source: 'MISS' };
}

export async function cachedBgmResponse(store: BgmStore, key: string, search: boolean, upstream: () => Promise<Response>, pending?: PendingQueries) {
  let job = pending?.get(key);
  if (!job) {
    job = load(store, key, search, upstream).finally(() => pending?.delete(key));
    pending?.set(key, job);
  }
  const reply = await job;
  return new Response([204, 205, 304].includes(reply.status) ? null : reply.body, { status: reply.status, headers: {
    'Content-Type': 'application/json; charset=utf-8',
    'X-Content-Type-Options': 'nosniff',
    'Content-Security-Policy': 'sandbox',
    'Cache-Control': 'no-store',
    'X-Bgm-Cache': reply.source,
  } });
}
