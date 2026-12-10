import { mkdirSync, readFileSync } from 'node:fs';
import { dirname } from 'node:path';
import type { DatabaseSync } from 'node:sqlite';
import { pruneSql, readSql, writeSql, type BgmStore, type CacheRow } from '../proxy/bgmCache.ts';

let connection: Promise<DatabaseSync> | undefined;

async function openDatabase() {
  const { DatabaseSync } = await import('node:sqlite');
  const file = process.env.BGM_CACHE_PATH || '.bgm-cache/queries.sqlite';
  mkdirSync(dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  try {
    db.exec('PRAGMA busy_timeout=3000; PRAGMA journal_mode=WAL;');
    db.exec(readFileSync('proxy/bgmCache.sql', 'utf8'));
    return db;
  } catch (error) {
    db.close();
    throw error;
  }
}

function database() {
  connection ??= openDatabase().catch(error => {
    connection = undefined;
    throw error;
  });
  return connection;
}

export const sqliteStore: BgmStore = {
  async read(key) {
    const db = await database();
    return db.prepare(readSql).get(key) as CacheRow | undefined ?? null;
  },
  async write(key, row) {
    const db = await database();
    db.prepare(writeSql).run(key, row.body, row.fresh_until, row.discard_after);
    db.prepare(pruneSql).run(Date.now());
  },
};
