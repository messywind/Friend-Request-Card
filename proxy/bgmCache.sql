CREATE TABLE IF NOT EXISTS bgm_cache (
  key TEXT PRIMARY KEY,
  body TEXT NOT NULL,
  fresh_until INTEGER NOT NULL,
  discard_after INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS bgm_cache_expiry ON bgm_cache(discard_after);
