// Arena: yayın kaydı + kapanış jeneriği verisi, karakter düellosu, çekiliş.
//
// YAYIN KAYDI (jenerik için): dakikalık cron canlı durumunu izler → yayin satırı açar/kapatır (5 dk tolerans), izleyici zirvesi.
//   Chat mesajı (Kick webhook) → yayin_kisi.mesaj/dk · sitede izleme nabzı → yayin_kisi.dk · takip/abone/hediye/düello/çekiliş → yayin_kayit
//   GET /yayin-ozet → açık yayın, yoksa son yayın: sayılar + listeler (sadece ad ve sayı). 30 sn önbellek.
// DÜELLO (chat): "!düello @ad [bahis]" → hedef 30 sn içinde "!kabul". Karakter şart değil (hedef karakter ya da sıra tablosundan bulunur).
//   Bahis 10–200; yazılmadıysa ya da bakiye/günlük sınır yetmiyorsa 0 = dostluk düellosu (davet düşmez). Teklifte "duello_teklif" olayı.
//   Kabulde iki bahis koşullu kilitlenir; sonuç kripto-rastgele %50. Kazanan havuzu alır, kaybedenin bahsinin %5'i yakılır.
//   Kişi başı 2 dk bekleme, günde en fazla 20 bahisli düello. Silah vb. sadece görünüş: sonuca hiçbir etkisi yok.
//   GET /duello/istatistik?u=ad → {g, m, n, oran, seri{simdi,en}, coin{kazanc,kayip,net}, vurgun, vurus{atilan,yenilen}, ezeli, avi, kabusu, son[5], ay{g,m}}
//   olay akışı: tur "duello" {rakip, kazanan, bahis, tohum, vurus}
// ÇEKİLİŞ: yönetici açar (ödül, süre, ek bilet açık/kapalı, fiyat, kişi başı en fazla bilet). İlk bilet bedava (sitede "Katıl" ya da chat "!katıl").
//   Ek bilet DavCoin ile (sitede). Çekim yöneticinin "Çek" düğmesiyle, kripto-rastgele bilet ağırlıklı. İptalde ek bilet coinleri iade.
//   GET /cekilis · POST /cekilis/katil {ek?} · yönetici: /cekilis/ac {odul, dk, ek, fiyat, maxb} · /cekilis/cek {id} · /cekilis/iptal {id}
//   GET /arena → {cekilis, sampiyon, krallar[5]: bu ayın galibiyet sıralaması {ad, g, m, net}} (ana sayfa kartı, 10 sn önbellek)
//   GET /ayin → bu ayın en aktifleri (TR ayın 1'inden beri tüm yayınlar, botlar hariç, 45 sn önbellek). Puan (AYIN_PUAN):
//     aktif dakika ×2 + mesaj ×1 (dakikada en çok 5 sayılır) + hediye abone ×50 + kendi aboneliği ×20
import { olayYaz } from "./kamp_olay.js";

export const ARENA = { duelloMin: 10, duelloMax: 200, bekle: 120000, davet: 30000, gunluk: 20, yakim: 0.05, yayinTolerans: 300000 };
// İzleme süresi (Kick kişi başı izleme vermiyor): Kick'in kendi sohbet listesindeki kural — son 30 dakikada yazan "orada" sayılır.
// Her mesaj [dk, dk+30) aralığını kaplar, çakışan aralıklar birleşir (aynı dakika iki kez sayılmaz). Sitede izleme nabzı 2 dk kaplar.
// yayin_kisi.dk = kapanmış aralıkların toplamı; ara_bas/ara_son = açık aralık (dakika). Yayın bitince açık aralık bitişe kadar kesilip dk'ya eklenir.
export const IZLE = { sohbetDk: 30, siteDk: 2 };
const izleSql = (t = "") => `(${t}dk + COALESCE(MAX(0, MIN(${t}ara_son, ?) - ${t}ara_bas), 0))`;   // ? = şimdiki ya da bitiş dakikası
const BOT = new Set(["botrix", "kickbot", "streamelements", "nightbot", "moobot", "fossabot", "sery_bot", "davoltaa"]);
const json = (d, cors = {}, s = 200, cache = "no-store") => new Response(JSON.stringify(d), { status: s, headers: { "Content-Type": "application/json", "Cache-Control": cache, ...cors } });
const rast = (n) => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; };   // kripto-rastgele 0..n-1
const trGun = (t = Date.now()) => new Date(t + 3 * 3600e3).toISOString().slice(0, 10);
const trAyBas = () => { const d = new Date(Date.now() + 3 * 3600e3); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1) - 3 * 3600e3; };
export const AYIN_PUAN = { dk: 2, mesaj: 1, mesajDk: 5, hediye: 50, abone: 20 };
const ONB = { ayin: "https://cache.davolta/ayin", ozet: "https://cache.davolta/yayin-ozet", arena: "https://cache.davolta/arena", cekilis: "https://cache.davolta/cekilis" };
const temizle = async (...k) => { for (const x of k) try { await caches.default.delete(new Request(ONB[x])); } catch {} };

// ------------------------------------------------------------------ yayın kaydı
export async function acikYayin(env) {
  return env.DB.prepare("SELECT * FROM yayin WHERE bit IS NULL ORDER BY id DESC LIMIT 1").first();
}
export async function yayinCron(env, canliDurum) {
  let s; try { s = await canliDurum(env); } catch { return; }
  if (!s || s.err) return;
  const now = Date.now(), acik = await acikYayin(env);
  if (s.live) {
    if (!acik) {
      const bas = Math.min(now, Date.parse(s.started || "") || now);
      await env.DB.prepare("INSERT INTO yayin(bas, son_canli, zirve, baslik) VALUES (?,?,?,?)").bind(bas, now, +s.viewers || 0, String(s.title || "").slice(0, 140)).run();
      await temizle("ozet");
    } else await env.DB.prepare("UPDATE yayin SET son_canli=?, zirve=MAX(zirve, ?), baslik=COALESCE(NULLIF(?, ''), baslik) WHERE id=?").bind(now, +s.viewers || 0, String(s.title || "").slice(0, 140), acik.id).run();
  } else if (acik && now - acik.son_canli > ARENA.yayinTolerans) {
    await env.DB.prepare("UPDATE yayin SET bit=son_canli WHERE id=? AND bit IS NULL").bind(acik.id).run();
    await env.DB.prepare("UPDATE yayin_kisi SET dk = dk + MAX(0, MIN(ara_son, ?) - ara_bas), ara_bas = NULL, ara_son = NULL WHERE yayin_id=? AND ara_son IS NOT NULL").bind(Math.floor(acik.son_canli / 60000), acik.id).run();
    await temizle("ozet");
  }
}
// Sohbet ya da sitede izleme: kişinin bu yayındaki mesaj ve aktif dakika sayısı
export async function yayinKisi(env, ad, mesaj) {
  if (!ad || BOT.has(String(ad).toLowerCase())) return;
  const y = await acikYayin(env); if (!y) return;
  const dk = Math.floor(Date.now() / 60000), son = dk + (mesaj ? IZLE.sohbetDk : IZLE.siteDk);
  // SQLite'ta SET ifadelerinin hepsi satırın ESKİ değerlerini görür. Yeni aralık açık aralığa değiyorsa uzat, değmiyorsa eskisini kapat (dk'ya ekle) ve yenisini aç.
  await env.DB.prepare(`INSERT INTO yayin_kisi(yayin_id, ad_lc, ad, mesaj, dk, son_dk, ara_bas, ara_son) VALUES (?,?,?,?,0,?,?,?) ON CONFLICT(yayin_id, ad_lc) DO UPDATE SET
      mesaj = mesaj + excluded.mesaj,
      dk = CASE WHEN ara_son IS NULL OR excluded.ara_bas <= ara_son THEN dk ELSE dk + (ara_son - ara_bas) END,
      ara_bas = CASE WHEN ara_son IS NOT NULL AND excluded.ara_bas <= ara_son THEN ara_bas ELSE excluded.ara_bas END,
      ara_son = CASE WHEN ara_son IS NOT NULL AND excluded.ara_bas <= ara_son THEN MAX(ara_son, excluded.ara_son) ELSE excluded.ara_son END,
      son_dk = excluded.son_dk, ad = excluded.ad`)
    .bind(y.id, String(ad).toLowerCase(), String(ad).slice(0, 40), mesaj ? 1 : 0, dk, dk, son).run();
}
export async function yayinKayit(env, tur, ad, n = 1, ek = null) {
  const y = await acikYayin(env); if (!y || !ad) return;
  await env.DB.prepare("INSERT INTO yayin_kayit(yayin_id, t, tur, ad, n, ek) VALUES (?,?,?,?,?,?)").bind(y.id, Date.now(), tur, String(ad).slice(0, 40), n, ek).run();
}

async function banliSet(env) {
  try { return new Set(((await env.DB.prepare("SELECT ad_lc FROM kamp_ban").all()).results || []).map((r) => r.ad_lc)); } catch { return new Set(); }
}

async function ozet(env) {
  const y = (await acikYayin(env)) || (await env.DB.prepare("SELECT * FROM yayin ORDER BY id DESC LIMIT 1").first());
  if (!y) return { ok: true, yayin: null };
  const id = y.id, bit = y.bit || Date.now(), basIso = new Date(y.bas).toISOString(), bitIso = new Date(bit + 60000).toISOString();
  const tum = async (sql, ...b) => (await env.DB.prepare(sql).bind(...b).all()).results || [];
  const sureDk = Math.max(1, Math.round((bit - y.bas) / 60000));
  // Süresiz banlananlar (kamp_ban) jenerikte/özette hiçbir listede görünmez
  const ban = await banliSet(env), temiz = (ad) => !ban.has(String(ad || "").toLowerCase());
  const kisi = (await tum(`SELECT ad, mesaj, MIN(${izleSql()}, ?) dk FROM yayin_kisi WHERE yayin_id=?`, Math.floor(bit / 60000), sureDk, id)).filter((k) => temiz(k.ad));
  const kayit = (await tum("SELECT tur, ad, n, ek FROM yayin_kayit WHERE yayin_id=? ORDER BY t", id)).filter((k) => temiz(k.ad));
  const adOf = {}; kisi.forEach((k) => { adOf[k.ad.toLowerCase()] = k.ad; });
  const coin = (await tum("SELECT ad_lc, SUM(miktar) n FROM hareket WHERE at >= ? AND at <= ? AND miktar > 0 AND sebep NOT IN ('tahmin-iade','duello-iade','cekilis-iade') GROUP BY ad_lc ORDER BY n DESC LIMIT 10", basIso, bitIso))
    .filter((r) => !BOT.has(r.ad_lc) && !ban.has(r.ad_lc)).map((r) => ({ ad: adOf[r.ad_lc] || r.ad_lc, n: r.n }));
  const tekil = (tur) => { const g = {}; kayit.filter((k) => k.tur === tur).forEach((k) => { g[k.ad] = (g[k.ad] || 0) + (k.n || 1); }); return Object.entries(g).map(([ad, n]) => ({ ad, n })); };
  const duello = tekil("duello").sort((a, b) => b.n - a.n);
  let balik = null;
  try { const b = await env.DB.prepare("SELECT ad, esya, nadir FROM ganimet_akis WHERE t >= ? AND t <= ? AND tur='balik' ORDER BY nadir DESC, t ASC LIMIT 1").bind(y.bas, bit).first(); if (b && b.nadir > 0 && temiz(b.ad)) balik = { ad: b.ad, id: String(b.esya).split(":")[1] || b.esya, nadir: b.nadir }; } catch {}
  const takip = [...new Set(kayit.filter((k) => k.tur === "takip").map((k) => k.ad))];
  const abone = tekil("abone"), hediye = tekil("hediye");
  const mesajT = kisi.reduce((a, k) => a + k.mesaj, 0);
  const isimler = new Set([...kisi.map((k) => k.ad), ...takip, ...abone.map((x) => x.ad), ...hediye.map((x) => x.ad)]);
  return { ok: true,
    yayin: { id, bas: y.bas, bit: y.bit, canli: !y.bit, sure_dk: Math.round((bit - y.bas) / 60000), zirve: y.zirve || 0, baslik: y.baslik || "" },
    toplam: { mesaj: mesajT, kisi: isimler.size, takip: takip.length, abone: abone.length, hediye: hediye.reduce((a, x) => a + x.n, 0) },
    kampta: [...isimler].slice(0, 80), takipciler: takip.slice(0, 60), aboneler: abone, hediyeler: hediye.sort((a, b) => b.n - a.n),
    mesaj: kisi.filter((k) => k.mesaj > 0).sort((a, b) => b.mesaj - a.mesaj).slice(0, 10).map((k) => ({ ad: k.ad, n: k.mesaj })),
    izleyen: kisi.slice().sort((a, b) => b.dk - a.dk).slice(0, 10).map((k) => ({ ad: k.ad, n: k.dk })),
    coin, duello: duello[0] ? { ad: duello[0].ad, g: duello[0].n } : null,
    cekilis: kayit.filter((k) => k.tur === "cekilis").map((k) => ({ ad: k.ad, odul: k.ek || "" })), balik };
}

// Bu ayın en aktifleri: ayın 1'inden (TR) beri başlayan/devam eden yayınların toplamı
export async function ayinSira(env, limit = 20) {
  const bas = trAyBas(), P = AYIN_PUAN;
  const ids = ((await env.DB.prepare("SELECT id FROM yayin WHERE bas >= ? OR bit IS NULL OR bit >= ?").bind(bas, bas).all()).results || []).map((r) => r.id);
  const ay = new Date(bas + 3 * 3600e3).toISOString().slice(0, 7);
  if (!ids.length) return { ok: true, ay, since: ay + "-01", puan: P, top: [] };
  const ph = ids.map(() => "?").join(",");
  const simdi = Math.floor(Date.now() / 60000);
  const kisi = (await env.DB.prepare(`SELECT ad_lc, MAX(ad) ad, SUM(mesaj) mesaj, SUM(top) dk, SUM(MIN(mesaj, top * ?)) sayilan FROM (SELECT ad_lc, ad, mesaj, ${izleSql()} top FROM yayin_kisi WHERE yayin_id IN (${ph})) GROUP BY ad_lc`).bind(P.mesajDk, simdi, ...ids).all()).results || [];
  const kayit = (await env.DB.prepare(`SELECT LOWER(ad) ad_lc, MAX(ad) ad, tur, SUM(n) n FROM yayin_kayit WHERE yayin_id IN (${ph}) AND tur IN ('hediye','abone') GROUP BY LOWER(ad), tur`).bind(...ids).all()).results || [];
  const K = {};
  const al = (lc, ad) => (K[lc] = K[lc] || { name: ad, mesaj: 0, dk: 0, sayilan: 0, hediye: 0, abone: 0 });
  for (const r of kisi) Object.assign(al(r.ad_lc, r.ad), { name: r.ad, mesaj: r.mesaj, dk: r.dk, sayilan: r.sayilan });
  for (const r of kayit) al(r.ad_lc, r.ad)[r.tur] += r.n;
  const ban = await banliSet(env);
  const top = Object.entries(K).filter(([lc]) => !BOT.has(lc) && lc !== "gizli" && !ban.has(lc))
    .map(([, x]) => ({ name: x.name, mesaj: x.mesaj, dk: x.dk, saat: Math.round(x.dk / 6) / 10, hediye: x.hediye, abone: x.abone,
      puan: x.dk * P.dk + x.sayilan * P.mesaj + x.hediye * P.hediye + x.abone * P.abone }))
    .filter((x) => x.puan > 0).sort((a, b) => b.puan - a.puan || b.mesaj - a.mesaj).slice(0, limit);
  return { ok: true, ay, since: ay + "-01", puan: P, yayin: ids.length, top };
}

// ------------------------------------------------------------------ coin yardımcıları (deftere tekil ref, eksiye düşmez)
async function dus(env, ad, miktar, sebep, ref) {
  if (miktar <= 0) return true;
  const u = await env.DB.prepare("UPDATE cuzdan SET bakiye = bakiye - ? WHERE ad_lc=? AND bakiye >= ?").bind(miktar, ad, miktar).run();
  if (!u.meta || !u.meta.changes) return false;
  const h = await env.DB.prepare("INSERT OR IGNORE INTO hareket(ref, ad_lc, miktar, sebep, at) VALUES (?,?,?,?,?)").bind(ref, ad, -miktar, sebep, new Date().toISOString()).run();
  if (!h.meta || !h.meta.changes) { await env.DB.prepare("UPDATE cuzdan SET bakiye = bakiye + ? WHERE ad_lc=?").bind(miktar, ad).run(); return false; }
  return true;
}
// kazanc: "kazanılan" sayılan kısım (cuzdan.toplam'a eklenir); iade kısmı sayılmaz
async function ekle(env, ad, miktar, sebep, ref, kazanc = 0) {
  if (miktar <= 0) return false;
  const h = await env.DB.prepare("INSERT OR IGNORE INTO hareket(ref, ad_lc, miktar, sebep, at) VALUES (?,?,?,?,?)").bind(ref, ad, miktar, sebep, new Date().toISOString()).run();
  if (!h.meta || !h.meta.changes) return false;
  await env.DB.prepare("INSERT INTO cuzdan(ad_lc, bakiye, toplam) VALUES (?,?,?) ON CONFLICT(ad_lc) DO UPDATE SET bakiye=bakiye+excluded.bakiye, toplam=toplam+excluded.toplam").bind(ad, miktar, Math.max(0, kazanc)).run();
  return true;
}
const karakterUid = async (env, ad_lc) => (await env.DB.prepare("SELECT uid, ad FROM karakter WHERE ad_lc=?").bind(ad_lc).first())
  || env.DB.prepare("SELECT uid, ad FROM sira WHERE ad_lc=? ORDER BY t DESC LIMIT 1").bind(ad_lc).first();   // karakteri olmayan chat'çi: sıradan
async function bekleme(env, anahtar, sure) {   // koşullu: süre dolmadıysa false
  const now = Date.now();
  const r = await env.DB.prepare("INSERT INTO komut_son(uid, t) VALUES (?,?) ON CONFLICT(uid) DO UPDATE SET t=excluded.t WHERE komut_son.t < ?").bind(anahtar, now, now - sure).run();
  return !!(r.meta && r.meta.changes);
}

// ------------------------------------------------------------------ düello
export function vurusUret(kazananA) {
  const n = 3 + rast(5), v = [];   // 3..7 vuruş, sonuncusu kazananın
  for (let i = 0; i < n - 1; i++) v.push(rast(2) ? "a" : "r");
  v.push(kazananA ? "a" : "r");
  return v;
}
async function duelloDavet(env, s, metin) {
  const p = metin.trim().split(/\s+/);
  const hedef = String(p[1] || "").replace(/^@/, "").toLowerCase().slice(0, 40);
  if (!hedef || hedef === s.ad.toLowerCase()) return;   // kendine düello yok
  const r = await karakterUid(env, hedef); if (!r || r.uid === s.uid) return;
  let bahis = Math.floor(+p[2] || 0); if (bahis > 0) bahis = Math.max(ARENA.duelloMin, Math.min(ARENA.duelloMax, bahis)); else bahis = 0;
  if (bahis) {
    const bak = await env.DB.prepare("SELECT bakiye FROM cuzdan WHERE ad_lc=?").bind(s.ad.toLowerCase()).first("bakiye");
    const bugun = await env.DB.prepare("SELECT COUNT(*) n FROM duello WHERE durum='bitti' AND bahis > 0 AND gun=? AND (a_uid=? OR r_uid=?)").bind(trGun(), s.uid, s.uid).first("n");
    if ((bak || 0) < bahis || bugun >= ARENA.gunluk) bahis = 0;   // yetmiyorsa sessizce düşmesin: dostluk düellosu
  }
  if (!(await bekleme(env, "duello:" + s.uid, ARENA.bekle))) return;
  await env.DB.prepare("UPDATE duello SET durum='dustu' WHERE a_uid=? AND durum='bekliyor'").bind(s.uid).run();
  await env.DB.prepare("INSERT INTO duello(a_uid, a_ad, r_uid, r_ad, bahis, durum, at, gun) VALUES (?,?,?,?,?,'bekliyor',?,?)").bind(s.uid, s.ad, r.uid, r.ad, bahis, Date.now(), trGun()).run();
  await olayYaz(env, "duello_teklif", s.ad, { rakip: r.ad, sn: ARENA.davet / 1000, bahis });
}
export async function duelloKabul(env, s) {
  const d = await env.DB.prepare("SELECT * FROM duello WHERE r_uid=? AND durum='bekliyor' AND at > ? ORDER BY id DESC LIMIT 1").bind(s.uid, Date.now() - ARENA.davet).first();
  if (!d) return null;
  const al = await env.DB.prepare("UPDATE duello SET durum='isleniyor' WHERE id=? AND durum='bekliyor'").bind(d.id).run();
  if (!al.meta || !al.meta.changes) return null;   // aynı anda iki "!kabul" → tek düello
  const A = d.a_ad.toLowerCase(), R = d.r_ad.toLowerCase(), b = d.bahis;
  if (b) {
    const bugun = await env.DB.prepare("SELECT COUNT(*) n FROM duello WHERE durum='bitti' AND bahis > 0 AND gun=? AND (a_uid=? OR r_uid=?)").bind(trGun(), d.r_uid, d.r_uid).first("n");
    const okA = bugun < ARENA.gunluk && (await dus(env, A, b, "duello-bahis", `duello:${d.id}:a`));
    const okR = okA && (await dus(env, R, b, "duello-bahis", `duello:${d.id}:r`));
    if (!okA || !okR) {
      if (okA) await ekle(env, A, b, "duello-iade", `duello:${d.id}:a:iade`);
      await env.DB.prepare("UPDATE duello SET durum='dustu' WHERE id=?").bind(d.id).run();
      return null;
    }
  }
  await bekleme(env, "duello:" + d.r_uid, 0);   // kabul edenin de bekleme süresi başlasın
  const kazA = rast(2) === 0, kaz = kazA ? d.a_ad : d.r_ad, kazLc = kaz.toLowerCase();
  const vurus = vurusUret(kazA), tohum = rast(2147483647), yak = Math.floor(b * ARENA.yakim);
  if (b) {
    await ekle(env, kazLc, b, "duello-iade", `duello:${d.id}:geri`);                 // kendi bahsi geri (kazanılan sayılmaz)
    await ekle(env, kazLc, b - yak, "duello-kazanc", `duello:${d.id}:kar`, b - yak);  // rakibin bahsi − %5
  }
  await env.DB.prepare("UPDATE duello SET durum='bitti', kazanan=?, vurus=? WHERE id=?").bind(kazA ? "a" : "r", vurus.join(""), d.id).run();
  // Kamp çizimi için iki tarafın karakteri (silah dahil) olayla birlikte
  const kj = async (uid) => { try { const j = await env.DB.prepare("SELECT json FROM karakter WHERE uid=?").bind(uid).first("json"); return j ? JSON.parse(j) : undefined; } catch { return undefined; } };
  await olayYaz(env, "duello", d.a_ad, { rakip: d.r_ad, kazanan: kaz, bahis: b, coin: b ? b - yak : 0, tohum, vurus, ga: await kj(d.a_uid), gb: await kj(d.r_uid) });
  await yayinKayit(env, "duello", kaz);
  await temizle("arena");
  return { id: d.id, kazanan: kaz, bahis: b, yakilan: yak };
}

// Düello karnesi: bir kişinin bütün bitmiş düellolarından (bahis net kazanç: kazanınca rakibin bahsi − %5, kaybedince −bahis)
export function duelloKarne(rows, u) {
  const k = { g: 0, m: 0, n: 0, oran: 0, seri: { simdi: 0, en: 0 }, coin: { kazanc: 0, kayip: 0, net: 0 }, vurgun: null, vurus: { atilan: 0, yenilen: 0 }, ezeli: null, avi: null, kabusu: null, son: [], ay: { g: 0, m: 0 } };
  const rk = {}, ayBas = trAyBas(); let cur = 0;
  for (const d of rows) {
    const benA = d.a_ad.toLowerCase() === u, rakip = benA ? d.r_ad : d.a_ad, kaz = (d.kazanan === "a") === benA, b = d.bahis || 0;
    k.n++; kaz ? k.g++ : k.m++;
    if (d.at >= ayBas) kaz ? k.ay.g++ : k.ay.m++;
    cur = kaz ? cur + 1 : 0; k.seri.en = Math.max(k.seri.en, cur);
    if (b) { if (kaz) { const net = b - Math.floor(b * ARENA.yakim); k.coin.kazanc += net; if (!k.vurgun || net > k.vurgun.coin) k.vurgun = { coin: net, rakip, at: d.at }; } else k.coin.kayip += b; }
    const v = String(d.vurus || ""), ben = benA ? "a" : "r";
    for (const ch of v) ch === ben ? k.vurus.atilan++ : k.vurus.yenilen++;
    const r = (rk[rakip.toLowerCase()] = rk[rakip.toLowerCase()] || { ad: rakip, n: 0, g: 0, m: 0 }); r.ad = rakip; r.n++; kaz ? r.g++ : r.m++;
    k.son.unshift({ rakip, sonuc: kaz ? "G" : "M", bahis: b, at: d.at });
  }
  k.son = k.son.slice(0, 5); k.seri.simdi = cur; k.coin.net = k.coin.kazanc - k.coin.kayip; k.oran = k.n ? Math.round((k.g / k.n) * 100) : 0;
  const R = Object.values(rk), en = (f) => R.filter((x) => f(x) > 0).sort((a, b) => f(b) - f(a) || b.n - a.n)[0] || null;
  const e = en((x) => x.n); k.ezeli = e && e.n >= 2 ? e : null;
  const av = en((x) => x.g); k.avi = av ? { ad: av.ad, n: av.g } : null;
  const kb = en((x) => x.m); k.kabusu = kb ? { ad: kb.ad, n: kb.m } : null;
  return k;
}
export function arenaKrallari(rows, limit = 5) {
  const K = {};
  for (const d of rows) {
    const b = d.bahis || 0, net = b - Math.floor(b * ARENA.yakim);
    for (const [ad, kaz] of [[d.a_ad, d.kazanan === "a"], [d.r_ad, d.kazanan === "r"]]) {
      const x = (K[ad.toLowerCase()] = K[ad.toLowerCase()] || { ad, g: 0, m: 0, net: 0 }); kaz ? x.g++ : x.m++; x.net += b ? (kaz ? net : -b) : 0;
    }
  }
  return Object.values(K).filter((x) => x.g > 0).sort((a, b) => b.g - a.g || a.m - b.m || b.net - a.net).slice(0, limit);
}

// ------------------------------------------------------------------ çekiliş
async function cekilisGoster(env, uid) {
  const c = await env.DB.prepare("SELECT * FROM cekilis WHERE durum='acik' OR (durum IN ('bitti','iptal') AND bitti_at > ?) ORDER BY id DESC LIMIT 1").bind(Date.now() - 86400e3).first();
  if (!c) return null;
  const t = await env.DB.prepare("SELECT COUNT(*) kisi, COALESCE(SUM(bilet),0) bilet FROM cekilis_bilet WHERE cekilis_id=?").bind(c.id).first();
  const o = { id: c.id, odul: c.odul, durum: c.durum, bit: c.bit, ek: !!c.ek, fiyat: c.fiyat, maxb: c.maxb, kisi: t.kisi, bilet: t.bilet, kazanan: c.kazanan_ad || null, kapali: c.durum === "acik" && Date.now() > c.bit };
  if (uid) o.benim = (await env.DB.prepare("SELECT bilet FROM cekilis_bilet WHERE cekilis_id=? AND uid=?").bind(c.id, uid).first("bilet")) || 0;
  return o;
}
async function cekilisKatil(env, uid, ad, ek = 0) {
  const c = await env.DB.prepare("SELECT * FROM cekilis WHERE durum='acik' ORDER BY id DESC LIMIT 1").first();
  if (!c || Date.now() > c.bit) return { ok: false, err: "kapali" };
  await env.DB.prepare("INSERT OR IGNORE INTO cekilis_bilet(cekilis_id, uid, ad, ad_lc, bilet) VALUES (?,?,?,?,1)").bind(c.id, uid, ad, ad.toLowerCase()).run();
  ek = Math.floor(+ek || 0);
  if (ek > 0) {
    if (!c.ek) return { ok: false, err: "ek-kapali" };
    const simdi = await env.DB.prepare("SELECT bilet FROM cekilis_bilet WHERE cekilis_id=? AND uid=?").bind(c.id, uid).first("bilet");
    if (simdi + ek > c.maxb) return { ok: false, err: "tavan" };
    const ref = `cekilis:${c.id}:${uid}:${simdi}:${ek}`;
    if (!(await dus(env, ad.toLowerCase(), ek * c.fiyat, "cekilis-bilet", ref))) return { ok: false, err: "coin" };
    const u = await env.DB.prepare("UPDATE cekilis_bilet SET bilet = bilet + ? WHERE cekilis_id=? AND uid=? AND bilet = ? AND bilet + ? <= ?").bind(ek, c.id, uid, simdi, ek, c.maxb).run();
    if (!u.meta || !u.meta.changes) { await ekle(env, ad.toLowerCase(), ek * c.fiyat, "cekilis-iade", ref + ":iade"); return { ok: false, err: "tekrar" }; }
  }
  await temizle("arena", "cekilis");
  return { ok: true };
}
export async function cekilisCek(env, id) {
  const al = await env.DB.prepare("UPDATE cekilis SET durum='cekiliyor' WHERE id=? AND durum='acik'").bind(id).run();
  if (!al.meta || !al.meta.changes) return { ok: false, err: "durum" };
  const c = await env.DB.prepare("SELECT * FROM cekilis WHERE id=?").bind(id).first();
  const b = (await env.DB.prepare("SELECT uid, ad, bilet FROM cekilis_bilet WHERE cekilis_id=? ORDER BY uid").bind(id).all()).results || [];
  const top = b.reduce((a, x) => a + x.bilet, 0);
  let kaz = null;
  if (top > 0) { let r = rast(top); for (const x of b) { if (r < x.bilet) { kaz = x; break; } r -= x.bilet; } }
  await env.DB.prepare("UPDATE cekilis SET durum='bitti', kazanan=?, kazanan_ad=?, bitti_at=? WHERE id=?").bind(kaz ? kaz.uid : null, kaz ? kaz.ad : null, Date.now(), id).run();
  if (kaz) { await olayYaz(env, "cekilis", kaz.ad, { odul: c.odul, bilet: top, kisi: b.length }); await yayinKayit(env, "cekilis", kaz.ad, 1, c.odul); }
  await temizle("arena", "cekilis");
  return { ok: true, kazanan: kaz ? kaz.ad : null, kisi: b.length, bilet: top };
}

// ------------------------------------------------------------------ chat komutları (kamp_olay.js çağırır)
export async function arenaChat(env, s, metin) {
  const ilk = String(metin || "").trim().split(/\s+/)[0].toLocaleLowerCase("tr");
  if (ilk === "!düello" || ilk === "!duello") { await duelloDavet(env, s, metin); return true; }
  if (ilk === "!kabul") { await duelloKabul(env, s); return true; }
  if (ilk === "!katıl" || ilk === "!katil") { await cekilisKatil(env, s.uid, s.ad, 0); return true; }
  return false;
}

// ------------------------------------------------------------------ HTTP
export async function arena(req, env, url, H) {
  const c = H.cors(req), p = url.pathname, m = req.method;
  const tok = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  const s = tok ? await H.verify(tok) : null;
  const admin = s && H.adminId && String(s.id) === H.adminId;
  const onbellek = async (k, sn, fn) => {
    const key = new Request(ONB[k]); const hit = await caches.default.match(key);
    if (hit) return new Response(hit.body, { headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=" + Math.min(sn, 10), ...c } });
    const d = await fn(); const r = new Response(JSON.stringify(d), { headers: { "Content-Type": "application/json", "Cache-Control": "max-age=" + sn } });
    await caches.default.put(key, r.clone());
    return new Response(r.body, { headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=" + Math.min(sn, 10), ...c } });
  };
  if (p === "/yayin-ozet" && m === "GET") return onbellek("ozet", 30, () => ozet(env));
  if (p === "/ayin" && m === "GET") return onbellek("ayin", 45, () => ayinSira(env));
  if (p === "/arena" && m === "GET") return onbellek("arena", 10, async () => {
    const r = await env.DB.prepare("SELECT CASE kazanan WHEN 'a' THEN a_ad ELSE r_ad END ad, COUNT(*) g FROM duello WHERE durum='bitti' AND at >= ? GROUP BY lower(CASE kazanan WHEN 'a' THEN a_ad ELSE r_ad END) ORDER BY g DESC, MIN(at) ASC LIMIT 1").bind(trAyBas()).first();
    const ay = (await env.DB.prepare("SELECT a_ad, r_ad, kazanan, bahis FROM duello WHERE durum='bitti' AND at >= ?").bind(trAyBas()).all()).results || [];
    return { ok: true, cekilis: await cekilisGoster(env, null), sampiyon: r ? { ad: r.ad, g: r.g } : null, krallar: arenaKrallari(ay) };
  });
  if (p === "/duello/istatistik" && m === "GET") {
    const u = String(url.searchParams.get("u") || "").toLowerCase().slice(0, 40);
    const rows = (await env.DB.prepare("SELECT a_ad, r_ad, kazanan, bahis, vurus, at FROM duello WHERE durum='bitti' AND (lower(a_ad)=?1 OR lower(r_ad)=?1) ORDER BY at ASC, id ASC").bind(u).all()).results || [];
    return json({ ok: true, ...duelloKarne(rows, u) }, c, 200, "public, max-age=30");
  }
  if (p === "/cekilis" && m === "GET") return json({ ok: true, cekilis: await cekilisGoster(env, s ? String(s.id) : null) }, c);
  if (m !== "POST") return json({ ok: false, err: "yok" }, c, 404);
  if (!H.okOrigin(req.headers.get("Origin"))) return json({ ok: false }, c, 403);
  if (!s) return json({ ok: false, err: "giris" }, c, 401);
  let b = {}; try { b = await req.json(); } catch {}
  if (p === "/cekilis/katil") {
    const r = await cekilisKatil(env, String(s.id), String(s.n), b.ek);
    return json({ ...r, cekilis: await cekilisGoster(env, String(s.id)) }, c, r.ok ? 200 : 400);
  }
  if (!admin) return json({ ok: false, err: "yetki" }, c, 403);
  if (p === "/cekilis/ac") {
    const odul = String(b.odul || "").trim().slice(0, 80), dk = Math.floor(+b.dk || 0);
    if (odul.length < 2 || !(dk >= 1 && dk <= 1440)) return json({ ok: false, err: "bicim" }, c, 400);
    if (await env.DB.prepare("SELECT 1 x FROM cekilis WHERE durum='acik'").first("x")) return json({ ok: false, err: "zaten-var" }, c, 409);
    const fiyat = Math.max(1, Math.min(1000, Math.floor(+b.fiyat || 50))), maxb = Math.max(1, Math.min(50, Math.floor(+b.maxb || 5)));
    await env.DB.prepare("INSERT INTO cekilis(odul, durum, bas, bit, ek, fiyat, maxb) VALUES (?,?,?,?,?,?,?)").bind(odul, "acik", Date.now(), Date.now() + dk * 60000, b.ek ? 1 : 0, fiyat, maxb).run();
    await temizle("arena", "cekilis");
    return json({ ok: true, cekilis: await cekilisGoster(env, null) }, c);
  }
  if (p === "/cekilis/cek") { const r = await cekilisCek(env, Math.floor(+b.id)); return json({ ...r, cekilis: await cekilisGoster(env, null) }, c, r.ok ? 200 : 400); }
  if (p === "/cekilis/iptal") {
    const id = Math.floor(+b.id);
    const al = await env.DB.prepare("UPDATE cekilis SET durum='iptal', bitti_at=? WHERE id=? AND durum='acik'").bind(Date.now(), id).run();
    if (!al.meta || !al.meta.changes) return json({ ok: false, err: "durum" }, c, 400);
    const cc = await env.DB.prepare("SELECT fiyat FROM cekilis WHERE id=?").bind(id).first();
    const rows = (await env.DB.prepare("SELECT uid, ad_lc, bilet FROM cekilis_bilet WHERE cekilis_id=? AND bilet > 1").bind(id).all()).results || [];
    let kisi = 0; for (const r of rows) if (await ekle(env, r.ad_lc, (r.bilet - 1) * cc.fiyat, "cekilis-iade", `cekilis:${id}:${r.uid}:iptal`)) kisi++;
    await temizle("arena", "cekilis");
    return json({ ok: true, iade: kisi, cekilis: await cekilisGoster(env, null) }, c);
  }
  return json({ ok: false, err: "yok" }, c, 404);
}
