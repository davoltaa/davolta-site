/* Zamanlayıcılar, ayak sesi hız ölçer, akıl ve kazanç hesaplayıcı. */
(function () {
  const PH = window.PH, $ = (s, el) => (el || document).querySelector(s);
  let ses = null, sessiz = false;
  try { sessiz = localStorage.getItem("ph_sessiz") === "1"; } catch (e) {}
  function bip(f = 880, ms = 140) {
    if (sessiz) return;
    try {
      ses = ses || new (window.AudioContext || window.webkitAudioContext)();
      const o = ses.createOscillator(), g = ses.createGain();
      o.type = "square"; o.frequency.value = f; g.gain.value = 0.06;
      o.connect(g).connect(ses.destination); o.start(); o.stop(ses.currentTime + ms / 1000);
    } catch (e) {}
  }
  const fmt = (s) => { s = Math.max(0, Math.ceil(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };

  /* ---------- Zamanlayıcılar ---------- */
  const B = PH.haritaBoyut;
  const TANIM = [
    { id: "tutsu", ad: "Encens", alt: "Lancez-le quand vous l'allumez. Indique quand il peut de nouveau chasser.", sure: 180, yukari: true, tus: "t",
      isaret: [[60, "Démon (Demon)"], [90, "Autres"], [180, "Esprit (Spirit)"]] },
    { id: "bekleme", ad: "Délai entre les chasses", alt: "Lancez-le à la fin d'une chasse : pas de nouvelle chasse pendant ce temps.", sure: 25, tus: "b", isaret: [[20, "Démon prêt"]] },
    { id: "av", ad: "Durée de la chasse", alt: "Lancez-le quand une chasse commence (répit non compris).", sure: 50, tus: "a", av: true },
    { id: "hazirlik", ad: "Temps de préparation", alt: "Lancez-le à l'ouverture de la porte d'entrée. Pas de chasse pendant ce temps.", sure: 300, secenek: [[300, "5 min (Amateur)"], [120, "2 min (Intermédiaire)"]] },
  ];
  document.querySelectorAll("[data-zamanlayicilar]").forEach((kap) => {
    kap.innerHTML = TANIM.map((z) => `<div class="zm" data-z="${z.id}">
      <h3>${PH.ikon("saat")} ${z.ad}</h3><p class="alt">${z.alt}</p>
      ${z.av ? `<div class="secim" style="margin-bottom:8px"><select data-boyut aria-label="Taille de la carte" style="background:var(--zemin2);border:1px solid var(--cizgi2);border-radius:7px;padding:4px 6px"><option value="kucuk">Petite</option><option value="orta" selected>Intermédiaire</option><option value="buyuk">Grande</option></select><select data-uzun aria-label="Durée de la chasse" style="background:var(--zemin2);border:1px solid var(--cizgi2);border-radius:7px;padding:4px 6px"><option value="0">Courte (Amateur)</option><option value="1">Intermédiaire</option><option value="2" selected>Longue (Pro+)</option></select></div>` : ""}
      ${z.secenek ? `<div class="secim" style="margin-bottom:8px">${z.secenek.map(([s, a], i) => `<button type="button" data-sec="${s}" aria-pressed="${i === 0}">${a}</button>`).join("")}</div>` : ""}
      <div class="sure" aria-live="off">${fmt(z.yukari ? 0 : z.sure)}</div>
      <div class="cubuk"><i></i>${(z.isaret || []).map(([s]) => `<u style="left:${(s / z.sure) * 100}%"></u>`).join("")}</div>
      ${z.isaret ? `<div class="isaretler">${z.isaret.map(([s, a]) => `<span data-is="${s}">${s} s · ${a}</span>`).join("")}</div>` : ""}
      <div class="dgm"><button type="button" class="dugme ana kucuk" data-basla>Démarrer${z.tus ? ` <kbd style="opacity:.6">${z.tus.toUpperCase()}</kbd>` : ""}</button><button type="button" class="dugme kucuk" data-sifir>Réinitialiser</button></div>
    </div>`).join("") + `<div class="zm"><h3>Son</h3><p class="alt">Un bip court à la fin du temps et aux repères.</p><button type="button" class="dugme kucuk" data-sessiz>${sessiz ? "🔇 Muet" : "🔊 Activé"}</button></div>`;
    kap.querySelector("[data-sessiz]").addEventListener("click", (e) => { sessiz = !sessiz; e.currentTarget.textContent = sessiz ? "🔇 Muet" : "🔊 Activé"; try { localStorage.setItem("ph_sessiz", sessiz ? "1" : "0"); } catch (x) {} });
    TANIM.forEach((z) => {
      const el = kap.querySelector(`[data-z="${z.id}"]`);
      let bas = 0, calis = false, sure = z.sure, son = -1, raf = 0;
      const sureEl = $(".sure", el), cubuk = $(".cubuk i", el), dugme = $("[data-basla]", el);
      const avSure = () => { const b = $("[data-boyut]", el).value, u = +$("[data-uzun]", el).value; return B[b].av[u]; };
      if (z.av) { sure = avSure(); el.querySelectorAll("select").forEach((s) => s.addEventListener("change", () => { sure = avSure(); if (!calis) ciz(0); })); }
      el.querySelectorAll("[data-sec]").forEach((b) => b.addEventListener("click", () => { sure = +b.dataset.sec; el.querySelectorAll("[data-sec]").forEach((x) => x.setAttribute("aria-pressed", x === b)); if (!calis) ciz(0); }));
      function ciz(gecen) {
        const kalan = sure - gecen;
        sureEl.textContent = fmt(z.yukari ? Math.min(gecen, sure) : kalan);
        cubuk.style.width = Math.min(100, (gecen / sure) * 100) + "%";
        el.querySelectorAll("[data-is]").forEach((s) => s.classList.toggle("gecti", gecen >= +s.dataset.is));
      }
      function adim() {
        const gecen = (performance.now() - bas) / 1000;
        ciz(gecen);
        const tam = Math.floor(gecen);
        if (tam !== son) { son = tam; if (z.isaret && z.isaret.some(([s]) => s === tam)) bip(660); if (!z.yukari && sure - gecen <= 3 && sure - gecen > 0) bip(520, 60); }
        if (gecen >= sure) { calis = false; el.classList.remove("calisiyor"); el.classList.add("bitti"); dugme.firstChild.textContent = "Relancer "; bip(990, 300); return; }
        raf = requestAnimationFrame(adim);
      }
      function basla() { cancelAnimationFrame(raf); bas = performance.now(); son = -1; calis = true; el.classList.add("calisiyor"); el.classList.remove("bitti"); dugme.firstChild.textContent = "Relancer "; raf = requestAnimationFrame(adim); }
      function sifirla() { cancelAnimationFrame(raf); calis = false; el.classList.remove("calisiyor", "bitti"); dugme.firstChild.textContent = "Démarrer "; ciz(0); }
      dugme.addEventListener("click", basla);
      $("[data-sifir]", el).addEventListener("click", sifirla);
      if (z.tus) document.addEventListener("keydown", (e) => { if (e.key.toLowerCase() === z.tus && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) && !e.ctrlKey && !e.metaKey && !e.altKey) basla(); });
      ciz(0);
    });
  });

  /* ---------- Ayak sesi hız ölçer ---------- */
  // Ayak sesi BPM → m/s:  hız = BPM / (60 + 0.075 × BPM)
  const HIZLAR = [
    ["Fantômes normaux", [1.7]], ["Normal (en vous voyant, vitesse max)", [2.8]], ["Revenant", [1, 3]], ["Djinn (Jinn)", [2.5]], ["Raiju", [2.5]],
    ["Hantu", [1.4, 1.75, 2.1, 2.3, 2.4, 2.5, 2.7]], ["Moroï (Moroi)", [1.5, 1.58, 1.66, 1.75, 1.83, 1.92, 2, 2.08, 2.16, 2.25]],
    ["Deogen", [0.4, 0.6, 1.2, 2.4, 3]], ["Thayé (Thaye)", [2.75, 2.575, 2.4, 2.225, 2.05, 1.875, 1.7, 1.525, 1.35, 1.175, 1]],
    ["Les Jumeaux (The Twins)", [1.5, 1.9]], ["Aswang (départ)", [1.53]], ["Gallu", [1.36, 1.7, 1.955]], ["Obambo", [1.445, 1.955]],
    ["Dayan", [1.2, 1.7, 2.25]], ["Deildegast", [3, 2.5, 2, 1.5, 1, 0.4]], ["Kormos (suit un son)", [2.2]],
  ];
  document.querySelectorAll("[data-bpm]").forEach((kap) => {
    const isaret = [0.5, 1, 1.5, 1.7, 2, 2.5, 3, 3.5];
    const MIN = 0.3, MAX = 3.8, yuzde = (v) => ((v - MIN) / (MAX - MIN)) * 100;
    kap.innerHTML = `<div class="bpm">
      <button type="button" class="bpm-tus" data-tus><span><b>Tapez au rythme des pas</b><small>Cliquez à chaque pas ou appuyez sur F</small></span></button>
      <div>
        <div class="bpm-sonuc" data-ms>—<small>m/s</small></div>
        <p class="not" data-bpmyazi>Il faut au moins 4 frappes. Ça recommence si vous arrêtez 3 s.</p>
        <div class="hiz-cetvel" aria-hidden="true"><i data-ok style="left:${yuzde(1.7)}%"></i>${isaret.map((v) => `<span style="left:${yuzde(v)}%">${v}</span>`).join("")}</div>
        <div class="secim" style="margin-top:12px" data-carpan><span class="not" style="align-self:center">Réglage de vitesse du fantôme :</span>${[50, 75, 100, 125, 150].map((p) => `<button type="button" data-p="${p}" aria-pressed="${p === 100}">%${p}</button>`).join("")}</div>
        <p style="margin:12px 0 0" data-eslesme class="not">Après la mesure, les fantômes qui correspondent à cette vitesse s'affichent ici.</p>
      </div>
    </div>`;
    let vurus = [], carpan = 1, zam = 0;
    const tus = $("[data-tus]", kap), msEl = $("[data-ms]", kap), yaz = $("[data-bpmyazi]", kap), ok = $("[data-ok]", kap), esl = $("[data-eslesme]", kap);
    function hesapla() {
      if (vurus.length < 4) { yaz.textContent = `${vurus.length} frappes… (au moins 4)`; return; }
      const son = vurus.slice(-10); const ara = (son[son.length - 1] - son[0]) / (son.length - 1);
      const bpm = 60000 / ara; let ms = bpm / (60 + 0.075 * bpm); ms = ms / carpan;
      msEl.innerHTML = `${ms.toFixed(2)}<small>m/s</small>`;
      yaz.textContent = `${Math.round(bpm)} BPM · frappes : ${son.length}`;
      ok.style.left = Math.max(0, Math.min(100, yuzde(ms))) + "%";
      const uyan = HIZLAR.filter(([, v]) => v.some((x) => Math.abs(x - ms) <= 0.18)).map(([a]) => a);
      esl.innerHTML = uyan.length ? `<b style="color:var(--yazi)">Correspondent à cette vitesse :</b> ${uyan.map(PH.esc).join(", ")}` : "Aucun fantôme ne correspond exactement à cette vitesse ; mesurez à nouveau.";
    }
    function vur() {
      const t = performance.now();
      if (vurus.length && t - vurus[vurus.length - 1] > 3000) vurus = [];
      vurus.push(t); if (vurus.length > 16) vurus.shift();
      tus.classList.add("vurus"); clearTimeout(zam); zam = setTimeout(() => tus.classList.remove("vurus"), 90);
      hesapla();
    }
    tus.addEventListener("pointerdown", (e) => { e.preventDefault(); vur(); });
    tus.addEventListener("keydown", (e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); vur(); } });
    document.addEventListener("keydown", (e) => { if ((e.key === "f" || e.key === "F") && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) && !e.ctrlKey && !e.metaKey) vur(); });
    kap.querySelectorAll("[data-p]").forEach((b) => b.addEventListener("click", () => { carpan = +b.dataset.p / 100; kap.querySelectorAll("[data-p]").forEach((x) => x.setAttribute("aria-pressed", x === b)); hesapla(); }));
  });

  /* ---------- Akıl hesaplayıcı ---------- */
  const ah = $("#akilHesap");
  if (ah) {
    const hesap = () => {
      let kat = +$("#ahZorluk").value; if ($("#ahKan").checked) kat += 1;
      let hiz = B[$("#ahBoyut").value].karanlik[1] * kat; if ($("#ahSolo").checked) hiz /= 2;
      const bas = +$("#ahBas").value;
      const t50 = Math.max(0, (bas - 50) / hiz), t0 = bas / hiz;
      $("#ahCikti").innerHTML = `${(hiz * 60).toFixed(1)}<small> % / minute</small><br><small>Jusqu'à 50 % : ${t50 ? fmt(t50) : "déjà en dessous"} · jusqu'à 0 % : ${fmt(t0)} (min:s)</small>`;
    };
    ah.querySelectorAll("select,input").forEach((x) => x.addEventListener("input", hesap)); hesap();
  }
  /* ---------- Kazanç hesaplayıcı ---------- */
  const kz = $("#kazancHesap");
  if (kz) {
    const hesap = () => {
      const kat = +$("#kzZorluk").value, taban = +$("#kzBoyut").value;
      const kemik = { 100: 25, 150: 35, 200: 50 }[taban];
      const ham = ($("#kzDogru").checked ? taban : 0) + +$("#kzGorev").value * 25 + Math.max(0, +$("#kzFoto").value || 0);
      const top = Math.round(ham * kat + ($("#kzKemik").checked ? kemik : 0));
      $("#kzCikti").innerHTML = `${top.toLocaleString("fr-FR")}$<small> · ${top.toLocaleString("fr-FR")} XP</small>`;
    };
    kz.querySelectorAll("select,input").forEach((x) => x.addEventListener("input", hesap)); hesap();
  }
})();
