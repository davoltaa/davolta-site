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
-- Yayın Odası karakterleri (Kick ID başına bir tane)
CREATE TABLE IF NOT EXISTS karakter (
  uid TEXT PRIMARY KEY,       -- Kick kullanıcı ID'si
  ad TEXT NOT NULL,           -- Kick adı (görünen)
  ad_lc TEXT NOT NULL,        -- küçük harf ad (sıralamada eşleşme)
  json TEXT NOT NULL,         -- doğrulanmış karakter (≤1 KB)
  at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS karakter_ad ON karakter(ad_lc);
CREATE INDEX IF NOT EXISTS karakter_at ON karakter(at);
-- Açılmış kilitli parçalar (DavCoin ile alınan / ödül olarak kazanılan). parca = "alan:id", ör. "sapka:kask"
CREATE TABLE IF NOT EXISTS acik (
  uid TEXT NOT NULL, parca TEXT NOT NULL, kaynak TEXT NOT NULL, at TEXT NOT NULL,
  PRIMARY KEY (uid, parca)
);
-- Sitede aktiflik (nabız) + yayın açıkken sitede izleme süresi (saniye, birikimli; DavCoin hesabı buradan okur)
CREATE TABLE IF NOT EXISTS aktif (uid TEXT PRIMARY KEY, ad TEXT NOT NULL, son INTEGER NOT NULL, izle_sn INTEGER NOT NULL DEFAULT 0);
CREATE INDEX IF NOT EXISTS aktif_son ON aktif(son);
-- DavCoin: cüzdan (Kick adı), hareket defteri (ref tekil → aynı kazanç iki kez yazılmaz), ekonomi durumu
CREATE TABLE IF NOT EXISTS cuzdan (ad_lc TEXT PRIMARY KEY, bakiye INTEGER NOT NULL DEFAULT 0, toplam INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS hareket (ref TEXT PRIMARY KEY, ad_lc TEXT NOT NULL, miktar INTEGER NOT NULL, sebep TEXT NOT NULL, at TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS hareket_ad ON hareket(ad_lc, at);
CREATE TABLE IF NOT EXISTS eko (anahtar TEXT PRIMARY KEY, deger TEXT);
-- Toplam izleme dakikası (2 Aralık sonrası; Kick sohbette aktif + sitede izleme). 20/50/100 saat ödülleri buradan.
CREATE TABLE IF NOT EXISTS izleme (ad_lc TEXT PRIMARY KEY, dk INTEGER NOT NULL DEFAULT 0);
-- Kick adına açılan parçalar (ödüller; kişi siteye hiç girmemiş olabilir, girince hesabında hazır bulur)
CREATE TABLE IF NOT EXISTS acik_ad (ad_lc TEXT NOT NULL, parca TEXT NOT NULL, kaynak TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (ad_lc, parca));

-- Günlük giriş ödülü: son alınan TR günü ve seri
CREATE TABLE IF NOT EXISTS gunluk (uid TEXT PRIMARY KEY, ad_lc TEXT NOT NULL, son_gun TEXT NOT NULL, seri INTEGER NOT NULL DEFAULT 0, en_uzun INTEGER NOT NULL DEFAULT 0, adim INTEGER NOT NULL DEFAULT 0);   -- adim: alınan toplam günlük ödül (takvim ilerlemesi, kaçırınca sıfırlanmaz)
CREATE INDEX IF NOT EXISTS gunluk_gun ON gunluk(son_gun);

-- Kamp işleri (balık/maden): durum (süre sunucuda), koleksiyon (adet = elde, toplam = şimdiye kadar çıkan)
CREATE TABLE IF NOT EXISTS is_durum (uid TEXT PRIMARY KEY, ad_lc TEXT NOT NULL, tur TEXT, birikim INTEGER NOT NULL DEFAULT 0, son INTEGER NOT NULL DEFAULT 0, zar INTEGER NOT NULL DEFAULT 0, gun TEXT, satis INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS koleksiyon (uid TEXT NOT NULL, ad_lc TEXT NOT NULL, esya TEXT NOT NULL, adet INTEGER NOT NULL DEFAULT 0, toplam INTEGER NOT NULL DEFAULT 0, ilk TEXT, PRIMARY KEY(uid, esya));
CREATE INDEX IF NOT EXISTS koleksiyon_ad ON koleksiyon(ad_lc);

-- Pikselli oyun tahmini: günün oyunu (cevap + görsel tokenları yalnızca burada; repoda yok)
CREATE TABLE IF NOT EXISTS tahmin_gun (gun TEXT PRIMARY KEY, no INTEGER NOT NULL, oyun INTEGER NOT NULL, ad TEXT NOT NULL, tok TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS tahmin_gun_oyun ON tahmin_gun(oyun);
-- Girişli oyuncuların günlük oyunu (tahmin = JSON id listesi)
CREATE TABLE IF NOT EXISTS tahmin_oyun (gun TEXT NOT NULL, uid TEXT NOT NULL, ad TEXT NOT NULL, tahmin TEXT NOT NULL, bitti INTEGER NOT NULL DEFAULT 0, bildi INTEGER NOT NULL DEFAULT 0, deneme INTEGER NOT NULL DEFAULT 0, puan INTEGER NOT NULL DEFAULT 0, at TEXT NOT NULL, PRIMARY KEY (gun, uid));
CREATE INDEX IF NOT EXISTS tahmin_oyun_gun ON tahmin_oyun(gun, bildi, deneme, at);
-- Ardışık bilme serisi
CREATE TABLE IF NOT EXISTS tahmin_seri (uid TEXT PRIMARY KEY, ad TEXT NOT NULL, son_gun TEXT NOT NULL, seri INTEGER NOT NULL DEFAULT 0, en_uzun INTEGER NOT NULL DEFAULT 0);
-- Girişsiz tahmin sınırı (IP'nin tuzlu özeti, ham IP tutulmaz)
CREATE TABLE IF NOT EXISTS tahmin_ip (gun TEXT NOT NULL, ipk TEXT NOT NULL, tahmin TEXT NOT NULL, PRIMARY KEY (gun, ipk));

-- Son ganimetler akışı (herkese açık, 1 gün tutulur): kampta başkalarının tuttuğu
CREATE TABLE IF NOT EXISTS ganimet_akis (t INTEGER NOT NULL, ad TEXT NOT NULL, tur TEXT NOT NULL, esya TEXT NOT NULL, nadir INTEGER NOT NULL DEFAULT 0);
CREATE INDEX IF NOT EXISTS ganimet_akis_t ON ganimet_akis(t);
-- Pikselli: listede seçilebilen ama cevap olmayan oyunlar (kapağı yazıdan arınamayanlar)
CREATE TABLE IF NOT EXISTS tahmin_ek (oyun INTEGER PRIMARY KEY, ad TEXT NOT NULL);

-- Canlı tahmin (DavCoin havuzu): soru ve yatırımlar (kişi başı tek seçenek)
CREATE TABLE IF NOT EXISTS soru (id INTEGER PRIMARY KEY AUTOINCREMENT, metin TEXT NOT NULL, secenekler TEXT NOT NULL, durum TEXT NOT NULL, kazanan INTEGER, acildi INTEGER, kilit_at INTEGER, bitti_at INTEGER);
CREATE TABLE IF NOT EXISTS soru_bahis (soru_id INTEGER NOT NULL, uid TEXT NOT NULL, ad_lc TEXT NOT NULL, secenek INTEGER NOT NULL, miktar INTEGER NOT NULL, at INTEGER, PRIMARY KEY(soru_id, uid));

-- Geri bildirim (site + kamp formu). ip_h: IP'nin tuzlu özeti (ham IP tutulmaz), saatlik sınır için
CREATE TABLE IF NOT EXISTS geribildirim (id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, konu TEXT NOT NULL, mesaj TEXT NOT NULL, sayfa TEXT, gen INTEGER, uid TEXT, ad TEXT, ip_h TEXT NOT NULL, okundu INTEGER NOT NULL DEFAULT 0);
CREATE INDEX IF NOT EXISTS geribildirim_at ON geribildirim(at);

-- Kamp olayları (Kick imzalı webhook'tan): takip/abone/hediye/ban/timeout/komut. 1 saat tutulur, /aktifler son 3 dk'yı verir
CREATE TABLE IF NOT EXISTS kamp_olay (id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER NOT NULL, tur TEXT NOT NULL, ad TEXT NOT NULL, ek TEXT);
CREATE INDEX IF NOT EXISTS kamp_olay_t ON kamp_olay(t);
-- Takipçi sırası: karakteri olmayan son 30 takipçi (karakter kaydedince silinir)
CREATE TABLE IF NOT EXISTS sira (uid TEXT PRIMARY KEY, ad TEXT NOT NULL, ad_lc TEXT NOT NULL, t INTEGER NOT NULL);
-- süresiz banlananlar: kamp sırasına bir daha eklenmez
CREATE TABLE IF NOT EXISTS kamp_ban (uid TEXT PRIMARY KEY, ad_lc TEXT NOT NULL, t INTEGER NOT NULL);
-- Kick webhook tekrar engeli (1 gün) ve chat komutu bekleme süresi
CREATE TABLE IF NOT EXISTS kick_mid (mid TEXT PRIMARY KEY, t INTEGER NOT NULL);
-- kick-oyun'un tünelsiz çektiği ham Kick olayları (10 dk / 500 satır). AUTOINCREMENT şart: numara geri sarmasın
CREATE TABLE IF NOT EXISTS kick_kuyruk (id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER NOT NULL, bas TEXT NOT NULL, govde TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS komut_son (uid TEXT PRIMARY KEY, t INTEGER NOT NULL);

-- Yayın kaydı (kapanış jeneriği): cron açar/kapatır; kişi başı mesaj ve aktif dakika; takip/abone/hediye/düello/çekiliş kayıtları
CREATE TABLE IF NOT EXISTS yayin (id INTEGER PRIMARY KEY AUTOINCREMENT, bas INTEGER NOT NULL, bit INTEGER, son_canli INTEGER NOT NULL, zirve INTEGER NOT NULL DEFAULT 0, baslik TEXT);
CREATE TABLE IF NOT EXISTS yayin_kisi (yayin_id INTEGER NOT NULL, ad_lc TEXT NOT NULL, ad TEXT NOT NULL, mesaj INTEGER NOT NULL DEFAULT 0, dk INTEGER NOT NULL DEFAULT 0, son_dk INTEGER NOT NULL DEFAULT 0, ara_bas INTEGER, ara_son INTEGER, PRIMARY KEY(yayin_id, ad_lc));
CREATE TABLE IF NOT EXISTS yayin_kayit (yayin_id INTEGER NOT NULL, t INTEGER NOT NULL, tur TEXT NOT NULL, ad TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 1, ek TEXT);
CREATE INDEX IF NOT EXISTS yayin_kayit_y ON yayin_kayit(yayin_id);
-- Düello (chat !düello / !kabul) ve çekiliş
CREATE TABLE IF NOT EXISTS duello (id INTEGER PRIMARY KEY AUTOINCREMENT, a_uid TEXT NOT NULL, a_ad TEXT NOT NULL, r_uid TEXT NOT NULL, r_ad TEXT NOT NULL, bahis INTEGER NOT NULL DEFAULT 0, durum TEXT NOT NULL, at INTEGER NOT NULL, gun TEXT NOT NULL, kazanan TEXT, vurus TEXT);
CREATE INDEX IF NOT EXISTS duello_r ON duello(r_uid, durum);
CREATE TABLE IF NOT EXISTS cekilis (id INTEGER PRIMARY KEY AUTOINCREMENT, odul TEXT NOT NULL, durum TEXT NOT NULL, bas INTEGER NOT NULL, bit INTEGER NOT NULL, ek INTEGER NOT NULL DEFAULT 0, fiyat INTEGER NOT NULL DEFAULT 50, maxb INTEGER NOT NULL DEFAULT 5, kazanan TEXT, kazanan_ad TEXT, bitti_at INTEGER);
CREATE TABLE IF NOT EXISTS cekilis_bilet (cekilis_id INTEGER NOT NULL, uid TEXT NOT NULL, ad TEXT NOT NULL, ad_lc TEXT NOT NULL, bilet INTEGER NOT NULL DEFAULT 1, PRIMARY KEY(cekilis_id, uid));

-- Kick sadakat ödülleri: bizim kurduğumuz ödüllerin Kick kimlikleri ve kullanımlar (tekrar engeli + günlük sınır)
CREATE TABLE IF NOT EXISTS odul (kod TEXT PRIMARY KEY, kick_id TEXT NOT NULL, cost INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS odul_kullanim (id TEXT PRIMARY KEY, kod TEXT NOT NULL, uid TEXT, ad TEXT NOT NULL, t INTEGER NOT NULL, durum TEXT NOT NULL, gun TEXT);
-- Ziyaret sayacı (giris/ziyaret.js): ham IP/tarayıcı yok, vid = günlük tuzlu özet
CREATE TABLE IF NOT EXISTS ziyaret_canli (vid TEXT PRIMARY KEY, sayfa TEXT NOT NULL, giris INTEGER NOT NULL DEFAULT 0, t INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS ziyaret_canli_t ON ziyaret_canli(t);
CREATE TABLE IF NOT EXISTS ziyaret_gun (gun TEXT NOT NULL, vid TEXT NOT NULL, PRIMARY KEY (gun, vid));
CREATE TABLE IF NOT EXISTS ziyaret_say (gun TEXT NOT NULL, saat INTEGER NOT NULL, sayfa TEXT NOT NULL, kaynak TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (gun, saat, sayfa, kaynak));

-- Bayrak Bilmece sıralaması (2026-12-04): kişi başı her mod+zorluk için en iyi puan; bayrak_oyun = kullanılmış jetonlar (bir kez)
CREATE TABLE IF NOT EXISTS bayrak_skor (uid TEXT NOT NULL, mod TEXT NOT NULL, zor TEXT NOT NULL, ad TEXT NOT NULL, puan INTEGER NOT NULL, dogru INTEGER NOT NULL, seri INTEGER NOT NULL, at INTEGER NOT NULL, PRIMARY KEY(uid, mod, zor));
CREATE INDEX IF NOT EXISTS bayrak_skor_sira ON bayrak_skor(mod, zor, puan DESC);
CREATE TABLE IF NOT EXISTS bayrak_oyun (jid TEXT PRIMARY KEY, t INTEGER NOT NULL);

-- Bilek güreşi (2026-12-05): online maç galibiyetleri (bota karşı sayılmaz)
CREATE TABLE IF NOT EXISTS bilek_skor (uid TEXT PRIMARY KEY, ad TEXT NOT NULL, gal INTEGER NOT NULL DEFAULT 0, mag INTEGER NOT NULL DEFAULT 0, muk INTEGER NOT NULL DEFAULT 0, at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS bilek_skor_sira ON bilek_skor(gal DESC);
-- Davolta Bot (bot.js)
CREATE TABLE IF NOT EXISTS bot_ayar (k TEXT PRIMARY KEY, v TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS bot_komut (ad TEXT PRIMARY KEY, yanit TEXT NOT NULL, seviye TEXT NOT NULL DEFAULT 'herkes', bekleme INTEGER NOT NULL DEFAULT 5, kullanim INTEGER NOT NULL DEFAULT 0, son INTEGER NOT NULL DEFAULT 0, aktif INTEGER NOT NULL DEFAULT 1);
CREATE TABLE IF NOT EXISTS bot_zaman (id INTEGER PRIMARY KEY AUTOINCREMENT, mesaj TEXT NOT NULL, dk INTEGER NOT NULL, min_mesaj INTEGER NOT NULL DEFAULT 5, aktif INTEGER NOT NULL DEFAULT 1, son_t INTEGER NOT NULL DEFAULT 0, son_mesaj INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS bot_sarki (id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER NOT NULL, ad TEXT NOT NULL, video TEXT NOT NULL, baslik TEXT NOT NULL, durum TEXT NOT NULL DEFAULT 'sira');
CREATE INDEX IF NOT EXISTS bot_sarki_durum ON bot_sarki(durum, id);
CREATE TABLE IF NOT EXISTS bot_sayac (k TEXT PRIMARY KEY, v INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS bot_log (id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER NOT NULL, tur TEXT NOT NULL, metin TEXT NOT NULL);
-- Discord bağlama + Kick abonesine otomatik rol (giris/discord.js)
CREATE TABLE IF NOT EXISTS discord_bag (kick_id TEXT PRIMARY KEY, kick_ad TEXT NOT NULL, kick_ad_lc TEXT NOT NULL, discord_id TEXT NOT NULL UNIQUE, discord_ad TEXT NOT NULL DEFAULT '', rol INTEGER NOT NULL DEFAULT 0, t INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS discord_bag_ad ON discord_bag(kick_ad_lc);
-- uid = Kick kullanıcı no ya da elle eklenenler için "ad:kullaniciadi"; bitis = ms
CREATE TABLE IF NOT EXISTS kick_abone (uid TEXT PRIMARY KEY, ad TEXT NOT NULL, bitis INTEGER NOT NULL, t INTEGER NOT NULL);
