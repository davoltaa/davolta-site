// Discord: Kick hesabını Discord'a bağla → Kick abonesine otomatik "Abone" rolü; yayın başlayınca Discord'a duyuru.
//
// Bağlama: site (Kick ile giriş yapmış) POST /discord/bilet → {url}
//   → GET /discord/bagla?b=… (çerez: tek seferlik nonce) → Discord onay ekranı (identify + guilds.join)
//   → GET /discord/donus → Discord kimliği alınır, kişi sunucuya eklenir (zaten üyeyse rolleri ellenmez),
//     aboneyse Abone rolü verilir. Discord token'ı hemen iptal edilir, SAKLANMAZ. E-posta istenmez.
// Abonelik: Kick'in imzalı webhook'u (kamp_olay.js) → aboneKaydet → bağlıysa rol verilir.
//   dcCron (10 dk'da bir): süresi dolanın rolü alınır, başarısız olan rol işlemleri tekrar denenir.
// Yönetim (sadece ADMIN_ID): GET /discord/liste, POST /discord/elle {ad, gun} (sistem kurulmadan önceki aboneler için)
//
// Secret (wrangler secret put): DISCORD_CLIENT_SECRET, DISCORD_BOT_TOKEN
// Değişken (wrangler.toml): DISCORD_CLIENT_ID, DISCORD_GUILD_ID, DISCORD_ABONE_ROL, (isteğe bağlı) DISCORD_YAYIN_KANAL, DISCORD_YAYIN_ROL
const API = "https://discord.com/api/v10";
const SITE = "https://davoltamedia.com";
export const DC = { pay: 2 * 86400e3, ay: 30 * 86400e3, maxGun: 400 };   // pay: abonelik bitince 2 gün tolerans (yenileme gecikebilir)
const json = (d, c = {}, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...c } });
const redirect = (u, h = {}) => new Response(null, { status: 302, headers: { Location: u, "Cache-Control": "no-store", ...h } });
const rand = () => Array.from(crypto.getRandomValues(new Uint8Array(18)), (b) => b.toString(16).padStart(2, "0")).join("");
const cerez = (req, ad) => { const m = (req.headers.get("Cookie") || "").match(new RegExp("(?:^|;\\s*)" + ad + "=([^;]+)")); return m ? m[1] : null; };
const NC = "dg_dc";
export const dcAyarli = (env) => !!(env.DISCORD_CLIENT_ID && env.DISCORD_CLIENT_SECRET && env.DISCORD_BOT_TOKEN && env.DISCORD_GUILD_ID && env.DISCORD_ABONE_ROL);

function bot(env, method, yol, govde) {
  return fetch(API + yol, { method, signal: AbortSignal.timeout(8000),
    headers: { Authorization: "Bot " + env.DISCORD_BOT_TOKEN, "Content-Type": "application/json", "X-Audit-Log-Reason": "Davolta Kick abonelik" },
    body: govde ? JSON.stringify(govde) : undefined });
}
// Rol ver/al. true = Discord'da istenen durum oldu (üye sunucuda yoksa alma işlemi de "oldu" sayılır)
async function rolAyarla(env, did, ver) {
  const r = await bot(env, ver ? "PUT" : "DELETE", `/guilds/${env.DISCORD_GUILD_ID}/members/${did}/roles/${env.DISCORD_ABONE_ROL}`);
  if (r.ok) return true;
  if (r.status === 404 && !ver) return true;
  console.log("discord rol:", ver ? "ver" : "al", r.status);
  return false;
}

// ---- Abonelik kaydı (Kick webhook'undan) ----
const anahtar = (uid, ad) => (uid ? String(uid) : "ad:" + String(ad || "").toLowerCase());
export async function aboneBitis(env, uid, ad) {
  const r = await env.DB.prepare("SELECT MAX(bitis) b FROM kick_abone WHERE uid IN (?, ?)").bind(uid ? String(uid) : "-", "ad:" + String(ad || "").toLowerCase()).first("b");
  return r || 0;
}
const aktif = (bitis, now = Date.now()) => bitis + DC.pay > now;
// bitis: ms. Daha uzun olan kalır (renewal geç gelirse kısalmasın).
export async function aboneKaydet(env, uid, ad, bitis) {
  if (!uid && !ad) return;
  if (!Number.isFinite(bitis) || bitis <= 0) bitis = Date.now() + DC.ay;
  await env.DB.prepare("INSERT INTO kick_abone(uid, ad, bitis, t) VALUES (?,?,?,?) ON CONFLICT(uid) DO UPDATE SET ad=excluded.ad, bitis=MAX(kick_abone.bitis, excluded.bitis), t=excluded.t")
    .bind(anahtar(uid, ad), String(ad || "").slice(0, 40), Math.round(bitis), Date.now()).run();
  if (dcAyarli(env)) await senkron(env, uid, ad).catch((e) => console.log("discord senkron:", e && e.message));
}
// Kick webhook gövdesinden bitiş: expires_at varsa o, yoksa başlangıç + ay sayısı
export function bitisHesapla(d, ay = 1) {
  const e = Date.parse((d && d.expires_at) || "");
  if (Number.isFinite(e)) return e;
  const b = Date.parse((d && d.created_at) || "") || Date.now();
  return b + Math.max(1, Math.min(12, +ay || 1)) * DC.ay;
}

// Bağlı kişinin rolünü abonelik durumuna eşitle
async function satirSenkron(env, row, now = Date.now()) {
  const ister = aktif(await aboneBitis(env, row.kick_id, row.kick_ad), now) ? 1 : 0;
  if (ister === row.rol) return false;
  if (await rolAyarla(env, row.discord_id, !!ister)) await env.DB.prepare("UPDATE discord_bag SET rol=? WHERE kick_id=?").bind(ister, row.kick_id).run();
  return true;
}
async function senkron(env, uid, ad) {
  const row = await env.DB.prepare("SELECT kick_id, kick_ad, discord_id, rol FROM discord_bag WHERE kick_id=? OR kick_ad_lc=?").bind(uid ? String(uid) : "-", String(ad || "").toLowerCase()).first();
  if (row) await satirSenkron(env, row);
}
// 10 dakikada bir: süresi dolanın rolünü al, yarım kalanları tekrar dene (tablo küçük; Discord'a sadece fark varsa gidilir)
export async function dcCron(env) {
  if (!dcAyarli(env)) return;
  const rows = (await env.DB.prepare("SELECT kick_id, kick_ad, discord_id, rol FROM discord_bag").all()).results || [];
  let n = 0;
  for (const row of rows) { if (await satirSenkron(env, row)) n++; if (n >= 40) break; }   // Discord hız sınırına takılmasın
}

// ---- Yayın başladı duyurusu (bildirim.js, yeni yayında bir kez çağırır) ----
export async function dcYayin(env, d) {
  if (!env.DISCORD_BOT_TOKEN || !env.DISCORD_YAYIN_KANAL) return;
  // DISCORD_YAYIN_ROL: boş = kimse etiketlenmez · "everyone" = @everyone · rol no = o rol
  const rol = env.DISCORD_YAYIN_ROL ? String(env.DISCORD_YAYIN_ROL) : "", herkes = rol === "everyone";
  const r = await bot(env, "POST", `/channels/${env.DISCORD_YAYIN_KANAL}/messages`, {
    content: (herkes ? "@everyone " : /^\d+$/.test(rol) ? `<@&${rol}> ` : "") + "🔴 **Davolta yayında!** Gel takıl: https://kick.com/davoltaa",
    allowed_mentions: herkes ? { parse: ["everyone"] } : { parse: [], roles: /^\d+$/.test(rol) ? [rol] : [] },
    embeds: [{ title: String(d.title || "Yayındayız").slice(0, 200), url: "https://kick.com/davoltaa", color: 0x53fc18,
      description: d.game ? "🎮 " + String(d.game).slice(0, 100) : undefined,
      image: d.kare ? { url: d.kare + "&t=" + Date.now() } : undefined }],
  });
  if (!r.ok) console.log("discord duyuru:", r.status);
}

// ---- HTTP ----
// H: worker.js yardımcıları + imzala/imzaCoz (ayrı anahtarla: oturum belgesi yerine geçemez)
export async function discordHttp(req, env, url, H) {
  const c = H.cors(req), p = url.pathname, now = Date.now();
  const oturum = async () => H.verify((req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, ""));
  const donusUrl = url.origin + "/discord/donus";
  const geri = (yol, sonuc, ek = {}) => redirect(SITE + (/^\/(?!\/)[\w.\-\/?=&%]*$/.test(yol || "") ? yol.split("#")[0] : "/") + "#discord=" + sonuc, ek);

  // 1) Site: bağlama bileti (5 dk). Tarayıcı yönlendirmesinde Authorization başlığı gitmediği için.
  if (p === "/discord/bilet" && req.method === "POST") {
    if (!H.okOrigin(req.headers.get("Origin"))) return json({ ok: false }, c, 403);
    const s = await oturum(); if (!s) return json({ ok: false }, c, 401);
    if (!dcAyarli(env)) return json({ ok: false, err: "kapali" }, c, 503);
    const b = await req.json().catch(() => ({}));
    const bilet = await H.imzala({ k: String(s.id), n: s.n, p: String(b.p || "/"), exp: Math.floor(now / 1000) + 300 });
    return json({ ok: true, url: url.origin + "/discord/bagla?b=" + encodeURIComponent(bilet) }, c);
  }
  // 2) Discord onay ekranına gönder
  if (p === "/discord/bagla") {
    const b = await H.imzaCoz(url.searchParams.get("b") || "");
    if (!b || !b.k || !dcAyarli(env)) return geri("/", "hata");
    const nonce = rand();
    const state = await H.imzala({ k: b.k, n: b.n, p: b.p, o: nonce, exp: Math.floor(now / 1000) + 600 });
    const q = new URLSearchParams({ response_type: "code", client_id: env.DISCORD_CLIENT_ID, redirect_uri: donusUrl, scope: "identify guilds.join", state, prompt: "consent" });
    return redirect("https://discord.com/oauth2/authorize?" + q, { "Set-Cookie": `${NC}=${nonce}; Path=/discord/donus; Max-Age=600; HttpOnly; Secure; SameSite=Lax` });
  }
  // 3) Discord geri döndü
  if (p === "/discord/donus") {
    const temiz = { "Set-Cookie": `${NC}=; Path=/discord/donus; Max-Age=0; HttpOnly; Secure; SameSite=Lax` };
    const st = await H.imzaCoz(url.searchParams.get("state") || "");
    if (!st || !st.o || cerez(req, NC) !== st.o) return geri(st && st.p, "sure", temiz);
    if (url.searchParams.get("error") || !url.searchParams.get("code")) return geri(st.p, "iptal", temiz);
    const tr = await fetch(API + "/oauth2/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ grant_type: "authorization_code", code: url.searchParams.get("code"), redirect_uri: donusUrl, client_id: env.DISCORD_CLIENT_ID, client_secret: env.DISCORD_CLIENT_SECRET }) });
    if (!tr.ok) { console.log("discord token:", tr.status); return geri(st.p, "hata", temiz); }
    const tok = await tr.json();
    const iptal = () => fetch(API + "/oauth2/token/revoke", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ token: tok.access_token, token_type_hint: "access_token", client_id: env.DISCORD_CLIENT_ID, client_secret: env.DISCORD_CLIENT_SECRET }) }).catch(() => {});
    try {
      const ur = await fetch(API + "/users/@me", { headers: { Authorization: "Bearer " + tok.access_token } });
      const u = ur.ok ? await ur.json() : null;
      if (!u || !/^\d{5,25}$/.test(String(u.id || ""))) return geri(st.p, "hata", temiz);
      const did = String(u.id), dad = String(u.global_name || u.username || "").slice(0, 40);
      // Eski bağlar: bu Kick hesabının eski Discord'u ya da bu Discord'un eski Kick hesabı → rolü temizle, bağı sil
      const eski = (await env.DB.prepare("SELECT kick_id, discord_id, rol FROM discord_bag WHERE kick_id=? OR discord_id=?").bind(st.k, did).all()).results || [];
      for (const e of eski) if (e.rol && e.discord_id !== did) await rolAyarla(env, e.discord_id, false);
      await env.DB.prepare("DELETE FROM discord_bag WHERE kick_id=? OR discord_id=?").bind(st.k, did).run();
      const abone = aktif(await aboneBitis(env, st.k, st.n), now);
      // Sunucuya ekle (zaten üyeyse 204 döner, rollerine dokunulmaz)
      const j = await bot(env, "PUT", `/guilds/${env.DISCORD_GUILD_ID}/members/${did}`, { access_token: tok.access_token, roles: abone ? [String(env.DISCORD_ABONE_ROL)] : [] });
      let rol = abone && j.status === 201 ? 1 : 0;
      if (!j.ok) console.log("discord katil:", j.status);
      if (abone && !rol && j.ok) rol = (await rolAyarla(env, did, true)) ? 1 : 0;
      await env.DB.prepare("INSERT INTO discord_bag(kick_id, kick_ad, kick_ad_lc, discord_id, discord_ad, rol, t) VALUES (?,?,?,?,?,?,?)")
        .bind(st.k, String(st.n || "").slice(0, 40), String(st.n || "").toLowerCase(), did, dad, rol, now).run();
      return geri(st.p, !j.ok ? "sunucu" : abone ? (rol ? "abone" : "bekle") : "ok", temiz);
    } finally { await iptal(); }
  }
  // 4) Durum (site paneli)
  if (p === "/discord/durum") {
    const s = await oturum(); if (!s) return json({ ok: false }, c, 401);
    if (!dcAyarli(env)) return json({ ok: true, ayarli: false }, c);
    const row = await env.DB.prepare("SELECT discord_ad, rol FROM discord_bag WHERE kick_id=?").bind(String(s.id)).first();
    const bitis = await aboneBitis(env, s.id, s.n);
    return json({ ok: true, ayarli: true, bagli: !!row, ad: row ? row.discord_ad : "", rol: !!(row && row.rol), abone: aktif(bitis, now), bitis: bitis || null, davet: env.DISCORD_DAVET || "" }, c);
  }
  // 5) Bağı kopar
  if (p === "/discord/kopar" && req.method === "POST") {
    if (!H.okOrigin(req.headers.get("Origin"))) return json({ ok: false }, c, 403);
    const s = await oturum(); if (!s) return json({ ok: false }, c, 401);
    const row = await env.DB.prepare("SELECT discord_id, rol FROM discord_bag WHERE kick_id=?").bind(String(s.id)).first();
    if (row && row.rol && dcAyarli(env)) await rolAyarla(env, row.discord_id, false);
    await env.DB.prepare("DELETE FROM discord_bag WHERE kick_id=?").bind(String(s.id)).run();
    return json({ ok: true }, c);
  }
  // 6) Yönetim
  if (p === "/discord/liste" || p === "/discord/elle") {
    const s = await oturum(); if (!s || String(s.id) !== H.adminId) return json({ ok: false }, c, 403);
    if (p === "/discord/elle" && req.method === "POST") {
      if (!H.okOrigin(req.headers.get("Origin"))) return json({ ok: false }, c, 403);
      const b = await req.json().catch(() => ({}));
      const ad = String(b.ad || "").trim().replace(/^@/, ""), gun = Math.round(+b.gun);
      if (!/^[A-Za-z0-9_]{2,25}$/.test(ad) || !(gun >= 0 && gun <= DC.maxGun)) return json({ ok: false, err: "girdi" }, c, 400);
      // gun = 0 → aboneliği bitir (rol alınır)
      if (gun === 0) await env.DB.prepare("UPDATE kick_abone SET bitis=0 WHERE uid=? OR lower(ad)=?").bind("ad:" + ad.toLowerCase(), ad.toLowerCase()).run();
      else await env.DB.prepare("INSERT INTO kick_abone(uid, ad, bitis, t) VALUES (?,?,?,?) ON CONFLICT(uid) DO UPDATE SET ad=excluded.ad, bitis=excluded.bitis, t=excluded.t").bind("ad:" + ad.toLowerCase(), ad, now + gun * 86400e3, now).run();
      if (dcAyarli(env)) await senkron(env, "", ad);
    }
    const bag = (await env.DB.prepare("SELECT kick_ad, discord_ad, rol, t FROM discord_bag ORDER BY t DESC LIMIT 300").all()).results || [];
    const abo = (await env.DB.prepare("SELECT ad, bitis FROM kick_abone WHERE bitis > ? ORDER BY bitis DESC LIMIT 300").bind(now - DC.pay).all()).results || [];
    return json({ ok: true, ayarli: dcAyarli(env), bag, abone: abo }, c);
  }
  return json({ ok: false }, c, 404);
}
