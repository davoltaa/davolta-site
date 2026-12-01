// Oyun önerme/oylama ve "Ayın klibi" oylaması. Veriler Cloudflare D1'de (giris/schema.sql).
// D1 anında tutarlıdır: oy verme/geri çekme hemen yansır (KV'deki 60 sn gecikme yok).
// Oyunlar serbest metin değil: Kick kategori arama (/kategori) ile seçilir, kapak görseliyle gelir.
// Yazma işlemleri imzalı oturum belgesi ister (giriş). Yayıncı (ADMIN_ID) önerileri silebilir.

const TR_OFF = 3 * 3600 * 1000;
const MAX_OYUN = 60;

const jsonH = (cors, extra = {}) => ({ "Content-Type": "application/json", "Cache-Control": "no-store", ...cors, ...extra });
const out = (data, cors, status = 200) => new Response(JSON.stringify(data), { status, headers: jsonH(cors) });
const okImg = (u) => (/^https:\/\/[a-z0-9.-]+\.kick\.com\/[^'"()\\\s<>]+$/i.test(u || "") ? u : "");

// Türkiye saatine göre ay: "2026-12"
const ayOf = (d) => new Date(d.getTime() + TR_OFF).toISOString().slice(0, 7);
function ayEkle(ay, n) { const [y, m] = ay.split("-").map(Number); const d = new Date(Date.UTC(y, m - 1 + n, 1)); return d.toISOString().slice(0, 7); }
// Ay M'nin oylaması, M+1'in 7'si TR 23:59'a kadar açık
function kapanis(ay) { const n = ayEkle(ay, 1); return new Date(Date.parse(n + "-07T23:59:59Z") - TR_OFF); }

// ---- Kick kategorileri (oyunlar) ----
function katNorm(x) {
  if (!x || !x.id || !x.name) return null;
  return { id: +x.id, name: String(x.name).slice(0, 80), img: okImg(x.thumbnail || (x.banner && x.banner.url) || "") };
}
async function katAra(kick, q) {
  const key = new Request("https://cache.davolta/kat?q=" + encodeURIComponent(q.toLowerCase()));
  const hit = await caches.default.match(key);
  if (hit) return hit.json();
  let list = [];
  for (const path of [`/public/v2/categories?name=${encodeURIComponent(q)}&limit=12`, `/public/v1/categories?q=${encodeURIComponent(q)}`]) {
    const r = await kick(path).catch(() => null);
    if (!r || !r.ok) continue;
    const j = await r.json().catch(() => ({}));
    list = (Array.isArray(j.data) ? j.data : []).map(katNorm).filter(Boolean).slice(0, 12);
    if (list.length) break;
  }
  await caches.default.put(key, new Response(JSON.stringify(list), { headers: { "Content-Type": "application/json", "Cache-Control": "max-age=" + (list.length ? 86400 : 300) } }));
  return list;
}
async function katGetir(kick, id) {
  for (const path of [`/public/v2/categories?id=${id}`, `/public/v1/categories/${id}`]) {
    const r = await kick(path).catch(() => null);
    if (!r || !r.ok) continue;
    const j = await r.json().catch(() => ({}));
    const d = Array.isArray(j.data) ? j.data.find((x) => +x.id === id) : j.data;
    const k = katNorm(d);
    if (k) return k;
  }
  return null;
}

// ---- Klipler ----
async function kickKlipleri() {
  const cache = caches.default, key = new Request("https://cache.davolta/klipler-ham");
  const hit = await cache.match(key);
  if (hit) return hit.json();
  let all = [], cursor = null;
  for (let i = 0; i < 4; i++) {
    const u = "https://kick.com/api/v2/channels/davoltaa/clips?sort=date&time=all" + (cursor ? "&cursor=" + encodeURIComponent(typeof cursor === "string" ? cursor : JSON.stringify(cursor)) : "");
    const r = await fetch(u, { headers: { Accept: "application/json", "User-Agent": "Mozilla/5.0" } });
    if (!r.ok) break;
    const j = await r.json();
    const page = j.clips || [];
    const fresh = page.filter((c) => !all.some((a) => a.id === c.id));
    all.push(...fresh);
    const oldest = page[page.length - 1];
    if (!fresh.length || !j.nextCursor || (oldest && ayOf(new Date(oldest.created_at)) < ayEkle(ayOf(new Date()), -2))) break;
    cursor = j.nextCursor;
  }
  const clips = all.map((c) => ({
    id: String(c.id || "").replace(/[^\w-]/g, ""), title: String(c.title || "").slice(0, 120),
    thumb: okImg(c.thumbnail_url), dur: c.duration || 0,
    views: c.views || c.view_count || 0, game: (c.category || {}).name || "", by: (c.creator || {}).username || "",
    at: c.created_at || "", ay: ayOf(new Date(c.created_at)),
  }));
  await cache.put(key, new Response(JSON.stringify(clips), { headers: { "Content-Type": "application/json", "Cache-Control": "max-age=600" } }));
  return clips;
}

// Kişi kimliği: Kick ID. Eski (KV'den taşınan) oylar "n:<ad>" ile durur, ilk işlemde ID'ye geçer.
const uidOf = (s) => (s ? String(s.id || "n:" + String(s.n).toLowerCase()) : null);
const oldUid = (s) => (s ? "n:" + String(s.n).toLowerCase() : null);

async function klipTurlari(env, s) {
  const now = new Date(), cur = ayOf(now), prev = ayEkle(cur, -1), prev2 = ayEkle(cur, -2);
  const clips = await kickKlipleri().catch(() => []);
  const tur = async (ay) => {
    const rows = (await env.DB.prepare("SELECT klip, COUNT(*) n FROM kot WHERE ay=? GROUP BY klip").bind(ay).all()).results || [];
    const votes = Object.fromEntries(rows.map((r) => [r.klip, r.n]));
    const mine = s ? (await env.DB.prepare("SELECT klip FROM kot WHERE ay=? AND uid IN (?,?)").bind(ay, uidOf(s), oldUid(s)).first("klip")) : null;
    const list = clips.filter((c) => c.ay === ay).map((c) => ({ ...c, votes: votes[c.id] || 0 }));
    // Sıra: oy sayısı (çoktan aza), eşitlikte eski klip önce (sıra kişinin kendi oyuyla rastgele zıplamasın)
    list.sort((a, b) => b.votes - a.votes || (a.at < b.at ? -1 : 1));
    let rank = 0, last = -1;
    list.forEach((c, i) => { if (c.votes !== last) { rank = i + 1; last = c.votes; } c.rank = c.votes > 0 ? rank : null; });
    const until = kapanis(ay);
    return { ay, open: now <= until, until: until.toISOString(), clips: list, mine, total: rows.reduce((a, r) => a + r.n, 0) };
  };
  const rounds = [await tur(cur)];
  const prevT = await tur(prev);
  let finished;
  if (prevT.open) { rounds.push(prevT); finished = await tur(prev2); }
  else finished = prevT;
  finished.open = false;
  return { rounds, finished: finished.clips.length ? finished : null };
}

async function oyunlar(env, s, admin) {
  const items = (await env.DB.prepare(
    "SELECT o.id, o.kid, o.ad, o.img, o.by, o.at, COUNT(g.uid) votes FROM oyun o LEFT JOIN goy g ON g.oyun=o.id GROUP BY o.id ORDER BY votes DESC, o.at ASC"
  ).all()).results || [];
  const mine = s ? await env.DB.prepare("SELECT oyun FROM goy WHERE uid IN (?,?)").bind(uidOf(s), oldUid(s)).first("oyun") : null;
  return { items, mine: mine || null, admin, me: s ? String(s.n).toLowerCase() : null };
}
// Oy yaz: eski ad-tabanlı kaydı da temizle (tek oy garantisi)
async function oyYaz(env, s, id) {
  const st = [env.DB.prepare("DELETE FROM goy WHERE uid IN (?,?)").bind(uidOf(s), oldUid(s))];
  if (id) st.push(env.DB.prepare("INSERT INTO goy(uid, oyun) VALUES (?,?)").bind(uidOf(s), id));
  await env.DB.batch(st);
}

export async function oylama(req, env, url, { verify, cors, okOrigin, secret, adminId, kick }) {
  const c = cors(req);
  const s = await verify((req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, ""), secret);
  const admin = !!(s && adminId && String(s.id) === adminId);
  const p = url.pathname;

  if (req.method === "POST") {
    if (!okOrigin(req.headers.get("Origin"))) return out({ ok: false }, c, 403);
    if (!s) return out({ ok: false, err: "giris" }, c, 401);
  }
  const body = req.method === "POST" ? await req.json().catch(() => ({})) : {};

  // Kick'te oyun ara (herkese açık, sorgu başına 1 gün önbellek)
  if (p === "/kategori") {
    const q = String(url.searchParams.get("q") || "").replace(/\s+/g, " ").trim().slice(0, 40);
    if (q.length < 2) return out({ items: [] }, c);
    return out({ items: await katAra(kick, q) }, c);
  }

  if (p === "/oyunlar") return out(await oyunlar(env, s, admin), c);

  if (p === "/oyun") {
    const kid = parseInt(body.kid, 10);
    if (!Number.isFinite(kid) || kid <= 0) return out({ ok: false, err: "sec" }, c, 400);
    const uid = uidOf(s);
    if (!admin) {
      const lim = await env.DB.prepare("SELECT until FROM lim WHERE uid=?").bind(uid).first("until");
      if (lim && lim > Date.now()) return out({ ok: false, err: "sinir" }, c, 429);
    }
    const var_ = await env.DB.prepare("SELECT id FROM oyun WHERE kid=?").bind(kid).first("id");
    if (var_) { await oyYaz(env, s, var_); return out({ ok: true, id: var_, var: true, ...(await oyunlar(env, s, admin)) }, c); }
    const n = await env.DB.prepare("SELECT COUNT(*) n FROM oyun").first("n");
    if (n >= MAX_OYUN) return out({ ok: false, err: "dolu" }, c, 409);
    const k = await katGetir(kick, kid);
    if (!k) return out({ ok: false, err: "yok" }, c, 404);
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    await env.DB.batch([
      env.DB.prepare("INSERT INTO oyun(id, kid, ad, img, by, by_id, at) VALUES (?,?,?,?,?,?,?)").bind(id, k.id, k.name, k.img, s.n, String(s.id || ""), new Date().toISOString()),
      ...(admin ? [] : [env.DB.prepare("INSERT OR REPLACE INTO lim(uid, until) VALUES (?,?)").bind(uid, Date.now() + 12 * 3600 * 1000)]),
    ]);
    // Öneren kişinin oyu yoksa kendi önerisine gider
    const had = await env.DB.prepare("SELECT oyun FROM goy WHERE uid IN (?,?)").bind(uid, oldUid(s)).first("oyun");
    if (!had) await oyYaz(env, s, id);
    return out({ ok: true, id, ...(await oyunlar(env, s, admin)) }, c);
  }

  if (p === "/oy") {
    const id = String(body.id || "");
    if (id && !(await env.DB.prepare("SELECT 1 x FROM oyun WHERE id=?").bind(id).first("x"))) return out({ ok: false, err: "yok" }, c, 404);
    await oyYaz(env, s, id || null);
    return out({ ok: true, id: id || null, ...(await oyunlar(env, s, admin)) }, c);
  }

  if (p === "/oyun-sil") {
    if (!admin) return out({ ok: false, err: "yetki" }, c, 403);
    const id = String(body.id || "");
    await env.DB.batch([env.DB.prepare("DELETE FROM goy WHERE oyun=?").bind(id), env.DB.prepare("DELETE FROM oyun WHERE id=?").bind(id)]);
    return out({ ok: true, ...(await oyunlar(env, s, admin)) }, c);
  }

  if (p === "/klipler") return out(await klipTurlari(env, s), c);

  if (p === "/klip-oy") {
    const ay = String(body.ay || ""), id = String(body.id || "");
    if (!/^\d{4}-\d{2}$/.test(ay)) return out({ ok: false }, c, 400);
    if (new Date() > kapanis(ay) || ay > ayOf(new Date())) return out({ ok: false, err: "kapali" }, c, 409);
    if (id) {
      const clips = await kickKlipleri().catch(() => []);
      if (!clips.some((x) => x.id === id && x.ay === ay)) return out({ ok: false, err: "yok" }, c, 404);
    }
    const st = [env.DB.prepare("DELETE FROM kot WHERE ay=? AND uid IN (?,?)").bind(ay, uidOf(s), oldUid(s))];
    if (id) st.push(env.DB.prepare("INSERT INTO kot(ay, uid, klip) VALUES (?,?,?)").bind(ay, uidOf(s), id));
    await env.DB.batch(st);
    return out({ ok: true, id: id || null, ...(await klipTurlari(env, s)) }, c);
  }
  return out({ ok: false }, c, 404);
}
