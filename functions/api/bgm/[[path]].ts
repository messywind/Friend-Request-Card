import { proxyRequest } from '../../../proxy/handler';
import { pruneSql, readSql, writeSql, type BgmStore, type CacheRow } from '../../../proxy/bgmCache';

interface Statement {
  bind(...values: (string | number)[]): Statement;
  first<T>(): Promise<T | null>;
}
interface D1 {
  prepare(sql: string): Statement;
  batch(statements: Statement[]): Promise<unknown>;
}

function d1Store(db: D1): BgmStore {
  return {
    read: key => db.prepare(readSql).bind(key).first<CacheRow>(),
    async write(key, row) {
      await db.batch([
        db.prepare(pruneSql).bind(Date.now()),
        db.prepare(writeSql).bind(key, row.body, row.fresh_until, row.discard_after),
      ]);
    },
  };
}

export const onRequest = (context: Parameters<typeof proxyRequest>[1] & { env: { BGM_DB?: D1 } }) =>
  proxyRequest('api/bgm', {
    request: context.request, params: context.params, waitUntil: task => context.waitUntil(task),
    store: context.env.BGM_DB && d1Store(context.env.BGM_DB),
  });
