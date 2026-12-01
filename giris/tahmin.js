// Pikselli oyun tahmini (davoltamedia.com/tahmin.html) — günlük, herkese aynı oyun (TR 00:00'da değişir).
// Cevap istemcide yok: günün oyunu ve görsel dosya adları (rastgele token) sadece D1'de (tahmin_gun).
// Görseller sitede img/tahmin/<token>.png: seviye 0..5 giderek netleşen küçük kareler, 6 = tam görsel (sadece oyun bitince verilir).
//   GET  /tahmin/bugun   → { no, gun, max, gorsel, kalan_sn, dun } (+ giriş varsa sunucudaki durum)
//   POST /tahmin/dene    → { oyun:id } (+ girişsiz: onceki:[id..]) → durum; giriş varsa bilince DavCoin
//   GET  /tahmin/tablo   → günlük / aylık / seri tabloları (60 sn önbellek)
import { coinYaz } from "./ekonomi.js";

const MAX = 6;
export const TAHMIN_ODUL = [30, 25, 20, 15, 10, 5];   // 1.–6. tahminde bilene (günlük giriş 5–15 ile aynı ölçek)
const IP_SINIR = 30;                                // girişsiz: IP başına günde en fazla 30 farklı tahmin (kaba kuvvete karşı)
const BAS = "2026-12-01";                           // #1
const trGun = (ms) => new Date(ms + 3 * 3600e3).toISOString().slice(0, 10);
const noOf = (gun) => Math.round((Date.parse(gun) - Date.parse(BAS)) / 864e5) + 1;
const img = (tok) => "img/tahmin/" + tok;   // tok uzantısıyla birlikte (ör. "9f…c2.png", tam görsel ".webp")
const json = (d, c, s = 200, cache = "no-store") => new Response(JSON.stringify(d), { status: s, headers: { "Content-Type": "application/json", "Cache-Control": cache, ...c } });
const TABLO_KEY = () => new Request("https://cache.davolta/tahmin-tablo");

async function gunAl(env, gun) {
  const r = await env.DB.prepare("SELECT no, oyun, ad, tok FROM tahmin_gun WHERE gun=?").bind(gun).first();
  return r ? { ...r, tok: JSON.parse(r.tok) } : null;
}
async function ipKey(ip, gun) {
  const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("tahmin|" + gun + "|" + ip));
  return [...new Uint8Array(h).slice(0, 10)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
const seriOku = async (env, uid, bugun, dun) => {
  const r = await env.DB.prepare("SELECT son_gun, seri, en_uzun FROM tahmin_seri WHERE uid=?").bind(uid).first();
  if (!r) return { seri: 0, en_uzun: 0 };
  return { seri: r.son_gun === bugun || r.son_gun === dun ? r.seri : 0, en_uzun: r.en_uzun };
};

// Bir tahmin listesinin durumu (sunucu cevabı bilir; istemciye sadece sonuçlar ve açılan seviye görseli gider)
function durum(g, liste, adlar) {
  const sonuc = liste.map((id) => id === g.oyun);
  const bildi = sonuc.includes(true), bitti = bildi || liste.length >= MAX;
  const yanlis = sonuc.filter((x) => !x).length;
  const d = { tahminler: liste.map((id, i) => ({ id, dogru: sonuc[i], ad: adlar ? adlar[id] : undefined })), bitti, bildi, seviye: Math.min(yanlis, MAX - 1) };
  d.gorsel = img(g.tok[bitti ? MAX : d.seviye]);
  if (bitti) d.cevap = { id: g.oyun, ad: g.ad };
  return d;
}

export async function tahmin(req, env, url, { verify, cors, okOrigin, ip }) {
  const c = cors(req), p = url.pathname, now = Date.now();
  const bugun = trGun(now), dun = trGun(now - 864e5);
  const kalan = Math.max(0, Math.ceil((Date.parse(bugun) + 864e5 - 3 * 3600e3 - now) / 1000));
  const tok = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  const s = tok ? await verify(tok) : null;

  if (p === "/tahmin/tablo" && req.method === "GET") {
    const hit = await caches.default.match(TABLO_KEY());
    if (hit) return new Response(hit.body, { headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=30", ...c } });
    const ay = bugun.slice(0, 7);
    const gunL = (await env.DB.prepare("SELECT ad, deneme, at FROM tahmin_oyun WHERE gun=? AND bildi=1 ORDER BY deneme ASC, at ASC LIMIT 50").bind(bugun).all()).results || [];
    const ayL = (await env.DB.prepare("SELECT MAX(ad) AS ad, SUM(puan) AS puan, SUM(bildi) AS bildi, COUNT(*) AS oyun FROM tahmin_oyun WHERE gun >= ? AND gun <= ? AND bitti=1 GROUP BY uid ORDER BY puan DESC, bildi DESC LIMIT 50").bind(ay + "-01", ay + "-31").all()).results || [];
    const seriL = (await env.DB.prepare("SELECT ad, seri, en_uzun FROM tahmin_seri WHERE son_gun IN (?,?) AND seri > 0 ORDER BY seri DESC, en_uzun DESC LIMIT 20").bind(bugun, dun).all()).results || [];
    const body = JSON.stringify({ gun: bugun, no: noOf(bugun), ay, gunluk: gunL, aylik: ayL, seri: seriL, odul: TAHMIN_ODUL });
    await caches.default.put(TABLO_KEY(), new Response(body, { headers: { "Content-Type": "application/json", "Cache-Control": "max-age=60" } }));
    return new Response(body, { headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=30", ...c } });
  }

  const g = await gunAl(env, bugun);
  if (!g) return json({ ok: false, err: "yok" }, c, 503);

  if (p === "/tahmin/bugun" && req.method === "GET") {
    const dg = await gunAl(env, dun);
    const out = { ok: true, no: g.no, gun: bugun, max: MAX, gorsel: img(g.tok[0]), kalan_sn: kalan, odul: TAHMIN_ODUL, dun: dg ? { no: dg.no, ad: dg.ad } : null, giris: !!s };
    if (s && s.id) {
      const r = await env.DB.prepare("SELECT tahmin, puan FROM tahmin_oyun WHERE gun=? AND uid=?").bind(bugun, String(s.id)).first();
      if (r) Object.assign(out, durum(g, JSON.parse(r.tahmin)), { puan: r.puan });
      Object.assign(out, await seriOku(env, String(s.id), bugun, dun));
    }
    return json(out, c);
  }

  if (p === "/tahmin/dene" && req.method === "POST") {
    if (!okOrigin(req.headers.get("Origin"))) return json({ ok: false }, c, 403);
    const b = await req.json().catch(() => ({}));
    const id = parseInt(b.oyun, 10);
    if (!Number.isFinite(id) || id <= 0) return json({ ok: false, err: "sec" }, c, 400);
    // Sadece listedeki oyunlar tahmin edilebilir (takvimdekiler + tahmin_ek: cevap olmayan ama seçilebilen oyunlar)
    if (!(await env.DB.prepare("SELECT 1 FROM tahmin_gun WHERE oyun=? UNION ALL SELECT 1 FROM tahmin_ek WHERE oyun=? LIMIT 1").bind(id, id).first())) return json({ ok: false, err: "sec" }, c, 400);

    // Girişsiz: durum istemcide; sunucu sadece değerlendirir (IP başına günlük sınır)
    if (!s || !s.id) {
      let onceki = Array.isArray(b.onceki) ? b.onceki.map((x) => parseInt(x, 10)).filter((x) => Number.isFinite(x) && x > 0) : [];
      onceki = [...new Set(onceki)].slice(0, MAX - 1);
      if (onceki.includes(g.oyun)) return json({ ok: true, ...durum(g, onceki) }, c);
      const ipk = await ipKey(ip(req), bugun);
      const row = await env.DB.prepare("SELECT tahmin FROM tahmin_ip WHERE gun=? AND ipk=?").bind(bugun, ipk).first("tahmin");
      const set = new Set(row ? JSON.parse(row) : []);
      if (!set.has(id)) {
        if (set.size >= IP_SINIR) return json({ ok: false, err: "sinir" }, c, 429);
        set.add(id);
        await env.DB.prepare("INSERT INTO tahmin_ip(gun, ipk, tahmin) VALUES (?,?,?) ON CONFLICT(gun, ipk) DO UPDATE SET tahmin=excluded.tahmin").bind(bugun, ipk, JSON.stringify([...set])).run();
      }
      const liste = onceki.includes(id) ? onceki : [...onceki, id];
      return json({ ok: true, ...durum(g, liste) }, c);
    }

    // Girişli: durum sunucuda (cihazlar arası aynı), tahminler tek tek eklenir
    const uid = String(s.id), ad = String(s.n);
    const r = await env.DB.prepare("SELECT tahmin, bitti, puan FROM tahmin_oyun WHERE gun=? AND uid=?").bind(bugun, uid).first();
    const eski = r ? JSON.parse(r.tahmin) : [];
    if ((r && r.bitti) || eski.includes(id)) return json({ ok: true, ...durum(g, eski), puan: r ? r.puan : 0, ...(await seriOku(env, uid, bugun, dun)) }, c);
    const liste = [...eski, id], d = durum(g, liste);
    const puan = d.bildi ? TAHMIN_ODUL[liste.length - 1] : 0, at = new Date().toISOString();
    const yaz = r
      ? env.DB.prepare("UPDATE tahmin_oyun SET tahmin=?, bitti=?, bildi=?, deneme=?, puan=?, at=?, ad=? WHERE gun=? AND uid=? AND tahmin=?").bind(JSON.stringify(liste), +d.bitti, +d.bildi, liste.length, puan, at, ad, bugun, uid, r.tahmin)
      : env.DB.prepare("INSERT OR IGNORE INTO tahmin_oyun(gun, uid, ad, tahmin, bitti, bildi, deneme, puan, at) VALUES (?,?,?,?,?,?,?,?,?)").bind(bugun, uid, ad, JSON.stringify(liste), +d.bitti, +d.bildi, liste.length, puan, at);
    const sonuc = await yaz.run();
    if (!sonuc.meta || !sonuc.meta.changes) return json({ ok: false, err: "tekrar" }, c, 409);   // aynı anda iki istek: istemci yeniden yükler
    let coin = 0;
    if (d.bitti) {
      if (d.bildi && await coinYaz(env, ad, puan, "tahmin", `tahmin:${bugun}:${uid}`)) coin = puan;
      const sr = await env.DB.prepare("SELECT son_gun, seri, en_uzun FROM tahmin_seri WHERE uid=?").bind(uid).first();
      const seri = d.bildi ? (sr && sr.son_gun === dun && sr.seri > 0 ? sr.seri + 1 : 1) : 0;
      const enUzun = Math.max(seri, (sr && sr.en_uzun) || 0);
      await env.DB.prepare("INSERT INTO tahmin_seri(uid, ad, son_gun, seri, en_uzun) VALUES (?,?,?,?,?) ON CONFLICT(uid) DO UPDATE SET ad=excluded.ad, son_gun=excluded.son_gun, seri=excluded.seri, en_uzun=excluded.en_uzun").bind(uid, ad, bugun, seri, enUzun).run();
      await caches.default.delete(TABLO_KEY());
    }
    return json({ ok: true, ...d, puan, coin, ...(await seriOku(env, uid, bugun, dun)) }, c);
  }
  return json({ ok: false }, c, 404);
}
