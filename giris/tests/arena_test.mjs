// Arena testleri: yayın kaydı + /yayin-ozet, düello (chat, imzalı webhook), çekiliş. Gerçek modüller + sahte D1 + sahte Kick anahtarı.
// Çalıştır: node giris/tests/arena_test.mjs
import { DatabaseSync } from "node:sqlite";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import { fileURLToPath, pathToFileURL } from "url";
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const al = (f) => import(pathToFileURL(path.join(KOK, f)).href);
const { kampOlay } = await al("kamp_olay.js");
const { arena, yayinCron, ARENA, vurusUret } = await al("arena.js");
let hata = 0;
const ok = (k, ad, ek = "") => { console.log((k ? "  ✓ " : "  ✗ ") + ad + (ek ? "  (" + ek + ")" : "")); if (!k) hata++; };
const db = new DatabaseSync(":memory:");
db.exec(fs.readFileSync(path.join(KOK, "schema.sql"), "utf8"));
const DB = { prepare(sql) { const st = db.prepare(sql); let a = [];
  const o = { bind(...x) { a = x; return o; }, run: async () => { const r = st.run(...a); return { meta: { changes: r.changes } }; },
    all: async () => ({ results: st.all(...a) }), first: async (c) => { const r = st.get(...a); return r ? (c ? r[c] : r) : null; } }; return o; } };
const kv = new Map(); const env = { DB, RENK: { get: async (k) => kv.get(k) ?? null, put: async (k, v) => kv.set(k, v) } };
const store = new Map();
globalThis.caches = { default: { match: async (k) => store.get(k.url) || null, put: async (k, r) => store.set(k.url, r), delete: async (k) => store.delete(k.url) } };
const { publicKey, privateKey } = crypto.generateKeyPairSync("rsa", { modulusLength: 2048 });
const PEM = publicKey.export({ type: "spki", format: "pem" });
globalThis.fetch = async (u) => String(u).includes("/public-key") ? new Response(JSON.stringify({ data: { public_key: PEM } })) : new Response("ok");
let n = 0, SIMDI = Date.parse("2026-12-01T18:00:00Z"); const gercekNow = Date.now; Date.now = () => SIMDI;
const webhook = async (tip, d) => {
  const govde = JSON.stringify(d), mid = "m" + (++n), ts = new Date(SIMDI).toISOString();
  const imza = crypto.sign("sha256", Buffer.from(`${mid}.${ts}.${govde}`), privateKey).toString("base64");
  const req = new Request("https://w/kick/webhook", { method: "POST", headers: { "Kick-Event-Message-Id": mid, "Kick-Event-Message-Timestamp": ts, "Kick-Event-Signature": imza, "Kick-Event-Type": tip }, body: govde });
  return (await kampOlay(req, env, new URL(req.url), {}, null)).status;
};
const chat = (uid, ad, metin) => webhook("chat.message.sent", { sender: { user_id: uid, username: ad }, content: metin });
const KISI = { yon: { id: 84788537, n: "Davoltaa" }, ali: { id: 1, n: "Ali" }, bora: { id: 2, n: "Bora" }, cem: { id: 3, n: "Cem" } };
const H = { verify: async (t) => KISI[t] || null, cors: () => ({}), okOrigin: () => true, secret: "x", adminId: "84788537" };
const ist = async (kim, yol, govde) => { store.clear(); const req = new Request("https://w" + yol, { method: govde ? "POST" : "GET", headers: { Origin: "https://davoltamedia.com", ...(kim ? { Authorization: "Bearer " + kim } : {}) }, body: govde ? JSON.stringify(govde) : undefined });
  return (await arena(req, env, new URL(req.url), H)).json(); };
const bak = (ad) => (db.prepare("SELECT bakiye FROM cuzdan WHERE ad_lc=?").get(ad) || {}).bakiye ?? 0;
const tum = () => db.prepare("SELECT SUM(bakiye) t FROM cuzdan").get().t;
db.exec("INSERT INTO karakter(uid, ad, ad_lc, json, at) VALUES ('1','Ali','ali','{}','x'),('2','Bora','bora','{}','x'),('3','Cem','cem','{}','x')");
db.exec("INSERT INTO cuzdan VALUES ('ali',1000,1000),('bora',1000,1000),('cem',5,5)");
let canli = { live: true, viewers: 40, started: "2026-12-01T17:55:00Z", title: "Test yayını" };
const canliDurum = async () => canli;

console.log("\n1) Yayın kaydı");
await yayinCron(env, canliDurum);
ok(db.prepare("SELECT COUNT(*) n FROM yayin WHERE bit IS NULL").get().n === 1, "canlı → yayın açıldı");
canli = { ...canli, viewers: 75 }; SIMDI += 60000; await yayinCron(env, canliDurum);
ok(db.prepare("SELECT zirve FROM yayin").get().zirve === 75, "izleyici zirvesi 75");
for (let i = 0; i < 5; i++) { SIMDI += 20000; await chat(1, "Ali", "selam " + i); }
await chat(9, "Botrix", "bot mesajı"); await chat(10, "Veli", "merhaba");
await webhook("channel.followed", { follower: { user_id: 50, username: "Yeni" } });
await webhook("channel.subscription.gifts", { gifter: { user_id: 2, username: "Bora" }, giftees: [{}, {}, {}] });
let o = await ist(null, "/yayin-ozet");
ok(o.mesaj[0].ad === "Ali" && o.mesaj[0].n === 5 && !o.mesaj.some((x) => x.ad === "Botrix"), "en çok mesaj: Ali 5, bot sayılmadı", JSON.stringify(o.mesaj));
SIMDI += 10 * 60000; o = await ist(null, "/yayin-ozet");
{ const ali = o.izleyen.find((x) => x.ad === "Ali"), veli = o.izleyen.find((x) => x.ad === "Veli");
  ok(ali && ali.n >= 11 && ali.n <= 13 && veli && veli.n >= 9 && veli.n <= 11, "izleme: son mesajdan sonra 30 dk içinde 'orada' sayılır (canlı sayaç)", JSON.stringify(o.izleyen)); }
SIMDI += 5 * 60000; await chat(1, "Ali", "hâlâ buradayım");
SIMDI += 60 * 60000; o = await ist(null, "/yayin-ozet");
{ const ali = o.izleyen.find((x) => x.ad === "Ali"), veli = o.izleyen.find((x) => x.ad === "Veli");
  ok(ali && ali.n >= 46 && ali.n <= 48, "izleme: 30 dk'dan kısa aralık kesintisiz, son mesajdan sonra en çok 30 dk", JSON.stringify(ali));
  ok(veli && veli.n === 30, "izleme: tek mesaj = 30 dk, aynı dakika iki kez sayılmaz", JSON.stringify(veli)); }
SIMDI += 30 * 60000; await chat(10, "Veli", "geri geldim"); SIMDI += 10 * 60000; o = await ist(null, "/yayin-ozet");
{ const veli = o.izleyen.find((x) => x.ad === "Veli"); ok(veli && veli.n >= 39 && veli.n <= 41, "izleme: 30 dk'dan uzun boşluk sayılmaz, yeni aralık açılır", JSON.stringify(veli)); }
await yayinCron(env, canliDurum);   // yayın sürüyor (son_canli tazelendi)
ok(o.takipciler.includes("Yeni") && o.hediyeler[0].ad === "Bora" && o.hediyeler[0].n === 3 && o.yayin.canli && o.yayin.zirve === 75, "takipçi, hediye ve yayın bilgisi");
canli = { live: false }; SIMDI += 120000; await yayinCron(env, canliDurum);
ok(db.prepare("SELECT bit FROM yayin").get().bit === null, "2 dk kapalı: yayın hâlâ açık (kopma toleransı)");
SIMDI += 400000; await yayinCron(env, canliDurum);
ok(db.prepare("SELECT bit FROM yayin").get().bit !== null, "5 dk'dan uzun kapalı: yayın kapandı");
o = await ist(null, "/yayin-ozet"); ok(o.yayin && !o.yayin.canli && o.mesaj[0].ad === "Ali", "yayın bitince son yayının özeti dönmeye devam ediyor");
await chat(1, "Ali", "yayın dışı"); ok(db.prepare("SELECT mesaj FROM yayin_kisi WHERE ad_lc='ali'").get().mesaj === 6, "yayın kapalıyken mesaj sayılmaz");
canli = { live: true, viewers: 10, started: new Date(SIMDI).toISOString(), title: "Yeni yayın" }; await yayinCron(env, canliDurum);

console.log("\n2) Düello");
const sonDuello = () => db.prepare("SELECT * FROM duello ORDER BY id DESC").get();
const BAS = tum();
await chat(1, "Ali", "!düello @Ali 50"); ok(!sonDuello(), "kendine düello yok");
await chat(1, "Ali", "!düello @Yok 50"); ok(!sonDuello(), "karakteri de sırası da olmayana düello yok");
await chat(1, "Ali", "!düello @Bora 100"); ok(sonDuello() && sonDuello().durum === "bekliyor" && sonDuello().bahis === 100, "Ali → Bora 100 DavCoin davet");
{ const t = db.prepare("SELECT t, ek FROM kamp_olay WHERE tur='duello_teklif' ORDER BY id DESC").get(); const te = t && JSON.parse(t.ek);
  ok(te && te.rakip === "Bora" && te.sn === 30, "teklif anında duello_teklif olayı (rakip, 30 sn)");
  const { kampAkis } = await al("kamp_olay.js"); const ak = (await kampAkis(env)).olaylar.find((o) => o.tur === "duello_teklif");
  ok(ak && ak.oyna === ak.t, "duello_teklif hemen oynar (oyna = t)"); }
await chat(3, "Cem", "!kabul"); ok(sonDuello().durum === "bekliyor", "başkası kabul edemez");
await Promise.all([chat(2, "Bora", "!kabul"), chat(2, "Bora", "!kabul")]);
let d = sonDuello(); ok(d.durum === "bitti", "Bora kabul etti, düello bitti (çift kabul tek düello)");
const kaz = d.kazanan === "a" ? "ali" : "bora", kay = kaz === "ali" ? "bora" : "ali";
ok(bak(kaz) === 1000 + 95 && bak(kay) === 900, "kazanan +95 (100 − %5), kaybeden −100", `${kaz}=${bak(kaz)} ${kay}=${bak(kay)}`);
ok(tum() === BAS - 5, "toplam coin = başlangıç − 5 yakım");
const ol = db.prepare("SELECT ek FROM kamp_olay WHERE tur='duello'").get(); const e = JSON.parse(ol.ek);
ok(e.rakip === "Bora" && e.vurus.length >= 3 && e.vurus.length <= 7 && e.vurus.at(-1) === d.kazanan && Number.isInteger(e.tohum), "olay akışında düello: vuruş sırası kazananla bitiyor");
ok(e.coin === 95 && e.ga && e.gb && e.kazanan === (kaz === "ali" ? "Ali" : "Bora"), "olayda coin (95) ve iki tarafın karakter JSON'u var");
const kz = db.prepare("SELECT SUM(miktar) t FROM hareket WHERE ad_lc=? AND miktar > 0 AND sebep NOT IN ('duello-iade')").get(kaz).t; ok(kz === 95, "kazanılan coin'e sadece kâr yazıldı");
await chat(1, "Ali", "!düello @Bora 50"); ok(sonDuello().id === d.id, "2 dk bekleme: yeni düello açılmadı");
SIMDI += ARENA.bekle + 1000;
await chat(3, "Cem", "!düello @Ali 50"); ok(sonDuello().id !== d.id && sonDuello().bahis === 0 && sonDuello().a_ad === "Cem", "Cem'in 50 coini yok → davet düşmedi, dostluk düellosu (bahis 0)");
SIMDI += ARENA.davet + 1000; await chat(1, "Ali", "!kabul"); ok(sonDuello().durum === "bekliyor", "30 sn geçti, kabul düşmedi");
await chat(1, "Ali", "!düello @Cem 500"); const d2 = sonDuello(); ok(d2.bahis === ARENA.duelloMax, "bahis 200'e sınırlandı");
const cemOnce = bak("cem"); await chat(3, "Cem", "!kabul"); ok(sonDuello().durum === "dustu" && bak("ali") === (kaz === "ali" ? 1095 : 900) && bak("cem") === cemOnce, "Cem'in coini yetmedi → düello düştü, Ali'nin kilitlenen bahsi iade");
for (let i = 0; i < 1000; i++) { const v = vurusUret(i % 2 === 0); if (v.at(-1) !== (i % 2 === 0 ? "a" : "r")) { ok(false, "vuruş sırası"); break; } }
let ist2 = await ist(null, "/duello/istatistik?u=" + kaz); ok(ist2.g === 1 && ist2.m === 0, "istatistik: kazanan 1G 0M");
let ar = await ist(null, "/arena"); ok(ar.sampiyon && ar.sampiyon.ad.toLowerCase() === kaz, "ayın düello şampiyonu");
SIMDI += ARENA.bekle + 1000;
await chat(9, "Deniz", "selam"); ok(db.prepare("SELECT 1 x FROM sira WHERE uid='9'").get(), "karaktersiz chat'çi sırada");
await chat(9, "Deniz", "!düello Cem"); let d3 = sonDuello(); ok(d3.a_uid === "9" && d3.r_ad === "Cem" && d3.bahis === 0 && d3.durum === "bekliyor", "karakteri olmayan meydan okuyabilir (\"!düello isim\")");
await chat(3, "Cem", "!kabul"); d3 = sonDuello(); ok(d3.durum === "bitti", "karaktersiz rakiple düello oynandı");
{ const e3 = JSON.parse(db.prepare("SELECT ek FROM kamp_olay WHERE tur='duello' ORDER BY id DESC").get().ek); ok(e3.rakip === "Cem" && e3.ga === undefined && e3.gb, "karaktersiz taraf ga boş (istemci temel karakter çizer)"); }
SIMDI += ARENA.bekle + 1000;
await chat(3, "Cem", "!düello @deniz"); d3 = sonDuello(); ok(d3.r_uid === "9" && d3.r_ad === "Deniz" && d3.durum === "bekliyor", "karakteri olmayan hedef sıradan bulundu");
await chat(9, "Deniz", "!kabul"); ok(sonDuello().durum === "bitti", "karaktersiz hedef kabul etti");

console.log("\n3) Çekiliş");
ok((await ist("ali", "/cekilis/ac", { odul: "Steam kodu", dk: 10 })).err === "yetki", "izleyici çekiliş açamaz");
let j = await ist("yon", "/cekilis/ac", { odul: "Steam kodu", dk: 10, ek: true, fiyat: 50, maxb: 3 }); ok(j.ok && j.cekilis.durum === "acik", "yönetici çekiliş açtı");
ok((await ist("yon", "/cekilis/ac", { odul: "İkinci", dk: 5 })).err === "zaten-var", "aynı anda ikinci çekiliş yok");
const cid = j.cekilis.id;
await chat(10, "Veli", "!katıl"); await chat(10, "Veli", "!katil");
ok(db.prepare("SELECT bilet FROM cekilis_bilet WHERE uid='10'").get().bilet === 1, "chat !katıl → 1 bedava bilet (iki kez yazsa da 1)");
const aliOnce = bak("ali");
j = await ist("ali", "/cekilis/katil", { ek: 2 }); ok(j.ok && j.cekilis.benim === 3 && bak("ali") === aliOnce - 100, "Ali sitede katıldı + 2 ek bilet (100 coin)");
j = await ist("ali", "/cekilis/katil", { ek: 1 }); ok(!j.ok && j.err === "tavan" && bak("ali") === aliOnce - 100, "kişi başı 3 bilet tavanı");
j = await ist("cem", "/cekilis/katil", { ek: 1 }); ok(!j.ok && j.err === "coin" && db.prepare("SELECT bilet FROM cekilis_bilet WHERE uid='3'").get().bilet === 1, "coini yetmeyen ek alamaz ama bedava bileti var");
const p = await Promise.all([1, 2, 3].map(() => ist("bora", "/cekilis/katil", { ek: 2 })));
ok(db.prepare("SELECT bilet FROM cekilis_bilet WHERE uid='2'").get().bilet <= 3 && bak("bora") >= 0, "paralel ek bilet alımı tavanı aşmadı", p.map((x) => x.ok ? "ok" : x.err).join(","));
const boraBilet = db.prepare("SELECT bilet FROM cekilis_bilet WHERE uid='2'").get().bilet;
const odenen = -db.prepare("SELECT COALESCE(SUM(miktar),0) t FROM hareket WHERE ad_lc='bora' AND sebep='cekilis-bilet'").get().t + db.prepare("SELECT COALESCE(SUM(miktar),0) t FROM hareket WHERE ad_lc='bora' AND sebep='cekilis-iade'").get().t;
ok(odenen === (boraBilet - 1) * 50, "Bora'nın ödediği = ek bilet × 50", `bilet=${boraBilet} odenen=${odenen}`);
const r3 = await Promise.all([ist("yon", "/cekilis/cek", { id: cid }), ist("yon", "/cekilis/cek", { id: cid })]);
ok(r3.filter((x) => x.ok).length === 1 && db.prepare("SELECT COUNT(*) n FROM kamp_olay WHERE tur='cekilis'").get().n === 1, "çift tıklama → tek çekim, tek olay");
const ck = db.prepare("SELECT kazanan_ad FROM cekilis WHERE id=?").get(cid).kazanan_ad; ok(["Veli", "Ali", "Cem", "Bora"].includes(ck), "kazanan katılımcılardan: " + ck);
ok((await ist("ali", "/cekilis/katil", {})).err === "kapali", "bitince katılım yok");
j = await ist("yon", "/cekilis/ac", { odul: "Tişört", dk: 5, ek: true, fiyat: 20, maxb: 5 }); const cid2 = j.cekilis.id; const aliO2 = bak("ali");
await ist("ali", "/cekilis/katil", { ek: 4 }); ok(bak("ali") === aliO2 - 80, "ikinci çekilişte 4 ek bilet");
j = await ist("yon", "/cekilis/iptal", { id: cid2 }); ok(j.ok && bak("ali") === aliO2, "iptal: ek bilet coinleri iade");
SIMDI += 10 * 60000; j = await ist("yon", "/cekilis/ac", { odul: "Kısa", dk: 1 }); SIMDI += 2 * 60000;
ok((await ist("bora", "/cekilis/katil", {})).err === "kapali", "süresi dolan çekilişe katılınmaz");
let a2 = await ist(null, "/arena"); ok(a2.cekilis && a2.cekilis.kapali === true, "ana sayfa kartı: süre doldu (çekim bekliyor)");
o = await ist(null, "/yayin-ozet"); ok(o.duello === null || o.duello.g >= 1, "özet düello alanı");
console.log("\n5) Ayın en aktifleri (/ayin)");
{ const { AYIN_PUAN: P } = await al("arena.js"); const yid = db.prepare("SELECT MAX(id) i FROM yayin").get().i;
  db.prepare("INSERT OR REPLACE INTO yayin_kisi(yayin_id, ad_lc, ad, mesaj, dk, son_dk) VALUES (?, 'botrix', 'BotRix', 999, 99, 0)").run(yid);
  db.prepare("INSERT OR REPLACE INTO yayin_kisi(yayin_id, ad_lc, ad, mesaj, dk, son_dk) VALUES (?, 'spamci', 'Spamci', 500, 2, 0)").run(yid);
  const o = await ist(null, "/ayin"); const bul = (n) => o.top.find((x) => x.name.toLowerCase() === n);
  ok(o.ok && o.ay && o.top.length > 0 && !bul("botrix"), "aylık sıralama dolu, bot yok", o.top.map((x) => x.name + ":" + x.puan).join(" "));
  const sp = bul("spamci"); ok(sp && sp.puan === 2 * P.dk + 2 * P.mesajDk * P.mesaj && sp.mesaj === 500, "mesaj dakikada en çok 5 sayılır (spam şişirmez)", sp && sp.puan);
  const bo = bul("bora"); const sd = Math.floor(SIMDI / 60000), top = "(dk + COALESCE(MAX(0, MIN(ara_son, ?) - ara_bas), 0))";
  const bk = db.prepare(`SELECT SUM(mesaj) m, SUM(${top}) d, SUM(MIN(mesaj, ${top}*5)) s FROM yayin_kisi WHERE ad_lc='bora'`).get(sd, sd);
  const bh = db.prepare("SELECT COALESCE(SUM(n),0) n FROM yayin_kayit WHERE LOWER(ad)='bora' AND tur='hediye'").get().n;
  ok(bo && bo.hediye === bh && bo.puan === (bk.d || 0) * P.dk + (bk.s || 0) * P.mesaj + bh * P.hediye + bo.abone * P.abone, "puan = dk×2 + mesaj + hediye×50 + abone×20", JSON.stringify(bo));
  ok(o.top.every((x, i) => !i || o.top[i - 1].puan >= x.puan), "puana göre sıralı"); }

console.log("\n6) Düello karnesi ve arena kralları");
{ const { duelloKarne, arenaKrallari } = await al("arena.js"); const T0 = Date.now();
  const R = [
    { a_ad: "Ali", r_ad: "Bora", kazanan: "a", bahis: 100, vurus: "aara", at: T0 + 1 },
    { a_ad: "Bora", r_ad: "Ali", kazanan: "r", bahis: 0, vurus: "rra", at: T0 + 2 },
    { a_ad: "Ali", r_ad: "Cem", kazanan: "a", bahis: 200, vurus: "aaa", at: T0 + 3 },
    { a_ad: "Cem", r_ad: "Ali", kazanan: "a", bahis: 50, vurus: "rca", at: T0 + 4 },
    { a_ad: "Ali", r_ad: "Bora", kazanan: "a", bahis: 0, vurus: "a", at: T0 + 5 } ];
  const k = duelloKarne(R, "ali");
  ok(k.g === 4 && k.m === 1 && k.n === 5 && k.oran === 80, "G/M/oran", JSON.stringify([k.g, k.m, k.oran]));
  ok(k.seri.en === 3 && k.seri.simdi === 1, "en uzun seri 3, şu anki 1", JSON.stringify(k.seri));
  ok(k.coin.kazanc === 95 + 190 && k.coin.kayip === 50 && k.coin.net === 235 && k.vurgun.coin === 190 && k.vurgun.rakip === "Cem", "bahis kazanç/kayıp ve en büyük vurgun", JSON.stringify(k.coin));
  ok(k.ezeli.ad === "Bora" && k.ezeli.n === 3 && k.avi.ad === "Bora" && k.kabusu.ad === "Cem", "ezeli rakip, en çok yendiği, en çok yenildiği");
  ok(k.son.length === 5 && k.son[0].rakip === "Bora" && k.son[0].sonuc === "G" && k.son[1].sonuc === "M", "son 5 düello (yeniden eskiye)");
  ok(k.vurus.atilan + k.vurus.yenilen === 14, "vuruş sayıları");
  const kr = arenaKrallari(R); ok(kr[0].ad === "Ali" && kr[0].g === 4 && kr[0].net === 235 && kr.every((x) => x.g > 0), "arena kralları: galibiyete göre", JSON.stringify(kr));
  const j = await ist(null, "/duello/istatistik?u=ali"); ok(j.ok && j.g + j.m === j.n && Array.isArray(j.son) && j.seri, "uç ayrıntılı karne döndürüyor");
  const a = await ist(null, "/arena"); ok(Array.isArray(a.krallar), "/arena krallar listesi"); }

console.log(hata ? `\n✗ ${hata} test başarısız` : "\n✓ hepsi geçti");
process.exit(hata ? 1 : 0);
