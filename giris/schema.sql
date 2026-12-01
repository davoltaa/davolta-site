-- Oylama veritabanı (Cloudflare D1). KV yerine: anında tutarlı, oy sayıları SQL ile.
CREATE TABLE IF NOT EXISTS oyun (
  id TEXT PRIMARY KEY,          -- kısa rastgele kimlik
  kid INTEGER UNIQUE,           -- Kick kategori ID'si (seçiciden gelir)
  ad TEXT NOT NULL,             -- Kick'teki oyun adı
  img TEXT,                     -- Kick kapak görseli (https://*.kick.com)
  by TEXT NOT NULL,             -- öneren (Kick adı)
  by_id TEXT,                   -- öneren Kick ID
  at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS goy (     -- oyun oyu: kişi başı tek
  uid TEXT PRIMARY KEY,              -- Kick kullanıcı ID'si (yoksa küçük harf ad)
  oyun TEXT NOT NULL REFERENCES oyun(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS kot (     -- ayın klibi oyu: kişi başı ayda tek
  ay TEXT NOT NULL, uid TEXT NOT NULL, klip TEXT NOT NULL,
  PRIMARY KEY (ay, uid)
);
CREATE TABLE IF NOT EXISTS lim (uid TEXT PRIMARY KEY, until INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS goy_oyun ON goy(oyun);
CREATE INDEX IF NOT EXISTS kot_ay ON kot(ay, klip);
