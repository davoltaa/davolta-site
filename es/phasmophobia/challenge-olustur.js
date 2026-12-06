/* Kendi challenge'ını oluştur: rastgele özel zorluk + ekipman kısıtı + takım kuralları. Paylaşılabilir bağlantı. */
(function () {
  const PH = window.PH, kap = document.getElementById("chOlustur"); if (!kap) return;
  const esc = PH.esc;

  // Her ayar: değerler kolaydan zora sıralı.
  const AYAR = [
    ["bas", "Cordura inicial", ["100 %", "75 %", "50 %", "25 %", "0 %"]],
    ["kayip", "Velocidad de pérdida de cordura", ["50 %", "100 %", "150 %", "200 %"]],
    ["ilac", "Cordura que da la medicación", ["50 %", "40 %", "30 %", "20 %", "10 %", "0 %"]],
    ["kosma", "Correr", ["Infinito", "Encendidos", "Apagados"]],
    ["oyuncu", "Velocidad del jugador", ["125 %", "100 %", "75 %", "50 %"]],
    ["fener", "Linternas", ["Encendidos", "Encendidos", "Apagados"]],
    ["kanit", "Pruebas mostradas", ["3", "2", "1", "0"]],
    ["hhiz", "Velocidad del fantasma", ["75 %", "100 %", "125 %", "150 %"]],
    ["dolasma", "Paseos del fantasma", ["Baja", "Intermedio", "Alta"]],
    ["oda", "Cambios de habitación favorita", ["Ninguno", "Baja", "Intermedio", "Alta"]],
    ["etk", "Cantidad de interacciones", ["Alta", "Intermedio", "Baja"]],
    ["olay", "Frecuencia de eventos", ["Alta", "Intermedio", "Baja"]],
    ["grace", "Margen al empezar la cacería", ["5 s", "4 s", "3 s", "2 s", "1 s", "0 s"]],
    ["avsure", "Duración de la cacería", ["Baja", "Intermedio", "Alta"]],
    ["olum", "Una muerte alarga la cacería", ["Apagados", "Bajo", "Intermedio", "Alto"]],
    ["iz", "Probabilidad de huellas", ["100 %", "75 %", "50 %", "25 %"]],
    ["hazirlik", "Tiempo de preparación", ["300 s", "240 s", "180 s", "120 s", "60 s", "30 s", "0 s"]],
    ["hava", "Clima", ["Despejado", "Amanecer", "Viento", "Lluvia ligera", "Niebla", "Lluvia fuerte", "Nieve"]],
    ["sakla", "Escondites", ["Alto", "Intermedio", "Bajo", "Ninguno"]],
    ["monitor", "Monitor de cordura", ["Encendidos", "Apagados"]],
    ["aktivite", "Monitor de actividad", ["Encendidos", "Apagados"]],
    ["sigorta", "Fusibles al inicio", ["Encendidos", "Apagados", "Averiados"]],
    ["lanet", "Número de objetos malditos", ["0", "1", "2", "3", "5", "7"]],
  ];
  const KURAL = [
    "Nadie espera en el camión; todos entran.", "Solo 1 persona a la vez en la habitación del fantasma.", "Prohibido esconderse en taquillas durante las cacerías; sobrevive solo huyendo.",
    "Prohibido tocar los interruptores de luz.", "No se sale hasta encontrar el hueso.", "No se sale hasta completar los 3 objetivos opcionales.", "Haz al menos 3 fotos antes de adivinar.",
    "Prohibida la radio; solo chat de proximidad.", "Los jugadores muertos no pueden dar pistas desde el camión.", "Es obligatorio encender 1 incienso después de cada cacería.",
    "Prohibido usar el Identificador de fantasmas; encuentra las pruebas de memoria.", "Quien suelta un objeto no puede volver a cogerlo.", "Quien deja una puerta abierta es el cebo en la siguiente cacería: no puede usar taquillas.",
    "Solo se puede salir por la puerta principal cuando acaba la preparación.", "Si se encuentra un objeto maldito, hay que usarlo una vez.",
  ];
  const AD1 = ["Silencio de", "Oscuridad de", "Ceguera de", "Hielo de", "Maldición de", "Niebla de", "Sangre de", "Cansancio de", "Final de", "Olvido de", "Susurro de", "Pérdida de"];
  const AD2 = ["Noche", "Cacería", "Contrato", "Guardia", "Carrera", "Vela", "Taquilla", "Turno", "Ritual", "Pasillo", "Grito", "Invitado"];
  const SEVIYE = [["kolay", "Calentamiento", [0, 0.4], 14, 1], ["orta", "Tenso", [0.2, 0.65], 10, 2], ["zor", "De pesadilla", [0.45, 0.9], 7, 3], ["cilgin", "Locura", [0.7, 1], 4, 4]];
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
    return `👻 Davolta Challenge: ${S.ad}\nMapa: ${m.ad}\n` + AYAR.map(([id, ad]) => `${ad}: ${S.d[id]}`).join("\n") +
      (S.ekipKisit ? `\nEquipo (nivel ${S.tier}): ${ekipAd.join(", ")}` : "") + (S.kuralVar && S.kural.length ? `\nReglas:\n- ${S.kural.join("\n- ")}` : "") + `\n${link()}`;
  }
  function link() {
    const o = { t: S.tohum, s: S.sv, a: S.ad, h: S.hr, d: S.d, e: S.ekipKisit ? S.ekip : 0, r: S.tier, k: S.kuralVar ? S.kural : 0 };
    return `${location.origin}/es/phasmophobia/challenges.html#ozel=${encodeURIComponent(btoa(unescape(encodeURIComponent(JSON.stringify(o)))))}`;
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
    <div class="secim" role="group" aria-label="Dificultad" id="choSv">${SEVIYE.map(([id, ad], i) => `<button type="button" data-sv="${i}">${ad}</button>`).join("")}</div>
    <label class="cho-sec">Mapa <select id="choHarita"><option value="">Aleatorio</option>${PH.haritalar.map((m) => `<option value="${m.id}">${esc(m.ad)}</option>`).join("")}</select></label>
    <label class="cho-onay"><input type="checkbox" id="choEkip" checked> Límites de equipo</label>
    <label class="cho-onay"><input type="checkbox" id="choKural" checked> Reglas de equipo</label>
    <button type="button" class="dugme ana" id="choUret">🎲 Crear desafío</button>
  </div>
  <div id="choKart" class="cho-kart" aria-live="polite"></div>`;

  function ciz() {
    const m = harita();
    document.querySelectorAll("#choSv button").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.sv === S.sv));
    const ekipAd = S.ekip.map((id) => EKIP.find((e) => e.id === id));
    const bolum = (baslik, ic) => `<div class="cho-bolum"><h4>${baslik}</h4>${ic}</div>`;
    document.getElementById("choKart").innerHTML = `
      <div class="cho-baslik"><div><span class="etiket mor">${esc(SEVIYE[S.sv][1])}</span><h3>${esc(S.ad)} <button type="button" class="ib" data-yeni="ad" title="Cambiar el nombre" aria-label="Cambiar el nombre">↻</button></h3></div>
        <div class="cho-harita"><img src="/phasmophobia/img/harita/${m.id}.webp" alt="" width="160" height="90"><span><b>${esc(m.ad)}</b><br><span class="not">${PH.haritaBoyut[m.boyut].ad} harita</span></span><button type="button" class="ib" data-yeni="harita" title="Cambiar el mapa" aria-label="Cambiar el mapa">↻</button></div></div>
      ${bolum("Ajustes de dificultad personalizada <span class='not'>(elige Dificultad personalizada en el lobby e introduce estos valores)</span>", `<dl class="cho-ayar">${AYAR.map(([id, ad]) => `<div><dt>${ad}</dt><dd><b>${esc(S.d[id])}</b><button type="button" class="ib" data-yeni="${id}" title="Cambiar este ajuste" aria-label="Cambiar: ${ad}">↻</button></dd></div>`).join("")}</dl>`)}
      ${S.ekipKisit ? bolum(`Equipo que puedes llevar <span class='not'>(todo de nivel ${S.tier}; no cojas nada más del camión)</span>`, `<div class="cho-ekip">${ekipAd.map((e) => `<a class="etiket" href="/es/phasmophobia/equipment.html#${e.id}">${esc(e.ad)}</a>`).join("")}</div>`) : ""}
      ${S.kuralVar && S.kural.length ? bolum(`Reglas de equipo <button type="button" class="ib" data-yeni="kural" title="Cambiar las reglas" aria-label="Cambiar las reglas">↻</button>`, `<ol class="liste">${S.kural.map((k) => `<li>${esc(k)}</li>`).join("")}</ol>`) : ""}
      <div class="cho-alt"><button type="button" class="dugme" id="choKopyala">Copiar texto</button><button type="button" class="dugme" id="choPaylas">Compartir enlace</button><span class="not">Éxito: acierta el fantasma y que al menos 1 persona salga con vida.</span></div>`;
  }

  document.getElementById("choSv").addEventListener("click", (e) => { const b = e.target.closest("[data-sv]"); if (!b) return; S.sv = +b.dataset.sv; uret((Math.random() * 2 ** 31) >>> 0); ciz(); });
  document.getElementById("choHarita").addEventListener("change", (e) => { S.harita = e.target.value; if (S.harita) S.hr = S.harita; ciz(); });
  document.getElementById("choEkip").addEventListener("change", (e) => { S.ekipKisit = e.target.checked; ciz(); });
  document.getElementById("choKural").addEventListener("change", (e) => { S.kuralVar = e.target.checked; if (S.kuralVar && !S.kural.length) S.kural = karistir(rng(Date.now()), KURAL).slice(0, S.sv + 1); ciz(); });
  document.getElementById("choUret").addEventListener("click", () => { uret((Math.random() * 2 ** 31) >>> 0); ciz(); const k = document.getElementById("choKart"); k.classList.remove("yeni"); void k.offsetWidth; k.classList.add("yeni"); });
  kap.addEventListener("click", async (e) => {
    const y = e.target.closest("[data-yeni]"); if (y) { yeniden(y.dataset.yeni); return; }
    if (e.target.id === "choKopyala") { try { await navigator.clipboard.writeText(metin()); PH.tost("Desafío copiado"); } catch (x) {} }
    if (e.target.id === "choPaylas") { const u = link(); try { if (navigator.share && matchMedia("(pointer: coarse)").matches) await navigator.share({ title: `Davolta Challenge: ${S.ad}`, url: u }); else { await navigator.clipboard.writeText(u); PH.tost("Enlace copiado"); } } catch (x) {} }
  });

  if (linktenOku()) {
    document.getElementById("choEkip").checked = S.ekipKisit; document.getElementById("choKural").checked = S.kuralVar;
    ciz(); setTimeout(() => document.getElementById("olustur").scrollIntoView({ behavior: PH.az ? "auto" : "smooth" }), 300);
  } else { uret((Math.random() * 2 ** 31) >>> 0); ciz(); }
})();
