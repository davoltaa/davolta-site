/* Kendi challenge'ını oluştur: rastgele özel zorluk + ekipman kısıtı + takım kuralları. Paylaşılabilir bağlantı. */
(function () {
  const PH = window.PH, kap = document.getElementById("chOlustur"); if (!kap) return;
  const esc = PH.esc;

  // Her ayar: değerler kolaydan zora sıralı.
  const AYAR = [
    ["bas", "Santé mentale de départ", ["100 %", "75 %", "50 %", "25 %", "0 %"]],
    ["kayip", "Vitesse de perte de santé mentale", ["50 %", "100 %", "150 %", "200 %"]],
    ["ilac", "Santé mentale rendue par les médicaments", ["50 %", "40 %", "30 %", "20 %", "10 %", "0 %"]],
    ["kosma", "Sprint", ["Infini", "Allumé", "Éteint"]],
    ["oyuncu", "Vitesse du joueur", ["125 %", "100 %", "75 %", "50 %"]],
    ["fener", "Lampes torches", ["Allumé", "Allumé", "Éteint"]],
    ["kanit", "Preuves affichées", ["3", "2", "1", "0"]],
    ["hhiz", "Vitesse du fantôme", ["75 %", "100 %", "125 %", "150 %"]],
    ["dolasma", "Errance du fantôme", ["Faible", "Intermédiaire", "Élevée"]],
    ["oda", "Changements de pièce favorite", ["Aucun", "Faible", "Intermédiaire", "Élevée"]],
    ["etk", "Quantité d'interactions", ["Élevée", "Intermédiaire", "Faible"]],
    ["olay", "Fréquence des événements", ["Élevée", "Intermédiaire", "Faible"]],
    ["grace", "Répit en début de chasse", ["5 s", "4 s", "3 s", "2 s", "1 s", "0 s"]],
    ["avsure", "Durée de la chasse", ["Faible", "Intermédiaire", "Élevée"]],
    ["olum", "Une mort prolonge la chasse", ["Éteint", "Faible", "Intermédiaire", "Élevé"]],
    ["iz", "Chance d'empreintes", ["100 %", "75 %", "50 %", "25 %"]],
    ["hazirlik", "Temps de préparation", ["300 s", "240 s", "180 s", "120 s", "60 s", "30 s", "0 s"]],
    ["hava", "Météo", ["Dégagé", "Lever du soleil", "Vent", "Pluie légère", "Brume", "Forte pluie", "Neige"]],
    ["sakla", "Cachettes", ["Élevé", "Intermédiaire", "Faible", "Aucun"]],
    ["monitor", "Moniteur de santé mentale", ["Allumé", "Éteint"]],
    ["aktivite", "Moniteur d'activité", ["Allumé", "Éteint"]],
    ["sigorta", "Disjoncteur au départ", ["Allumé", "Éteint", "En panne"]],
    ["lanet", "Nombre d'objets maudits", ["0", "1", "2", "3", "5", "7"]],
  ];
  const KURAL = [
    "Personne n'attend dans le camion ; tout le monde entre.", "1 seule personne à la fois dans la pièce du fantôme.", "Interdit de se cacher dans un casier pendant les chasses ; survivez seulement en fuyant.",
    "Interdit de toucher les interrupteurs.", "Pas de sortie avant d'avoir trouvé l'os.", "Pas de sortie avant d'avoir rempli les 3 objectifs facultatifs.", "Prenez au moins 3 photos avant de deviner.",
    "Radio interdite ; seulement le chat de proximité.", "Les joueurs morts ne peuvent pas donner d'indices depuis le camion.", "1 encens obligatoire après chaque chasse.",
    "Interdit d'utiliser l'Identificateur de fantômes ; trouvez les preuves de mémoire.", "Qui pose un objet au sol ne peut plus le reprendre.", "Qui laisse une porte ouverte sert d'appât à la chasse suivante : pas de casier pour lui.",
    "Sortir par la porte d'entrée seulement après la fin de la préparation.", "Si un objet maudit est trouvé, il doit être utilisé une fois.",
  ];
  const AD1 = ["Silence de", "Ténèbres de", "Aveuglement de", "Givre de", "Malédiction de", "Brume de", "Sang de", "Fatigue de", "Fin de", "Oubli de", "Murmure de", "Perte de"];
  const AD2 = ["Nuit", "Chasse", "Contrat", "Garde", "Course", "Bougie", "Casier", "Service", "Rituel", "Couloir", "Cri", "Visiteur"];
  const SEVIYE = [["kolay", "Échauffement", [0, 0.4], 14, 1], ["orta", "Tendu", [0.2, 0.65], 10, 2], ["zor", "Cauchemardesque", [0.45, 0.9], 7, 3], ["cilgin", "Folie", [0.7, 1], 4, 4]];
  const EKIP = PH.ekipman.filter((e) => e.id !== "tripod");

  function rng(t) { return () => { t |= 0; t = (t + 0x6d2b79f5) | 0; let r = Math.imul(t ^ (t >>> 15), 1 | t); r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r; return ((r ^ (r >>> 14)) >>> 0) / 4294967296; }; }
  const sec = (r, a) => a[Math.floor(r() * a.length)];
  const karistir = (r, a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  let S = { tohum: 0, sv: 1, harita: "", ekipKisit: true, kuralVar: true, d: {}, ekip: [], tier: 1, kural: [], ad: "", hr: "" };

  function ayarUret(r, def, sv) {
    const [a, b] = SEVIYE[sv][2], n = def[2].length;
    const lo = Math.round(a * (n - 1)), hi = Math.round(b * (n - 1));
    return def[2][lo + Math.floor(r() * (hi - lo + 1))];
  }
  function uret(tohum) {
    const r = rng(tohum), sv = S.sv, seviye = SEVIYE[sv];
    S.tohum = tohum;
    S.ad = `${sec(r, AD1)} ${sec(r, AD2)}`;
    S.hr = S.harita || sec(r, PH.haritalar).id;
    S.d = {}; AYAR.forEach((def) => (S.d[def[0]] = ayarUret(r, def, sv)));
    S.tier = Math.max(1, Math.min(3, seviye[4] === 4 ? 1 : 1 + Math.floor(r() * (4 - seviye[4] + 1))));
    // Kanıt ekipmanlarından en az 2'si hep kalsın ki oyun oynanabilir olsun
    const kanitli = karistir(r, EKIP.filter((e) => e.kanit)), digerleri = karistir(r, EKIP.filter((e) => !e.kanit));
    const k = seviye[3];
    S.ekip = [...kanitli.slice(0, Math.max(2, Math.round(k * 0.45))), ...digerleri.slice(0, k - Math.max(2, Math.round(k * 0.45)))].map((e) => e.id);
    S.kural = karistir(r, KURAL).slice(0, sv + 1);
  }
  function yeniden(id) {
    const r = rng((Date.now() ^ (Math.random() * 1e9)) >>> 0);
    if (id === "harita") S.hr = sec(r, PH.haritalar.filter((m) => m.id !== S.hr)).id;
    else if (id === "ad") S.ad = `${sec(r, AD1)} ${sec(r, AD2)}`;
    else if (id === "kural") S.kural = karistir(r, KURAL).slice(0, S.sv + 1);
    else { const def = AYAR.find((x) => x[0] === id); if (def) { let v, n = 0; do { v = ayarUret(r, def, S.sv); } while (v === S.d[id] && ++n < 8); S.d[id] = v; } }
    ciz();
  }

  const harita = () => PH.haritalar.find((m) => m.id === S.hr);
  function metin() {
    const m = harita();
    const ekipAd = S.ekip.map((id) => EKIP.find((e) => e.id === id).ad);
    return `👻 Davolta Challenge: ${S.ad}\nCarte : ${m.ad}\n` + AYAR.map(([id, ad]) => `${ad}: ${S.d[id]}`).join("\n") +
      (S.ekipKisit ? `\nÉquipement (niveau ${S.tier}): ${ekipAd.join(", ")}` : "") + (S.kuralVar && S.kural.length ? `\nRègles :\n- ${S.kural.join("\n- ")}` : "") + `\n${link()}`;
  }
  function link() {
    const o = { t: S.tohum, s: S.sv, a: S.ad, h: S.hr, d: S.d, e: S.ekipKisit ? S.ekip : 0, r: S.tier, k: S.kuralVar ? S.kural : 0 };
    return `${location.origin}/fr/phasmophobia/challenges.html#ozel=${encodeURIComponent(btoa(unescape(encodeURIComponent(JSON.stringify(o)))))}`;
  }
  function linktenOku() {
    const m = location.hash.match(/ozel=([^&]+)/); if (!m) return false;
    try {
      const o = JSON.parse(decodeURIComponent(escape(atob(decodeURIComponent(m[1])))));
      if (!PH.haritalar.some((x) => x.id === o.h)) return false;
      S.tohum = +o.t || 0; S.sv = Math.max(0, Math.min(3, +o.s || 0)); S.ad = String(o.a || "").slice(0, 40); S.hr = o.h; S.d = {};
      AYAR.forEach(([id, , vals]) => (S.d[id] = vals.includes(o.d && o.d[id]) ? o.d[id] : vals[0]));
      S.ekipKisit = Array.isArray(o.e); S.ekip = S.ekipKisit ? o.e.filter((id) => EKIP.some((x) => x.id === id)) : [];
      S.tier = Math.max(1, Math.min(3, +o.r || 1)); S.kuralVar = Array.isArray(o.k); S.kural = S.kuralVar ? o.k.filter((x) => KURAL.includes(x)) : [];
      return true;
    } catch (e) { return false; }
  }

  kap.innerHTML = `<div class="cho-ust">
    <div class="secim" role="group" aria-label="Difficulté" id="choSv">${SEVIYE.map(([id, ad], i) => `<button type="button" data-sv="${i}">${ad}</button>`).join("")}</div>
    <label class="cho-sec">Carte <select id="choHarita"><option value="">Aléatoire</option>${PH.haritalar.map((m) => `<option value="${m.id}">${esc(m.ad)}</option>`).join("")}</select></label>
    <label class="cho-onay"><input type="checkbox" id="choEkip" checked> Limites d'équipement</label>
    <label class="cho-onay"><input type="checkbox" id="choKural" checked> Règles d'équipe</label>
    <button type="button" class="dugme ana" id="choUret">🎲 Créer un défi</button>
  </div>
  <div id="choKart" class="cho-kart" aria-live="polite"></div>`;

  function ciz() {
    const m = harita();
    document.querySelectorAll("#choSv button").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.sv === S.sv));
    const ekipAd = S.ekip.map((id) => EKIP.find((e) => e.id === id));
    const bolum = (baslik, ic) => `<div class="cho-bolum"><h4>${baslik}</h4>${ic}</div>`;
    document.getElementById("choKart").innerHTML = `
      <div class="cho-baslik"><div><span class="etiket mor">${esc(SEVIYE[S.sv][1])}</span><h3>${esc(S.ad)} <button type="button" class="ib" data-yeni="ad" title="Changer le nom" aria-label="Changer le nom">↻</button></h3></div>
        <div class="cho-harita"><img src="/phasmophobia/img/harita/${m.id}.webp" alt="" width="160" height="90"><span><b>${esc(m.ad)}</b><br><span class="not">${PH.haritaBoyut[m.boyut].ad} harita</span></span><button type="button" class="ib" data-yeni="harita" title="Changer la carte" aria-label="Changer la carte">↻</button></div></div>
      ${bolum("Réglages de difficulté personnalisée <span class='not'>(choisissez Difficulté personnalisée dans le lobby et entrez ces valeurs)</span>", `<dl class="cho-ayar">${AYAR.map(([id, ad]) => `<div><dt>${ad}</dt><dd><b>${esc(S.d[id])}</b><button type="button" class="ib" data-yeni="${id}" title="Changer ce réglage" aria-label="Changer : ${ad}">↻</button></dd></div>`).join("")}</dl>`)}
      ${S.ekipKisit ? bolum(`Équipement autorisé <span class='not'>(tout en niveau ${S.tier} ; ne prenez rien d'autre du camion)</span>`, `<div class="cho-ekip">${ekipAd.map((e) => `<a class="etiket" href="/fr/phasmophobia/equipment.html#${e.id}">${esc(e.ad)}</a>`).join("")}</div>`) : ""}
      ${S.kuralVar && S.kural.length ? bolum(`Règles d'équipe <button type="button" class="ib" data-yeni="kural" title="Changer les règles" aria-label="Changer les règles">↻</button>`, `<ol class="liste">${S.kural.map((k) => `<li>${esc(k)}</li>`).join("")}</ol>`) : ""}
      <div class="cho-alt"><button type="button" class="dugme" id="choKopyala">Copier le texte</button><button type="button" class="dugme" id="choPaylas">Partager le lien</button><span class="not">Réussite : trouvez le fantôme et au moins 1 personne sort vivante.</span></div>`;
  }

  document.getElementById("choSv").addEventListener("click", (e) => { const b = e.target.closest("[data-sv]"); if (!b) return; S.sv = +b.dataset.sv; uret((Math.random() * 2 ** 31) >>> 0); ciz(); });
  document.getElementById("choHarita").addEventListener("change", (e) => { S.harita = e.target.value; if (S.harita) S.hr = S.harita; ciz(); });
  document.getElementById("choEkip").addEventListener("change", (e) => { S.ekipKisit = e.target.checked; ciz(); });
  document.getElementById("choKural").addEventListener("change", (e) => { S.kuralVar = e.target.checked; if (S.kuralVar && !S.kural.length) S.kural = karistir(rng(Date.now()), KURAL).slice(0, S.sv + 1); ciz(); });
  document.getElementById("choUret").addEventListener("click", () => { uret((Math.random() * 2 ** 31) >>> 0); ciz(); const k = document.getElementById("choKart"); k.classList.remove("yeni"); void k.offsetWidth; k.classList.add("yeni"); });
  kap.addEventListener("click", async (e) => {
    const y = e.target.closest("[data-yeni]"); if (y) { yeniden(y.dataset.yeni); return; }
    if (e.target.id === "choKopyala") { try { await navigator.clipboard.writeText(metin()); PH.tost("Défi copié"); } catch (x) {} }
    if (e.target.id === "choPaylas") { const u = link(); try { if (navigator.share && matchMedia("(pointer: coarse)").matches) await navigator.share({ title: `Davolta Challenge: ${S.ad}`, url: u }); else { await navigator.clipboard.writeText(u); PH.tost("Lien copié"); } } catch (x) {} }
  });

  if (linktenOku()) {
    document.getElementById("choEkip").checked = S.ekipKisit; document.getElementById("choKural").checked = S.kuralVar;
    ciz(); setTimeout(() => document.getElementById("olustur").scrollIntoView({ behavior: PH.az ? "auto" : "smooth" }), 300);
  } else { uret((Math.random() * 2 ** 31) >>> 0); ciz(); }
})();
