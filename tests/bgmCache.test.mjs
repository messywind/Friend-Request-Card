import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import { proxyRequest } from '../proxy/handler.ts';
import { sqliteStore } from '../server/sqlite.ts';

test('Bangumi query cache with SQLite', async t => {
  const directory = await mkdtemp(join(tmpdir(), 'bgm-cache-'));
  process.env.BGM_CACHE_PATH = join(directory, 'queries.sqlite');
  t.after(() => rm(directory, { recursive: true, force: true }));
  let result = { data: [{ id: 3 }] };
  let status = 200;
  const upstream = t.mock.method(globalThis, 'fetch', () => Response.json(result, { status }));
  const pending = new Map();
  const query = (path = 'v0/search/subjects', body = { keyword: 'test' }, suffix = '') => {
    const url = 'http://localhost/api/bgm/' + path + suffix;
    const request = new Request(url, path.includes('/search/') ? {
      method: 'POST', body: JSON.stringify(body),
    } : {});
    return proxyRequest('api/bgm', { request, params: { path }, store: sqliteStore, pending, waitUntil() {} });
  };
  const source = response => response.headers.get('X-Bgm-Cache');
  const concurrent = await Promise.all([query(), query()]);
  assert.equal(upstream.mock.callCount(), 1);
  for (const response of concurrent) assert.deepEqual(await response.json(), result);
  assert.equal(source(await query(undefined, { keyword: ' test ' })), 'HIT');
  assert.equal(source(await query(undefined, undefined, '?offset=24')), 'MISS');
  assert.equal(source(await query('v0/search/characters')), 'MISS');
  result = [{ id: 4 }];
  assert.equal(source(await query('v0/subjects/1/characters')), 'MISS');
  assert.equal(source(await query('v0/subjects/1/characters')), 'HIT');

  const db = new DatabaseSync(process.env.BGM_CACHE_PATH);
  t.after(() => db.close());
  assert.equal(db.prepare('SELECT count(*) AS n FROM bgm_cache').get().n, 4);
  db.exec('UPDATE bgm_cache SET fresh_until = 0');
  for (status of [429, 502]) {
    const stale = await query();
    assert.equal(source(stale), 'STALE');
    assert.deepEqual(await stale.json(), { data: [{ id: 3 }] });
  }
  status = 404;
  assert.equal((await query()).status, 404);
  status = 200;
  result = { data: [] };
  assert.equal(source(await query()), 'MISS');
  const empty = db.prepare("SELECT * FROM bgm_cache WHERE body = ?").get(JSON.stringify(result));
  assert.ok(empty.fresh_until <= Date.now() + 300_000);
  assert.equal(empty.discard_after, empty.fresh_until);
  assert.equal(source(await query()), 'HIT');
  db.exec('UPDATE bgm_cache SET fresh_until = 0, discard_after = 0');
  status = 503;
  assert.equal((await query()).status, 503);
  result = { error: 'unexpected payload' };
  status = 200;
  assert.equal((await query()).status, 502);
  assert.equal(db.prepare('SELECT count(*) AS n FROM bgm_cache WHERE fresh_until > 0').get().n, 0);
});
