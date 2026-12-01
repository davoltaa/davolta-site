// Kamp işleri (idle): karakteri İSKELEYE (balık) gönder ya da "dertli takıl" (coin yok); mağara 2 Aralık'ta kaldırıldı; site sekmesi açık ve görünürken çalışır.
// Süreyi SUNUCU sayar: nabız (POST /nabiz, ~40 sn'de bir) geldikçe en fazla 60 sn eklenir; 2 dakikadan uzun boşluk sayılmaz
// (sekme gizli/kapalı = nabız yok = süre durur). Her 300 sn'de bir sunucu zar atar (crypto) → ganimet koleksiyona girer.
// Coin azdır: ganimet sadece NPC'ye satılınca coin olur, günlük satış tavanı var. Yayın izlemek her zaman daha kârlı kalır.
//   GET  /is              (giriş) → durum, envanter, tablo, bugünkü satış hakkı
//   POST /is  {tur}       (giriş) → "balik" | "dertli" | null (izleme alanı / kamp)
//   POST /sat {esya, adet}(giriş) → NPC'ye sat (adet sayı ya da "hepsi"); günlük tavanı aşmaz
//   GET  /koleksiyon?u=ad (herkes) → {balik:{id:toplam}, maden:{...}} profil için (60 sn önbellek)
//   /aktifler içinde "akis": son 3 dakikadaki ganimetler [{ad, tur, id, nadir, t}] (kampta başkalarınınki buradan)
//   isNabiz(env, uid, ad, now) → nabızdan çağrılır: süre ekler, gerekiyorsa zar atar, çıkan ganimeti döndürür
import { coinYaz } from "./ekonomi.js";

export const IS = {
  dilim: 300,          // sn: her 5 dakikada bir zar
  krediMax: 60,        // sn: bir nabız en fazla bu kadar süre ekler
  bosluk: 120,         // sn: daha uzun boşluk (sekme gizli/kapalı) sayılmaz
  satisTavan: 100,     // coin: günde NPC'ye satıştan en fazla
};
// Ganimet tabloları (eşya id'leri ve nadirlik piksel oturumunun ganimet.js'i ile aynı, ikonlar oradan).
// agirlik toplamı 1000 (oranlar ganimet.js'e yakın). deger = NPC satış fiyatı (coin). nadir: 0 sıradan, 1 nadir, 2 çok nadir, 3 efsanevi.
// Beklenen değer: balık ~1,9 coin/zar (saatte ~22), maden ~1,8 (saatte ~22) → sitede yayın izleme (saatte 30) her zaman önde.
export const GANIMET = {
  balik: [
    { id: "hamsi", ad: "Hamsi", en: "Anchovy", agirlik: 309, deger: 1, nadir: 0 },
    { id: "istavrit", ad: "İstavrit", en: "Horse mackerel", agirlik: 260, deger: 1, nadir: 0 },
    { id: "uskumru", ad: "Uskumru", en: "Mackerel", agirlik: 200, deger: 1, nadir: 0 },
    { id: "levrek", ad: "Levrek", en: "Sea bass", agirlik: 120, deger: 2, nadir: 0 },
    { id: "cupra", ad: "Çipura", en: "Sea bream", agirlik: 70, deger: 4, nadir: 1 },
    { id: "altin_balik", ad: "Altın balık", en: "Goldfish", agirlik: 35, deger: 10, nadir: 2 },
    { id: "neon_balik", ad: "Efsane neon balık", en: "Legendary neon fish", agirlik: 6, deger: 40, nadir: 3 },
  ],
  maden: [
    { id: "komur", ad: "Kömür", en: "Coal", agirlik: 458, deger: 1, nadir: 0 },
    { id: "demir", ad: "Demir", en: "Iron", agirlik: 300, deger: 1, nadir: 0 },
    { id: "gumus", ad: "Gümüş", en: "Silver", agirlik: 160, deger: 2, nadir: 1 },
    { id: "altin", ad: "Altın", en: "Gold", agirlik: 70, deger: 6, nadir: 2 },
    { id: "elmas", ad: "Elmas", en: "Diamond", agirlik: 12, deger: 25, nadir: 3 },
  ],
};
const TURLER = Object.keys(GANIMET);   // ganimet tabloları (satış ve koleksiyon için; maden eşyaları satılabilir kalır)
// Seçilebilir durumlar (kullanıcı kararı 2 Aralık: mağara kaldırıldı). "dertli" = denize bakıp sigara: coin/ganimet yok, yayında izleme de kazanmaz.
export const SECILEBILIR = ["balik", "dertli"];
const GANIMETLI = ["balik"];
const BUL = (esya) => { const [t, i] = String(esya).split(":"); return (GANIMET[t] || []).find((x) => x.id === i) || null; };
const trGun = (ms) => new Date(ms + 3 * 3600e3).toISOString().slice(0, 10);

// Sunucu zarı: crypto ile 0..999, ağırlığa göre seç (istemci sonucu etkileyemez)
export function zarAt(tur, rnd) {
  const r = rnd != null ? rnd : crypto.getRandomValues(new Uint32Array(1))[0] % 1000;
  let t = 0;
  for (const x of GANIMET[tur]) { t += x.agirlik; if (r < t) return x; }
  return GANIMET[tur][0];
}

// Nabızdan: süre ekle, dilim dolduysa zar at. Paralel sekme/çift istek: "son" üzerinden iyimser kilit, yalnız biri yazar.
export async function isNabiz(env, uid, ad, now) {
  const d = await env.DB.prepare("SELECT tur, birikim, son, zar FROM is_durum WHERE uid=?").bind(uid).first();
  if (!d || !d.tur) return null;
  if (!GANIMETLI.includes(d.tur)) return { tur: d.tur, birikim: 0, dilim: IS.dilim, ganimet: [] };   // dertli vb.: süre sayılmaz
  const gecen = (now - (d.son || 0)) / 1000;
  const kredi = d.son && gecen > 0 && gecen <= IS.bosluk ? Math.min(IS.krediMax, Math.floor(gecen)) : 0;
  let birikim = d.birikim + kredi, zar = 0;
  while (birikim >= IS.dilim) { birikim -= IS.dilim; zar++; }
  const r = await env.DB.prepare("UPDATE is_durum SET son=?, birikim=?, zar=zar+?, ad_lc=? WHERE uid=? AND son=? AND tur=?")
    .bind(now, birikim, zar, ad.toLowerCase(), uid, d.son, d.tur).run();
  if (!r.meta || !r.meta.changes) return { tur: d.tur, birikim: d.birikim, dilim: IS.dilim, ganimet: [] };   // başka istek kazandı
  const ganimet = [];
  for (let i = 0; i < zar; i++) {
    const x = zarAt(d.tur), esya = d.tur + ":" + x.id;
    await env.DB.prepare(`INSERT INTO koleksiyon(uid, ad_lc, esya, adet, toplam, ilk) VALUES (?,?,?,1,1,?)
      ON CONFLICT(uid, esya) DO UPDATE SET adet=adet+1, toplam=toplam+1, ad_lc=excluded.ad_lc`).bind(uid, ad.toLowerCase(), esya, new Date(now).toISOString()).run();
    ganimet.push({ tur: d.tur, id: x.id, esya, ad: x.ad, en: x.en, nadir: x.nadir, deger: x.deger });
    // Herkese açık "son ganimetler" akışı (kampta başkalarının ne tuttuğu sadece buradan gösterilir)
    await env.DB.prepare("INSERT INTO ganimet_akis(t, ad, tur, esya, nadir) VALUES (?,?,?,?,?)").bind(now + i, ad, d.tur, x.id, x.nadir).run();
  }
  if (ganimet.length) {
    await caches.default.delete(new Request("https://cache.davolta/koleksiyon/" + ad.toLowerCase()));
    if ((now / 1000 | 0) % 50 === 0) await env.DB.prepare("DELETE FROM ganimet_akis WHERE t < ?").bind(now - 86400e3).run();   // ara sıra temizlik
  }
  return { tur: d.tur, birikim, dilim: IS.dilim, ganimet };
}

const json = (d, cors, s = 200, cache = "no-store") => new Response(JSON.stringify(d), { status: s, headers: { "Content-Type": "application/json", "Cache-Control": cache, ...cors } });

export async function idle(req, env, url, { verify, cors, okOrigin, secret }) {
  const c = cors(req), p = url.pathname, m = req.method;
  if (p === "/koleksiyon" && m === "GET") {
    const ad = String(url.searchParams.get("u") || "").trim().toLowerCase().slice(0, 40);
    if (!/^[a-z0-9_]{1,40}$/.test(ad)) return json({ ok: false }, c, 400);
    const key = new Request("https://cache.davolta/koleksiyon/" + ad), hit = await caches.default.match(key);
    if (hit) return new Response(hit.body, { headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=60", ...c } });
    const rows = (await env.DB.prepare("SELECT esya, toplam FROM koleksiyon WHERE ad_lc=?").bind(ad).all()).results || [];
    const o = { ok: true, balik: {}, maden: {}, tablo: Object.fromEntries(TURLER.map((t) => [t, GANIMET[t].map(({ id, ad, en, nadir }) => ({ id, ad, en, nadir }))])) };
    rows.forEach((r) => { const [t, i] = r.esya.split(":"); if (o[t]) o[t][i] = (o[t][i] || 0) + r.toplam; });
    const res = new Response(JSON.stringify(o), { headers: { "Content-Type": "application/json", "Cache-Control": "max-age=60" } });
    await caches.default.put(key, res.clone());
    return new Response(res.body, { headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=60", ...c } });
  }
  const s = await verify((req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, ""), secret);
  if (!s || !s.id) return json({ ok: false, err: "giris" }, c, 401);
  const uid = String(s.id), ad = String(s.n).toLowerCase(), now = Date.now(), bugun = trGun(now);
  const durum = async () => {
    const d = (await env.DB.prepare("SELECT tur, birikim, gun, satis FROM is_durum WHERE uid=?").bind(uid).first()) || { tur: null, birikim: 0, gun: null, satis: 0 };
    const env_ = (await env.DB.prepare("SELECT esya, adet, toplam FROM koleksiyon WHERE uid=? ORDER BY esya").bind(uid).all()).results || [];
    return { ok: true, tur: d.tur, birikim: d.birikim, dilim: IS.dilim, satis_kalan: IS.satisTavan - (d.gun === bugun ? d.satis : 0), tavan: IS.satisTavan, envanter: env_, tablo: GANIMET };
  };
  if (p === "/is" && m === "GET") return json(await durum(), c);
  if (!okOrigin(req.headers.get("Origin"))) return json({ ok: false }, c, 403);
  let b = {}; try { b = JSON.parse((await req.text()).slice(0, 500) || "{}"); } catch { return json({ ok: false, err: "bicim" }, c, 400); }

  if (p === "/is" && m === "POST") {
    const tur = b.tur == null ? null : String(b.tur);
    if (tur !== null && !SECILEBILIR.includes(tur)) return json({ ok: false, err: "tur" }, c, 400);
    // İş değişince birikim sıfırlanır; süre bir SONRAKİ nabızdan itibaren sayılır
    await env.DB.prepare(`INSERT INTO is_durum(uid, ad_lc, tur, birikim, son, zar, gun, satis) VALUES (?,?,?,0,?,0,?,0)
      ON CONFLICT(uid) DO UPDATE SET ad_lc=excluded.ad_lc, tur=excluded.tur, birikim=CASE WHEN is_durum.tur IS excluded.tur THEN is_durum.birikim ELSE 0 END, son=excluded.son`).bind(uid, ad, tur, now, bugun).run();
    await caches.default.delete(new Request("https://cache.davolta/aktifler"));
    return json(await durum(), c);
  }
  if (p === "/sat" && m === "POST") {
    const x = BUL(b.esya); if (!x) return json({ ok: false, err: "esya" }, c, 400);
    const esya = String(b.esya), sahip = (await env.DB.prepare("SELECT adet FROM koleksiyon WHERE uid=? AND esya=?").bind(uid, esya).first("adet")) || 0;
    let n = b.adet === "hepsi" ? sahip : Math.floor(+b.adet || 0);
    if (n <= 0 || n > sahip) return json({ ok: false, err: "adet" }, c, 400);
    // Günlük tavan (TR günü). Değeri 0 olan (eski bot) satılır ama coin vermez.
    await env.DB.prepare("INSERT OR IGNORE INTO is_durum(uid, ad_lc, tur, birikim, son, zar, gun, satis) VALUES (?,?,NULL,0,0,0,?,0)").bind(uid, ad, bugun).run();
    const d = await env.DB.prepare("SELECT gun, satis FROM is_durum WHERE uid=?").bind(uid).first();
    const satildi = d.gun === bugun ? d.satis : 0, kalan = IS.satisTavan - satildi;
    if (x.deger > 0) { n = Math.min(n, Math.floor(kalan / x.deger)); if (n <= 0) return json({ ok: false, err: "tavan", satis_kalan: kalan }, c, 409); }
    const coin = n * x.deger;
    // Önce sahiplik (adet yeterliyse düş), sonra tavan (koşullu); biri tutmazsa geri al
    const a = await env.DB.prepare("UPDATE koleksiyon SET adet=adet-? WHERE uid=? AND esya=? AND adet>=?").bind(n, uid, esya, n).run();
    if (!a.meta || !a.meta.changes) return json({ ok: false, err: "adet" }, c, 409);
    const t = await env.DB.prepare("UPDATE is_durum SET gun=?, satis=? WHERE uid=? AND gun IS ? AND satis=?").bind(bugun, satildi + coin, uid, d.gun, d.satis).run();
    if (!t.meta || !t.meta.changes) { await env.DB.prepare("UPDATE koleksiyon SET adet=adet+? WHERE uid=? AND esya=?").bind(n, uid, esya).run(); return json({ ok: false, err: "tekrar" }, c, 409); }
    if (coin > 0) await coinYaz(env, s.n, coin, "sat", `sat:${uid}:${now}:${crypto.getRandomValues(new Uint32Array(1))[0]}`);
    return json({ ...(await durum()), satilan: n, coin }, c);
  }
  return json({ ok: false }, c, 404);
}
