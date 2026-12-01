// Kamp odası (Durable Object, SQLite tabanlı, WebSocket Hibernation): kampın tek doğrusu sunucuda.
//   GET /kamp/ws  (WebSocket) → bağlanan her izleyiciye aynı durum gider:
//     {tip:"durum", T, items, isler, akis, sira, olaylar, plan:{ad_lc:[tur, slot]}}
//   İstemci → {tip:"kap", k:{ates:n, kafe:n, sahil:n, gitar:1, izle:n}}  (koltuk sayıları; ilk gelen saklanır)
//
// Neden: her sayfa koltukları kendi başına dağıtıyordu; kimin göründüğü sayfadan sayfaya ve saniyeden saniyeye
// değişince herkes kayıyor, herkes farklı görüyordu. Burada her kişinin etkinliği (istemciyle aynı hash) ve koltuk
// numarası sunucuda, kalıcı (yapışkan) olarak verilir: biri gelip gidince başkalarının yeri değişmez.
// Olaylar (düello, ban, ödül…) en geç ~2 sn içinde itilir (istemci 4 sn'de bir çekmek zorunda kalmaz).
//
// Maliyet (Workers Free): bağlantı başına 1 istek, gelen mesaj 20:1 sayılır (istemci neredeyse hiç mesaj atmaz),
// giden mesajlar ücretsiz. Kimse bağlı değilken alarm kurulmaz → oda uyur, süre yazılmaz.
import { DurableObject } from "cloudflare:workers";
import { kampAkis } from "./kamp_olay.js";

const PENCERE = 90 * 1000;          // aktif.js ile aynı: son 90 sn nabız
const TIK = 2000;                   // durum tazeleme aralığı (yalnız bağlı izleyici varken)
const SOHBET_TIK = 15000;           // yayın chat'çilerini (karakteri olan) bu sıklıkla oku (D1 satır okuma tasarrufu)
const ETKINLIK_MS = 60000;          // dunya_v3.js ile aynı
const KAP0 = { ates: 10, kafe: 12, sahil: 12, gitar: 1, izle: 42 };   // istemci "kap" gönderene kadar varsayılan

// dunya_v3.js ile birebir aynı hash (istemci de aynı etkinliği hesaplar)
function hashSayi(metin) {
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (let i = 0; i < metin.length; i++) { const c = metin.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (h2 >>> 0) * 2097152 + (h1 >>> 0) % 2097152;
}
const tohum = (m) => (hashSayi(String(m)) % 1000003) / 1000003;

// istemcideki _plan ile aynı etkinlik seçimi (canlı yayın: izle ihtimali)
export function etkinlik(id, T, canli) {
  const faz = hashSayi(id + ":faz") % ETKINLIK_MS, dilim = Math.floor((T + faz) / ETKINLIK_MS), r = tohum(id + ":e:" + dilim);
  let tur;
  if (canli && tohum(id + ":s:" + dilim) < 0.42) tur = "izle";
  else tur = r < 0.22 ? "kafe" : r < 0.34 ? "sahil" : r < 0.62 ? "ates" : r < 0.67 ? "gitar" : "yuru";
  return { tur, dilim, tercih: tohum(id + ":k:" + dilim) };
}

// Yapışkan koltuk dağıtımı: önceki koltuğu boşsa korur, yoksa tercih sırasından ilk boş koltuk.
// uyeler: [{id, ad}] giriş sırasına göre · onceki: {id: [tur, slot]} · kap: {tur: n} · isler: {ad: "balik"|...}
export function planla(uyeler, onceki, kap, T, canli, isler = {}) {
  const plan = {}, dolu = {};
  const ham = uyeler.map((u) => ({ u, e: etkinlik(u.id, T, canli) }));
  // gitar tek kişi: ilk gitarcı çalar, diğerleri ateş başına
  let gitarci = false;
  for (const h of ham) if (h.e.tur === "gitar") { if (gitarci) h.e.tur = "ates"; else gitarci = true; }
  // önce eski yerini koruyanlar, sonra yeniler (giriş sırası sabit kalsın diye iki geçiş)
  const koy = (h, sadeceEski) => {
    const { u, e } = h, n = kap[e.tur] || 0;
    if (isler[u.ad] || e.tur === "yuru" || !n) { plan[u.id] = [isler[u.ad] || e.tur, -1]; return true; }
    const d = (dolu[e.tur] = dolu[e.tur] || new Set()), o = onceki[u.id];
    if (sadeceEski) { if (o && o[0] === e.tur && o[1] >= 0 && o[1] < n && !d.has(o[1])) { d.add(o[1]); plan[u.id] = [e.tur, o[1]]; return true; } return false; }
    const i0 = Math.floor(e.tercih * n);
    for (let j = 0; j < n; j++) { const s = (i0 + j) % n; if (!d.has(s)) { d.add(s); plan[u.id] = [e.tur, s]; return true; } }
    plan[u.id] = [e.tur, -1]; return true;   // dolu: istemci kendi seçer (yürür)
  };
  const kalan = ham.filter((h) => !koy(h, true));
  kalan.forEach((h) => koy(h, false));
  return Object.fromEntries(Object.keys(plan).sort().map((k) => [k, plan[k]]));   // sabit anahtar sırası: değişmeyen plan aynı metin olsun
}

export class KampOda extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.giris = new Map();   // ad_lc → ilk görülme (sıra sabit kalsın)
    this.onceki = {};
    this.kap = null;
    this.sonGonderilen = "";
    this.sohbet = []; this.sohbetT = 0;
    ctx.blockConcurrencyWhile(async () => {
      const s = (await ctx.storage.get(["kap", "onceki", "giris"])) || new Map();
      this.kap = s.get("kap") || null; this.onceki = s.get("onceki") || {}; this.giris = new Map(Object.entries(s.get("giris") || {}));
    });
  }

  async fetch(req) {
    if (req.headers.get("Upgrade") !== "websocket") return new Response("websocket bekleniyor", { status: 426 });
    const [istemci, sunucu] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(sunucu);
    if (this.son) try { sunucu.send(this.son); } catch (e) {}
    if (!(await this.ctx.storage.getAlarm())) await this.ctx.storage.setAlarm(Date.now() + 50);
    return new Response(null, { status: 101, webSocket: istemci });
  }

  async webSocketMessage(ws, mesaj) {
    let m; try { m = JSON.parse(typeof mesaj === "string" ? mesaj : new TextDecoder().decode(mesaj)); } catch (e) { return; }
    if (m && m.tip === "kap" && m.k && typeof m.k === "object" && !this.kap) {
      const k = {}; for (const t of ["ates", "kafe", "sahil", "gitar", "izle"]) k[t] = Math.max(0, Math.min(200, Math.floor(+m.k[t] || 0)));
      this.kap = k; await this.ctx.storage.put("kap", k);
    }
  }
  async webSocketClose(ws, code) { try { ws.close(code, "kapandı"); } catch (e) {} }
  async webSocketError() {}

  async alarm() {
    const soketler = this.ctx.getWebSockets();
    if (!soketler.length) return;   // kimse yok: alarm kurma, oda uyusun
    try { await this.tik(soketler); } catch (e) {}
    await this.ctx.storage.setAlarm(Date.now() + TIK);
  }

  async tik(soketler) {
    const env = this.env, T = Date.now(), DB = env.DB;
    const rows = (await DB.prepare("SELECT a.ad, i.tur FROM aktif a LEFT JOIN is_durum i ON i.uid = a.uid WHERE a.son > ?").bind(T - PENCERE).all()).results || [];
    const isler = {}; rows.forEach((r) => { if (r.tur) isler[r.ad] = r.tur; });
    if (T - this.sohbetT > SOHBET_TIK) {
      this.sohbetT = T;
      try { this.sohbet = ((await DB.prepare("SELECT k.ad FROM yayin y JOIN yayin_kisi p ON p.yayin_id = y.id AND p.mesaj > 0 JOIN karakter k ON k.ad_lc = p.ad_lc WHERE y.bit IS NULL ORDER BY y.id DESC LIMIT 300").all()).results || []).map((r) => r.ad); } catch (e) {}
    }
    const var_ = new Set(rows.map((r) => String(r.ad).toLowerCase()));
    for (const ad of this.sohbet) { const k = String(ad).toLowerCase(); if (!var_.has(k)) { var_.add(k); rows.push({ ad }); } }
    let akis = [];
    try { akis = ((await DB.prepare("SELECT t, ad, tur, esya, nadir FROM ganimet_akis WHERE t > ? ORDER BY t DESC LIMIT 30").bind(T - 180000).all()).results || []).map((r) => ({ t: r.t, ad: r.ad, tur: r.tur, id: r.esya, nadir: r.nadir })); } catch (e) {}
    let kamp = { sira: [], olaylar: [] }; try { kamp = await kampAkis(env); } catch (e) {}
    let canli = false; try { canli = !!(await DB.prepare("SELECT 1 FROM yayin WHERE bit IS NULL LIMIT 1").first()); } catch (e) {}

    // üyeler: giriş sırası sabit (ilk görülme), gidenler 10 dk sonra unutulur
    const items = rows.map((r) => r.ad), simdi = new Set();
    this.sonGorulme = this.sonGorulme || new Map();
    for (const ad of items) { const k = String(ad).toLowerCase(); simdi.add(k); if (!this.giris.has(k)) this.giris.set(k, T); this.sonGorulme.set(k, T); }
    // ayrılan kişi 10 dk boyunca giriş sırasını korur (geri dönerse yeri/sırası aynı); sonra unutulur
    for (const k of [...this.giris.keys()]) if (!simdi.has(k) && T - (this.sonGorulme.get(k) || 0) > 600000) { this.giris.delete(k); this.sonGorulme.delete(k); }
    const uyeler = items.map((ad) => ({ id: "u:" + String(ad).toLowerCase(), ad, g: this.giris.get(String(ad).toLowerCase()) })).sort((a, b) => a.g - b.g || (a.id < b.id ? -1 : 1));
    const plan = planla(uyeler, this.onceki, this.kap || KAP0, T, canli, isler);
    this.onceki = plan;

    const kalici = JSON.stringify([plan, [...this.giris.keys()]]);
    if (kalici !== this.sonKalici) { this.sonKalici = kalici; await this.ctx.storage.put({ onceki: plan, giris: Object.fromEntries(this.giris) }); }   // yalnız dağıtım değişince yaz
    const govde = JSON.stringify({ items, isler, akis, sira: kamp.sira, olaylar: kamp.olaylar, plan, canli });
    if (govde === this.sonGonderilen && T - (this.sonT || 0) < 10000) return;   // değişiklik yoksa 10 sn'de bir (saat eşitleme için)
    this.sonGonderilen = govde; this.sonT = T;
    this.son = JSON.stringify({ tip: "durum", T, ...JSON.parse(govde) });
    for (const ws of soketler) { try { ws.send(this.son); } catch (e) {} }
  }
}

// worker.js'ten: if (url.pathname === "/kamp/ws") return kampOdaHttp(req, env);
export async function kampOdaHttp(req, env) {
  if (!env.KAMP_ODA) return new Response("kamp odası kapalı", { status: 503 });
  const stub = env.KAMP_ODA.get(env.KAMP_ODA.idFromName("kamp"));
  return stub.fetch(req);
}
