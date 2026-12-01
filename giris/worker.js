import { oylama } from "./oylama.js";
import { bildirim, bildirimCron } from "./bildirim.js";
import { yonetim, takipciCron } from "./yonetim.js";
// davoltamedia.com — "Kick ile giriş" arka ucu (Cloudflare Worker)
//
// Akış: site -> /login -> Kick (id.kick.com, sadece user:read) -> /callback
//   -> Kick'ten kullanıcı adı + avatar alınır, Kick token'ı hemen iptal edilir
//   -> imzalı kısa oturum belgesi siteye geri verilir (#kick=...).
// Şifre hiçbir zaman buraya gelmez. Client Secret sadece Cloudflare secret'ta durur.
//
// Secret'lar (wrangler secret put): KICK_CLIENT_SECRET, SESSION_SECRET
// Değişken (wrangler.toml): KICK_CLIENT_ID

const ORIGINS = ["https://davoltamedia.com", "https://www.davoltamedia.com"];
const okOrigin = (o) => ORIGINS.includes(o) || /^http:\/\/localhost:\d{2,5}$/.test(o || "");
const SCOPE = "user:read";
const SESSION_DAYS = 30;
// İsim renkleri: okunur neon palet (serbest renk yok)
const PALET = ["#36e5d3", "#9af5ec", "#53fc18", "#b6ff5c", "#ffd25a", "#ff9a4d", "#ff5c7a", "#ff7ad9", "#c38bff", "#7aa8ff", "#5cd2ff", "#f2f6f7"];

const enc = new TextEncoder();
const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const b64uStr = (s) => b64u(enc.encode(s));
const unb64u = (s) => {
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
};
const rand = (n = 32) => b64u(crypto.getRandomValues(new Uint8Array(n)));

async function hmacKey(secret) {
  return crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}
async function sign(obj, secret) {
  const body = b64uStr(JSON.stringify(obj));
  const sig = await crypto.subtle.sign("HMAC", await hmacKey(secret), enc.encode(body));
  return body + "." + b64u(sig);
}
async function verify(token, secret) {
  if (!token || token.length > 4000) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  let ok = false;
  try {
    ok = await crypto.subtle.verify(
      "HMAC", await hmacKey(secret),
      Uint8Array.from(atob(sig.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((sig.length + 3) % 4)), (c) => c.charCodeAt(0)),
      enc.encode(body)
    );
  } catch { return null; }
  if (!ok) return null;
  try {
    const obj = JSON.parse(unb64u(body));
    if (obj.exp && obj.exp < Date.now() / 1000) return null;
    return obj;
  } catch { return null; }
}

const pickOrigin = (r) => (okOrigin(r) ? r : ORIGINS[0]);
const redirect = (url, headers = {}) => new Response(null, { status: 302, headers: { Location: url, "Cache-Control": "no-store", ...headers } });
const cookie = (req, name) => {
  const m = (req.headers.get("Cookie") || "").match(new RegExp("(?:^|;\\s*)" + name + "=([^;]+)"));
  return m ? m[1] : null;
};
const TX = "dg_tx";
const clearTx = `${TX}=; Path=/callback; Max-Age=0; HttpOnly; Secure; SameSite=Lax`;

function cors(req) {
  const o = req.headers.get("Origin");
  return okOrigin(o)
    ? { "Access-Control-Allow-Origin": o, "Access-Control-Allow-Headers": "Authorization, Content-Type", "Access-Control-Allow-Methods": "GET, POST", Vary: "Origin" }
    : {};
}

export default {
  // Dakikada bir: yayın açıldıysa abonelere bildirim
  async scheduled(event, env, ctx) {
    if (event.cron === "0 4 * * *") ctx.waitUntil(takipciCron(env));
    else ctx.waitUntil(bildirimCron(env, canliDurum));
  },
  async fetch(req, env) {
    const url = new URL(req.url);
    const callback = url.origin + "/callback";

    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(req) });

    // 0) Canlı yayın durumu (sitedeki rozet için), 45 sn önbellekli
    if (url.pathname === "/canli") {
      const h = { "Content-Type": "application/json", "Cache-Control": "public, max-age=30", ...cors(req) };
      const cache = caches.default, key = new Request("https://cache.davolta/canli");
      let hit = await cache.match(key);
      if (!hit) {
        const data = await canliDurum(env).catch(() => ({ live: false, err: true }));
        hit = new Response(JSON.stringify(data), { headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=45" } });
        await cache.put(key, hit.clone());
      }
      return new Response(hit.body, { headers: h });
    }

    // 1) Girişi başlat
    if (url.pathname === "/login") {
      const back = pickOrigin(url.searchParams.get("r"));
      const state = rand(16), verifier = rand(48);
      const challenge = b64u(await crypto.subtle.digest("SHA-256", enc.encode(verifier)));
      const p = url.searchParams.get("p") || "/";
      const path = /^\/(?!\/)[\w.\-\/?=&%]*$/.test(p) ? p : "/";
      const tx = await sign({ s: state, v: verifier, r: back, p: path, exp: Math.floor(Date.now() / 1000) + 600 }, env.SESSION_SECRET);
      const q = new URLSearchParams({
        response_type: "code", client_id: env.KICK_CLIENT_ID, redirect_uri: callback, scope: SCOPE,
        code_challenge: challenge, code_challenge_method: "S256", state,
      });
      return redirect("https://id.kick.com/oauth/authorize?" + q, {
        "Set-Cookie": `${TX}=${tx}; Path=/callback; Max-Age=600; HttpOnly; Secure; SameSite=Lax`,
      });
    }

    // 2) Kick geri döndü
    if (url.pathname === "/callback") {
      const tx = await verify(cookie(req, TX), env.SESSION_SECRET);
      const back = tx ? tx.r : ORIGINS[0];
      const fail = (why, info = "") => (console.log("giris hata:", why, info), redirect)(`${back}/#kick_err=${why}`, { "Set-Cookie": clearTx });
      if (!tx) return fail("sure");
      if (url.searchParams.get("error")) return fail("iptal");
      const code = url.searchParams.get("code");
      if (!code || url.searchParams.get("state") !== tx.s) return fail("state");

      const tr = await fetch("https://id.kick.com/oauth/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          grant_type: "authorization_code", code, client_id: env.KICK_CLIENT_ID,
          client_secret: env.KICK_CLIENT_SECRET, redirect_uri: callback, code_verifier: tx.v,
        }),
      });
      if (!tr.ok) return fail("token", tr.status + " " + (await tr.text()).slice(0, 200));
      const tok = await tr.json();

      const ur = await fetch("https://api.kick.com/public/v1/users", { headers: { Authorization: "Bearer " + tok.access_token } });
      const u = ur.ok ? ((await ur.json()).data || [])[0] : null;

      // Kick token'ına artık ihtiyacımız yok: saklamıyoruz, iptal ediyoruz.
      const revoke = (t, h) => fetch(`https://id.kick.com/oauth/revoke?token=${encodeURIComponent(t)}&token_hint_type=${h}`, {
        method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
      }).catch(() => {});
      await Promise.all([revoke(tok.access_token, "access_token"), tok.refresh_token && revoke(tok.refresh_token, "refresh_token")]);

      if (!u || !u.name) return fail("kullanici", ur.status);
      // Sadece ad + avatar + Kick kimlik no. E-posta alınmaz.
      const session = await sign({
        id: u.user_id, n: u.name, a: u.profile_picture || "",
        exp: Math.floor(Date.now() / 1000) + SESSION_DAYS * 86400,
      }, env.SESSION_SECRET);
      // Profil sayfaları için avatarı hatırla (sadece herkese açık Kick avatarı)
      if (env.RENK && u.profile_picture) await env.RENK.put("a:" + u.name.toLowerCase(), u.profile_picture).catch(() => {});
      return redirect(`${back}${(tx.p || "/").split("#")[0]}#kick=${session}`, { "Set-Cookie": clearTx });
    }

    // 3) Site oturum belgesini doğrulatır
    if (url.pathname === "/me") {
      const h = { "Content-Type": "application/json", "Cache-Control": "no-store", ...cors(req) };
      const s = await verify((req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, ""), env.SESSION_SECRET);
      if (!s) return new Response('{"ok":false}', { status: 401, headers: h });
      return new Response(JSON.stringify({ ok: true, id: s.id, name: s.n, avatar: s.a }), { headers: h });
    }

    // 9) Yönetim paneli + site içeriği (takvim, yazılar)
    if (url.pathname === "/icerik" || url.pathname.startsWith("/yonetim/")) return yonetim(req, env, url, { verify, cors, okOrigin, secret: env.SESSION_SECRET });

    // 8) Web Push abonelikleri
    if (url.pathname.startsWith("/bildirim/")) return bildirim(req, env, url, { cors, okOrigin });

    // 6) Oyun önerileri + oylama, 7) Ayın klibi oylaması
    if (["/oyunlar", "/oyun", "/oy", "/oyun-sil", "/klipler", "/klip-oy"].includes(url.pathname)) {
      return oylama(req, env, url, { verify, cors, okOrigin, secret: env.SESSION_SECRET });
    }

    // 4) İsim renkleri: herkes okur, sadece giriş yapan kişi KENDİ rengini değiştirir
    if (url.pathname === "/renkler") {
      const h = { "Content-Type": "application/json", "Cache-Control": "public, max-age=30", ...cors(req) };
      const cache = caches.default, key = new Request("https://cache.davolta/renkler");
      let hit = await cache.match(key);
      if (!hit) {
        const out = {};
        let cur;
        do {
          const l = await env.RENK.list({ prefix: "c:", cursor: cur });
          await Promise.all(l.keys.map(async (k) => { out[k.name.slice(2)] = await env.RENK.get(k.name); }));
          cur = l.list_complete ? null : l.cursor;
        } while (cur);
        hit = new Response(JSON.stringify(out), { headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=60" } });
        await cache.put(key, hit.clone());
      }
      return new Response(hit.body, { headers: h });
    }
    if (url.pathname === "/renk" && req.method === "POST") {
      const h = { "Content-Type": "application/json", "Cache-Control": "no-store", ...cors(req) };
      if (!okOrigin(req.headers.get("Origin"))) return new Response('{"ok":false}', { status: 403, headers: h });
      const s = await verify((req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, ""), env.SESSION_SECRET);
      if (!s) return new Response('{"ok":false}', { status: 401, headers: h });
      const body = await req.json().catch(() => ({}));
      const c = String(body.c || "").toLowerCase();
      const k = "c:" + String(s.n).toLowerCase();
      if (c === "") await env.RENK.delete(k);
      else if (PALET.includes(c)) await env.RENK.put(k, c);
      else return new Response('{"ok":false,"err":"renk"}', { status: 400, headers: h });
      await caches.default.delete(new Request("https://cache.davolta/renkler"));
      return new Response(JSON.stringify({ ok: true, c }), { headers: h });
    }
    // 5) Profil avatarı: girişte kaydedilen ya da Kick kanal sayfasından (7 gün saklanır)
    if (url.pathname === "/avatar") {
      const h = { "Content-Type": "application/json", "Cache-Control": "public, max-age=3600", ...cors(req) };
      const n = String(url.searchParams.get("u") || "").toLowerCase();
      if (!/^[a-z0-9_]{2,25}$/.test(n)) return new Response('{"a":""}', { headers: h });
      let a = await env.RENK.get("a:" + n);
      if (!a) {
        a = await kanalAvatar(n).catch(() => "");
        if (a) await env.RENK.put("a:" + n, a, { expirationTtl: 7 * 86400 });
      }
      return new Response(JSON.stringify({ a: a || "" }), { headers: h });
    }

    if (url.pathname === "/") return new Response("davolta-giris çalışıyor", { headers: { "Content-Type": "text/plain; charset=utf-8" } });
    return new Response("yok", { status: 404 });
  },
};

// ---- Canlı yayın durumu ----
// Önce Kick'in resmi API'si (uygulama token'ı ile, sadece okuma), olmazsa eski v2 ucu.
async function appToken(env) {
  const cache = caches.default, key = new Request("https://cache.davolta/apptoken");
  const hit = await cache.match(key);
  if (hit) return hit.text();
  const r = await fetch("https://id.kick.com/oauth/token", {
    method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "client_credentials", client_id: env.KICK_CLIENT_ID, client_secret: env.KICK_CLIENT_SECRET }),
  });
  if (!r.ok) throw new Error("apptoken " + r.status);
  const j = await r.json();
  const ttl = Math.max(60, Math.min(+j.expires_in || 3600, 86400) - 300);
  await cache.put(key, new Response(j.access_token, { headers: { "Cache-Control": "max-age=" + ttl } }));
  return j.access_token;
}

async function canliDurum(env) {
  try {
    const tok = await appToken(env);
    const r = await fetch("https://api.kick.com/public/v1/channels?slug=davoltaa", { headers: { Authorization: "Bearer " + tok } });
    if (r.ok) {
      const c = ((await r.json()).data || [])[0];
      if (c) {
        const s = c.stream || {};
        return { live: !!s.is_live, title: c.stream_title || "", game: (c.category || {}).name || "", viewers: +s.viewer_count || 0, started: s.start_time || null, src: "v1" };
      }
    }
  } catch (e) { console.log("canli v1:", String(e)); }
  const r2 = await fetch("https://kick.com/api/v2/channels/davoltaa", { headers: { Accept: "application/json", "User-Agent": "Mozilla/5.0" } });
  if (!r2.ok) return { live: false, err: true };
  const ls = (await r2.json()).livestream;
  if (!ls) return { live: false, src: "v2" };
  return { live: !!ls.is_live, title: ls.session_title || "", game: ((ls.categories || [])[0] || {}).name || "", viewers: +ls.viewer_count || 0, started: ls.start_time || ls.created_at || null, src: "v2" };
}

async function kanalAvatar(n) {
  const r = await fetch("https://kick.com/api/v2/channels/" + n, { headers: { Accept: "application/json", "User-Agent": "Mozilla/5.0" } });
  if (!r.ok) return "";
  const j = await r.json();
  const a = (j.user || {}).profile_pic || "";
  return a.startsWith("https://") ? a : "";
}
