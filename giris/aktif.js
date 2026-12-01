// Sitede o an aktif olanlar ("nabız"). Giriş yapmış kullanıcının açık ve görünür sekmesi dakikada bir POST /nabiz atar.
//   POST /nabiz      (giriş) → son görülme zamanını yazar (D1 "aktif"); yayın açıkken izleme dakikası da birikir
//   GET  /aktifler   (herkes) → son 2 dakikada nabzı gelen adlar (20 sn önbellek)
// Ucuz tutmak için: aynı kişi 50 sn'den sık yazamaz; yayın durumu /canli önbelleğinden okunur.
const PENCERE = 2 * 60 * 1000;

const json = (d, cors, s = 200, cache = "no-store") => new Response(JSON.stringify(d), { status: s, headers: { "Content-Type": "application/json", "Cache-Control": cache, ...cors } });

export async function aktif(req, env, url, { verify, cors, okOrigin, secret, canliDurum }) {
  const c = cors(req);
  if (url.pathname === "/aktifler" && req.method === "GET") {
    const key = new Request("https://cache.davolta/aktifler");
    const hit = await caches.default.match(key);
    if (hit) return new Response(hit.body, { headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=15", ...c } });
    const rows = (await env.DB.prepare("SELECT ad FROM aktif WHERE son > ?").bind(Date.now() - PENCERE).all()).results || [];
    const res = new Response(JSON.stringify({ items: rows.map((r) => r.ad) }), { headers: { "Content-Type": "application/json", "Cache-Control": "max-age=20" } });
    await caches.default.put(key, res.clone());
    return new Response(res.body, { headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=15", ...c } });
  }
  if (url.pathname === "/nabiz" && req.method === "POST") {
    if (!okOrigin(req.headers.get("Origin"))) return json({ ok: false }, c, 403);
    const s = await verify((req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, ""), secret);
    if (!s || !s.id) return json({ ok: false, err: "giris" }, c, 401);
    const uid = String(s.id), now = Date.now();
    const onceki = await env.DB.prepare("SELECT son FROM aktif WHERE uid=?").bind(uid).first("son");
    if (onceki && now - onceki < 50000) return json({ ok: true }, c);   // çok sık: yazma
    // Yayın açıksa ve önceki nabız 3 dakikadan yakınsa aradaki süre "sitede izleme" sayılır (DavCoin için, en fazla 2 dk)
    let canli = false;
    try { const hit = await caches.default.match(new Request("https://cache.davolta/canli")); canli = hit ? !!(await hit.json()).live : !!(await canliDurum(env)).live; } catch {}
    const izle = canli && onceki && now - onceki < 3 * 60 * 1000 ? Math.min(120, Math.round((now - onceki) / 1000)) : 0;
    await env.DB.prepare(`INSERT INTO aktif(uid, ad, son, izle_sn) VALUES (?,?,?,?)
      ON CONFLICT(uid) DO UPDATE SET ad=excluded.ad, son=excluded.son, izle_sn=aktif.izle_sn + excluded.izle_sn`).bind(uid, s.n, now, izle).run();
    return json({ ok: true, canli }, c);
  }
  return json({ ok: false }, c, 404);
}
