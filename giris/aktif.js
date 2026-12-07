// Sitede o an aktif olanlar ("nabız"). Giriş yapmış kullanıcının açık ve görünür sekmesi dakikada bir POST /nabiz atar.
//   POST /nabiz      (giriş) → son görülme zamanını yazar (D1 "aktif"); yayın açıkken izleme dakikası da birikir
//   GET  /aktifler   (herkes) → son 90 sn içinde nabzı gelen adlar (8 sn önbellek)
//   GET  /saat (herkes) → {t} sunucu saati · POST /ayril (sendBeacon, gövde=belge) → anında çık. Aynı kişi 30 sn'den sık yazamaz.
// Görünme gecikmesi: nabız 40 sn'de bir, pencere 90 sn; sayfa kapanınca /ayril ile anında çıkar. Liste 8 sn önbellekli.
const PENCERE = 90 * 1000;
import { isNabiz } from "./is.js";
import { kampAkis } from "./kamp_olay.js";
import { yayinKisi } from "./arena.js";

const json = (d, cors, s = 200, cache = "no-store") => new Response(JSON.stringify(d), { status: s, headers: { "Content-Type": "application/json", "Cache-Control": cache, ...cors } });

export async function aktif(req, env, url, { verify, cors, okOrigin, secret, canliDurum }) {
  const c = cors(req);
  // Ortak sahne saati: herkes aynı deterministik sahneyi görsün (istemci farkı hesaplar)
  if (url.pathname === "/saat") return json({ t: Date.now() }, { ...c, "Access-Control-Expose-Headers": "Date" });
  // Sayfadan ayrılış (navigator.sendBeacon; başlık eklenemediği için belge gövdede gelir)
  if (url.pathname === "/ayril" && req.method === "POST") {
    if (!okOrigin(req.headers.get("Origin"))) return json({ ok: false }, c, 403);
    const s = await verify(String(await req.text()).trim().slice(0, 4000), secret);
    if (s && s.id) { await env.DB.prepare("UPDATE aktif SET son = 0 WHERE uid=?").bind(String(s.id)).run(); await caches.default.delete(new Request("https://cache.davolta/aktifler")); }
    return json({ ok: true }, c);
  }
  if (url.pathname === "/aktifler" && req.method === "GET") {
    const key = new Request("https://cache.davolta/aktifler");
    const hit = await caches.default.match(key);
    if (hit) return new Response(hit.body, { headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=5", ...c } });
    const rows = (await env.DB.prepare("SELECT a.ad, i.tur FROM aktif a LEFT JOIN is_durum i ON i.uid = a.uid WHERE a.son > ?").bind(Date.now() - PENCERE).all()).results || [];
    // isler: kim iskelede (balik) / mağarada (maden); listede olmayan izleme alanında/kampta
    const isler = {}; rows.forEach((r) => { if (r.tur) isler[r.ad] = r.tur; });
    // Yayın açıkken bu yayında Kick chat'ine yazan ve kamp karakteri olan herkes de aktif (siteyi açmasa bile; yayın bitince düşer)
    try {
      const sohbet = (await env.DB.prepare("SELECT k.ad FROM yayin y JOIN yayin_kisi p ON p.yayin_id = y.id AND p.mesaj > 0 JOIN karakter k ON k.ad_lc = p.ad_lc WHERE y.bit IS NULL AND k.ad_lc NOT IN (SELECT ad_lc FROM kamp_ban) ORDER BY y.id DESC LIMIT 300").all()).results || [];
      const var_ = new Set(rows.map((r) => String(r.ad).toLowerCase()));
      sohbet.forEach((r) => { const k = String(r.ad).toLowerCase(); if (!var_.has(k)) { var_.add(k); rows.push({ ad: r.ad }); } });
    } catch (e) {}
    let akis = [];
    try { akis = ((await env.DB.prepare("SELECT t, ad, tur, esya, nadir FROM ganimet_akis WHERE t > ? AND LOWER(ad) NOT IN (SELECT ad_lc FROM kamp_ban) ORDER BY t DESC LIMIT 30").bind(Date.now() - 180000).all()).results || []).map((r) => ({ t: r.t, ad: r.ad, tur: r.tur, id: r.esya, nadir: r.nadir })); } catch (e) {}
    let kamp = { sira: [], olaylar: [] }; try { kamp = await kampAkis(env); } catch (e) {}
    const res = new Response(JSON.stringify({ items: rows.map((r) => r.ad), isler, akis, sira: kamp.sira, olaylar: kamp.olaylar }), { headers: { "Content-Type": "application/json", "Cache-Control": "max-age=8" } });
    await caches.default.put(key, res.clone());
    return new Response(res.body, { headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=5", ...c } });
  }
  if (url.pathname === "/nabiz" && req.method === "POST") {
    if (!okOrigin(req.headers.get("Origin"))) return json({ ok: false }, c, 403);
    const s = await verify((req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, ""), secret);
    if (!s || !s.id) return json({ ok: false, err: "giris" }, c, 401);
    const uid = String(s.id), now = Date.now();
    const onceki = await env.DB.prepare("SELECT son FROM aktif WHERE uid=?").bind(uid).first("son");
    if (onceki && now - onceki < 30000) return json({ ok: true, t: now }, c);   // çok sık: yazma
    // Yayın açıksa ve önceki nabız 3 dakikadan yakınsa aradaki süre "sitede izleme" sayılır (DavCoin için, en fazla 2 dk)
    let canli = false;
    try { const hit = await caches.default.match(new Request("https://cache.davolta/canli")); canli = hit ? !!(await hit.json()).live : !!(await canliDurum(env)).live; } catch {}
    // Kamp işi (balık/maden): süre ve zar sunucuda. Yayın açıkken işteki kişi "izleme" kazanmaz (izleme alanı en kârlı).
    let is = null; try { is = await isNabiz(env, uid, String(s.n), now); } catch (e) { console.log("is:", String(e)); }
    const izle = canli && !(is && is.tur) && onceki && now - onceki < 3 * 60 * 1000 ? Math.min(120, Math.round((now - onceki) / 1000)) : 0;
    await env.DB.prepare(`INSERT INTO aktif(uid, ad, son, izle_sn) VALUES (?,?,?,?)
      ON CONFLICT(uid) DO UPDATE SET ad=excluded.ad, son=excluded.son, izle_sn=aktif.izle_sn + excluded.izle_sn`).bind(uid, s.n, now, izle).run();
    // Yeni gelen hemen listede görünsün
    if (!onceki || now - onceki > PENCERE) await caches.default.delete(new Request("https://cache.davolta/aktifler"));
    if (canli && izle) { try { await yayinKisi(env, s.n, false); } catch (e) {} }   // jenerik: sitede izleme de aktif dakika sayılır
    return json({ ok: true, canli, t: now, is }, c);
  }
  return json({ ok: false }, c, 404);
}
