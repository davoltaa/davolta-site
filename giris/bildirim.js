import { dcYayin } from "./discord.js";
// Web Push: "Davolta yayında!" bildirimi.
// Bildirim gövdesiz (payload yok) gönderilir; sitedeki sw.js bildirimi gösterirken başlık/oyunu /canli'dan okur.
// Bu sayede şifreleme gerekmez, sadece VAPID imzası (ES256) yeterli.
//   push:<hash>   abonelik (değer: endpoint)
//   push-durum    son görülen yayın durumu {live, started}
// Özel anahtar: secret VAPID_JWK (JWK). Açık anahtar: VAPID_PUBLIC.

const PUSH_HOSTS = [/\.googleapis\.com$/, /\.mozilla\.com$/, /\.mozaws\.net$/, /\.notify\.windows\.com$/, /^web\.push\.apple\.com$/, /\.push\.apple\.com$/];

const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const enc = new TextEncoder();
async function sha(s) { return b64u(await crypto.subtle.digest("SHA-256", enc.encode(s))).slice(0, 32); }

let keyP;
function vapidKey(env) {
  keyP = keyP || crypto.subtle.importKey("jwk", JSON.parse(env.VAPID_JWK), { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  return keyP;
}
async function vapidAuth(env, endpoint) {
  const aud = new URL(endpoint).origin;
  const head = b64u(enc.encode(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const body = b64u(enc.encode(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: "https://davoltamedia.com" })));
  const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, await vapidKey(env), enc.encode(head + "." + body));
  return `vapid t=${head}.${body}.${b64u(sig)}, k=${env.VAPID_PUBLIC}`;
}

async function gonder(env, endpoint) {
  const r = await fetch(endpoint, {
    method: "POST",
    headers: { Authorization: await vapidAuth(env, endpoint), TTL: "3600", Urgency: "high", Topic: "davolta-canli", "Content-Length": "0" },
  });
  return r.status;
}

async function hepsineGonder(env) {
  let cursor, sent = 0, gone = 0;
  do {
    const l = await env.RENK.list({ prefix: "push:", cursor });
    const res = await Promise.all(l.keys.map(async (k) => {
      const ep = (k.metadata || {}).e || await env.RENK.get(k.name);
      if (!ep) return;
      const st = await gonder(env, ep).catch(() => 0);
      if (st === 404 || st === 410) { await env.RENK.delete(k.name); gone++; } else if (st >= 200 && st < 300) sent++;
    }));
    cursor = l.list_complete ? null : l.cursor;
  } while (cursor);
  return { sent, gone };
}

// Cron (dakikada bir): kapalı -> açık geçişinde bir kez gönder
export async function bildirimCron(env, canliDurum) {
  const d = await canliDurum(env).catch(() => null);
  if (!d || d.err) return;
  const prev = JSON.parse((await env.RENK.get("push-durum")) || "null");
  const now = { live: !!d.live, started: d.started || null };
  if (!prev) { await env.RENK.put("push-durum", JSON.stringify(now)); return; } // ilk çalıştırmada gönderme
  const yeniYayin = now.live && (!prev.live || (now.started && now.started !== prev.started));
  if (now.live !== prev.live || now.started !== prev.started) await env.RENK.put("push-durum", JSON.stringify(now));
  if (yeniYayin) {
    await dcYayin(env, d).catch((e) => console.log("discord duyuru:", e && e.message));   // Discord #yayın-bildirimi
    const r = await hepsineGonder(env);
    console.log("bildirim gönderildi:", JSON.stringify(r));
  }
}

export async function bildirim(req, env, url, { cors, okOrigin, izin }) {
  const h = { "Content-Type": "application/json", "Cache-Control": "no-store", ...cors(req) };
  const out = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: h });
  if (url.pathname === "/bildirim/anahtar") return out({ key: env.VAPID_PUBLIC });
  if (req.method !== "POST" || !okOrigin(req.headers.get("Origin"))) return out({ ok: false }, 403);
  const body = await req.json().catch(() => ({}));
  const ep = String((body.sub && body.sub.endpoint) || body.endpoint || "");
  let host;
  try { host = new URL(ep).hostname; } catch { return out({ ok: false }, 400); }
  if (!ep.startsWith("https://") || ep.length > 1000 || !PUSH_HOSTS.some((r) => r.test(host))) return out({ ok: false }, 400);
  const key = "push:" + await sha(ep);
  if (url.pathname === "/bildirim/abone") {
    await env.RENK.put(key, ep, { metadata: { e: ep.length < 900 ? ep : undefined } });
    return out({ ok: true });
  }
  if (url.pathname === "/bildirim/iptal") {
    await env.RENK.delete(key);
    return out({ ok: true });
  }
  if (url.pathname === "/bildirim/dene") {
    // Sadece kendi aboneliğine deneme bildirimi (abone değilse gönderilmez)
    if (!(await env.RENK.get(key))) return out({ ok: false }, 404);
    if (!(await izin(env, "RL_DENE", key))) return out({ ok: false, err: "yavas" }, 429);
    const st = await gonder(env, ep).catch(() => 0);
    return out({ ok: st >= 200 && st < 300, st });
  }
  return out({ ok: false }, 404);
}
