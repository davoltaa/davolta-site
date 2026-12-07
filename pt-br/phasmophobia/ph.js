/* Phasmophobia rehberi ortak: arama, video penceresi, bildirim, kahraman tuvali (D.O.T.S. + UV fener). */
(function () {
  const PH = window.PH;
  const $ = (s, el) => (el || document).querySelector(s);
  const az = matchMedia("(prefers-reduced-motion: reduce)").matches;
  PH.az = az;
  PH.esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  PH.tost = function (m) {
    const t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); t.textContent = m;
    document.body.appendChild(t); setTimeout(() => t.remove(), 2200);
  };
  const kucult = (s) => s.toLocaleLowerCase(document.documentElement.lang || "tr").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ı/g, "i");
  PH.kucult = kucult;

  /* ---------- Arama ---------- */
  const girdi = $("#phAra"), liste = $("#phAraListe");
  if (girdi && liste) {
    const K = Object.fromEntries(PH.kanitlar.map((k) => [k.id, k]));
    const idx = [];
    PH.hayaletler.forEach((h) => idx.push({ a: h.ad, alt: "Fantasma · " + h.kanit.map((k) => K[k].kisa).join(", "), u: `/pt-br/phasmophobia/ghost/${h.id}.html`, s: kucult(h.ad + " " + h.koken + " " + h.ozet) }));
    PH.kanitlar.forEach((k) => idx.push({ a: k.ad, alt: "Evidência", u: `/pt-br/phasmophobia/evidence.html#${k.id}`, s: kucult(k.ad + " " + k.kisa + " " + k.ekipman) }));
    PH.ekipman.forEach((e) => idx.push({ a: e.ad, alt: "Equipamentos", u: `/pt-br/phasmophobia/equipment.html#${e.id}`, s: kucult(e.ad + " " + e.aciklama) }));
    PH.lanetli.forEach((l) => idx.push({ a: l.ad, alt: "Itens amaldiçoados", u: `/pt-br/phasmophobia/cursed-possessions.html#${l.id}`, s: kucult(l.ad + " " + l.ozet) }));
    PH.haritalar.forEach((m) => idx.push({ a: m.ad, alt: "Mapa · nível " + m.seviye, u: `/pt-br/phasmophobia/maps.html#${m.id}`, s: kucult(m.ad) }));
    PH.challenge.forEach((c, i) => idx.push({ a: c[0], alt: "Desafio · " + c[1], u: `/pt-br/phasmophobia/challenges.html`, s: kucult(c[0] + " " + c[1]) }));
    [["Timer", "/pt-br/phasmophobia/tools.html#zamanlayici", "incenso smudge timer caçada espera cooldown"], ["Medidor de velocidade (BPM)", "/pt-br/phasmophobia/tools.html#bpm", "bpm velocidade passos speed"], ["Calculadora de sanidade", "/pt-br/phasmophobia/tools.html#akil", "sanidade perda sanity"], ["Tabela de dificuldades", "/pt-br/phasmophobia/difficulty.html", "dificuldade pesadelo insanidade apocalypse"], ["Caçadas", "/pt-br/phasmophobia/mechanics.html#av", "caçada esconder sobreviver hunt"], ["Perguntas da Spirit Box", "/pt-br/phasmophobia/evidence.html#spirit-box", "spirit box perguntas"], ["Zero evidências", "/pt-br/phasmophobia/evidence.html#sifir-kanit", "zero evidências sem evidências zero evidence"], ["Fantasma do dia", "/pt-br/phasmophobia/ghost-of-the-day.html", "jogo adivinhar quiz phasmodle"]]
      .forEach(([a, u, s]) => idx.push({ a, alt: "Página", u, s: kucult(a + " " + s) }));
    let secili = -1, sonuc = [];
    const ciz = () => {
      const q = kucult(girdi.value.trim());
      if (!q) { liste.hidden = true; return; }
      sonuc = idx.map((x) => ({ x, p: kucult(x.a).startsWith(q) ? 0 : x.s.includes(q) ? 1 : 9 })).filter((o) => o.p < 9).sort((a, b) => a.p - b.p).slice(0, 8).map((o) => o.x);
      secili = sonuc.length ? 0 : -1;
      liste.innerHTML = sonuc.length ? sonuc.map((x, i) => `<a href="${x.u}"${i === secili ? ' class="aktif"' : ""}>${PH.esc(x.a)}<small>${PH.esc(x.alt)}</small></a>`).join("") : '<p class="not" style="padding:8px 10px;margin:0">Nenhum resultado</p>';
      liste.hidden = false;
    };
    girdi.addEventListener("input", ciz);
    girdi.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (!sonuc.length) return; secili = (secili + (e.key === "ArrowDown" ? 1 : -1) + sonuc.length) % sonuc.length; [...liste.children].forEach((a, i) => a.classList.toggle("aktif", i === secili)); }
      else if (e.key === "Enter" && sonuc[secili]) location.href = sonuc[secili].u;
      else if (e.key === "Escape") { liste.hidden = true; girdi.blur(); }
    });
    document.addEventListener("click", (e) => { if (!e.target.closest(".ph-ara")) liste.hidden = true; });
    document.addEventListener("keydown", (e) => { if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); girdi.focus(); } });
  }

  /* ---------- Video penceresi (tıklayınca yüklenir) ---------- */
  const kap = $("#vidKap"), yer = $("#vidYer");
  let sonOdak = null;
  PH.videoAc = function (id) {
    if (!kap) return;
    sonOdak = document.activeElement;
    yer.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0" title="Vídeo do Davolta" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
    kap.hidden = false; $("#vidKapat").focus();
  };
  const kapat = () => { if (!kap || kap.hidden) return; kap.hidden = true; yer.innerHTML = ""; if (sonOdak) sonOdak.focus(); };
  if (kap) {
    $("#vidKapat").addEventListener("click", kapat);
    kap.addEventListener("click", (e) => { if (e.target === kap) kapat(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") kapat(); });
  }
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-vid]"); if (b) { e.preventDefault(); PH.videoAc(b.dataset.vid); } });

  /* ---------- Kahraman: D.O.T.S. ızgarası, içinden geçen silüet, UV fener ---------- */
  const kah = $("#kahraman"), tuval = $("#dotsTuval");
  if (kah && tuval) {
    const c = tuval.getContext("2d");
    let W = 0, H = 0, dpr = 1, t0 = performance.now();
    const ADIM = 14;
    // 12x12 hayalet haritasından silüet maskesi
    const SIL = ["....####....", "..########..", ".##########.", ".##########.", "############", "############", "############", "############", "############", "############", "##.###.###.#", "#...#...#..."];
    const boyut = () => { const r = kah.getBoundingClientRect(); dpr = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; tuval.width = W * dpr; tuval.height = H * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0); };
    boyut(); addEventListener("resize", boyut);
    let gorunur = true;
    new IntersectionObserver((e) => { gorunur = e[0].isIntersecting; }).observe(kah);
    function kare(now) {
      if (gorunur && !document.hidden) {
        const t = (now - t0) / 1000;
        c.clearRect(0, 0, W, H);
        // silüet: 11 sn'lik döngüde sağdan sola yürür, 6 sn görünür
        const dongu = t % 11, aktif = dongu < 6;
        const sx = W - (dongu / 6) * (W + 260), sy = H * 0.5 - 70, olc = 12;
        const bob = Math.sin(t * 5) * 3;
        for (let y = ADIM / 2; y < H; y += ADIM) {
          for (let x = ADIM / 2 + ((y / ADIM) % 2 ? ADIM / 2 : 0); x < W; x += ADIM) {
            let a = 0.11 + 0.05 * Math.sin(x * 0.05 + y * 0.03 + t * 1.3);
            if (aktif) {
              const gx = Math.floor((x - sx) / olc), gy = Math.floor((y - sy - bob) / olc);
              if (gy >= 0 && gy < 12 && gx >= 0 && gx < 12 && SIL[gy][gx] === "#") a = 0.95;
            }
            c.fillStyle = `rgba(123,240,74,${a})`;
            c.fillRect(x - 1.5, y - 1.5, 3, 3);
          }
        }
        // süzülen hayalet küresi
        const ox = W * 0.78 + Math.sin(t * 0.7) * 40, oy = H * 0.32 + Math.cos(t * 0.9) * 20;
        c.fillStyle = `rgba(255,240,180,${0.55 + 0.35 * Math.sin(t * 3)})`; c.fillRect(Math.round(ox), Math.round(oy), 4, 4);
      }
      if (!az) requestAnimationFrame(kare);
    }
    requestAnimationFrame(kare);

    // UV katmanı: rastgele el izleri, fare ile görünür
    const uv = $("#uvKatman");
    if (uv && matchMedia("(hover: hover)").matches) {
      const r = (n) => Math.random() * n;
      let iz = "";
      for (let i = 0; i < 9; i++) iz += `<span style="position:absolute;left:${8 + r(84)}%;top:${10 + r(75)}%;transform:rotate(${r(60) - 30}deg);font-size:${34 + r(20)}px">${PH.ikon("uv")}</span>`;
      uv.innerHTML = iz;
      kah.addEventListener("pointermove", (e) => { const b = kah.getBoundingClientRect(); kah.style.setProperty("--mx", e.clientX - b.left + "px"); kah.style.setProperty("--my", e.clientY - b.top + "px"); uv.style.setProperty("--mx", e.clientX - b.left + "px"); uv.style.setProperty("--my", e.clientY - b.top + "px"); kah.classList.add("uv-acik"); });
      kah.addEventListener("pointerleave", () => kah.classList.remove("uv-acik"));
    } else { const ip = kah.querySelector(".uv-ipucu"); if (ip) ip.remove(); }
  }
})();
(function () { const d = document.getElementById("ekFiltre"); if (d && matchMedia("(min-width: 961px)").matches) d.open = true; })();
