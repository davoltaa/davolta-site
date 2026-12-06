// Yönetim paneli arka ucu. Yetki: Kick kullanıcı ID'si (isim değil) env.ADMIN_ID ile eşleşmeli.
//   tk:<YYYY-MM-DD>   günlük takipçi kaydı {kick, yt, ig, tt, src:{ig:"oto"|"elle"}}  (cron her sabah + elle giriş)
//   ig:tok / tt:rt    resmî API belirteçleri (yenilendikçe burada döner; ilk değer wrangler secret'tan)
// Instagram ve TikTok sayfaları kazınmaz: sadece resmî API'ler (anahtar yoksa elle giriş + son bilinen değer).
//   icerik            site içeriği {takvim, yazilar}  -> herkes okur (GET /icerik), sadece yönetici yazar
const TR_OFF = 3 * 3600 * 1000;
const bugun = () => new Date(Date.now() + TR_OFF).toISOString().slice(0, 10);
const YAZI_ANAHTAR = ["live", "lead", "live_h", "live_sub", "ch_h", "long_h", "top_h", "vod_h", "clip_h", "cm_h", "br_h", "c_h", "c_p", "tag"];

function parseKisalt(s) {
  // "1.53K" / "1,53 B" / "12.4M" / "987" -> sayı
  const m = String(s).replace(/\s/g, "").match(/^([\d.,]+)([KkMmBb]|B|Mn)?/);
  if (!m) return null;
  let n = parseFloat(m[1].replace(",", "."));
  const u = (m[2] || "").toUpperCase();
  if (u === "K" || u === "B") n *= 1e3; else if (u === "M" || u === "MN") n *= 1e6;
  return Math.round(n);
}

// Hiç kayıt yokken gösterilecek son bilinen değer (sitede 2026-11-30'da elle yazılıydı; istatistik.py TOHUM ile aynı)
const TOHUM = { ig: { n: 1375, d: "2026-11-30" }, tt: { n: 259, d: "2026-11-30" } };
const GUN_MS = 864e5;

// Instagram Graph API (Instagram ile Giriş; Business/Creator hesap). IG_TOKEN 60 gün geçerli, 30 günde bir yenilenir.
async function igApi(env) {
  let tok = (await env.RENK.get("ig:tok")) || env.IG_TOKEN;
  if (!tok) return null;
  const t0 = +((await env.RENK.get("ig:tok_t")) || 0);
  if (Date.now() - t0 > 30 * GUN_MS) {
    try {
      const r = await fetch("https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=" + encodeURIComponent(tok));
      const j = r.ok ? await r.json() : null;
      if (j && j.access_token) { tok = j.access_token; await env.RENK.put("ig:tok", tok); await env.RENK.put("ig:tok_t", String(Date.now())); }
    } catch {}
  }
  const r = await fetch("https://graph.instagram.com/me?fields=followers_count&access_token=" + encodeURIComponent(tok));
  if (!r.ok) return null;
  const n = (await r.json()).followers_count;
  return Number.isInteger(n) && n >= 0 ? n : null;
}

// TikTok Display API (user.info.stats). Erişim belirteci 24 saat; yenileme belirteci her kullanımda değişir, KV'de tutulur.
async function ttApi(env) {
  const rt = (await env.RENK.get("tt:rt")) || env.TT_REFRESH_TOKEN;
  if (!rt || !env.TT_CLIENT_KEY || !env.TT_CLIENT_SECRET) return null;
  const body = new URLSearchParams({ client_key: env.TT_CLIENT_KEY, client_secret: env.TT_CLIENT_SECRET, grant_type: "refresh_token", refresh_token: rt });
  const r = await fetch("https://open.tiktokapis.com/v2/oauth/token/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body });
  const j = r.ok ? await r.json() : null;
  if (!j || !j.access_token) return null;
  if (j.refresh_token && j.refresh_token !== rt) await env.RENK.put("tt:rt", j.refresh_token);
  const u = await fetch("https://open.tiktokapis.com/v2/user/info/?fields=follower_count", { headers: { Authorization: "Bearer " + j.access_token } });
  if (!u.ok) return null;
  const n = ((await u.json()).data || {}).user?.follower_count;
  return Number.isInteger(n) && n >= 0 ? n : null;
}

export async function takipciCek(env) {
  const out = {};
  if (env) {
    const [ig, tt] = await Promise.all([igApi(env).catch(() => null), ttApi(env).catch(() => null)]);
    if (ig != null) out.ig = ig;
    if (tt != null) out.tt = tt;
  }
  try {
    const r = await fetch("https://kick.com/api/v2/channels/davoltaa", { headers: { Accept: "application/json", "User-Agent": "Mozilla/5.0" } });
    if (r.ok) out.kick = (await r.json()).followers_count ?? null;
  } catch {}
  try {
    const r = await fetch("https://www.youtube.com/@davoltaa", {
      headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Safari/537.36", "Accept-Language": "en-US", Cookie: "CONSENT=YES+1; SOCS=CAI" },
    });
    const h = await r.text();
    const m = h.match(/"content":"([\d.,]+[KM]?) subscribers"/) || h.match(/([\d.,]+[KM]?) subscribers/);
    if (m) out.yt = parseKisalt(m[1]);
  } catch {}
  return out;
}

async function kaydet(env, d, patch, kaynak = "oto") {
  const k = "tk:" + d, cur = JSON.parse((await env.RENK.get(k)) || "{}");
  for (const [a, v] of Object.entries(patch)) if (a !== "src" && v != null && Number.isFinite(+v) && +v >= 0) { cur[a] = Math.round(+v); cur.src = { ...(cur.src || {}), [a]: kaynak }; }
  await env.RENK.put(k, JSON.stringify(cur));
  return cur;
}

// Günlük cron: bugünün otomatik sayıları
export async function takipciCron(env) {
  const t = await takipciCek(env);
  if (Object.keys(t).length) await kaydet(env, bugun(), t);
}

async function gecmis(env) {
  const keys = []; let cursor;
  do { const l = await env.RENK.list({ prefix: "tk:", cursor }); keys.push(...l.keys); cursor = l.list_complete ? null : l.cursor; } while (cursor);
  keys.sort((a, b) => (a.name < b.name ? -1 : 1));
  const son = keys.slice(-400);
  const vals = await Promise.all(son.map((k) => env.RENK.get(k.name)));
  return son.map((k, i) => ({ d: k.name.slice(3), ...JSON.parse(vals[i] || "{}") }));
}

function temizIcerik(b) {
  const out = { takvim: { gunler: [], not: "" }, yazilar: {}, guncel: new Date().toISOString() };
  const g = (b.takvim && Array.isArray(b.takvim.gunler)) ? b.takvim.gunler : [];
  for (let i = 0; i < 7; i++) {
    const x = g[i] || {};
    const saat = /^([01]\d|2[0-3]):[0-5]\d$/.test(x.saat || "") ? x.saat : "22:00";
    out.takvim.gunler.push({ acik: x.acik !== false, saat, not: String(x.not || "").slice(0, 60) });
  }
  out.takvim.not = String((b.takvim && b.takvim.not) || "").slice(0, 160);
  for (const k of YAZI_ANAHTAR) {
    const y = (b.yazilar || {})[k];
    if (!y) continue;
    const tr = String(y.tr || "").trim().slice(0, 400), en = String(y.en || "").trim().slice(0, 400);
    if (tr || en) out.yazilar[k] = { ...(tr ? { tr } : {}), ...(en ? { en } : {}) };
  }
  return out;
}

export async function yonetim(req, env, url, { verify, cors, okOrigin, secret }) {
  const h = { "Content-Type": "application/json", "Cache-Control": "no-store", ...cors(req) };
  const out = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: h });
  const p = url.pathname;

  // Herkese açık: site içeriği (takvim + yazılar), 60 sn önbellek
  if (p === "/icerik" && req.method === "GET") {
    const key = new Request("https://cache.davolta/icerik");
    let hit = await caches.default.match(key);
    if (!hit) {
      hit = new Response((await env.RENK.get("icerik")) || "{}", { headers: { "Content-Type": "application/json", "Cache-Control": "max-age=60" } });
      await caches.default.put(key, hit.clone());
    }
    return new Response(hit.body, { headers: { ...h, "Cache-Control": "public, max-age=60" } });
  }

  // Herkese açık: her platformun son kayıtlı takipçi sayısı (istatistik.py için), 10 dk önbellek
  if (p === "/takipci" && req.method === "GET") {
    const key = new Request("https://cache.davolta/takipci");
    let hit = await caches.default.match(key);
    if (!hit) {
      const g = await gecmis(env), o = {};
      for (const k of ["kick", "yt", "ig", "tt"]) {
        const r = [...g].reverse().find((x) => x[k] != null);
        // k: "oto" (otomatik/API) | "elle" (yönetim paneli) | "tohum" (hiç kayıt yok, son bilinen sabit değer)
        if (r) o[k] = { n: r[k], d: r.d, k: (r.src && r.src[k]) || (k === "kick" || k === "yt" ? "oto" : "elle") };
        else o[k] = TOHUM[k] ? { ...TOHUM[k], k: "tohum" } : null;
      }
      hit = new Response(JSON.stringify(o), { headers: { "Content-Type": "application/json", "Cache-Control": "max-age=600" } });
      await caches.default.put(key, hit.clone());
    }
    return new Response(hit.body, { headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=600" } });
  }

  // Buradan sonrası sadece yönetici (Kick ID ile)
  const s = await verify((req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, ""), secret);
  if (!s) return out({ ok: false, err: "giris" }, 401);
  if (String(s.id) !== String(env.ADMIN_ID)) return out({ ok: false, err: "yetki" }, 403);
  if (req.method === "POST" && !okOrigin(req.headers.get("Origin"))) return out({ ok: false }, 403);
  const body = req.method === "POST" ? await req.json().catch(() => ({})) : {};

  if (p === "/yonetim/ozet") {
    const simdi = await takipciCek(env);
    // Bugünün kaydı yoksa şimdi oluştur (grafik ilk günden başlasın)
    if (Object.keys(simdi).length) { await kaydet(env, bugun(), simdi); await caches.default.delete(new Request("https://cache.davolta/takipci")); }
    const [g, push, icerik] = await Promise.all([
      gecmis(env),
      env.RENK.list({ prefix: "push:" }).then((l) => l.keys.length),
      env.RENK.get("icerik"),
    ]);
    // api: hangi platform resmî API ile otomatik bağlı (belirteçlerin kendisi asla dönmez)
    const api = { ig: !!(env.IG_TOKEN || (await env.RENK.get("ig:tok"))), tt: !!(env.TT_CLIENT_KEY && env.TT_CLIENT_SECRET && (env.TT_REFRESH_TOKEN || (await env.RENK.get("tt:rt")))) };
    return out({ ok: true, simdi, gecmis: g, push, api, tohum: TOHUM, icerik: JSON.parse(icerik || "null"), anahtarlar: YAZI_ANAHTAR, bugun: bugun() });
  }
  if (p === "/yonetim/takipci" && req.method === "POST") {
    const d = /^\d{4}-\d{2}-\d{2}$/.test(body.d || "") ? body.d : bugun();
    const rec = await kaydet(env, d, { ig: body.ig, tt: body.tt, yt: body.yt }, "elle");
    await caches.default.delete(new Request("https://cache.davolta/takipci"));
    return out({ ok: true, d, rec });
  }
  if (p === "/icerik" && req.method === "POST") {
    const c = temizIcerik(body);
    await env.RENK.put("icerik", JSON.stringify(c));
    await caches.default.delete(new Request("https://cache.davolta/icerik"));
    return out({ ok: true, icerik: c });
  }
  return out({ ok: false }, 404);
}
