// Canlı tahmin (DavCoin havuzu): yayıncı soru açar, izleyiciler coin yatırır, yayıncı kilitler ve sonucu işaretler.
// Havuz: kazananlar yatırdıkları oranda kaybedenlerin havuzundan pay alır (+ kendi yatırdıkları geri). Kaybeden havuzdan %5 kesinti (coin yakımı).
// Kazanan çıkmazsa ya da herkes aynı seçeneğe yatırdıysa herkese iade. İptalde herkese iade.
//   GET  /soru                      (herkes) → aktif ya da son 24 saatte biten soru + seçenek toplamları (5 sn önbellek)
//   GET  /soru/benim                (giriş)  → bu sorudaki yatırımım + bakiyem
//   POST /soru/yatir {id, secenek, miktar}  (giriş) → bakiyeden düşer (koşullu, eksiye düşmez), kişi başı tavan
//   POST /soru/ac {metin, secenekler[2-4]}  (yönetici) · /soru/kilitle {id} · /soru/sonucla {id, kazanan} · /soru/iptal {id}
// Çift ödeme yok: durum geçişleri koşullu UPDATE, her ödeme/iade hareket defterinde tekil ref ile (yeniden denense de bir kez).
export const SORU = { min: 10, max: 500, kesinti: 0.05 };

const json = (d, cors, s = 200, cache = "no-store") => new Response(JSON.stringify(d), { status: s, headers: { "Content-Type": "application/json", "Cache-Control": cache, ...cors } });
const ONB = "https://cache.davolta/soru";

// İade/kazanç: bakiyeye ekler. Yatırılanın geri dönen kısmı "kazanılan" sayılmaz (toplam artmaz), sadece kâr sayılır.
async function ode(env, ad, miktar, kar, sebep, ref) {
  if (miktar <= 0) return false;
  const r = await env.DB.prepare("INSERT OR IGNORE INTO hareket(ref, ad_lc, miktar, sebep, at) VALUES (?,?,?,?,?)").bind(ref, ad, miktar, sebep, new Date().toISOString()).run();
  if (!r.meta || !r.meta.changes) return false;
  await env.DB.prepare("INSERT INTO cuzdan(ad_lc, bakiye, toplam) VALUES (?,?,?) ON CONFLICT(ad_lc) DO UPDATE SET bakiye=bakiye+excluded.bakiye, toplam=toplam+excluded.toplam").bind(ad, miktar, Math.max(0, kar)).run();
  return true;
}

// Havuz dağıtımı (saf fonksiyon, test edilir): bahisler [{uid, ad_lc, secenek, miktar}] → [{uid, ad_lc, geri, kar}]
export function dagit(bahisler, kazanan) {
  const kaz = bahisler.filter((b) => b.secenek === kazanan), kay = bahisler.filter((b) => b.secenek !== kazanan);
  const kazTop = kaz.reduce((a, b) => a + b.miktar, 0), kayTop = kay.reduce((a, b) => a + b.miktar, 0);
  if (!kazTop || !kayTop) return { iade: true, odemeler: bahisler.map((b) => ({ uid: b.uid, ad_lc: b.ad_lc, geri: b.miktar, kar: 0 })), yakilan: 0 };
  const dagitilacak = Math.floor(kayTop * (1 - SORU.kesinti));
  let verilen = 0;
  const odemeler = kaz.map((b) => { const kar = Math.floor((dagitilacak * b.miktar) / kazTop); verilen += kar; return { uid: b.uid, ad_lc: b.ad_lc, geri: b.miktar, kar }; });
  return { iade: false, odemeler, yakilan: kayTop - verilen };   // yuvarlama artığı da yakılır
}

async function goster(env) {
  const s = await env.DB.prepare("SELECT * FROM soru WHERE durum IN ('acik','kilitli') OR (durum IN ('bitti','iptal') AND bitti_at > ?) ORDER BY id DESC LIMIT 1").bind(Date.now() - 86400e3).first();
  if (!s) return { ok: true, soru: null };
  const sec = JSON.parse(s.secenekler);
  const top = (await env.DB.prepare("SELECT secenek, SUM(miktar) t, COUNT(*) n FROM soru_bahis WHERE soru_id=? GROUP BY secenek").bind(s.id).all()).results || [];
  const havuz = top.reduce((a, r) => a + r.t, 0);
  return { ok: true, soru: { id: s.id, metin: s.metin, durum: s.durum, kazanan: s.kazanan, acildi: s.acildi, havuz, min: SORU.min, max: SORU.max, kesinti: SORU.kesinti,
    secenekler: sec.map((ad, i) => { const r = top.find((x) => x.secenek === i) || { t: 0, n: 0 }; return { ad, toplam: r.t, kisi: r.n }; }) } };
}

export async function soru(req, env, url, { verify, cors, okOrigin, secret, adminId }) {
  const c = cors(req), p = url.pathname, m = req.method;
  if (p === "/soru" && m === "GET") {
    const hit = await caches.default.match(new Request(ONB));
    if (hit) return new Response(hit.body, { headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=3", ...c } });
    const d = JSON.stringify(await goster(env));
    await caches.default.put(new Request(ONB), new Response(d, { headers: { "Content-Type": "application/json", "Cache-Control": "max-age=5" } }));
    return new Response(d, { headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=3", ...c } });
  }
  const s = await verify((req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, ""), secret);
  if (!s || !s.id) return json({ ok: false, err: "giris" }, c, 401);
  const uid = String(s.id), ad = String(s.n).toLowerCase(), yonetici = !!adminId && uid === adminId;
  const bakiye = async () => (await env.DB.prepare("SELECT bakiye FROM cuzdan WHERE ad_lc=?").bind(ad).first("bakiye")) || 0;
  if (p === "/soru/benim" && m === "GET") {
    const id = +url.searchParams.get("id") || 0;
    const b = await env.DB.prepare("SELECT secenek, miktar FROM soru_bahis WHERE soru_id=? AND uid=?").bind(id, uid).first();
    const o = await env.DB.prepare("SELECT SUM(miktar) t FROM hareket WHERE ref LIKE ? AND ad_lc=?").bind("soru:" + id + ":" + uid + ":%", ad).first("t");
    return json({ ok: true, bahis: b || null, odenen: o || 0, bakiye: await bakiye(), yonetici }, c);
  }
  if (m !== "POST") return json({ ok: false }, c, 404);
  if (!okOrigin(req.headers.get("Origin"))) return json({ ok: false }, c, 403);
  let b = {}; try { b = JSON.parse((await req.text()).slice(0, 2000) || "{}"); } catch { return json({ ok: false, err: "bicim" }, c, 400); }
  const temizle = () => caches.default.delete(new Request(ONB));
  const id = Math.floor(+b.id || 0);

  if (p === "/soru/yatir") {
    const sec = Math.floor(+b.secenek), mik = Math.floor(+b.miktar);
    const q = await env.DB.prepare("SELECT durum, secenekler FROM soru WHERE id=?").bind(id).first();
    if (!q || q.durum !== "acik") return json({ ok: false, err: "kapali" }, c, 409);
    if (!(sec >= 0 && sec < JSON.parse(q.secenekler).length)) return json({ ok: false, err: "secenek" }, c, 400);
    if (!(mik >= 1 && mik <= SORU.max)) return json({ ok: false, err: "miktar" }, c, 400);
    const once = await env.DB.prepare("SELECT secenek, miktar FROM soru_bahis WHERE soru_id=? AND uid=?").bind(id, uid).first();
    if (once && once.secenek !== sec) return json({ ok: false, err: "baska-secenek" }, c, 409);   // tek seçenek
    if ((once ? once.miktar : 0) + mik > SORU.max) return json({ ok: false, err: "tavan", kalan: SORU.max - (once ? once.miktar : 0) }, c, 409);
    if (!once && mik < SORU.min) return json({ ok: false, err: "az", min: SORU.min }, c, 400);
    // 1) Bakiyeyi koşullu düş (eksiye düşemez, paralel istekler güvenli)
    const r = await env.DB.prepare("UPDATE cuzdan SET bakiye = bakiye - ? WHERE ad_lc=? AND bakiye >= ?").bind(mik, ad, mik).run();
    if (!r.meta || !r.meta.changes) return json({ ok: false, err: "yetersiz", bakiye: await bakiye() }, c, 402);
    // 2) Bahsi yaz: soru hâlâ açık, aynı seçenek ve tavan aşılmıyorsa. Tutmazsa bakiye geri.
    const acikMi = "EXISTS (SELECT 1 FROM soru WHERE id=? AND durum='acik')";
    let w = await env.DB.prepare(`INSERT OR IGNORE INTO soru_bahis(soru_id, uid, ad_lc, secenek, miktar, at) SELECT ?,?,?,?,?,? WHERE ${acikMi}`).bind(id, uid, ad, sec, mik, Date.now(), id).run();
    if (!w.meta || !w.meta.changes) w = await env.DB.prepare(`UPDATE soru_bahis SET miktar = miktar + ? WHERE soru_id=? AND uid=? AND secenek=? AND miktar + ? <= ? AND ${acikMi}`).bind(mik, id, uid, sec, mik, SORU.max, id).run();
    if (!w.meta || !w.meta.changes) { await env.DB.prepare("UPDATE cuzdan SET bakiye = bakiye + ? WHERE ad_lc=?").bind(mik, ad).run(); return json({ ok: false, err: "kapali-ya-da-tavan" }, c, 409); }
    await env.DB.prepare("INSERT INTO hareket(ref, ad_lc, miktar, sebep, at) VALUES (?,?,?,?,?)").bind(`soruyatir:${id}:${uid}:${Date.now()}:${crypto.getRandomValues(new Uint32Array(1))[0]}`, ad, -mik, "tahmin", new Date().toISOString()).run();
    await temizle();
    const bh = await env.DB.prepare("SELECT secenek, miktar FROM soru_bahis WHERE soru_id=? AND uid=?").bind(id, uid).first();
    return json({ ok: true, bahis: bh, bakiye: await bakiye(), ...(await goster(env)) }, c);
  }

  // --- Yönetici
  if (!yonetici) return json({ ok: false, err: "yetki" }, c, 403);
  if (p === "/soru/ac") {
    const metin = String(b.metin || "").trim().slice(0, 140), sec = (Array.isArray(b.secenekler) ? b.secenekler : []).map((x) => String(x || "").trim().slice(0, 40)).filter(Boolean);
    if (metin.length < 3 || sec.length < 2 || sec.length > 4 || new Set(sec).size !== sec.length) return json({ ok: false, err: "bicim" }, c, 400);
    const acik = await env.DB.prepare("SELECT id FROM soru WHERE durum IN ('acik','kilitli')").first();
    if (acik) return json({ ok: false, err: "zaten-var", id: acik.id }, c, 409);
    await env.DB.prepare("INSERT INTO soru(metin, secenekler, durum, acildi) VALUES (?,?,'acik',?)").bind(metin, JSON.stringify(sec), Date.now()).run();
    await temizle(); return json(await goster(env), c);
  }
  if (p === "/soru/kilitle") {
    const r = await env.DB.prepare("UPDATE soru SET durum='kilitli', kilit_at=? WHERE id=? AND durum='acik'").bind(Date.now(), id).run();
    await temizle(); return json({ ...(await goster(env)), degisti: !!(r.meta && r.meta.changes) }, c);
  }
  if (p === "/soru/sonucla" || p === "/soru/iptal") {
    const q = await env.DB.prepare("SELECT durum, kazanan, secenekler FROM soru WHERE id=?").bind(id).first();
    if (!q) return json({ ok: false, err: "yok" }, c, 404);
    const iptal = p === "/soru/iptal", kaz = iptal ? null : Math.floor(+b.kazanan);
    if (!iptal && !(kaz >= 0 && kaz < JSON.parse(q.secenekler).length)) return json({ ok: false, err: "secenek" }, c, 400);
    // Durum geçişi bir kez: sonuçla sadece kilitliden (önce kilitlemek şart), iptal açık/kilitliden.
    // Yarıda kalan ödeme için aynı sonuçla tekrar basılabilir: defter ref'leri tekil olduğu için kimse iki kez almaz.
    const yeni = iptal ? "iptal" : "bitti";
    const r = await env.DB.prepare(`UPDATE soru SET durum=?, kazanan=?, bitti_at=? WHERE id=? AND durum IN (${iptal ? "'acik','kilitli'" : "'kilitli'"})`).bind(yeni, kaz, Date.now(), id).run();
    const ayni = q.durum === yeni && (iptal || q.kazanan === kaz);
    if (!(r.meta && r.meta.changes) && !ayni) return json({ ok: false, err: q.durum === "acik" ? "once-kilitle" : "durum", durum: q.durum }, c, 409);
    const bahisler = (await env.DB.prepare("SELECT uid, ad_lc, secenek, miktar FROM soru_bahis WHERE soru_id=?").bind(id).all()).results || [];
    const d = iptal ? { iade: true, odemeler: bahisler.map((x) => ({ uid: x.uid, ad_lc: x.ad_lc, geri: x.miktar, kar: 0 })), yakilan: 0 } : dagit(bahisler, kaz);
    let odenen = 0;
    for (const o of d.odemeler) {
      if (await ode(env, o.ad_lc, o.geri, 0, d.iade ? "tahmin-iade" : "tahmin-iade", `soru:${id}:${o.uid}:geri`)) odenen++;
      if (o.kar > 0) await ode(env, o.ad_lc, o.kar, o.kar, "tahmin-kazanc", `soru:${id}:${o.uid}:kar`);
    }
    await temizle();
    return json({ ...(await goster(env)), iade: d.iade, kisi: d.odemeler.length, yakilan: d.yakilan, odenen }, c);
  }
  return json({ ok: false }, c, 404);
}
