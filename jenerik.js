// Kapanış jeneriği (OBS tarayıcı kaynağı, 1920x1080). Veri: Worker /yayin-ozet (açık yayın, yoksa son yayın).
// Seçenekler: ?ses=0 müzik kapalı · ?bg=0 şeffaf arka plan · ?hiz=60 piksel/sn · ?en=1 İngilizce
// Karakterler: YOKarakter.sheet (kamp çizicisi, salt okunur). Karakteri olmayana basit siluet.
(function () {
  const API = "https://davolta-giris.davolta.workers.dev";
  const Q = new URLSearchParams(location.search);
  const SES = Q.get("ses") !== "0", HIZ = Math.max(20, Math.min(300, +Q.get("hiz") || 70)), EN = Q.get("en") === "1";
  if (Q.get("bg") === "0") document.body.classList.add("seffaf");
  if (EN) document.documentElement.lang = "en";
  const T = EN
    ? { bas: "Today at the camp", basP: (d, b) => `${d} · ${b}`, takip: "New followers", abone: "Subscribers", hediye: "Gifted subs", mesaj: "Most messages", izle: "Most active (minutes)", coin: "Top DavCoin earners", duello: "Duel champion", cekilis: "Giveaway winner", balik: "Rarest catch", rakam: "Tonight in numbers", rMesaj: "messages", rZirve: "peak viewers", rSure: "minutes live", rKisi: "campers", son: "Thank you!", sonP: "davoltamedia.com/kamp", g: "wins", dk: "min", bos: "The campfire is burning… 🔥", nadir: ["", "rare", "epic", "legendary"] }
    : { bas: "Bugün kampta olanlar", basP: (d, b) => `${d} · ${b}`, takip: "Yeni takipçiler", abone: "Aboneler", hediye: "Hediye abonelik", mesaj: "En çok mesaj atanlar", izle: "En çok izleyenler (dakika)", coin: "En çok DavCoin kazananlar", duello: "Düello şampiyonu", cekilis: "Çekiliş kazananı", balik: "En nadir balık", rakam: "Rakamlarla bu gece", rMesaj: "mesaj", rZirve: "izleyici zirvesi", rSure: "dakika yayın", rKisi: "kampçı", son: "Teşekkürler!", sonP: "davoltamedia.com/kamp", g: "galibiyet", dk: "dk", bos: "Kamp ateşi yanıyor… 🔥", nadir: ["", "nadir", "destansı", "efsanevi"] };
  const BALIK = { hamsi: "Hamsi", istavrit: "İstavrit", uskumru: "Uskumru", levrek: "Levrek", cupra: "Çupra", altin_balik: "Altın balık", neon_balik: "Neon balık" };
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fN = (n) => Number(n || 0).toLocaleString(EN ? "en-GB" : "tr-TR");

  // ------------------------------------------------ gece göğü + kamp ateşi ışığı (statik, bir kez)
  (function gok() {
    const c = document.getElementById("gok"), x = c.getContext("2d");
    const g = x.createLinearGradient(0, 0, 0, 1080); g.addColorStop(0, "#050816"); g.addColorStop(0.6, "#141c38"); g.addColorStop(1, "#2a1d3a"); x.fillStyle = g; x.fillRect(0, 0, 1920, 1080);
    let s = 7; const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(242,251,250,${0.2 + r() * 0.6})`; const k = r() < 0.12 ? 4 : 2; x.fillRect(Math.floor(r() * 1920), Math.floor(r() * 900), k, k); }
    const isik = x.createRadialGradient(960, 1150, 40, 960, 1150, 700); isik.addColorStop(0, "rgba(255,150,50,.35)"); isik.addColorStop(1, "rgba(255,150,50,0)"); x.fillStyle = isik; x.fillRect(0, 0, 1920, 1080);
  })();

  // ------------------------------------------------ karakterler
  let KAR = {};
  async function karakterler(adlar) {
    const lc = [...new Set(adlar.map((a) => String(a).toLowerCase()).filter((a) => /^[a-z0-9_]{2,25}$/.test(a)))];
    for (let i = 0; i < lc.length; i += 40) {
      try { const j = await (await fetch(API + "/karakterler?u=" + lc.slice(i, i + 40).join(","))).json(); Object.assign(KAR, j.items || {}); } catch (e) {}
    }
  }
  const tuvaller = [];   // [{c, sheet, satir}]
  function karTuval(ad, satir = 0) {
    const c = document.createElement("canvas"); c.width = 32; c.height = 32;
    const g = KAR[String(ad).toLowerCase()];
    let sh = null; try { if (g && window.YOKarakter) sh = window.YOKarakter.sheet(g); } catch (e) {}
    const x = c.getContext("2d");
    if (!sh) {   // siluet
      x.fillStyle = "rgba(157,177,177,.55)"; x.beginPath(); x.arc(16, 11, 6, 0, 7); x.fill(); x.fillRect(10, 18, 12, 10); x.fillRect(11, 28, 4, 3); x.fillRect(17, 28, 4, 3);
    } else tuvaller.push({ c, g, sh, satir, hal: satir === 2 ? "sevin" : "salla", faz: Math.floor(Math.random() * 1000) });
    return c;
  }
  let kareNo = 0;
  // Kamp çizicisinin jenerik API'si (YOKarakter.jenerikCiz) varsa onunla (silah dahil), yoksa sprite sayfasından
  setInterval(() => {
    kareNo++; const YK = window.YOKarakter, now = performance.now();
    for (const t of tuvaller) {
      if (!t.c.isConnected) continue; const x = t.c.getContext("2d"); x.clearRect(0, 0, 32, 32);
      if (YK && YK.jenerikCiz) { try { YK.jenerikCiz(x, t.g, 16, 31, { olcek: 1, hal: t.hal, t: now + t.faz }); continue; } catch (e) {} }
      x.drawImage(t.sh, ((kareNo + Math.floor(t.faz / 250)) % 4) * 32, t.satir * 32, 32, 32, 0, 0, 32, 32);
    }
  }, 120);

  // ------------------------------------------------ jenerik kur
  const akis = document.getElementById("akis");
  function bolum(baslik, icerik, alt = "") { const d = document.createElement("section"); d.className = "bol"; d.innerHTML = baslik ? `<h2>${esc(baslik)}${alt ? `<small>${esc(alt)}</small>` : ""}</h2>` : ""; d.append(icerik); akis.append(d); }
  function izgara(adlar, ek) { const w = document.createElement("div"); w.className = "izgara"; adlar.forEach((a, i) => { const k = document.createElement("div"); k.className = "kisi"; k.append(karTuval(a.ad || a, 0)); k.insertAdjacentHTML("beforeend", `<b>${esc(a.ad || a)}</b>${ek ? `<i>${esc(ek(a, i))}</i>` : ""}`); w.append(k); }); return w; }
  function liste(rows, birim) { const w = document.createElement("div"); w.className = "liste"; rows.forEach((r, i) => { const s = document.createElement("div"); s.className = "satir"; s.innerHTML = `<span class="s">${i + 1}.</span>`; s.append(karTuval(r.ad, i < 3 ? 2 : 0)); s.insertAdjacentHTML("beforeend", `<span>${esc(r.ad)}</span><span class="n">${fN(r.n)} ${esc(birim)}</span>`); w.append(s); }); return w; }
  function tek(ad, alt) { const w = document.createElement("div"); w.className = "tek"; w.append(karTuval(ad, 2)); w.insertAdjacentHTML("beforeend", `<div>${esc(ad)}<small>${esc(alt)}</small></div>`); return w; }

  async function kur() {
    let o; try { o = Q.get("ornek") === "1" ? ORNEK() : await (await fetch(API + "/yayin-ozet", { cache: "no-store" })).json(); } catch (e) { o = null; }
    akis.innerHTML = ""; tuvaller.length = 0;
    const bos = document.getElementById("bos");
    if (!o || !o.yayin) { bos.textContent = T.bos; bos.hidden = false; return false; }
    bos.hidden = true;
    const adlar = [...o.kampta, ...o.mesaj.map((x) => x.ad), ...o.izleyen.map((x) => x.ad), ...o.coin.map((x) => x.ad), ...(o.duello ? [o.duello.ad] : []), ...o.cekilis.map((x) => x.ad), ...(o.balik ? [o.balik.ad] : [])];
    await karakterler(adlar);
    const tarih = new Date(o.yayin.bas).toLocaleDateString(EN ? "en-GB" : "tr-TR", { day: "numeric", month: "long", year: "numeric" });
    const b = document.createElement("section"); b.className = "bol bas"; b.innerHTML = `<h1>🔥 ${esc(T.bas)}</h1><p>${esc(T.basP(tarih, o.yayin.baslik || "Davolta"))}</p>`; akis.append(b);
    if (o.kampta.length) bolum("", izgara(o.kampta));
    if (o.takipciler.length) bolum(T.takip, izgara(o.takipciler));
    if (o.aboneler.length) bolum(T.abone, izgara(o.aboneler.map((x) => x.ad)));
    if (o.hediyeler.length) bolum(T.hediye, izgara(o.hediyeler, (a) => "× " + a.n));
    if (o.mesaj.length) bolum(T.mesaj, liste(o.mesaj, ""));
    if (o.izleyen.length) bolum(T.izle, liste(o.izleyen, T.dk));
    if (o.coin.length) bolum(T.coin, liste(o.coin, "🪙"));
    if (o.duello) bolum(T.duello, tek(o.duello.ad, `⚔️ ${o.duello.g} ${T.g}`));
    o.cekilis.forEach((c) => bolum(T.cekilis, tek(c.ad, "🎁 " + c.odul)));
    if (o.balik) bolum(T.balik, tek(o.balik.ad, `🎣 ${BALIK[o.balik.id] || o.balik.id} · ${T.nadir[o.balik.nadir] || ""}`));
    const r = document.createElement("div"); r.className = "rakam";
    r.innerHTML = [[o.toplam.mesaj, T.rMesaj], [o.yayin.zirve, T.rZirve], [o.yayin.sure_dk, T.rSure], [o.toplam.kisi, T.rKisi]].map(([n, a]) => `<div>${fN(n)}<span>${esc(a)}</span></div>`).join("");
    bolum(T.rakam, r);
    const s = document.createElement("section"); s.className = "bol son"; s.innerHTML = `<h1>${esc(T.son)}</h1><p>${esc(T.sonP)}</p>`; akis.append(s);
    return true;
  }

  // Önizleme verisi (?ornek=1): OBS'te sahneyi ayarlarken yayın açmadan bakmak için
  function ORNEK() {
    const ad = ["Davoltaa", "Nerisssaa", "PeaceKeeperY", "HEYN35", "KampciAli", "GeceKusu", "BalikciBora", "Cem_07", "Deniz", "SessizIzleyici"];
    return { ok: true, yayin: { bas: Date.now() - 3 * 3600e3, canli: false, sure_dk: 184, zirve: 63, baslik: "Örnek yayın" },
      toplam: { mesaj: 1842, kisi: 48, takip: 6, abone: 2, hediye: 5 }, kampta: ad, takipciler: ad.slice(4, 8), aboneler: [{ ad: "Nerisssaa", n: 1 }, { ad: "Deniz", n: 1 }], hediyeler: [{ ad: "PeaceKeeperY", n: 5 }],
      mesaj: ad.slice(1, 6).map((a, i) => ({ ad: a, n: 400 - i * 60 })), izleyen: ad.slice(2, 7).map((a, i) => ({ ad: a, n: 180 - i * 20 })), coin: ad.slice(1, 4).map((a, i) => ({ ad: a, n: 90 - i * 15 })),
      duello: { ad: "BalikciBora", g: 4 }, cekilis: [{ ad: "GeceKusu", odul: "Steam kodu" }], balik: { ad: "Nerisssaa", id: "altin_balik", nadir: 2 } };
  }

  // ------------------------------------------------ akış: aşağıdan yukarı, bitince veriyi tazeleyip baştan
  let y = 1080, son = 0, yukseklik = 0, bekle = 0;
  async function tur() { const var_ = await kur(); y = 1080; yukseklik = akis.offsetHeight; if (!var_) setTimeout(tur, 30000); }
  function kare(t) {
    const dt = son ? Math.min(0.1, (t - son) / 1000) : 0; son = t;
    if (yukseklik) {
      const sonY = 1080 / 2 - yukseklik + 260;   // son "Teşekkürler" ekranın ortasında durur
      if (y > sonY) y -= HIZ * dt;
      else if ((bekle += dt) > 12) { bekle = 0; yukseklik = 0; tur(); }
      akis.style.transform = `translateY(${Math.round(y)}px)`;
    }
    requestAnimationFrame(kare);
  }
  document.fonts && document.fonts.ready.then(tur, tur);
  requestAnimationFrame(kare);

  // ------------------------------------------------ sakin müzik (kendi sentezimiz, telifsiz). ?ses=0 kapatır.
  if (SES) {
    let ctx = null;
    const basla = () => {
      if (ctx) { if (ctx.state === "suspended") ctx.resume(); return; } const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ctx = new AC(); const ana = ctx.createGain(); ana.gain.value = 0.18; ana.connect(ctx.destination);
      const yanki = ctx.createDelay(); yanki.delayTime.value = 0.32; const yg = ctx.createGain(); yg.gain.value = 0.28; yanki.connect(yg); yg.connect(yanki); yg.connect(ana);
      const telle = (f, t0, v = 0.5) => {   // kısa tel sesi: üçgen dalga + hızlı sönüm
        const o = ctx.createOscillator(), g = ctx.createGain(), fl = ctx.createBiquadFilter();
        o.type = "triangle"; o.frequency.value = f; fl.type = "lowpass"; fl.frequency.value = 1800;
        g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.001, t0 + 2.2);
        o.connect(fl); fl.connect(g); g.connect(ana); g.connect(yanki); o.start(t0); o.stop(t0 + 2.3);
      };
      // Am – F – C – G, yavaş arpej (72 BPM)
      const AK = [[220, 261.6, 329.6, 440], [174.6, 220, 261.6, 349.2], [130.8, 196, 261.6, 329.6], [196, 246.9, 293.7, 392]];
      const vur = 60 / 72 / 2; let t = ctx.currentTime + 0.2, i = 0;
      const planla = () => { while (t < ctx.currentTime + 2) { const a = AK[Math.floor(i / 8) % 4], d = [0, 1, 2, 3, 2, 1, 2, 3][i % 8]; telle(a[d], t, i % 8 === 0 ? 0.6 : 0.38); if (i % 8 === 0) telle(a[0] / 2, t, 0.45); t += vur; i++; } };
      planla(); setInterval(planla, 500);
    };
    basla();                                    // OBS tarayıcı kaynağı otomatik çalar
    addEventListener("pointerdown", basla);   // normal tarayıcıda ilk tıklamada
  }
})();
