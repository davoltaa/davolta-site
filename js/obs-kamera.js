// Yönetmen kamera (obs-kamera.html): obs-kamp.js'in kurduğu kampı (window.YO_SAHNE) sinematik bir kamerayla gösterir.
// Öncelik: düello > meydan dayağı / ense > yeni olay (takip, abone, ödül, teklif…) > sohbet eden çift > boşta gezinti.
// Geçişler: yumuşak kayma (ease), bazen hızlı kesme + zoom vuruşu; olay başlarken kısa yaklaşma; boşta yavaş pan (Ken Burns).
// Tutuşlarda yakınlık tam sayı (piksel ızgarası bozulmaz, titreme olmaz); yakınlık yalnız geçişlerde akar.
(() => {
  const q = new URLSearchParams(location.search);
  if (q.get("serit") !== "0") document.body.classList.add("sinemaVar");
  if (q.get("etiket") === "0") document.body.classList.add("etiketsiz");
  const ALT = document.getElementById("alt"), FLAS = document.getElementById("flas");
  const IX = 1280;
  // boşta gezilecek yerler (dünya koordinatı): [x, y, yakınlık, ad]
  const YERLER = [
    [220, 400, 3, "🔥 Ateş başı"], [990, 165, 3, "🍵 Çaycı"], [185, 165, 3, "☕ Kafe"], [590, 160, 2, "🍺 Pub"],
    [615, 410, 2, "⛲ Meydan"], [1024, 360, 2, "🎬 Sinema"], [640, 640, 2, "🏖 Sahil ve iskele"], [IX + 380, 420, 2, "🎣 İskele"],
    [420, 330, 1, "🏕 Kamp"], [880, 470, 2, "🌲 Yılbaşı ağacı"],
  ];
  const ease = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
  const lc = (s) => String(s || "").toLowerCase();

  let d = null, cek = null, sonSecim = 0, yerSira = Math.floor(Math.random() * YERLER.length), sonEtiket = "";
  // çekim: {x, y, z, ad, oncelik, bit, takip(fn → {x,y}), kenB (Ken Burns yönü)}
  const kam = { x: 600, y: 380, z: 2 };   // kameranın ŞU AN baktığı merkez + yakınlık
  let gecis = null;                        // {bas, sure, x0,y0,z0, tur: 'kay'|'kes'}

  function etiket(yazi) {
    if (yazi === sonEtiket) return; sonEtiket = yazi;
    if (!yazi) { ALT.classList.remove("acik"); return; }
    ALT.classList.remove("acik"); setTimeout(() => { ALT.textContent = yazi; ALT.classList.add("acik"); }, 260);
  }
  function sinema(acik) { if (document.body.classList.contains("sinemaVar")) document.body.classList.toggle("sinema", acik); }
  function flas() { FLAS.style.transition = "none"; FLAS.style.opacity = "0.35"; requestAnimationFrame(() => { FLAS.style.transition = "opacity .35s"; FLAS.style.opacity = "0"; }); }

  // en ilginç şey: öncelik sırasıyla
  function aday(now, T) {
    const D = d._duello;
    if (D && D.k && D.cx != null) return { anahtar: "duello:" + D.o.id, oncelik: 100, z: 3, ad: `⚔ DÜELLO: ${D.a} vs ${D.b}`, takip: () => ({ x: D.cx, y: D.cy - 16 }) };
    const O = d.olay;
    if (O) { const k = d.kisiler.get(O.id); if (k) return { anahtar: "dayak:" + O.id, oncelik: 90, z: 3, ad: `💥 MEYDAN DAYAĞI: ${k.ad}`, takip: () => (O.faz === "kac" ? { x: k.x, y: k.serit - 14 } : { x: O.cx, y: O.serit - 14 }) }; }
    const E = d._ense;
    if (E) { const k = d.kisiler.get(E.k); if (k) return { anahtar: "ense:" + E.k, oncelik: 90, z: 3, ad: `👮 ${k.ad} ensesinden tutuldu`, takip: () => ({ x: k.x, y: k.serit - 14 }) }; }
    // uçan (ban sonu)
    for (const k of d.kisiler.values()) if (k.durum === "ucus") return { anahtar: "ucus:" + k.id, oncelik: 85, z: 2, ad: `★ ${k.ad} uçtu!`, takip: () => ({ x: k.x, y: Math.min(k.serit - 20, 700) }) };
    // yeni olay etiketi taşıyan karakter (takip, abone, ödül, çekiliş, düello teklifi…)
    let en = null;
    for (const k of d.kisiler.values()) if (k.etiket && k.etiket.bit > now && k.etiket.bit !== Infinity && k.etiket.yazi && (!en || k.etiket.bit > en.etiket.bit)) en = k;
    if (en) return { anahtar: "etiket:" + en.id + ":" + en.etiket.yazi, oncelik: 60, z: 3, ad: en.etiket.yazi, takip: () => ({ x: en.x, y: en.serit - 14 }) };
    // dans edenler (!dans): en kalabalık dans grubunun ortası
    let dn = null, dnN = 0;
    const dansci = [...d.kisiler.values()].filter((k) => k._dans && k._dans.bas && now < k._dans.bit);
    for (const k of dansci) { const n = dansci.filter((o) => Math.abs(o.x - k.x) < 90 && Math.abs(o.serit - k.serit) < 40).length; if (n > dnN) { dn = k; dnN = n; } }
    if (dn) return { anahtar: "dans:" + dn.id, oncelik: 35, z: dnN > 3 ? 2 : 3, ad: dnN > 1 ? `🕺 Dans partisi! (${dnN} kişi)` : `🕺 ${dn.ad} dans ediyor`, takip: () => ({ x: dn.x, y: dn.serit - 14 }), sure: 7000 };
    // sohbet eden çift (yan yana gelmiş)
    const C = (d._ciftler || []).find((c) => c.faz === "bulus" && c.a && c.b && Math.abs(c.a.x - c.b.x) < 20 && Math.abs(c.a.serit - c.b.serit) < 5 && c.tip !== "selam");
    if (C) return { anahtar: "cift:" + C.anahtar, oncelik: 30, z: 3, ad: `💬 ${C.a.ad} ve ${C.b.ad} sohbette`, takip: () => ({ x: (C.a.x + C.b.x) / 2, y: C.a.serit - 14 }), sure: 9000 };
    return null;
  }
  function bostaYer() {
    yerSira = (yerSira + 1 + Math.floor(Math.random() * 2)) % YERLER.length;
    const [x, y, z, ad] = YERLER[yerSira];
    // yer yakınındaki biri varsa onu takip et (canlılık)
    let kisi = null; for (const k of d.kisiler.values()) if (Math.hypot(k.x - x, k.serit - y) < 90 && !["ucus", "cikis"].includes(k.durum)) { kisi = k; break; }
    const kb = { dx: (Math.random() < 0.5 ? -1 : 1) * (14 + Math.random() * 16), dy: (Math.random() - 0.5) * 10 };
    return { anahtar: "yer:" + yerSira + ":" + Date.now(), oncelik: 0, z, ad: kisi ? `${ad} · ${kisi.ad}` : ad, sure: 8000 + Math.random() * 7000, kenB: kb, takip: () => ({ x, y }) };
  }

  function yeniCekim(c, now) {
    const oncekiOnc = cek ? cek.oncelik : -1;
    // geçiş türü: olaya geçişte hızlı kesme + zoom vuruşu (bazen), boşta yumuşak kayma
    const kes = c.oncelik >= 60 && (oncekiOnc < 60 ? Math.random() < 0.6 : Math.random() < 0.3);
    gecis = { bas: now, sure: kes ? 380 : 1400 + Math.random() * 700, x0: kam.x, y0: kam.y, z0: kam.z, tur: kes ? "kes" : "kay" };
    if (kes) flas();
    c.bas = now; c.bit = now + (c.sure || 6000); cek = c; sonSecim = now;
    sinema(c.oncelik >= 30);
    etiket(q.get("etiket") === "0" ? "" : c.ad);
  }

  function kare(now) {
    requestAnimationFrame(kare);
    d = d || window.YO_SAHNE; if (!d || !d.kam || !d.c || !d.c.width) return;
    d.kamTakip = "sabit";
    const T = d.ortakZaman ? d.ortakZaman() : Date.now();
    const a = aday(now, T);
    // karar: daha önemli olay gelirse hemen; aynı olay sürerken kal; olay bitince ya da süre dolunca sıradaki
    if (!cek) yeniCekim(a || bostaYer(), now);
    else if (a && a.oncelik > cek.oncelik && now - sonSecim > 600) yeniCekim(a, now);
    else if (a && a.anahtar === cek.anahtar) { cek.takip = a.takip; cek.bit = Math.max(cek.bit, now + 1500); }
    else if (now > cek.bit || (cek.oncelik > 0 && !(a && a.anahtar === cek.anahtar) && now - sonSecim > 2500)) yeniCekim(a || bostaYer(), now);

    // hedef: takip noktası + boşta Ken Burns kayması
    let h = cek.takip(), hz = cek.z;
    if (cek.kenB) { const u = Math.min(1, (now - cek.bas) / (cek.bit - cek.bas)); h = { x: h.x + cek.kenB.dx * (u - 0.5) * 2, y: h.y + cek.kenB.dy * (u - 0.5) * 2 }; }
    // ekrana sığmayan yakınlığı düşür (küçük pencerelerde)
    const zmin = d._zMin ? d._zMin() : 0.5, w = d.c.width;
    hz = Math.max(Math.ceil(zmin), Math.min(hz * Math.max(0.5, w / 640) | 0 || 1, 5));
    if (gecis) {
      const u = Math.min(1, (now - gecis.bas) / gecis.sure), e = ease(u);
      if (gecis.tur === "kes") { kam.x = h.x; kam.y = h.y; kam.z = hz + (1 - e) * 0.6; }   // kesme: anında oraya, küçük zoom vuruşu geri oturur
      else { kam.x = gecis.x0 + (h.x - gecis.x0) * e; kam.y = gecis.y0 + (h.y - gecis.y0) * e; kam.z = gecis.z0 + (hz - gecis.z0) * e; }
      if (u >= 1) { gecis = null; kam.z = hz; }
    } else {
      // tutuş: hedefi yumuşak izle, yakınlık tam sayı
      kam.x += (h.x - kam.x) * 0.08; kam.y += (h.y - kam.y) * 0.08; kam.z = hz;
    }
    // iskele bölgesi ayrı sahne: sınırlar ona göre
    d.kam.bolge = kam.x > IX - 20 ? "iskele" : "kamp";
    d.kam.z = kam.z;
    d.kameraOdakla(Math.round(kam.x * kam.z) / kam.z, Math.round(kam.y * kam.z) / kam.z);   // piksel ızgarasına oturt
  }
  requestAnimationFrame(kare);
})();
