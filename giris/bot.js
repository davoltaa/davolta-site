// DAVOLTA BOT (BotRix / KickBot benzeri, bizim sistemde). Kick webhook'u Worker'a geldiği için bilgisayar kapalıyken de çalışır.
//
// Özellikler: özel komutlar (değişkenli) · hazır komutlar (!komutlar !süre !izleme !coin) · zamanlı mesajlar (sohbet aktifse)
//   · takip/abone teşekkürü · şarkı isteği (!sr YouTube linki → OBS oynatıcı bot-muzik.html) · AI sohbet (!ai, Workers AI)
//   · moderasyon (link/yasaklı kelime/BÜYÜK HARF → mesaj sil + susturma). Mod/VIP/yayıncı filtrelere takılmaz.
// Sohbete yazmak için yayıncı token'ında chat:write (moderasyon için moderation:ban, moderation:chat_message:manage) olmalı:
//   yönetimde "Kick yetkisini yenile" (odul.js SCOPE_Y). Yetki yokken her şey çalışır ama cevaplar sadece kayda düşer.
// Ana şalter ayar.aktif: kapalıyken bot sohbete hiçbir şey yazmaz ve kimseyi susturmaz (sadece kayıt) → güvenli deneme.
// İleride satış için: her tablo tek kanal; çok kanallıya geçerken kanal_id kolonu eklenir (bkz. Jarvis/DAVOLTA_BOT_ARASTIRMA.md).
//
// HTTP (yönetici): GET /bot/durum · POST /bot/ayar · POST /bot/komut {ad, yanit, seviye, bekleme, sil} · POST /bot/zaman {id?, mesaj, dk, min_mesaj, sil}
//   POST /bot/dene {metin, mod} → sohbete yazmadan botun cevabını gösterir · POST /bot/muzik/islem {id?, islem: atla|sil|temizle}
// HTTP (oynatıcı, ?a=anahtar): GET /bot/muzik → {simdi, sira} · POST /bot/muzik/durum {id, durum: caliyor|bitti|hata}
import { kickYayinci, yayinciKapsam } from "./odul.js";
import { acikYayin } from "./arena.js";

const json = (d, cors = {}, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...cors } });
const trGun = () => new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10);
const BOTLAR = new Set(["botrix", "kickbot", "streamelements", "nightbot", "moobot", "fossabot", "sery_bot"]);
export const BOT_VARSAYILAN = {
  aktif: false,
  onek: "",
  selam: { takip: true, takipMetin: "💜 {kullanici} takip ettiğin için teşekkürler, hoş geldin!", abone: true, aboneMetin: "⭐ {kullanici} abone oldu! Çok sağ ol 🙏", hediye: true, hediyeMetin: "🎁 {kullanici} {sayi} abonelik hediye etti! Efsanesin!" },
  ai: { aktif: true, gunluk: 60, kisilik: "Sen Davolta'nın Kick yayınındaki sohbet botusun. Adın DavoltaBot. Türkçe, samimi, esprili ve KISA cevap ver (en fazla 2 cümle). Küfür, siyaset, kumar ve bahis konularına girme. Bilmediğin şeyi uydurma." },
  muzik: { aktif: true, kisiBasi: 2, max: 30, maxDk: 8, anahtar: "" },
  mod: { link: false, linkIzin: ["davoltamedia.com", "kick.com", "youtube.com", "youtu.be"], kelime: [], buyukHarf: false, sureDk: 1 },
};
const HAZIR = ["!komutlar", "!süre", "!sure", "!uptime", "!izleme", "!watchtime", "!coin", "!davcoin", "!sr", "!şarkı", "!sarki", "!sıra", "!sira", "!skip", "!geç", "!gec", "!ai", "!sor"];
const LIMIT = { dakikaGiden: 20, aiKisiSn: 60, komutVarsayilanSn: 5 };

// ------------------------------------------------------------------ ayar (D1, isolate başına 20 sn önbellek)
let AY = null, AYt = 0;
export async function ayarOku(env, taze = false) {
  if (!taze && AY && Date.now() - AYt < 20000) return AY;
  let v = null; try { v = await env.DB.prepare("SELECT v FROM bot_ayar WHERE k='ayar'").first("v"); } catch {}
  const o = v ? JSON.parse(v) : {};
  const d = BOT_VARSAYILAN, a = { ...d, ...o, selam: { ...d.selam, ...(o.selam || {}) }, ai: { ...d.ai, ...(o.ai || {}) }, muzik: { ...d.muzik, ...(o.muzik || {}) }, mod: { ...d.mod, ...(o.mod || {}) } };
  if (!a.muzik.anahtar) { const b = new Uint8Array(12); crypto.getRandomValues(b); a.muzik.anahtar = [...b].map((x) => x.toString(16).padStart(2, "0")).join(""); await ayarYaz(env, a); }
  AY = a; AYt = Date.now(); return a;
}
async function ayarYaz(env, a) { await env.DB.prepare("INSERT INTO bot_ayar(k, v) VALUES ('ayar', ?) ON CONFLICT(k) DO UPDATE SET v=excluded.v").bind(JSON.stringify(a)).run(); AY = a; AYt = Date.now(); }
async function sayac(env, k, art = 1) {
  const r = await env.DB.prepare("INSERT INTO bot_sayac(k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = v + excluded.v RETURNING v").bind(k, art).first("v");
  return +r || 0;
}
async function kaydet(env, tur, metin) {
  await env.DB.prepare("INSERT INTO bot_log(t, tur, metin) VALUES (?,?,?)").bind(Date.now(), tur, String(metin).slice(0, 600)).run();
}

// ------------------------------------------------------------------ sohbete yaz / moderasyon (Kick API, yayıncı token'ı)
export async function sohbeteYaz(env, metin, cevapId = null) {
  const a = await ayarOku(env);
  metin = (a.onek ? a.onek + " " : "") + String(metin || "").replace(/\s+/g, " ").trim();
  metin = [...metin].slice(0, 480).join(""); if (!metin) return false;
  if (!a.aktif) { await kaydet(env, "kapali", metin); return false; }
  const son = await env.DB.prepare("SELECT COUNT(*) n FROM bot_log WHERE tur='giden' AND t > ?").bind(Date.now() - 60000).first("n");
  if (son >= LIMIT.dakikaGiden) { await kaydet(env, "sinir", metin); return false; }
  try {
    const govde = { type: "user", broadcaster_user_id: +env.ADMIN_ID, content: metin }; if (cevapId) govde.reply_to_message_id = cevapId;
    const r = await kickYayinci(env, "/chat", "POST", govde);
    if (!r.ok) { await kaydet(env, "hata", r.status + " " + (await r.text()).slice(0, 200) + " · " + metin); return false; }
    await kaydet(env, "giden", metin); return true;
  } catch (e) { await kaydet(env, "hata", String(e && e.message) + " · " + metin); return false; }
}
async function modIslem(env, d, sebep, a) {
  if (!a.aktif) { await kaydet(env, "mod-kapali", sebep + " · " + (d.sender && d.sender.username) + ": " + String(d.content || "").slice(0, 120)); return; }
  try {
    if (d.message_id) { const r = await kickYayinci(env, "/chat/" + encodeURIComponent(d.message_id), "DELETE"); if (!r.ok && r.status !== 404) await kaydet(env, "hata", "sil " + r.status); }
    if (a.mod.sureDk > 0 && d.sender && d.sender.user_id) {
      const r = await kickYayinci(env, "/moderation/bans", "POST", { broadcaster_user_id: +env.ADMIN_ID, user_id: +d.sender.user_id, duration: Math.max(1, Math.min(10080, +a.mod.sureDk | 0)), reason: sebep });
      if (!r.ok) await kaydet(env, "hata", "susturma " + r.status);
    }
    await kaydet(env, "mod", sebep + " · " + d.sender.username + ": " + String(d.content || "").slice(0, 120));
  } catch (e) { await kaydet(env, "hata", "mod " + String(e && e.message)); }
}
const rozet = (d) => new Set(((d.sender && d.sender.identity && d.sender.identity.badges) || []).map((b) => String(b.type || "").toLowerCase()));
function yetkiliMi(d, env) { const r = rozet(d); return r.has("broadcaster") || r.has("moderator") || String(d.sender && d.sender.user_id) === String(env.ADMIN_ID); }
function filtre(metin, a) {
  const m = String(metin || "");
  if (a.mod.link) {
    const linkler = m.match(/\b(?:https?:\/\/)?(?:[a-z0-9-]+\.)+[a-z]{2,}(?:\/\S*)?/gi) || [];
    for (const l of linkler) { const host = l.replace(/^https?:\/\//i, "").split("/")[0].toLowerCase(); if (!a.mod.linkIzin.some((iz) => host === iz || host.endsWith("." + iz))) return "link"; }
  }
  const kucuk = m.toLocaleLowerCase("tr");
  for (const k of a.mod.kelime || []) { const w = String(k).trim().toLocaleLowerCase("tr"); if (w && kucuk.includes(w)) return "yasaklı kelime"; }
  if (a.mod.buyukHarf) { const harf = m.replace(/[^A-Za-zÇĞİÖŞÜçğıöşü]/g, ""); if (harf.length >= 15 && harf.replace(/[^A-ZÇĞİÖŞÜ]/g, "").length / harf.length > 0.8) return "büyük harf"; }
  return null;
}

// ------------------------------------------------------------------ değişkenler
async function doldur(env, sablon, d, arg) {
  const ad = (d.sender && d.sender.username) || "";
  let s = String(sablon);
  s = s.replace(/\{kullanici\}/g, ad).replace(/\{hedef\}/g, (arg[0] || ad).replace(/^@/, "")).replace(/\{sayi\}/g, String(d._sayi || ""));
  if (s.includes("{sure}")) s = s.replace(/\{sure\}/g, await sureMetin(env));
  if (s.includes("{rastgele}")) s = s.replace(/\{rastgele\}/g, String(1 + Math.floor(Math.random() * 100)));
  return s;
}
async function sureMetin(env) {
  const y = await acikYayin(env); if (!y) return "yayın kapalı";
  const dk = Math.floor((Date.now() - y.bas) / 60000); return (dk >= 60 ? Math.floor(dk / 60) + " saat " : "") + (dk % 60) + " dakika";
}

// ------------------------------------------------------------------ ana giriş: her sohbet mesajı (kamp_olay.js'den)
// dene=true → sohbete yazmaz, cevabı döner (yönetim panelindeki "dene" kutusu)
export async function botMesaj(env, d, dene = false) {
  const a = await ayarOku(env);
  const ad = (d.sender && d.sender.username) || "", metin = String(d.content || "").trim();
  if (!ad || BOTLAR.has(ad.toLowerCase()) || ad.toLowerCase() === "davoltabot") return null;
  if (!dene) { try { await sayac(env, "mesaj"); } catch {} }
  const yetkili = d._mod || yetkiliMi(d, env), vip = rozet(d).has("vip");
  if (!yetkili && !vip) { const f = filtre(metin, a); if (f) { if (!dene) await modIslem(env, d, f, a); return "[moderasyon: " + f + "]"; } }
  if (!metin.startsWith("!")) return null;
  const parca = metin.split(/\s+/), ilk = parca[0].toLocaleLowerCase("tr"), arg = parca.slice(1);
  let cevap = null;
  try { cevap = await komutCalis(env, a, d, ilk, arg, yetkili, dene); } catch (e) { cevap = null; await kaydet(env, "hata", ilk + " " + String(e && e.message)); }
  if (cevap && !dene) await sohbeteYaz(env, cevap, d.message_id || null);
  return cevap;
}

async function komutCalis(env, a, d, ilk, arg, yetkili, dene) {
  const ad = d.sender.username;
  // özel komutlar önce (yayıncı hazır bir komutu bilerek ezebilir)
  const k = await env.DB.prepare("SELECT * FROM bot_komut WHERE ad=? AND aktif=1").bind(ilk).first();
  if (k) {
    if (k.seviye === "mod" && !yetkili) return null;
    if (!dene) {
      const bekle = (k.bekleme ?? LIMIT.komutVarsayilanSn) * 1000, now = Date.now();
      const r = await env.DB.prepare("UPDATE bot_komut SET son=?, kullanim=kullanim+1 WHERE ad=? AND son < ?").bind(now, ilk, now - bekle).run();
      if (!r.meta || !r.meta.changes) return null;
    }
    return doldur(env, k.yanit, d, arg);
  }
  switch (ilk) {
    case "!komutlar": {
      const l = ((await env.DB.prepare("SELECT ad FROM bot_komut WHERE aktif=1 AND seviye='herkes' ORDER BY ad").all()).results || []).map((r) => r.ad);
      return "Komutlar: " + [...l, "!süre", "!izleme", "!coin", "!sr", "!şarkı", "!ai"].join(" ");
    }
    case "!süre": case "!sure": case "!uptime": return "⏱️ Yayın " + (await sureMetin(env)) + "dir açık.";
    case "!izleme": case "!watchtime": {
      const hedef = (arg[0] || ad).replace(/^@/, ""), lc = hedef.toLowerCase(), y = await acikYayin(env), dkSimdi = Math.floor(Date.now() / 60000);
      const top = "(dk + COALESCE(MAX(0, MIN(ara_son, ?) - ara_bas), 0))";
      const bu = y ? await env.DB.prepare(`SELECT ${top} n FROM yayin_kisi WHERE yayin_id=? AND ad_lc=?`).bind(dkSimdi, y.id, lc).first("n") : null;
      const ayBas = (() => { const t = new Date(Date.now() + 3 * 3600e3); return Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), 1) - 3 * 3600e3; })();
      const ay = await env.DB.prepare(`SELECT SUM(${top}) n FROM yayin_kisi WHERE ad_lc=? AND yayin_id IN (SELECT id FROM yayin WHERE bas >= ? OR bit IS NULL OR bit >= ?)`).bind(dkSimdi, lc, ayBas, ayBas).first("n");
      const s = (dk) => { dk = +dk || 0; return dk >= 60 ? Math.floor(dk / 60) + " sa " + (dk % 60) + " dk" : dk + " dk"; };
      return `👀 ${hedef}: bu yayın ${s(bu)} · bu ay ${s(ay)} (son 30 dk'da yazan izliyor sayılır)`;
    }
    case "!coin": case "!davcoin": {
      const hedef = (arg[0] || ad).replace(/^@/, "");
      const b = await env.DB.prepare("SELECT bakiye FROM cuzdan WHERE ad_lc=?").bind(hedef.toLowerCase()).first("bakiye");
      return b == null ? `🪙 ${hedef} henüz cüzdan açmamış. davoltamedia.com'a Kick ile giriş yap!` : `🪙 ${hedef}: ${Number(b).toLocaleString("tr-TR")} DavCoin`;
    }
    case "!sr": return a.muzik.aktif ? sarkiEkle(env, a, ad, arg.join(" "), yetkili, dene) : null;
    case "!şarkı": case "!sarki": {
      const s = await env.DB.prepare("SELECT baslik, ad FROM bot_sarki WHERE durum='caliyor' ORDER BY id DESC LIMIT 1").first();
      return s ? `🎵 Çalıyor: ${s.baslik} (isteyen: ${s.ad})` : "🎵 Şu an istek şarkı çalmıyor. !sr YouTube-linki ile ekle.";
    }
    case "!sıra": case "!sira": {
      const l = (await env.DB.prepare("SELECT baslik FROM bot_sarki WHERE durum='sira' ORDER BY id LIMIT 3").all()).results || [];
      return l.length ? "🎶 Sırada: " + l.map((x, i) => (i + 1) + ". " + x.baslik).join(" · ") : "🎶 Sıra boş.";
    }
    case "!skip": case "!geç": case "!gec": {
      if (!yetkili) return null;
      if (!dene) await env.DB.prepare("UPDATE bot_sarki SET durum='atlandi' WHERE durum='caliyor'").run();
      return "⏭️ Şarkı geçildi.";
    }
    case "!ai": case "!sor": return a.ai.aktif ? aiCevap(env, a, ad, arg.join(" "), dene) : null;
  }
  return null;
}

// ------------------------------------------------------------------ şarkı isteği
export function ytId(s) {
  s = String(s || "").trim();
  const m = s.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|music\.youtube\.com\/watch\?(?:.*&)?v=)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : /^[A-Za-z0-9_-]{11}$/.test(s) ? s : null;
}
async function sarkiEkle(env, a, ad, girdi, yetkili, dene) {
  const id = ytId(girdi);
  if (!id) return "🎵 Kullanım: !sr YouTube-linki (ör. !sr https://youtu.be/...)";
  const sira = await env.DB.prepare("SELECT COUNT(*) n, SUM(CASE WHEN LOWER(ad)=? THEN 1 ELSE 0 END) k FROM bot_sarki WHERE durum IN ('sira','caliyor')").bind(ad.toLowerCase()).first();
  if (!yetkili && (sira.k || 0) >= a.muzik.kisiBasi) return `🎵 Sırada zaten ${sira.k} şarkın var, biri çalınca tekrar dene.`;
  if ((sira.n || 0) >= a.muzik.max) return "🎵 Sıra dolu, biraz sonra tekrar dene.";
  let baslik = null;
  try {
    const r = await fetch("https://www.youtube.com/oembed?format=json&url=" + encodeURIComponent("https://www.youtube.com/watch?v=" + id), { signal: AbortSignal.timeout(5000) });
    if (r.ok) baslik = String((await r.json()).title || "").slice(0, 120);
  } catch {}
  if (!baslik) return "🎵 Bu video bulunamadı ya da yerleştirilemiyor.";
  if (dene) return `🎵 (deneme) Sıraya eklenirdi: ${baslik}`;
  await env.DB.prepare("INSERT INTO bot_sarki(t, ad, video, baslik, durum) VALUES (?,?,?,?, 'sira')").bind(Date.now(), ad, id, baslik).run();
  const n = await env.DB.prepare("SELECT COUNT(*) n FROM bot_sarki WHERE durum='sira'").first("n");
  return `🎵 Sıraya eklendi (#${n}): ${baslik}`;
}

// ------------------------------------------------------------------ AI (Cloudflare Workers AI; günlük sınır + kişi başı bekleme)
async function aiCevap(env, a, ad, soru, dene) {
  soru = String(soru || "").trim().slice(0, 300);
  if (!soru) return "🤖 Bana bir şey sor: !ai soru";
  if (!env.AI) return "🤖 AI şu an kapalı.";
  if (!dene) {
    const gun = await sayac(env, "ai:" + trGun());
    if (gun > a.ai.gunluk) return null;
    const now = Date.now(), r = await env.DB.prepare("INSERT INTO bot_sayac(k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v WHERE bot_sayac.v < ?").bind("aiu:" + ad.toLowerCase(), now, now - LIMIT.aiKisiSn * 1000).run();
    if (!r.meta || !r.meta.changes) return null;
  }
  try {
    const out = await env.AI.run("@cf/meta/llama-3.3-70b-instruct-fp8-fast", { max_tokens: 160, messages: [
      { role: "system", content: a.ai.kisilik + " Soran kişinin adı: " + ad + ". Cevabın 300 karakteri geçmesin." },
      { role: "user", content: soru } ] });
    let c = String((out && (out.response || out.result && out.result.response)) || "").replace(/\s+/g, " ").trim();
    if (!c) return null;
    c = [...c].slice(0, 400).join("");
    await kaydet(env, "ai", ad + ": " + soru + " → " + c);
    return "🤖 " + c;
  } catch (e) { await kaydet(env, "hata", "ai " + String(e && e.message)); return null; }
}

// ------------------------------------------------------------------ olaylar: takip / abone / hediye
export async function botOlay(env, tur, ad, n = 1) {
  const a = await ayarOku(env); if (!ad) return;
  const s = a.selam, d = { sender: { username: ad }, _sayi: n };
  if (tur === "takip" && s.takip) await sohbeteYaz(env, await doldur(env, s.takipMetin, d, []));
  if (tur === "abone" && s.abone) await sohbeteYaz(env, await doldur(env, s.aboneMetin, d, []));
  if (tur === "hediye" && s.hediye) await sohbeteYaz(env, await doldur(env, s.hediyeMetin, d, []));
}

// ------------------------------------------------------------------ zamanlı mesajlar (dakikalık cron; yayın açıkken)
export async function botCron(env) {
  let y; try { y = await acikYayin(env); } catch { return; } if (!y) return;
  const l = (await env.DB.prepare("SELECT * FROM bot_zaman WHERE aktif=1").all()).results || []; if (!l.length) return;
  const mesaj = +(await env.DB.prepare("SELECT v FROM bot_sayac WHERE k='mesaj'").first("v")) || 0, now = Date.now();
  for (const z of l) {
    if (now - (z.son_t || 0) < z.dk * 60000 || mesaj - (z.son_mesaj || 0) < z.min_mesaj) continue;
    const r = await env.DB.prepare("UPDATE bot_zaman SET son_t=?, son_mesaj=? WHERE id=? AND son_t=?").bind(now, mesaj, z.id, z.son_t || 0).run();
    if (r.meta && r.meta.changes) { await sohbeteYaz(env, z.mesaj); break; }   // dakikada en çok bir zamanlı mesaj
  }
  await env.DB.prepare("DELETE FROM bot_log WHERE id NOT IN (SELECT id FROM bot_log ORDER BY id DESC LIMIT 400)").run();
  await env.DB.prepare("DELETE FROM bot_sarki WHERE durum IN ('bitti','atlandi','hata','silindi') AND t < ?").bind(now - 7 * 86400e3).run();
}

// ------------------------------------------------------------------ HTTP
export async function botHttp(req, env, url, H) {
  const c = H.cors(req), p = url.pathname;
  // Oynatıcı (OBS tarayıcı kaynağı): gizli anahtarla, giriş gerektirmez
  if (p === "/bot/muzik" || p === "/bot/muzik/durum") {
    const a = await ayarOku(env), cors = { "Access-Control-Allow-Origin": "*" };
    if (!a.muzik.anahtar || url.searchParams.get("a") !== a.muzik.anahtar) return json({ ok: false, err: "anahtar" }, cors, 403);
    if (p === "/bot/muzik" && req.method === "GET") {
      let simdi = await env.DB.prepare("SELECT id, video, baslik, ad, t FROM bot_sarki WHERE durum='caliyor' ORDER BY id LIMIT 1").first();
      if (!simdi) {
        const s = await env.DB.prepare("SELECT id FROM bot_sarki WHERE durum='sira' ORDER BY id LIMIT 1").first();
        if (s) { await env.DB.prepare("UPDATE bot_sarki SET durum='caliyor', t=? WHERE id=? AND durum='sira'").bind(Date.now(), s.id).run(); simdi = await env.DB.prepare("SELECT id, video, baslik, ad, t FROM bot_sarki WHERE id=?").bind(s.id).first(); }
      }
      const sira = (await env.DB.prepare("SELECT id, baslik, ad FROM bot_sarki WHERE durum='sira' ORDER BY id LIMIT 5").all()).results || [];
      return json({ ok: true, simdi, sira, maxDk: a.muzik.maxDk }, cors);
    }
    if (p === "/bot/muzik/durum" && req.method === "POST") {
      const b = await req.json().catch(() => ({})), d = ["bitti", "hata"].includes(b.durum) ? b.durum : null;
      if (d && b.id) await env.DB.prepare("UPDATE bot_sarki SET durum=? WHERE id=? AND durum='caliyor'").bind(d, +b.id).run();
      return json({ ok: true }, cors);
    }
    if (req.method === "OPTIONS") return new Response(null, { headers: { ...cors, "Access-Control-Allow-Methods": "GET, POST", "Access-Control-Allow-Headers": "Content-Type" } });
    return json({ ok: false }, cors, 405);
  }
  const s = await H.verify((req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, ""));
  if (!H.okOrigin(req.headers.get("Origin")) || !s || !H.adminId || String(s.id) !== H.adminId) return json({ ok: false, err: "yetki" }, c, 403);
  const b = req.method === "POST" ? await req.json().catch(() => ({})) : {};
  if (p === "/bot/durum" && req.method === "GET") {
    const a = await ayarOku(env, true);
    const [komut, zaman, sarki, log] = await Promise.all([
      env.DB.prepare("SELECT ad, yanit, seviye, bekleme, kullanim, aktif FROM bot_komut ORDER BY ad").all(),
      env.DB.prepare("SELECT id, mesaj, dk, min_mesaj, aktif FROM bot_zaman ORDER BY id").all(),
      env.DB.prepare("SELECT id, ad, baslik, durum FROM bot_sarki WHERE durum IN ('sira','caliyor') ORDER BY id").all(),
      env.DB.prepare("SELECT t, tur, metin FROM bot_log ORDER BY id DESC LIMIT 60").all() ]);
    let kapsam = null; try { kapsam = await yayinciKapsam(env); } catch {}
    return json({ ok: true, ayar: a, komut: komut.results, zaman: zaman.results, sarki: sarki.results, log: log.results, kapsam, ai: !!env.AI, hazir: HAZIR }, c);
  }
  if (p === "/bot/ayar" && req.method === "POST") {
    const eski = await ayarOku(env, true), d = BOT_VARSAYILAN, y = b.ayar || {};
    const str = (v, n, def) => (typeof v === "string" ? v.slice(0, n) : def), num = (v, lo, hi, def) => (Number.isFinite(+v) ? Math.max(lo, Math.min(hi, Math.round(+v))) : def);
    const liste = (v, def) => (Array.isArray(v) ? v.map((x) => String(x).trim().slice(0, 60)).filter(Boolean).slice(0, 200) : def);
    const a = {
      aktif: typeof y.aktif === "boolean" ? y.aktif : eski.aktif, onek: str(y.onek, 20, eski.onek),
      selam: { takip: y.selam?.takip ?? eski.selam.takip, takipMetin: str(y.selam?.takipMetin, 300, eski.selam.takipMetin), abone: y.selam?.abone ?? eski.selam.abone, aboneMetin: str(y.selam?.aboneMetin, 300, eski.selam.aboneMetin), hediye: y.selam?.hediye ?? eski.selam.hediye, hediyeMetin: str(y.selam?.hediyeMetin, 300, eski.selam.hediyeMetin) },
      ai: { aktif: y.ai?.aktif ?? eski.ai.aktif, gunluk: num(y.ai?.gunluk, 0, 500, eski.ai.gunluk), kisilik: str(y.ai?.kisilik, 800, eski.ai.kisilik) || d.ai.kisilik },
      muzik: { aktif: y.muzik?.aktif ?? eski.muzik.aktif, kisiBasi: num(y.muzik?.kisiBasi, 1, 10, eski.muzik.kisiBasi), max: num(y.muzik?.max, 1, 100, eski.muzik.max), maxDk: num(y.muzik?.maxDk, 1, 20, eski.muzik.maxDk), anahtar: y.muzik?.yeniAnahtar ? "" : eski.muzik.anahtar },
      mod: { link: y.mod?.link ?? eski.mod.link, linkIzin: liste(y.mod?.linkIzin, eski.mod.linkIzin), kelime: liste(y.mod?.kelime, eski.mod.kelime), buyukHarf: y.mod?.buyukHarf ?? eski.mod.buyukHarf, sureDk: num(y.mod?.sureDk, 0, 10080, eski.mod.sureDk) },
    };
    for (const g of ["selam", "ai", "muzik", "mod"]) for (const [k, v] of Object.entries(a[g])) if (typeof d[g][k] === "boolean") a[g][k] = !!v;
    await ayarYaz(env, a); if (!a.muzik.anahtar) await ayarOku(env, true);
    return json({ ok: true, ayar: await ayarOku(env) }, c);
  }
  if (p === "/bot/komut" && req.method === "POST") {
    let ad = String(b.ad || "").trim().toLocaleLowerCase("tr"); if (ad && !ad.startsWith("!")) ad = "!" + ad;
    if (!/^![\p{L}\p{N}_-]{1,24}$/u.test(ad)) return json({ ok: false, err: "Komut adı ! ile başlayan tek kelime olmalı" }, c, 400);
    if (b.sil) { await env.DB.prepare("DELETE FROM bot_komut WHERE ad=?").bind(ad).run(); return json({ ok: true }, c); }
    const yanit = String(b.yanit || "").trim().slice(0, 450); if (!yanit) return json({ ok: false, err: "Cevap boş" }, c, 400);
    const seviye = b.seviye === "mod" ? "mod" : "herkes", bekleme = Math.max(0, Math.min(3600, +b.bekleme || LIMIT.komutVarsayilanSn)), aktif = b.aktif === false ? 0 : 1;
    await env.DB.prepare("INSERT INTO bot_komut(ad, yanit, seviye, bekleme, aktif) VALUES (?,?,?,?,?) ON CONFLICT(ad) DO UPDATE SET yanit=excluded.yanit, seviye=excluded.seviye, bekleme=excluded.bekleme, aktif=excluded.aktif").bind(ad, yanit, seviye, bekleme, aktif).run();
    return json({ ok: true }, c);
  }
  if (p === "/bot/zaman" && req.method === "POST") {
    if (b.sil && b.id) { await env.DB.prepare("DELETE FROM bot_zaman WHERE id=?").bind(+b.id).run(); return json({ ok: true }, c); }
    const mesaj = String(b.mesaj || "").trim().slice(0, 450); if (!mesaj) return json({ ok: false, err: "Mesaj boş" }, c, 400);
    const dk = Math.max(5, Math.min(240, +b.dk || 15)), mm = Math.max(0, Math.min(500, +b.min_mesaj || 5)), aktif = b.aktif === false ? 0 : 1;
    if (b.id) await env.DB.prepare("UPDATE bot_zaman SET mesaj=?, dk=?, min_mesaj=?, aktif=? WHERE id=?").bind(mesaj, dk, mm, aktif, +b.id).run();
    else await env.DB.prepare("INSERT INTO bot_zaman(mesaj, dk, min_mesaj, aktif, son_t, son_mesaj) VALUES (?,?,?,?,?,0)").bind(mesaj, dk, mm, aktif, Date.now()).run();
    return json({ ok: true }, c);
  }
  if (p === "/bot/dene" && req.method === "POST") {
    const d = { sender: { username: String(s.n || "Davoltaa"), user_id: H.adminId, identity: { badges: b.mod ? [{ type: "moderator" }] : [] } }, content: String(b.metin || "").slice(0, 500), _mod: !!b.mod };
    if (!b.mod) d.sender.user_id = "0";
    return json({ ok: true, cevap: await botMesaj(env, d, true) }, c);
  }
  if (p === "/bot/muzik/islem" && req.method === "POST") {
    if (b.islem === "temizle") await env.DB.prepare("UPDATE bot_sarki SET durum='silindi' WHERE durum IN ('sira','caliyor')").run();
    else if (b.islem === "atla") await env.DB.prepare("UPDATE bot_sarki SET durum='atlandi' WHERE durum='caliyor'").run();
    else if (b.islem === "sil" && b.id) await env.DB.prepare("UPDATE bot_sarki SET durum='silindi' WHERE id=?").bind(+b.id).run();
    return json({ ok: true }, c);
  }
  return json({ ok: false, err: "yok" }, c, 404);
}
