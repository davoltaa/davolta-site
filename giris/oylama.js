// Oyun önerme/oylama ve "Ayın klibi" oylaması. Veriler Cloudflare KV'de (RENK namespace'i, ön eklerle).
//   oyun:<id>            öneri   (metadata: {ad, by, at})
//   goy:<kullanıcı>      oyun oyu (metadata: {v: oyunId})   -> kişi başı tek oy
//   kot:<ay>:<kullanıcı> klip oyu (metadata: {v: klipId})   -> kişi başı ayda tek oy
//   lim:<kullanıcı>      öneri sınırı (12 saatte 1)
// Yazma işlemleri imzalı oturum belgesi ister (giriş). Yayıncı (davoltaa) önerileri silebilir.

const KUFUR = ["amk", "aq", "amq", "amına", "amina", "aminako", "orospu", "oç", "siktir", "sikerim", "sikik", "sik ", "yarrak", "yarak", "piç", "pic ", "göt", "ananı", "anani", "kahpe", "pezevenk", "ibne", "gavat", "salak", "gerizekalı",
  "fuck", "shit", "bitch", "cunt", "nigger", "nigga", "faggot", "dick", "pussy", "whore", "slut", "porn", "porno", "sex"];
const TR_OFF = 3 * 3600 * 1000;

const jsonH = (cors, extra = {}) => ({ "Content-Type": "application/json", "Cache-Control": "no-store", ...cors, ...extra });
const out = (data, cors, status = 200) => new Response(JSON.stringify(data), { status, headers: jsonH(cors) });

function norm(s) {
  return String(s || "").toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "")
    .replace(/ı/g, "i").replace(/[^a-z0-9]+/g, " ").trim();
}
function kufurlu(s) {
  const t = " " + String(s).toLowerCase().replace(/[0@]/g, "o").replace(/[1!|]/g, "i").replace(/3/g, "e").replace(/\$/g, "s") + " ";
  const flat = t.replace(/[^a-zçğıöşü ]/g, "");
  return KUFUR.some((w) => flat.includes(w.trim().length <= 4 ? " " + w.trim() + " " : w.trim()));
}
async function listAll(env, prefix) {
  const keys = []; let cursor;
  do {
    const l = await env.RENK.list({ prefix, cursor });
    keys.push(...l.keys);
    cursor = l.list_complete ? null : l.cursor;
  } while (cursor);
  return keys;
}
// KV "list" ücretsiz planda günde 1000 ile sınırlı: toplu sonuçları kısa süre önbellekte tut.
async function cached(name, ttl, fn) {
  const key = new Request("https://cache.davolta/" + name), hit = await caches.default.match(key);
  if (hit) return hit.json();
  const data = await fn();
  await caches.default.put(key, new Response(JSON.stringify(data), { headers: { "Content-Type": "application/json", "Cache-Control": "max-age=" + ttl } }));
  return data;
}
const bust = (name) => caches.default.delete(new Request("https://cache.davolta/" + name));
// Türkiye saatine göre ay: "2026-12"
const ayOf = (d) => new Date(d.getTime() + TR_OFF).toISOString().slice(0, 7);
function ayEkle(ay, n) { const [y, m] = ay.split("-").map(Number); const d = new Date(Date.UTC(y, m - 1 + n, 1)); return d.toISOString().slice(0, 7); }
// Ay M'nin oylaması, M+1'in 7'si TR 23:59'a kadar açık
function kapanis(ay) { const n = ayEkle(ay, 1); return new Date(Date.parse(n + "-07T23:59:59Z") - TR_OFF); }

async function kickKlipleri(env) {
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
    // İki aydan eskiye inince dur
    if (!fresh.length || !j.nextCursor || (oldest && ayOf(new Date(oldest.created_at)) < ayEkle(ayOf(new Date()), -2))) break;
    cursor = j.nextCursor;
  }
  const clips = all.map((c) => ({
    id: String(c.id || "").replace(/[^\w-]/g, ""), title: String(c.title || "").slice(0, 120),
    thumb: /^https:\/\/[a-z0-9.-]+\.kick\.com\/[^'"()\\\s<>]+$/i.test(c.thumbnail_url || "") ? c.thumbnail_url : "", dur: c.duration || 0,
    views: c.views || c.view_count || 0, game: (c.category || {}).name || "", by: (c.creator || {}).username || "",
    at: c.created_at || "", ay: ayOf(new Date(c.created_at)),
  }));
  await cache.put(key, new Response(JSON.stringify(clips), { headers: { "Content-Type": "application/json", "Cache-Control": "max-age=600" } }));
  return clips;
}

async function klipTurlari(env, user) {
  const now = new Date(), cur = ayOf(now), prev = ayEkle(cur, -1), prev2 = ayEkle(cur, -2);
  const clips = await kickKlipleri(env).catch(() => []);
  const tur = async (ay) => {
    const { votes, total } = await cached("kot-" + ay, now <= kapanis(ay) ? 45 : 3600, async () => {
      const keys = await listAll(env, `kot:${ay}:`), votes = {};
      for (const k of keys) { const v = (k.metadata || {}).v; if (v) votes[v] = (votes[v] || 0) + 1; }
      return { votes, total: keys.length };
    });
    const mine = user ? await env.RENK.get(`kot:${ay}:${user}`) : null;
    const list = clips.filter((c) => c.ay === ay).map((c) => ({ ...c, votes: votes[c.id] || 0 }));
    list.sort((a, b) => b.votes - a.votes || (a.at < b.at ? 1 : -1));
    const until = kapanis(ay);
    return { ay, open: now <= until, until: until.toISOString(), clips: list, mine, total };
  };
  // Açık turlar: bu ay + (7'sine kadar) geçen ay. Biten son tur: kürsü için.
  const rounds = [await tur(cur)];
  const prevT = await tur(prev);
  let finished;
  if (prevT.open) { rounds.push(prevT); finished = await tur(prev2); }
  else finished = prevT;
  finished.open = false;
  return { rounds, finished: finished.clips.length ? finished : null };
}

function oyunListesi(env) {
  return cached("oyunlar", 45, async () => {
    const [games, votes] = await Promise.all([listAll(env, "oyun:"), listAll(env, "goy:")]);
    const cnt = {};
    for (const k of votes) { const v = (k.metadata || {}).v; if (v) cnt[v] = (cnt[v] || 0) + 1; }
    return games.map((k) => ({ id: k.name.slice(5), ...(k.metadata || {}), votes: cnt[k.name.slice(5)] || 0 }))
      .sort((a, b) => b.votes - a.votes || (a.at < b.at ? -1 : 1));
  });
}

export async function oylama(req, env, url, { verify, cors, okOrigin, secret, adminId }) {
  const c = cors(req);
  const s = await verify((req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, ""), secret);
  const user = s ? String(s.n).toLowerCase() : null;
  const admin = !!(s && adminId && String(s.id) === adminId);
  const p = url.pathname;

  if (req.method === "POST") {
    if (!okOrigin(req.headers.get("Origin"))) return out({ ok: false }, c, 403);
    if (!s) return out({ ok: false, err: "giris" }, c, 401);
  }
  const body = req.method === "POST" ? await req.json().catch(() => ({})) : {};

  if (p === "/oyunlar") {
    const items = await oyunListesi(env);
    const mine = user ? await env.RENK.get("goy:" + user) : null;
    return out({ items, mine, admin, me: user }, c);
  }

  if (p === "/oyun") {
    const ad = String(body.ad || "").replace(/\s+/g, " ").trim();
    if (ad.length < 2 || ad.length > 60) return out({ ok: false, err: "uzunluk" }, c, 400);
    if (/https?:|www\.|\.com|\.net|discord\.gg/i.test(ad)) return out({ ok: false, err: "link" }, c, 400);
    if (kufurlu(ad)) return out({ ok: false, err: "kufur" }, c, 400);
    const isAdmin = admin;
    if (!isAdmin && await env.RENK.get("lim:" + user)) return out({ ok: false, err: "sinir" }, c, 429);
    const games = await listAll(env, "oyun:");
    const n = norm(ad);
    const dup = games.find((k) => norm((k.metadata || {}).ad) === n);
    if (dup) return out({ ok: false, err: "var", id: dup.name.slice(5) }, c, 409);
    await bust("oyunlar");
    if (games.length >= 60) return out({ ok: false, err: "dolu" }, c, 409);
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const meta = { ad, by: s.n, at: new Date().toISOString() };
    await env.RENK.put("oyun:" + id, "1", { metadata: meta });
    if (!isAdmin) await env.RENK.put("lim:" + user, "1", { expirationTtl: 12 * 3600 });
    // Öneren kişi kendi önerisine otomatik oy verir (önceki oyu yoksa)
    if (!(await env.RENK.get("goy:" + user))) await env.RENK.put("goy:" + user, id, { metadata: { v: id } });
    await bust("oyunlar");
    return out({ ok: true, id }, c);
  }

  if (p === "/oy") {
    const id = String(body.id || "");
    if (!id) { await env.RENK.delete("goy:" + user); await bust("oyunlar"); return out({ ok: true, id: null }, c); }
    if (!(await env.RENK.get("oyun:" + id))) return out({ ok: false, err: "yok" }, c, 404);
    await env.RENK.put("goy:" + user, id, { metadata: { v: id } });
    await bust("oyunlar");
    return out({ ok: true, id }, c);
  }

  if (p === "/oyun-sil") {
    if (!admin) return out({ ok: false, err: "yetki" }, c, 403);
    const id = String(body.id || "");
    await env.RENK.delete("oyun:" + id);
    // Bu oyuna verilen oyları da temizle
    const votes = await listAll(env, "goy:");
    await Promise.all(votes.filter((k) => (k.metadata || {}).v === id).map((k) => env.RENK.delete(k.name)));
    await bust("oyunlar");
    return out({ ok: true }, c);
  }

  if (p === "/klipler") {
    return out(await klipTurlari(env, user), c);
  }

  if (p === "/klip-oy") {
    const ay = String(body.ay || ""), id = String(body.id || "");
    if (!/^\d{4}-\d{2}$/.test(ay)) return out({ ok: false }, c, 400);
    if (new Date() > kapanis(ay) || ay > ayOf(new Date())) return out({ ok: false, err: "kapali" }, c, 409);
    if (!id) { await env.RENK.delete(`kot:${ay}:${user}`); await bust("kot-" + ay); return out({ ok: true, id: null }, c); }
    const clips = await kickKlipleri(env).catch(() => []);
    if (!clips.some((x) => x.id === id && x.ay === ay)) return out({ ok: false, err: "yok" }, c, 404);
    await env.RENK.put(`kot:${ay}:${user}`, id, { metadata: { v: id } });
    await bust("kot-" + ay);
    return out({ ok: true, id }, c);
  }
  return out({ ok: false }, c, 404);
}
