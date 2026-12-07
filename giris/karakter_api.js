// Yayın Odası karakterleri: her Kick hesabının tek bir piksel karakteri (D1, tablo "karakter").
//   GET    /karakter             (giriş)  → kendi karakterim
//   PUT    /karakter             (giriş)  → kaydet (sunucu tarafı izin listesi, ~1 KB sınırı)
//   DELETE /karakter             (giriş)  → sil
//   GET    /karakterler?u=a,b,c  (herkes) → {ad_küçük: karakter} toplu (sıralama avatarları için, en fazla 40 ad)
//   GET    /karakterler?son=40   (herkes) → son kaydedilen karakterler (Yayın Odası sahnesi için)
// İzin listesi karakter.js'ten otomatik üretilir (karakter_kural.js). Gizli "mahkum" parçası listede yok → reddedilir.
import { KURAL } from "./karakter_kural.js";
import { coinYaz, KAZANC, BASLANGIC } from "./ekonomi.js";

const MAX_BAYT = 1024;
const RENK = /^#[0-9a-fA-F]{6}$/;
const IZINLI = new Set(["v", ...Object.keys(KURAL.secenek), ...KURAL.renk]);

// Katı doğrulama: bilinmeyen alan, listede olmayan parça ya da bozuk renk → hata (sessizce düzeltmez)
// acik: kişinin açtığı kilitli parçalar (Set "alan:id"); hepsi=true → yayıncı, her şey açık
export function dogrulaSunucu(g, acik = new Set(), hepsi = false) {
  if (!g || typeof g !== "object" || Array.isArray(g)) return { hata: "bicim" };
  if (JSON.stringify(g).length > MAX_BAYT) return { hata: "buyuk" };
  for (const k of Object.keys(g)) if (!IZINLI.has(k)) return { hata: "alan", alan: k };
  const o = { ...KURAL.varsayilan };
  for (const [alan, liste] of Object.entries(KURAL.secenek)) {
    if (g[alan] === undefined) continue;
    if (!liste.includes(g[alan])) return { hata: "parca", alan };
    if (!hepsi && (KURAL.kilitli[alan] || []).includes(g[alan]) && !acik.has(alan + ":" + g[alan])) return { hata: "kilit", alan, parca: g[alan] };
    o[alan] = g[alan];
  }
  for (const alan of KURAL.renk) {
    if (g[alan] === undefined) continue;
    if (typeof g[alan] !== "string" || !RENK.test(g[alan])) return { hata: "renk", alan };
    o[alan] = g[alan].toLowerCase();
  }
  o.v = 1;
  return { ok: o };
}

const json = (d, cors, s = 200, cache = "no-store") => new Response(JSON.stringify(d), { status: s, headers: { "Content-Type": "application/json", "Cache-Control": cache, ...cors } });

export async function aciklar(env, uid, ad) {
  const r = (await env.DB.prepare("SELECT parca FROM acik WHERE uid=? UNION SELECT parca FROM acik_ad WHERE ad_lc=?").bind(uid, String(ad || "").toLowerCase()).all()).results || [];
  return new Set(r.map((x) => x.parca));
}

export async function karakterApi(req, env, url, { verify, cors, okOrigin, secret, adminId }) {
  const c = cors(req), p = url.pathname, m = req.method;

  if (p === "/karakterler" && m === "GET") {
    const key = new Request("https://cache.davolta/kar?" + url.searchParams.toString());
    const hit = await caches.default.match(key);
    if (hit) return new Response(hit.body, { headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=30", ...c } });
    let out;
    if (url.searchParams.has("son")) {
      const n = Math.max(1, Math.min(60, parseInt(url.searchParams.get("son"), 10) || 40));
      const rows = (await env.DB.prepare("SELECT ad, json, at FROM karakter WHERE ad_lc NOT IN (SELECT ad_lc FROM kamp_ban) ORDER BY at DESC LIMIT ?").bind(n).all()).results || [];
      out = { items: rows.map((r) => ({ ad: r.ad, g: JSON.parse(r.json), at: r.at })) };
    } else {
      const adlar = [...new Set(String(url.searchParams.get("u") || "").toLowerCase().split(",").map((s) => s.trim()).filter((s) => /^[a-z0-9_]{2,25}$/.test(s)))].slice(0, 40);
      out = { items: {} };
      if (adlar.length) {
        const rows = (await env.DB.prepare(`SELECT ad_lc, json FROM karakter WHERE ad_lc IN (${adlar.map(() => "?").join(",")})`).bind(...adlar).all()).results || [];
        for (const r of rows) out.items[r.ad_lc] = JSON.parse(r.json);
      }
    }
    const res = new Response(JSON.stringify(out), { headers: { "Content-Type": "application/json", "Cache-Control": "max-age=60" } });
    await caches.default.put(key, res.clone());
    return new Response(res.body, { headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=30", ...c } });
  }

  if (p !== "/karakter") return json({ ok: false }, c, 404);
  if (m !== "GET" && !okOrigin(req.headers.get("Origin"))) return json({ ok: false }, c, 403);
  const s = await verify((req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, ""), secret);
  if (!s || !s.id) return json({ ok: false, err: "giris" }, c, 401);
  const uid = String(s.id);
  const hepsi = !!adminId && uid === adminId;

  if (m === "GET") {
    const j = await env.DB.prepare("SELECT json FROM karakter WHERE uid=?").bind(uid).first("json");
    // Editör kilitleri göstersin: kilitli parçalar listesi + bu kişinin açtıkları (yayıncıda hepsi açık)
    return json({ ok: true, g: j ? JSON.parse(j) : null, kilitli: KURAL.kilitli, acik: hepsi ? "hepsi" : [...(await aciklar(env, uid, s.n))] }, c);
  }
  if (m === "PUT" || m === "POST") {
    const txt = await req.text();
    if (txt.length > MAX_BAYT + 64) return json({ ok: false, err: "buyuk" }, c, 413);
    let body; try { body = JSON.parse(txt); } catch { return json({ ok: false, err: "bicim" }, c, 400); }
    const d = dogrulaSunucu(body && body.g, hepsi ? undefined : await aciklar(env, uid, s.n), hepsi);
    if (!d.ok) return json({ ok: false, err: d.hata, alan: d.alan, parca: d.parca }, c, 400);
    await env.DB.prepare("INSERT INTO karakter(uid, ad, ad_lc, json, at) VALUES (?,?,?,?,?) ON CONFLICT(uid) DO UPDATE SET ad=excluded.ad, ad_lc=excluded.ad_lc, json=excluded.json, at=excluded.at")
      .bind(uid, s.n, String(s.n).toLowerCase(), JSON.stringify(d.ok), new Date().toISOString()).run();
      // Takipçi sırasındaysa çıkar: artık kendi karakteriyle kampta
      await env.DB.prepare("DELETE FROM sira WHERE uid=? OR ad_lc=?").bind(uid, String(s.n).toLowerCase()).run().catch(() => {});
      // Hoş geldin: ilk karakter kaydında bir kez (başlangıçtan sonra)
      if (Date.now() >= BASLANGIC) await coinYaz(env, s.n, KAZANC.hosgeldin, "hosgeldin", "hos:" + uid).catch(() => {});
    return json({ ok: true, g: d.ok }, c);
  }
  if (m === "DELETE") {
    await env.DB.prepare("DELETE FROM karakter WHERE uid=?").bind(uid).run();
    return json({ ok: true }, c);
  }
  return json({ ok: false }, c, 405);
}
