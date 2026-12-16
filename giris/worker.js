import { oylama } from "./oylama.js";
import { bildirim, bildirimCron } from "./bildirim.js";
import { yonetim, takipciCron } from "./yonetim.js";
import { karakterApi } from "./karakter_api.js";
import { aktif } from "./aktif.js";
import { ekonomi, ekonomiCron } from "./ekonomi.js";
import { idle } from "./is.js";
import { soru } from "./soru.js";
import { geribildirim } from "./geribildirim.js";
import { kampOlay, kickAbonelik } from "./kamp_olay.js";
import { arena, yayinCron } from "./arena.js";
import { odulHttp, tokSakla } from "./odul.js";
import { ziyaret, ziyaretTemizle } from "./ziyaret.js";
import { KampOda, kampOdaHttp } from "./kamp_oda.js";
import { bayrak } from "./bayrak.js";
import { BilekOda, bilekHttp } from "./bilek.js";
import { botHttp, botCron } from "./bot.js";
import { discordHttp, dcCron } from "./discord.js";
export { KampOda, BilekOda };   // Durable Object sınıfı (wrangler.toml: KAMP_ODA)
// davoltamedia.com — "Kick ile giriş" arka ucu (Cloudflare Worker)
//
// Akış: site -> /login -> Kick (id.kick.com, sadece user:read) -> /callback
//   -> Kick'ten kullanıcı adı + avatar alınır, Kick token'ı hemen iptal edilir
//   -> imzalı kısa oturum belgesi siteye geri verilir (#kick=...).
// Şifre hiçbir zaman buraya gelmez. Client Secret sadece Cloudflare secret'ta durur.
//
// Secret'lar (wrangler secret put): KICK_CLIENT_SECRET, SESSION_SECRET
// Değişken (wrangler.toml): KICK_CLIENT_ID

const ORIGINS = ["https://davoltamedia.com"];
const okOrigin = (o) => ORIGINS.includes(o);
const SCOPE = "user:read";
// Kick canlı küçük resmi (Yayın Odası sahnesindeki piksel ekran); kanal ID 83595058 = davoltaa
const KARE = "https://web.kick.com/api/v1/channels/83595058/thumbnail.jpeg?height=360";
const SESSION_DAYS = 14;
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
    ? { "Access-Control-Allow-Origin": o, "Access-Control-Allow-Headers": "Authorization, Content-Type", "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE", Vary: "Origin" }
    : {};
}

const SEC = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "X-Frame-Options": "DENY",
  "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'",
  "Strict-Transport-Security": "max-age=31536000",
  "Cross-Origin-Resource-Policy": "cross-origin",
};
const ip = (req) => req.headers.get("CF-Connecting-IP") || "?";
// Cloudflare rate limiting binding'i yoksa (ör. yerel test) serbest bırak
async function izin(env, name, key) {
  try { return env[name] ? (await env[name].limit({ key })).success : true; } catch { return true; }
}
const cok = (req) => new Response('{"ok":false,"err":"yavas"}', { status: 429, headers: { "Content-Type": "application/json", "Retry-After": "60", ...cors(req) } });

export default {
  // Dakikada bir: yayın açıldıysa abonelere bildirim
  async scheduled(event, env, ctx) {
    if (event.cron === "0 4 * * *") ctx.waitUntil(Promise.all([takipciCron(env), ekonomiCron(env), ziyaretTemizle(env)]));
    else ctx.waitUntil(Promise.all([bildirimCron(env, canliDurum), kickAbonelik(env, appToken), yayinCron(env, canliDurum), botCron(env).catch((e) => console.log("botCron:", e && e.message)),
      new Date().getUTCMinutes() % 10 === 0 ? dcCron(env).catch((e) => console.log("dcCron:", e && e.message)) : null]));
  },
  async fetch(req, env, ctx) {
    let res;
    try { res = await handle(req, env, ctx); }
    catch (e) {
      console.log("hata:", e && e.name, e && String(e.message).slice(0, 120)); // iç ayrıntı istemciye gitmez
      res = new Response('{"ok":false,"err":"sunucu"}', { status: 500, headers: { "Content-Type": "application/json", ...cors(req) } });
    }
    if (res.status === 101 || res.webSocket) return res;   // WebSocket yanıtı yeniden kurulamaz (kamp odası)
    const h = new Headers(res.headers);
    for (const [k, v] of Object.entries(SEC)) if (!h.has(k)) h.set(k, v);
    return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
  },
};

async function handle(req, env, ctx) {
    const url = new URL(req.url);
    // Oturum doğrulama: imza + süre + çıkışta iptal edilmiş mi
    const verifySess = async (t) => {
      const s = await verify(t, env.SESSION_SECRET);
      if (!s || !s.n) return null;
      if (s.sid && await env.RENK.get("rv:" + s.sid)) return null;
      return s;
    };
    const bearer = () => (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    const helpers = { verify: (t) => verifySess(t), cors, okOrigin, secret: env.SESSION_SECRET, adminId: String(env.ADMIN_ID || ""),
      kick: async (path) => fetch("https://api.kick.com" + path, { headers: { Authorization: "Bearer " + (await appToken(env)), Accept: "application/json" } }) };
    // Kick webhook'u: imzayla doğrulanır; Kick'in IP'leri genel yazma sınırına takılmasın diye sınırdan önce
    if (url.pathname === "/kick/webhook" || url.pathname === "/kick/tunel" || url.pathname === "/kick/son" || url.pathname === "/kick/kuyruk") return kampOlay(req, env, url, helpers, ctx);
    // Gerçek zamanlı kamp odası (deneme, ?gz=1): WebSocket. Sadece sitemizden; IP başına dakikada 20 bağlantı.
    if (url.pathname === "/kamp/ws") {
      if (!okOrigin(req.headers.get("Origin"))) return new Response("izin yok", { status: 403 });
      if (!(await izin(env, "RL_YAZ", "ws:" + ip(req)))) return new Response("yavaş", { status: 429 });
      return kampOdaHttp(req, env);
    }
    // Bilek güreşi WebSocket'i (online 1'e 1): sadece sitemizden, IP başına dakikada 20 bağlantı
    if (url.pathname === "/bilek/ws") {
      if (!(await izin(env, "RL_YAZ", "ws:" + ip(req)))) return new Response("yavaş", { status: 429 });
      return bilekHttp(req, env, url, { ...helpers, imzala: (o) => sign(o, env.SESSION_SECRET + ":bilek"), imzaCoz: (t) => verify(t, env.SESSION_SECRET + ":bilek") });
    }
    // Ziyaret sayacı: kendi sınırı var (ayrı anahtar), kullanıcının yazma hakkını yemesin diye genel sınırdan önce
    if (url.pathname === "/z" || url.pathname === "/z/durum") return ziyaret(req, env, url, { ...helpers, izin, ip });
    // Hız sınırları: giriş uçları ve tüm yazma (POST) istekleri IP başına
    if ((url.pathname === "/login" || url.pathname === "/callback") && !(await izin(env, "RL_GIRIS", ip(req)))) return new Response("Çok fazla deneme, 1 dakika sonra tekrar dene.", { status: 429, headers: { "Content-Type": "text/plain; charset=utf-8", "Retry-After": "60" } });
    if (!["GET", "HEAD", "OPTIONS"].includes(req.method) && !(await izin(env, "RL_YAZ", ip(req)))) return cok(req);
    const callback = url.origin + "/callback";

    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(req) });

    // 0) Canlı yayın durumu (sitedeki rozet için), 45 sn önbellekli
    if (url.pathname === "/canli") {
      const h = { "Content-Type": "application/json", "Cache-Control": "public, max-age=30", ...cors(req) };
      const cache = caches.default, key = new Request("https://cache.davolta/canli");
      let hit = await cache.match(key);
      if (!hit) {
        const data = await canliDurum(env).catch(() => ({ live: false, err: true }));
        hit = new Response(JSON.stringify(data), { headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=" + (data.err ? 10 : 45) } });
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
      const nn = url.searchParams.get("n") || "";
      const nonce = /^[A-Za-z0-9_-]{16,64}$/.test(nn) ? nn : "";
      const tx = await sign({ s: state, v: verifier, r: back, p: path, n: nonce, exp: Math.floor(Date.now() / 1000) + 600 }, env.SESSION_SECRET);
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
      if (!tr.ok) return fail("token", tr.status);
      const tok = await tr.json();

      const ur = await fetch("https://api.kick.com/public/v1/users", { headers: { Authorization: "Bearer " + tok.access_token } });
      const u = ur.ok ? ((await ur.json()).data || [])[0] : null;

      // Yayıncı yetkisi akışı (sadakat ödülleri): sadece ADMIN_ID hesabı; token şifreli saklanır, iptal edilmez
      if (tx.y) {
        if (!u || String(u.user_id) !== String(env.ADMIN_ID || "")) { await fetch(`https://id.kick.com/oauth/revoke?token=${encodeURIComponent(tok.access_token)}&token_hint_type=access_token`, { method: "POST" }).catch(() => {}); return fail("yayinci"); }
        await tokSakla(env, tok);
        return redirect(`${back}/yonetim.html#yayinci=ok`, { "Set-Cookie": clearTx });
      }
      // Kick token'ına artık ihtiyacımız yok: saklamıyoruz, iptal ediyoruz.
      const revoke = (t, h) => fetch(`https://id.kick.com/oauth/revoke?token=${encodeURIComponent(t)}&token_hint_type=${h}`, {
        method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
      }).catch(() => {});
      await Promise.all([revoke(tok.access_token, "access_token"), tok.refresh_token && revoke(tok.refresh_token, "refresh_token")]);

      if (!u || !u.name) return fail("kullanici", ur.status);
      // Sadece ad + avatar + Kick kimlik no. E-posta alınmaz.
      const session = await sign({
        id: u.user_id, n: u.name, a: /^https:\/\//.test(u.profile_picture || "") ? u.profile_picture : "", sid: rand(12),
        exp: Math.floor(Date.now() / 1000) + SESSION_DAYS * 86400,
      }, env.SESSION_SECRET);
      // Profil sayfaları için avatarı hatırla (sadece herkese açık Kick avatarı)
      if (env.RENK && /^https:\/\//.test(u.profile_picture || "")) await env.RENK.put("a:" + u.name.toLowerCase(), u.profile_picture).catch(() => {});
      // Not: Kick'in cevabındaki e-posta alanı hiçbir yere yazılmaz/loglanmaz; sadece id, ad, avatar kullanılır.
      return redirect(`${back}${(tx.p || "/").split("#")[0]}#kick=${session}&n=${tx.n || ""}`, { "Set-Cookie": clearTx });
    }

    // 3) Site oturum belgesini doğrulatır
    if (url.pathname === "/me") {
      const h = { "Content-Type": "application/json", "Cache-Control": "no-store", ...cors(req) };
      const s = await verifySess(bearer());
      if (!s) return new Response('{"ok":false}', { status: 401, headers: h });
      return new Response(JSON.stringify({ ok: true, id: s.id, name: s.n, avatar: s.a }), { headers: h });
    }
    // Çıkış: bu oturum belgesini sunucuda da geçersiz kıl
    if (url.pathname === "/cikis" && req.method === "POST") {
      const h = { "Content-Type": "application/json", "Cache-Control": "no-store", ...cors(req) };
      if (!okOrigin(req.headers.get("Origin"))) return new Response('{"ok":false}', { status: 403, headers: h });
      const s = await verifySess(bearer());
      if (s && s.sid) await env.RENK.put("rv:" + s.sid, "1", { expirationTtl: Math.max(60, Math.ceil(s.exp - Date.now() / 1000)) });
      return new Response('{"ok":true}', { headers: h });
    }

    // 9) Yönetim paneli + site içeriği (takvim, yazılar)
    if (url.pathname === "/icerik" || url.pathname === "/takipci" || url.pathname.startsWith("/yonetim/")) return yonetim(req, env, url, helpers);

    // 13) Pikselli oyun tahmini: 1 Aralık 2026'da kaldırıldı (yedek: git tag yedek-pikselli-kaldirma-oncesi). D1 tahmin_* tabloları kullanılmıyor, silinmedi.

    // 12) DavCoin: cüzdan ve dükkân
    if (url.pathname === "/cuzdan" || url.pathname === "/satin-al" || url.pathname === "/coinler" || url.pathname === "/gunluk") return ekonomi(req, env, url, helpers);

    // 11) Sitede aktiflik (nabız) ve aktifler listesi
    if (["/is", "/sat", "/koleksiyon"].includes(url.pathname)) return idle(req, env, url, helpers);
    if (["/yayin-ozet", "/ayin", "/arena", "/duello/istatistik", "/cekilis"].includes(url.pathname) || url.pathname.startsWith("/cekilis/")) return arena(req, env, url, helpers);
    // Kick sadakat ödülleri (ODUL_AKTIF=1 değilse 404): yayıncı yetkisi + ödül kurulumu
    if (url.pathname.startsWith("/bot/")) return botHttp(req, env, url, helpers);
    // Discord bağlama + Kick abonesine otomatik rol (giris/discord.js). Bilet ayrı anahtarla imzalanır.
    if (url.pathname.startsWith("/discord/")) return discordHttp(req, env, url, { ...helpers, imzala: (o) => sign(o, env.SESSION_SECRET + ":discord"), imzaCoz: (t) => verify(t, env.SESSION_SECRET + ":discord") });
    if (url.pathname.startsWith("/yayinci/") || url.pathname.startsWith("/odul/")) return odulHttp(req, env, url, helpers, {
      bilet: (p) => sign(p, env.SESSION_SECRET), dogrula: (b) => verify(b, env.SESSION_SECRET),
      basla: async (scope) => {
        const state = rand(16), verifier = rand(48);
        const challenge = b64u(await crypto.subtle.digest("SHA-256", enc.encode(verifier)));
        const tx = await sign({ s: state, v: verifier, r: ORIGINS[0], p: "/yonetim.html", n: "", y: 1, exp: Math.floor(Date.now() / 1000) + 600 }, env.SESSION_SECRET);
        const q = new URLSearchParams({ response_type: "code", client_id: env.KICK_CLIENT_ID, redirect_uri: callback, scope, code_challenge: challenge, code_challenge_method: "S256", state });
        return redirect("https://id.kick.com/oauth/authorize?" + q, { "Set-Cookie": `${TX}=${tx}; Path=/callback; Max-Age=600; HttpOnly; Secure; SameSite=Lax` });
      },
    });
    if (url.pathname.startsWith("/kamp/")) return kampOlay(req, env, url, helpers, ctx);
    if (url.pathname === "/geribildirim" || url.pathname.startsWith("/geribildirim/")) return geribildirim(req, env, url, { ...helpers, ip });
    if (url.pathname === "/soru" || url.pathname.startsWith("/soru/")) return soru(req, env, url, helpers);
    // Bayrak Bilmece sıralaması (sunucu puanlar; coin ödülü yok)
    if (url.pathname.startsWith("/bayrak/")) return bayrak(req, env, url, { ...helpers, imzala: (o) => sign(o, env.SESSION_SECRET), imzaCoz: (t) => verify(t, env.SESSION_SECRET) });
    // Bilek güreşi: bilet (giriş) ve sıralama. Bilet ayrı anahtarla imzalanır, oturum belgesi yerine geçemez.
    if (url.pathname.startsWith("/bilek/")) return bilekHttp(req, env, url, { ...helpers, imzala: (o) => sign(o, env.SESSION_SECRET + ":bilek"), imzaCoz: (t) => verify(t, env.SESSION_SECRET + ":bilek") });
    if (["/nabiz", "/aktifler", "/saat", "/ayril"].includes(url.pathname)) return aktif(req, env, url, { ...helpers, canliDurum });

    // 10) Yayın Odası karakterleri
    if (url.pathname === "/karakter" || url.pathname === "/karakterler") return karakterApi(req, env, url, helpers);

    // 8) Web Push abonelikleri
    if (url.pathname.startsWith("/bildirim/")) return bildirim(req, env, url, { cors, okOrigin, izin });

    // 6) Oyun önerileri + oylama, 7) Ayın klibi oylaması
    if (["/oyunlar", "/oyun", "/oy", "/oyun-sil", "/klipler", "/klip-oy", "/kategori"].includes(url.pathname)) {
      return oylama(req, env, url, helpers);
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
      const s = await verifySess(bearer());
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
        if (!(await izin(env, "RL_GIRIS", "av:" + ip(req)))) return new Response('{"a":""}', { headers: h });
        a = await kanalAvatar(n).catch(() => "");
        if (a) await env.RENK.put("a:" + n, a, { expirationTtl: 7 * 86400 });
      }
      return new Response(JSON.stringify({ a: a || "" }), { headers: h });
    }

    if (url.pathname === "/") return new Response("davolta-giris çalışıyor", { headers: { "Content-Type": "text/plain; charset=utf-8" } });
    return new Response("yok", { status: 404 });
}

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
        return { live: !!s.is_live, title: c.stream_title || "", game: (c.category || {}).name || "", viewers: +s.viewer_count || 0, started: s.start_time || null, kare: s.is_live ? KARE : null, src: "v1" };
      }
    }
  } catch (e) { console.log("canli v1:", String(e)); }
  const r2 = await fetch("https://kick.com/api/v2/channels/davoltaa", { headers: { Accept: "application/json", "User-Agent": "Mozilla/5.0" } });
  if (!r2.ok) return { live: false, err: true };
  const ls = (await r2.json()).livestream;
  if (!ls) return { live: false, src: "v2" };
  return { kare: ls.is_live ? KARE : null, live: !!ls.is_live, title: ls.session_title || "", game: ((ls.categories || [])[0] || {}).name || "", viewers: +ls.viewer_count || 0, started: ls.start_time || ls.created_at || null, src: "v2" };
}

async function kanalAvatar(n) {
  const r = await fetch("https://kick.com/api/v2/channels/" + n, { headers: { Accept: "application/json", "User-Agent": "Mozilla/5.0" } });
  if (!r.ok) return "";
  const j = await r.json();
  const a = (j.user || {}).profile_pic || "";
  return a.startsWith("https://") ? a : "";
}
