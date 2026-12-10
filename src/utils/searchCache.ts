// Each subscriber can cancel independently. Abort the network request when the last one leaves.
const cache = new Map<string, { value: unknown; expires: number }>();
type Pending = { controller: AbortController; users: number; promise: Promise<unknown> };
const pending = new Map<string, Pending>();

export function cachedSearch<O extends { signal?: AbortSignal }, T>(
  name: string, search: (keyword: string, options?: O) => Promise<T>,
) {
  function keyFor(keyword: string, options?: O) {
    return JSON.stringify([name, keyword.trim(), Object.entries(options ?? {}).filter(([k]) => k !== 'signal').sort()]);
  }
  async function run(keyword: string, options?: O): Promise<T> {
    const signal = options?.signal;
    signal?.throwIfAborted();
    const key = keyFor(keyword, options);
    const hit = cache.get(key);
    cache.delete(key);
    if (hit && hit.expires > Date.now()) {
      cache.set(key, hit);
      return hit.value as T;
    }
    let job = pending.get(key);
    if (!job || job.controller.signal.aborted) {
      const controller = new AbortController();
      const promise = search(keyword.trim(), { ...options, signal: controller.signal } as O).then(value => {
        if (!controller.signal.aborted) {
          cache.set(key, { value, expires: Date.now() + 600_000 });
          if (cache.size > 100) cache.delete(cache.keys().next().value!);
        }
        return value;
      }).finally(() => {
        if (pending.get(key)?.controller === controller) pending.delete(key);
      });
      job = { controller, promise, users: 0 };
      pending.set(key, job);
    }
    const shared = job;
    shared.users++;
    return new Promise<T>((resolve, reject) => {
      const cancel = () => {
        if (--shared.users === 0) shared.controller.abort();
        reject(new DOMException('Cancelled', 'AbortError'));
      };
      signal?.addEventListener('abort', cancel, { once: true });
      shared.promise.then(value => resolve(value as T), reject).finally(() => signal?.removeEventListener('abort', cancel));
    });
  }
  run.has = (keyword: string, options?: O) => (cache.get(keyFor(keyword, options))?.expires ?? 0) > Date.now();
  return run;
}
