// Kamp olayları + takipçi sırası. Kaynak: Kick'in İMZALI webhook'u (sahte olay gönderilemez).
//   POST /kick/webhook   Kick → (imza RSA-SHA256 + tazelik + tekrar engeli) → olay/sıra yaz → kick-oyun tüneline aktar
//   POST /kick/tunel {url}   (kick-oyun, RELAY_SECRET ile) → bu yayının tünel adresini kaydet (sadece *.trycloudflare.com)
//   GET  /kick/kuyruk?son=<id>   (kick-oyun, RELAY_SECRET ile) → tünelsiz yol: bilgisayar 2 sn'de bir kendisi çeker.
//     son yoksa olay vermez, sadece en son numarayı söyler (açılışta eski olaylar oynamasın). Son 10 dk, en çok 500 satır.
//   POST /kamp/deneme {tur, ad, ...}   (yönetici) → deneme olayı (çizimleri test etmek için)
// /aktifler yanıtına eklenen alanlar (aktif.js): sira [{ad, uid, t}] — yayın açıkken yayın başından (−10 dk) beri yazan/takip eden herkes,
//   kapalıyken son 3 saat; en çok 100 (en son yazanlar). Hareketsizlikle kimse düşmez. t = son mesaj/takip zamanı. Süresiz ban → sıradan silinir, bir daha eklenmez (kamp_ban)., olaylar [{id, t, oyna, tur, ad, ...}] (son 3 dk)
//   oyna = t + 15 sn: herkes ortak sunucu saatiyle aynı anda oynatsın (istemci 12 sn'de bir çekiyor).
// Olay türleri: takip · abone {ay} · hediye {n} · ban · timeout {sn} · komut {komut: cay|dans|balik|selam} · raid {n} (ayrılmış)
// Ban/timeout hiçbir kazanç vermez (coin, rozet yok); sadece Kick'in moderasyon olayı tetikler.
export const OLAY = { gecikme: 15000, pencere: 180000, siraMax: 100, siraPay: 10 * 60000, siraKapali: 3 * 3600e3, komutBekle: 60000, dansBekle: 20000, komutDakika: 20, cayFiyat: 5, tazelik: 600000 };
import { arenaChat, yayinKisi, yayinKayit } from "./arena.js";
import { botMesaj, botOlay } from "./bot.js";
import { odulIsle } from "./odul.js";
import { aboneKaydet, bitisHesapla } from "./discord.js";
export const KUYRUK = { omur: 600000, satir: 500, sayfa: 50, temizlik: 20 };
const YAYINCI = "davoltaa";   // yayıncının !dans'ı kamptaki herkesi dans ettirir
const BOTLAR = new Set(["botrix", "kickbot", "fossabot", "nightbot", "streamelements", "sery_bot"]);
const KOMUT = { "!çay": "cay", "!cay": "cay", "!dans": "dans", "!balık": "balik", "!balik": "balik", "!selam": "selam" };
const AKT = "https://cache.davolta/aktifler";
const json = (d, cors = {}, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...cors } });

let ANAHTAR = null;
async function kickAnahtar(env, yenile) {
  if (ANAHTAR && !yenile) return ANAHTAR;
  let pem = !yenile && env.RENK ? await env.RENK.get("kick_pk") : null;
  if (!pem) {
    const r = await fetch("https://api.kick.com/public/v1/public-key", { signal: AbortSignal.timeout(8000) });
    pem = ((await r.json()).data || {}).public_key;
    if (!pem) throw new Error("anahtar");
    if (env.RENK) await env.RENK.put("kick_pk", pem, { expirationTtl: 86400 });
  }
  const der = Uint8Array.from(atob(pem.replace(/-----[^-]+-----|\s/g, "")), (c) => c.charCodeAt(0));
  ANAHTAR = await crypto.subtle.importKey("spki", der, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
  return ANAHTAR;
}
export async function imzaDogru(env, mid, ts, govde, imza) {
  if (!mid || !ts || !imza) return false;
  let sig; try { sig = Uint8Array.from(atob(imza), (c) => c.charCodeAt(0)); } catch { return false; }
  const veri = new TextEncoder().encode(`${mid}.${ts}.${govde}`);
  for (const yenile of [false, true]) {   // anahtar değiştiyse bir kez tazele
    try { if (await crypto.subtle.verify("RSASSA-PKCS1-v1_5", await kickAnahtar(env, yenile), sig, veri)) return true; } catch {}
  }
  return false;
}

export async function olayYaz(env, tur, ad, ek = {}) {
  const t = Date.now();
  await env.DB.prepare("INSERT INTO kamp_olay(t, tur, ad, ek) VALUES (?,?,?,?)").bind(t, tur, String(ad).slice(0, 40), JSON.stringify(ek)).run();
  await env.DB.prepare("DELETE FROM kamp_olay WHERE t < ?").bind(t - 3600e3).run();
  try { await caches.default.delete(new Request(AKT)); } catch {}
}

// /aktifler için (aktif.js çağırır)
export async function kampAkis(env) {
  const now = Date.now();
  let bas = null; try { bas = await env.DB.prepare("SELECT bas FROM yayin WHERE bit IS NULL ORDER BY id DESC LIMIT 1").first("bas"); } catch {}
  const den = bas ? bas - OLAY.siraPay : now - OLAY.siraKapali;
  const sira = ((await env.DB.prepare("SELECT ad, uid, t FROM sira WHERE t >= ? ORDER BY t DESC, rowid DESC LIMIT ?").bind(den, OLAY.siraMax).all()).results || []).map((r) => ({ ad: r.ad, uid: r.uid, t: r.t }));
  const olaylar = ((await env.DB.prepare("SELECT id, t, tur, ad, ek FROM kamp_olay WHERE t > ? AND (tur IN ('ban','timeout') OR LOWER(ad) NOT IN (SELECT ad_lc FROM kamp_ban)) ORDER BY id DESC LIMIT 40").bind(now - OLAY.pencere).all()).results || [])
    .map((r) => { let ek = {}; try { ek = JSON.parse(r.ek || "{}"); } catch {} return { ...ek, id: r.id, t: r.t, oyna: r.t + (r.tur === "duello_teklif" ? 0 : OLAY.gecikme), tur: r.tur, ad: r.ad }; });
  return { sira, olaylar };
}

const kul = (x) => (x && typeof x === "object" ? { uid: String(x.user_id ?? ""), ad: String(x.username || "").slice(0, 40) } : { uid: "", ad: "" });
const karakterVar = async (env, uid) => !!uid && !!(await env.DB.prepare("SELECT 1 x FROM karakter WHERE uid=?").bind(uid).first("x"));

// Son takip/abone: tünel kapalıyken bile kaybolmasın diye KV'de saklanır; kick-oyun dakikada bir GET /kick/son ile çeker (alt bant)
async function sonKaydet(env, tur, ad) {
  if (!env.RENK || !ad) return;
  let s = {}; try { s = JSON.parse((await env.RENK.get("son_olay")) || "{}"); } catch {}
  s[tur] = { ad: String(ad).slice(0, 60), t: Date.now() };
  await env.RENK.put("son_olay", JSON.stringify(s));
}

export async function olayIsle(env, tip, d, mid) {
  if (tip === "channel.followed") {
    const f = kul(d.follower); if (!f.ad) return;
    if (!(await karakterVar(env, f.uid))) {
      const fu = f.uid || "ad:" + f.ad.toLowerCase();
      await env.DB.prepare("INSERT INTO sira(uid, ad, ad_lc, t) SELECT ?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM kamp_ban WHERE uid=?) ON CONFLICT(uid) DO UPDATE SET ad=excluded.ad, ad_lc=excluded.ad_lc, t=excluded.t").bind(fu, f.ad, f.ad.toLowerCase(), Date.now(), fu).run();
      await env.DB.prepare("DELETE FROM sira WHERE uid NOT IN (SELECT uid FROM sira ORDER BY t DESC, rowid DESC LIMIT ?)").bind(OLAY.siraMax).run();
    }
    await sonKaydet(env, "takip", f.ad);
    await yayinKayit(env, "takip", f.ad);
    try { await botOlay(env, "takip", f.ad); } catch (e) {}
    return olayYaz(env, "takip", f.ad, { uid: f.uid });
  }
  if (tip === "channel.subscription.new" || tip === "channel.subscription.renewal") { const s = kul(d.subscriber); if (s.uid || s.ad) try { await aboneKaydet(env, s.uid, s.ad, bitisHesapla(d, d.duration)); } catch (e) { console.log("abone kayit:", e && e.message); } if (s.ad) { await sonKaydet(env, "abone", s.ad); await yayinKayit(env, "abone", s.ad); try { await botOlay(env, "abone", s.ad); } catch (e) {} return olayYaz(env, "abone", s.ad, { ay: Math.max(1, +d.duration || 1) }); } return; }
  if (tip === "channel.subscription.gifts") { const g = kul(d.gifter); const n = (d.giftees || []).length || 1; for (const x of (d.giftees || []).slice(0, 100)) { const k = kul(x); if (k.uid || k.ad) try { await aboneKaydet(env, k.uid, k.ad, bitisHesapla(d)); } catch (e) { console.log("hediye kayit:", e && e.message); } } await sonKaydet(env, "abone", n > 1 ? (g.ad || "Gizli") + " (" + n + " hediye)" : (g.ad || "Gizli")); await yayinKayit(env, "hediye", g.ad || "Gizli", n); try { await botOlay(env, "hediye", g.ad || "Gizli", n); } catch (e) {} return olayYaz(env, "hediye", g.ad || "Gizli", { n }); }
  if (tip === "moderation.banned") {
    const b = kul(d.banned_user); if (!b.ad) return;
    const m = d.metadata || {}, bit = m.expires_at ? Date.parse(m.expires_at) : NaN, bas = Date.parse(m.created_at || "") || Date.now();
    if (Number.isFinite(bit)) return olayYaz(env, "timeout", b.ad, { sn: Math.max(1, Math.min(86400, Math.round((bit - bas) / 1000))) });
    if (b.uid) await env.DB.prepare("INSERT OR REPLACE INTO kamp_ban(uid, ad_lc, t) VALUES (?,?,?)").bind(b.uid, b.ad.toLowerCase(), Date.now()).run();
    await env.DB.prepare("DELETE FROM sira WHERE uid=? OR ad_lc=?").bind(b.uid || "-", b.ad.toLowerCase()).run();   // süresiz ban: kamptan gider, chat'le geri gelmez
    return olayYaz(env, "ban", b.ad);
  }
  if (tip === "channel.reward.redemption.updated") return odulIsle(env, d);
  if (tip === "chat.message.sent") {
    const sk = kul(d.sender);
    if (sk.ad) await yayinKisi(env, sk.ad, true);                     // jenerik: bu yayındaki mesaj/aktif dakika
    try { await botMesaj(env, d); } catch (e) { console.log("bot:", e && e.message); }   // Davolta Bot: komut, şarkı, AI, moderasyon
    // Chat'e yazabilen herkes takipçidir: karakteri yoksa bekleme sırasına al (botlar hariç; zaten sıradaysa yazma yok)
    if (sk.uid && sk.ad && !BOTLAR.has(sk.ad.toLowerCase()) && !(await karakterVar(env, sk.uid))) {
      const r = await env.DB.prepare("INSERT INTO sira(uid, ad, ad_lc, t) SELECT ?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM kamp_ban WHERE uid=?) ON CONFLICT(uid) DO UPDATE SET t=excluded.t WHERE sira.t < excluded.t - 60000").bind(sk.uid, sk.ad, sk.ad.toLowerCase(), Date.now(), sk.uid).run();   // her mesajda tazele (dakikada en çok 1 yazım)
      if (r.meta && r.meta.changes) await env.DB.prepare("DELETE FROM sira WHERE uid NOT IN (SELECT uid FROM sira ORDER BY t DESC, rowid DESC LIMIT ?)").bind(OLAY.siraMax).run();
    }
    if (sk.uid && sk.ad && (await arenaChat(env, sk, d.content))) return;   // !düello, !kabul, !katıl
    const ilk = String(d.content || "").trim().split(/\s+/)[0].toLocaleLowerCase("tr");
    const komut = KOMUT[ilk]; if (!komut) return;
    const s = kul(d.sender); if (!s.uid || !s.ad) return;
    const yayinci = s.ad.toLowerCase() === YAYINCI;
    // sadece kamp karakteri olanlar; !dans'ı chat'ten gelen (bekleme sırasındaki) kişiler ve yayıncı da yapabilir
    if (!(await karakterVar(env, s.uid)) && !(komut === "dans" && (yayinci || (await env.DB.prepare("SELECT 1 x FROM sira WHERE uid=?").bind(s.uid).first("x"))))) return;
    const now = Date.now();
    // Kişi başı bekleme (koşullu yazım: aynı anda gelen iki mesajdan biri geçer)
    const r = await env.DB.prepare("INSERT INTO komut_son(uid, t) VALUES (?,?) ON CONFLICT(uid) DO UPDATE SET t=excluded.t WHERE komut_son.t < ?").bind(s.uid, now, now - (komut === "dans" ? OLAY.dansBekle : OLAY.komutBekle)).run();
    if (!r.meta || !r.meta.changes) return;
    const dk = await env.DB.prepare("SELECT COUNT(*) n FROM kamp_olay WHERE tur='komut' AND t > ?").bind(now - 60000).first("n");
    if (dk >= OLAY.komutDakika) return;   // genel tavan: kamp dolup taşmasın
    if (komut === "cay") {                // küçük DavCoin harcaması (eksiye düşmez, tek seferlik ref)
      const ad = s.ad.toLowerCase(), F = OLAY.cayFiyat;
      const u = await env.DB.prepare("UPDATE cuzdan SET bakiye = bakiye - ? WHERE ad_lc=? AND bakiye >= ?").bind(F, ad, F).run();
      if (!u.meta || !u.meta.changes) return;
      const h = await env.DB.prepare("INSERT OR IGNORE INTO hareket(ref, ad_lc, miktar, sebep, at) VALUES (?,?,?,?,?)").bind("cay:" + mid, ad, -F, "cay", new Date().toISOString()).run();
      if (!h.meta || !h.meta.changes) { await env.DB.prepare("UPDATE cuzdan SET bakiye = bakiye + ? WHERE ad_lc=?").bind(F, ad).run(); return; }
    }
    return olayYaz(env, "komut", s.ad, komut === "dans" && yayinci ? { komut, herkes: true } : { komut });
  }
}

// Kick'in imzalı olayını olduğu gibi (başlıklar + ham gövde) kısa ömürlü kuyruğa yazar. Temizlik 20 olayda bir (D1 okuma sınırı için).
async function kuyrugaYaz(env, h, govde) {
  const bas = {}; for (const k of ["Message-Id", "Message-Timestamp", "Signature", "Type", "Version"]) { const v = h.get("Kick-Event-" + k); if (v) bas["Kick-Event-" + k] = v; }
  const now = Date.now();
  const r = await env.DB.prepare("INSERT INTO kick_kuyruk(t, bas, govde) VALUES (?,?,?)").bind(now, JSON.stringify(bas), govde).run();
  const id = Number((r.meta || {}).last_row_id || 0);
  if (id && id % KUYRUK.temizlik === 0) await env.DB.prepare("DELETE FROM kick_kuyruk WHERE id <= ? OR t < ?").bind(id - KUYRUK.satir, now - KUYRUK.omur).run();
}

const esit = (a, b) => { a = String(a); b = String(b); if (!a || a.length !== b.length) return false; let x = 0; for (let i = 0; i < a.length; i++) x |= a.charCodeAt(i) ^ b.charCodeAt(i); return x === 0; };

export async function kampOlay(req, env, url, H, ctx) {
  if (url.pathname === "/kick/webhook" && req.method === "POST") {
    const govde = await req.text();
    if (govde.length > 65536) return new Response("buyuk", { status: 413 });
    const h = req.headers, mid = h.get("Kick-Event-Message-Id") || "", ts = h.get("Kick-Event-Message-Timestamp") || "";
    if (!(await imzaDogru(env, mid, ts, govde, h.get("Kick-Event-Signature") || ""))) return new Response("imza", { status: 401 });
    const zt = Date.parse(ts); if (Number.isFinite(zt) && Math.abs(Date.now() - zt) > OLAY.tazelik) return new Response("eski", { status: 400 });
    const yeni = await env.DB.prepare("INSERT OR IGNORE INTO kick_mid(mid, t) VALUES (?,?)").bind(mid.slice(0, 100), Date.now()).run();
    if (!yeni.meta || !yeni.meta.changes) return new Response("ok");   // tekrar: işleme de, aktarma da
    const is = (async () => {
      // Önce kuyruk: oyun/uyarı gecikmesin. Hata (ör. tablo yok) diğer işleri durdurmaz. kick-oyun'dan geleni geri koyma.
      if (!h.get("X-Davolta-Aktarma")) try { await kuyrugaYaz(env, h, govde); } catch (e) { console.log("kuyruk:", e && e.message); }
      try { await olayIsle(env, h.get("Kick-Event-Type") || "", JSON.parse(govde || "{}"), mid); } catch (e) { console.log("olay:", e && e.message); }
      await env.DB.prepare("DELETE FROM kick_mid WHERE t < ?").bind(Date.now() - 86400e3).run();
      // kick-oyun'a aktar (Kick webhook adresi Worker'a sabitlendiyse yerel panel yine her şeyi alsın). Ondan geleni geri yollama.
      if (!h.get("X-Davolta-Aktarma") && env.RENK) {
        const tunel = await env.RENK.get("tunel");
        if (tunel) {
          const ileri = {}; for (const k of ["Kick-Event-Message-Id", "Kick-Event-Message-Timestamp", "Kick-Event-Signature", "Kick-Event-Type", "Kick-Event-Version", "Content-Type"]) if (h.get(k)) ileri[k] = h.get(k);
          ileri["X-Davolta-Aktarma"] = "1";
          try { await fetch(tunel + "/kick/webhook", { method: "POST", headers: ileri, body: govde, signal: AbortSignal.timeout(8000) }); } catch {}
        }
      }
    })();
    if (ctx && ctx.waitUntil) ctx.waitUntil(is); else await is;
    return new Response("ok");
  }
  if (url.pathname === "/kick/son" && req.method === "GET") {
    const tok = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    if (!env.RELAY_SECRET || !esit(tok, env.RELAY_SECRET)) return json({ ok: false }, {}, 403);
    let s = {}; try { s = JSON.parse((await env.RENK.get("son_olay")) || "{}"); } catch {}
    return json({ ok: true, ...s });
  }
  if (url.pathname === "/kick/kuyruk" && req.method === "GET") {
    const tok = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    if (!env.RELAY_SECRET || !esit(tok, env.RELAY_SECRET)) return json({ ok: false }, {}, 403);
    const p = url.searchParams.get("son");
    if (p === null) return json({ ok: true, son: Number((await env.DB.prepare("SELECT MAX(id) n FROM kick_kuyruk").first("n")) || 0), olaylar: [] });
    if (!/^\d{1,15}$/.test(p)) return json({ ok: false, err: "son" }, {}, 400);
    const satir = (await env.DB.prepare("SELECT id, bas, govde FROM kick_kuyruk WHERE id > ? AND t > ? ORDER BY id LIMIT ?").bind(+p, Date.now() - KUYRUK.omur, KUYRUK.sayfa).all()).results || [];
    return json({ ok: true, son: satir.length ? satir[satir.length - 1].id : +p, devam: satir.length === KUYRUK.sayfa, olaylar: satir.map((r) => ({ id: r.id, bas: JSON.parse(r.bas), govde: r.govde })) });
  }
  if (url.pathname === "/kick/tunel" && req.method === "POST") {
    const tok = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    if (!env.RELAY_SECRET || !esit(tok, env.RELAY_SECRET)) return json({ ok: false }, {}, 403);
    let b = {}; try { b = await req.json(); } catch {}
    const u = String(b.url || "");
    if (!/^https:\/\/[a-z0-9-]+\.trycloudflare\.com$/.test(u)) return json({ ok: false, err: "adres" }, {}, 400);
    await env.RENK.put("tunel", u, { expirationTtl: 86400 });
    return json({ ok: true });
  }
  if (url.pathname === "/kamp/deneme" && req.method === "POST") {
    const c = H.cors(req);
    if (!H.okOrigin(req.headers.get("Origin"))) return json({ ok: false }, c, 403);
    const s = await H.verify((req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, ""));
    if (!s || String(s.id) !== H.adminId || !H.adminId) return json({ ok: false, err: "yetki" }, c, 403);
    let b = {}; try { b = await req.json(); } catch {}
    const ad = String(b.ad || "deneme").slice(0, 40);
    const TUR = { takip: {}, abone: { ay: 1 }, hediye: { n: 3 }, ban: {}, timeout: { sn: 60 }, komut: { komut: "dans" }, raid: { n: 8 }, duello: {}, cekilis: { odul: "Deneme ödülü", bilet: 10, kisi: 4 } };
    if (!(b.tur in TUR)) return json({ ok: false, err: "tur" }, c, 400);
    const ek = { ...TUR[b.tur], deneme: true };
    if (b.tur === "komut" && ["cay", "dans", "balik", "selam"].includes(b.komut)) ek.komut = b.komut;
    if (b.tur === "komut" && ek.komut === "dans" && b.herkes) ek.herkes = true;   // yayıncı !dans denemesi
    if (+b.n > 0) ek.n = Math.min(50, Math.floor(+b.n));
    if (b.tur === "duello") {   // {ad, rakip, kazanan, coin}: sonuç denemede elle verilir
      ek.rakip = String(b.rakip || "rakip").slice(0, 40); ek.kazanan = b.kazanan === ek.rakip ? ek.rakip : ad;
      ek.coin = Math.max(0, Math.min(1000, Math.floor(+b.coin || 0))); ek.bahis = ek.coin; ek.tohum = Math.floor(Math.random() * 2147483647);
      ek.vurus = ["a", "r", "a", ek.kazanan === ad ? "a" : "r"];
      for (const [k, a] of [["ga", ad], ["gb", ek.rakip]]) { const j = await env.DB.prepare("SELECT json FROM karakter WHERE ad_lc=?").bind(a.toLowerCase()).first("json"); if (j) ek[k] = JSON.parse(j); }
    }
    if (b.tur === "cekilis" && b.odul) ek.odul = String(b.odul).slice(0, 80);
    if (+b.sn > 0) ek.sn = Math.min(86400, Math.floor(+b.sn));
    if (b.tur === "takip") {
      const uid = "deneme:" + ad.toLowerCase();
      await env.DB.prepare("INSERT INTO sira(uid, ad, ad_lc, t) VALUES (?,?,?,?) ON CONFLICT(uid) DO UPDATE SET t=excluded.t").bind(uid, ad, ad.toLowerCase(), Date.now()).run();
      await env.DB.prepare("DELETE FROM sira WHERE uid NOT IN (SELECT uid FROM sira ORDER BY t DESC, rowid DESC LIMIT ?)").bind(OLAY.siraMax).run();
      ek.uid = uid;
    }
    await olayYaz(env, b.tur, ad, ek);
    return json({ ok: true }, c);
  }
  if (url.pathname === "/kamp/sira-temizle" && req.method === "POST") {   // yönetici: deneme sırasını temizle
    const c = H.cors(req);
    const s = await H.verify((req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, ""));
    if (!H.okOrigin(req.headers.get("Origin")) || !s || String(s.id) !== H.adminId || !H.adminId) return json({ ok: false, err: "yetki" }, c, 403);
    await env.DB.prepare("DELETE FROM sira WHERE uid LIKE 'deneme:%'").run();
    try { await caches.default.delete(new Request(AKT)); } catch {}
    return json({ ok: true }, c);
  }
  return json({ ok: false, err: "yok" }, {}, 404);
}

// Kick olay aboneliklerini kendiliğinden tamamla (günde bir kez denetler; eksik olanı açar). Webhook adresi Kick panelindeki uygulama ayarıdır.
const ISTENEN = ["chat.message.sent", "channel.followed", "channel.subscription.new", "channel.subscription.renewal", "channel.subscription.gifts", "moderation.banned"];
export async function kickAbonelik(env, appToken) {
  if (!env.RENK || (await env.RENK.get("kick_abone_ok")) || (await env.RENK.get("kick_abone_bekle"))) return;
  await env.RENK.put("kick_abone_bekle", "1", { expirationTtl: 3600 });
  try {
    const tok = await appToken(env), H = { Authorization: "Bearer " + tok, Accept: "application/json" };
    const var_ = new Set((((await (await fetch("https://api.kick.com/public/v1/events/subscriptions", { headers: H })).json()).data) || []).map((x) => x.event));
    const eksik = [...ISTENEN, ...(String(env.ODUL_AKTIF || "") === "1" ? ["channel.reward.redemption.updated"] : [])].filter((e) => !var_.has(e));
    const sonuc = { var: [...var_], eklendi: [], hata: [] };
    if (eksik.length) {
      const kanal = ((await (await fetch("https://api.kick.com/public/v1/channels?slug=davoltaa", { headers: H })).json()).data || [])[0];
      for (const e of eksik) {
        const r = await fetch("https://api.kick.com/public/v1/events/subscriptions", { method: "POST", headers: { ...H, "Content-Type": "application/json" },
          body: JSON.stringify({ broadcaster_user_id: kanal && kanal.broadcaster_user_id, method: "webhook", events: [{ name: e, version: 1 }] }) });
        (r.ok ? sonuc.eklendi : sonuc.hata).push(e + ":" + r.status);
      }
    }
    await env.RENK.put("kick_abone_ok", JSON.stringify({ t: Date.now(), ...sonuc }), { expirationTtl: 86400 });
  } catch (e) { console.log("kick abonelik:", e && e.message); }
}
