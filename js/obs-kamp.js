// OBS kamp ekranı (obs-kamp.html): yayına doğrudan verilecek, arayüzsüz kamp sahnesi.
// Kamp motoru (yayin-odasi/dunya_v3.js) yalnızca seçeneklerle kullanılır; veri akışı yayin-odasi/oda.js ile aynı uçlardan:
//   /aktifler (sahnedekiler, işler, takipçi sırası, yayın olayları, ganimet akışı) · /karakterler · /canli (sinema ekranı karesi) · /saat
// Adres seçenekleri:
//   ?seffaf=1      kenarlar saydam (yayının üstüne bindirmek için)
//   ?ses=1         kamp sesi açık (varsayılan kapalı) · &seviye=0.4 (0–1)
//   ?yakin=2       açılış yakınlığı (1 = geniş, 2 = ateş başı, 3 = çok yakın)
//   ?kar=0         kar yağışını kapat
// Kamera kendiliğinden kalabalığın olduğu yere (ateş başı, meydan, iskele…) kayar. Sayfa takılırsa / çökerse kendini yeniler.
(function () {
  const API = "https://davolta-giris.davolta.workers.dev";
  const q = new URLSearchParams(location.search);
  const lc = (s) => String(s || "").toLowerCase();
  if (q.get("seffaf") === "1") document.documentElement.classList.add("seffaf");
  const yenile = (neden) => { try { console.warn("obs-kamp: yeniden yükleniyor:", neden); } catch (e) {} location.reload(); };

  // ---- bekçi: motor kurulamazsa, kare akışı durursa ya da hatalar birikirse sayfayı yenile; bellek için 4 saatte bir tazele
  let hata = 0, sonKare = performance.now(), kuruldu = false;
  addEventListener("error", () => { if (++hata > 25) yenile("çok hata"); });
  addEventListener("unhandledrejection", () => { if (++hata > 25) yenile("çok hata"); });
  setInterval(() => { hata = Math.max(0, hata - 5); }, 60000);
  (function tik() { sonKare = performance.now(); requestAnimationFrame(tik); })();
  setInterval(() => { if (!document.hidden && performance.now() - sonKare > 20000) yenile("kare akışı durdu"); }, 5000);
  setTimeout(() => { if (!kuruldu) yenile("motor kurulamadı"); }, 45000);
  setTimeout(() => yenile("periyodik tazeleme"), 4 * 3600 * 1000);

  const resim = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  const kar = new Map();
  let sahne = null, SAAT_FARK = 0;

  async function saatAl() {
    try { const t0 = Date.now(), r = await fetch(API + "/saat", { cache: "no-store" }), j = await r.json(), t1 = Date.now(); SAAT_FARK = j.t + (t1 - t0) / 2 - t1; window.YO_SAAT_FARK = SAAT_FARK; if (sahne && typeof sahne.saatAyarla === "function") sahne.saatAyarla(SAAT_FARK); } catch (e) {}
  }
  async function karakterGetir(adlar) {
    const eksik = adlar.filter((k) => !kar.has(k)); if (!eksik.length) return;
    try { const r = await fetch(API + "/karakterler?u=" + encodeURIComponent(eksik.slice(0, 40).join(","))); const j = r.ok ? await r.json() : { items: {} };
      eksik.forEach((k) => { const g = (j.items || {})[k]; if (g) kar.set(k, { ad: k, g }); }); } catch (e) {}
  }

  const akisGoruldu = new Set(); let akisIlk = true;
  function akisGoster(akis) {
    akis.slice().reverse().forEach((x, i) => {
      const k = x.t + ":" + lc(x.ad); if (akisGoruldu.has(k)) return; akisGoruldu.add(k);
      if (akisIlk || typeof sahne.ganimet !== "function") return;
      const id = "u:" + lc(x.ad); if (sahne.kisiler.has(id)) setTimeout(() => sahne.ganimet(id, { tur: x.tur, id: x.id, nadir: x.nadir }), i * 700);
    });
    akisIlk = false;
  }
  // gerçek zamanlı kamp odası (deneme: ?gz=1): durum itilir, koltuklar sunucuda dağıtılır
  const GZ = q.get("gz") === "1"; let gzWs = null, gzSon = 0;
  const gzAcik = () => gzWs && gzWs.readyState === 1 && Date.now() - gzSon < 15000;
  function gzBaglan() {
    try { gzWs = new WebSocket(API.replace(/^http/, "ws") + "/kamp/ws"); } catch (e) { setTimeout(gzBaglan, 5000); return; }
    gzWs.onopen = () => { try { if (sahne && typeof sahne.gzKap === "function") gzWs.send(JSON.stringify({ tip: "kap", k: sahne.gzKap() })); } catch (e) {} };
    gzWs.onmessage = (e) => { let m; try { m = JSON.parse(e.data); } catch (x) { return; } if (!m || m.tip !== "durum") return; gzSon = Date.now();
      if (m.T && sahne && typeof sahne.saatAyarla === "function") { const f = m.T - Date.now(); if (Math.abs(f - SAAT_FARK) > 1500) { SAAT_FARK = f; window.YO_SAAT_FARK = f; sahne.saatAyarla(f); } }
      aktifler(m); };
    gzWs.onclose = () => { gzWs = null; setTimeout(gzBaglan, 4000); };
    gzWs.onerror = () => { try { gzWs.close(); } catch (e) {} };
  }
  async function aktifler(itilen) {
    if (!itilen && gzAcik()) return;
    let adlar = [], isler = {}, akis = [], sira = [], olaylar = [];
    try { const j = itilen || await (async () => { const r = await fetch(API + "/aktifler", { cache: "no-store" }); return r.ok ? r.json() : null; })(); if (!j) return; adlar = j.items || []; isler = j.isler || {}; akis = j.akis || []; sira = j.sira || []; olaylar = j.olaylar || []; if (sahne && typeof sahne.gzPlan === "function") sahne.gzPlan(itilen ? j.plan : null); } catch (e) { return; }
    if (typeof sahne.sira === "function") sahne.sira(sira);
    if (typeof sahne.olaylar === "function") sahne.olaylar(olaylar);
    akisGoster(akis);
    const yeni = new Set(adlar.map(lc));
    await karakterGetir([...yeni]);
    for (const k of yeni) if (!sahne.kisiler.has("u:" + k) && kar.has(k)) { const x = kar.get(k); sahne.ekle({ id: "u:" + k, ad: x.ad, gorunum: x.g, kenardan: true }); if (typeof sahne.aktif === "function") sahne.aktif("u:" + k, true); }
    for (const id of [...sahne.kisiler.keys()]) { if (!id.startsWith("u:")) continue; if (!yeni.has(id.slice(2))) sahne.cikar(id); }
    if (typeof sahne.isAta === "function") { const il = {}; Object.entries(isler).forEach(([a, tur]) => { il[lc(a)] = tur; }); for (const id of sahne.kisiler.keys()) if (id.startsWith("u:")) sahne.isAta(id, il[id.slice(2)] || null); }
    const D = window.DAVOLTA || {}, M = (D.periods || {}).month || {};
    const ilk = ((M.ok ? M.top : D.loyal) || []).slice(0, 3).map((x) => "u:" + lc(x.name)).filter((id) => sahne.kisiler.has(id));
    if (ilk.length && typeof sahne.ilkUc === "function") sahne.ilkUc(ilk);
  }
  async function ekran() {
    try { const r = await fetch(API + "/canli", { cache: "no-store" }); const d = await r.json(); sahne.ekran({ canli: !!d.live, kare: d.kare || null }); } catch (e) {}
  }

  async function kur() {
    if (!window.KampDunyasi || typeof window.KampDunyasi.yeni !== "function" || !window.YO_META) return;
    await saatAl();
    const [atlas, efekt] = await Promise.all([resim("yayin-odasi/sprites/karakterler.png"), resim("yayin-odasi/sprites/efektler.png")]);
    const yakin = parseFloat(q.get("yakin"));
    const sec = { meta: window.YO_META, atlas, efekt, adlar: true, aktifIsaret: false, tema: "v3", hud: false, kamera: true,
      yakinlik: isFinite(yakin) && yakin > 0 ? yakin : 2, saatFarki: SAAT_FARK };
    if (q.get("kar") === "0") sec.kar = false;
    sahne = window.KampDunyasi.yeni(document.getElementById("obsKamp"), sec);
    window.YO_SAHNE = sahne; kuruldu = true;

    if (q.get("ses") === "1" && window.KampSes) { try {
      const ses = new window.KampSes();
      if (typeof ses.saatKaynagi === "function" && typeof sahne.ortakZaman === "function") ses.saatKaynagi(() => sahne.ortakZaman());
      if (typeof ses.gitarKaynagi === "function" && typeof sahne.gitarCaliyor === "function") ses.gitarKaynagi(() => sahne.gitarCaliyor());
      if (typeof ses.gunKaynagi === "function" && typeof sahne.gunDurumu === "function") ses.gunKaynagi(() => sahne.gunDurumu());
      if (typeof sahne.kediDinle === "function" && typeof ses.miyav === "function") sahne.kediDinle((kd) => ses.miyav(kd));
      if (typeof sahne.kopekDinle === "function" && typeof ses.havla === "function") sahne.kopekDinle((o) => ses.havla(o));
      if (typeof sahne.dayakDinle === "function" && typeof ses.dayak === "function") sahne.dayakDinle((t, o) => ses.dayak(t, o));
      if (typeof sahne.sesYakinlik === "function" && typeof ses.konumKaynagi === "function") ses.konumKaynagi((t, o) => sahne.sesYakinlik(t, o));
      const sv = parseFloat(q.get("seviye")); if (isFinite(sv)) ses.sev = Math.max(0, Math.min(1, sv));
      ses.ac();   // OBS tarayıcı kaynağı tıklama beklemeden ses çalabilir
    } catch (e) {} }

    if (GZ) gzBaglan();
    await aktifler();
    ekran();
    setInterval(() => { if (!document.hidden) aktifler(); }, 4000);   // olaylar ~4 sn içinde gelsin; gizli sekmede çekme yok
    setInterval(ekran, 60000);
    setInterval(saatAl, 30 * 60000);
  }
  kur().catch(() => {});
})();
