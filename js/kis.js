// Kış teması: menüdeki ❄ düğmesiyle açılıp kapanır, seçim tarayıcıda saklanır ("kis" = "1" / "0").
// Açıkken: gece mavisi renkler (css/kis-renk.css), kuzey ışıkları, hero'da karlı dağ + çam sahnesi,
// iki katman kar (arkada küçük taneler, önde iri taneler ve dönen kar kristalleri), kartların/başlıkların üstünde
// kalın kar, menüde saçak + yanıp sönen ışık zinciri, altbilgide kar yığını ve kardan adam.
// Etkileşim: fare / parmak geçince kar savrulur; karlı bir karta gelince üstündeki kar havaya saçılır; tıklayınca kar patlar.
// Performans: telefonda daha az tane ve düşük çözünürlük, sekme gizliyken ve tema kapalıyken döngü durur,
// "hareketi azalt" açıksa kar yağmaz (birikmiş kar ve renkler kalır). ?kis=1 / ?kis=0 adres parametresi kaydetmeden dener.
(function(){
  const VARSAYILAN = true;   // hiç seçim yapmamış ziyaretçi için (js/kis-ilk.js ile aynı olmalı)
  const ANAHTAR = "kis";
  const root = document.documentElement;
  const btnler = [...document.querySelectorAll("[data-kis]")];   // menüdeki düğme + dar telefonda alt satırdaki eşi
  const azHareket = matchMedia("(prefers-reduced-motion: reduce)");
  const dokunmatik = matchMedia("(pointer: coarse)").matches;
  const SAPKA_SEC = ".yap,.card,.plat,.gift";
  const SACILAN_SEC = ".yap,.card,.plat,.gift,section .head h2,.g-ad,.logo";
  const r = (a, b) => a + Math.random() * (b - a);

  function kayitli(){
    let q = null; try { q = new URLSearchParams(location.search).get("kis"); } catch (e) {}
    if (q === "1" || q === "0") return q === "1";
    let v = null; try { v = localStorage.getItem(ANAHTAR); } catch (e) {}
    return v === null ? VARSAYILAN : v === "1";
  }

  // ---------- Kar şapkası: kartın genişliğine göre tümsekli, gölgeli, damlalı, parıltılı SVG ----------
  let gid = 0;
  function sapkaSvg(w){
    w = Math.max(60, Math.round(w)); const id = "kisG" + (gid++);
    let d = "M0 20 L0 15 Q0 10 6 9.5", x = 6;
    while (x < w - 14){ const s = Math.min(r(18, 40), w - 6 - x); d += ` Q${(x + s / 2).toFixed(1)} ${r(0, 5).toFixed(1)} ${(x + s).toFixed(1)} ${r(6.5, 9.5).toFixed(1)}`; x += s; }
    d += ` Q${w} 9.5 ${w} 15 L${w} 20`;
    x = w;   // alt kenar: sağdan sola, ara ara damla / küçük sarkıt
    while (x > 12){ const s = r(16, 46), nx = Math.max(0, x - s);
      if (Math.random() < 0.5 && x - nx > 12){ const m = (x + nx) / 2, uz = Math.random() < 0.3 ? r(27, 31) : r(23, 25.5);
        d += ` L${(m + 3.2).toFixed(1)} 20 Q${(m + 1).toFixed(1)} ${uz.toFixed(1)} ${m.toFixed(1)} ${uz.toFixed(1)} Q${(m - 1).toFixed(1)} ${uz.toFixed(1)} ${(m - 3.2).toFixed(1)} 20`; }
      d += ` L${nx.toFixed(1)} 20`; x = nx; }
    d += " Z";
    let pr = "";   // parıltılar
    for (let i = 0; i < Math.min(4, Math.max(2, Math.round(w / 90))); i++)
      pr += `<circle class="pr" cx="${r(10, w - 10).toFixed(1)}" cy="${r(5, 11).toFixed(1)}" r="1.4" fill="#fff" style="animation-delay:${r(0, 3).toFixed(2)}s"/>`;
    const ust = `M8 ${r(9, 10).toFixed(1)} Q${(w * 0.2).toFixed(1)} ${r(3, 5).toFixed(1)} ${(w * 0.38).toFixed(1)} ${r(7, 8).toFixed(1)}`;
    return `<svg viewBox="0 0 ${w} 24" preserveAspectRatio="none" aria-hidden="true" focusable="false"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset=".35" stop-color="#ffffff"/><stop offset=".8" stop-color="#d6ebfa"/><stop offset="1" stop-color="#a9cfee"/></linearGradient></defs><path d="${d}" fill="url(#${id})"/><path d="${ust}" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".9"/>${pr}</svg>`;
  }

  // ---------- Hero sahnesi: üç sıra dağ, karlı tepeler, çamlar, kar zemini ----------
  function cam(x, taban, h, renk, kar){
    let s = `<rect x="${(x - h * 0.04).toFixed(1)}" y="${(taban - h * 0.12).toFixed(1)}" width="${(h * 0.08).toFixed(1)}" height="${(h * 0.14).toFixed(1)}" fill="#0a1c33"/>`;
    for (let i = 0; i < 3; i++){
      const th = h * (0.46 - i * 0.06), w = h * (0.62 - i * 0.15), alt = taban - h * 0.1 - i * h * 0.26, ust = alt - th;
      s += `<path d="M${x} ${ust.toFixed(1)} L${(x + w / 2).toFixed(1)} ${alt.toFixed(1)} Q${x} ${(alt - 3).toFixed(1)} ${(x - w / 2).toFixed(1)} ${alt.toFixed(1)} Z" fill="${renk}"/>`;
      if (kar){
        s += `<path d="M${x} ${ust.toFixed(1)} L${(x + w * 0.2).toFixed(1)} ${(ust + th * 0.4).toFixed(1)} Q${(x + w * 0.08).toFixed(1)} ${(ust + th * 0.32).toFixed(1)} ${x} ${(ust + th * 0.4).toFixed(1)} Q${(x - w * 0.1).toFixed(1)} ${(ust + th * 0.3).toFixed(1)} ${(x - w * 0.2).toFixed(1)} ${(ust + th * 0.4).toFixed(1)} Z" fill="#eaf6ff"/>`;
        s += `<path d="M${(x - w / 2 + 2).toFixed(1)} ${(alt - 1).toFixed(1)} Q${(x - w / 4).toFixed(1)} ${(alt - 6).toFixed(1)} ${x} ${(alt - 4).toFixed(1)} Q${(x + w / 4).toFixed(1)} ${(alt - 6).toFixed(1)} ${(x + w / 2 - 2).toFixed(1)} ${(alt - 1).toFixed(1)} Q${x} ${(alt + 1).toFixed(1)} ${(x - w / 2 + 2).toFixed(1)} ${(alt - 1).toFixed(1)} Z" fill="#d9ecfb"/>`;
      }
    }
    return s;
  }
  function sahneSvg(){
    const dag = (pts, son) => "M0 270 L" + pts.map(p => p.join(" ")).join(" L") + ` L1440 ${son} L1440 270 Z`;
    const tepe = (x, y, s) => `<path d="M${x - s} ${y + s * 0.75} L${x} ${y} L${x + s} ${y + s * 0.8} Q${x + s * 0.45} ${y + s * 0.55} ${x + s * 0.2} ${y + s * 0.85} Q${x} ${y + s * 0.5} ${x - s * 0.3} ${y + s * 0.8} Q${x - s * 0.6} ${y + s * 0.55} ${x - s} ${y + s * 0.75} Z" fill="url(#kisTepe)"/>`;
    let s = `<svg viewBox="0 0 1440 270" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false"><defs>
      <linearGradient id="kisUzak" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a4f82"/><stop offset="1" stop-color="#13294a"/></linearGradient>
      <linearGradient id="kisOrta" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#335f98"/><stop offset="1" stop-color="#1a365e"/></linearGradient>
      <linearGradient id="kisTepe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#bcdaf3"/></linearGradient>
      <linearGradient id="kisZemin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef8ff"/><stop offset=".3" stop-color="#cfe6f8"/><stop offset=".6" stop-color="#8fb9e0" stop-opacity=".55"/><stop offset="1" stop-color="#0b1a33" stop-opacity="0"/></linearGradient>
      <radialGradient id="kisAy" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fffbe8"/><stop offset=".5" stop-color="#fff3c9" stop-opacity=".55"/><stop offset="1" stop-color="#fff3c9" stop-opacity="0"/></radialGradient></defs>`;
    s += `<circle cx="1352" cy="34" r="30" fill="url(#kisAy)"/><circle cx="1352" cy="34" r="11" fill="#fffaf0"/>`;
    s += `<path d="${dag([[0, 150], [110, 92], [200, 128], [330, 58], [430, 112], [530, 74], [650, 124], [770, 46], [890, 116], [990, 78], [1100, 122], [1210, 62], [1330, 108]], 86)}" fill="url(#kisUzak)" opacity=".9"/>`;
    [[330, 58, 30], [770, 46, 34], [1210, 62, 30], [530, 74, 22], [110, 92, 20], [990, 78, 22]].forEach(([x, y, k]) => { s += tepe(x, y, k); });
    s += `<path d="${dag([[0, 178], [95, 142], [190, 168], [300, 120], [410, 162], [520, 134], [615, 160], [725, 112], [845, 162], [955, 136], [1065, 166], [1175, 124], [1295, 162]], 138)}" fill="url(#kisOrta)"/>`;
    [[300, 120, 26], [725, 112, 30], [1175, 124, 26], [520, 134, 18]].forEach(([x, y, k]) => { s += tepe(x, y, k); });
    // uzak çamlar (soluk, karsız) + yakın çamlar (koyu, karlı)
    [[60, 196, 46], [150, 200, 38], [470, 198, 40], [560, 202, 34], [880, 198, 42], [960, 202, 36], [1380, 198, 44]].forEach(([x, y, h]) => { s += cam(x, y, h, "#1f416c", false); });
    s += `<path d="M0 196 Q180 176 380 190 Q560 204 760 188 Q980 172 1180 190 Q1320 202 1440 188 L1440 270 L0 270 Z" fill="url(#kisZemin)"/>`;
    [[24, 212, 92], [98, 216, 70], [230, 214, 60], [640, 214, 52], [700, 218, 40], [1040, 214, 58], [1250, 214, 66], [1320, 216, 96], [1410, 214, 74]].forEach(([x, y, h]) => { s += cam(x, y, h, "#0e2847", true); });
    return s + "</svg>";
  }

  const KARDAN_ADAM = `<svg viewBox="0 0 72 96" aria-hidden="true" focusable="false"><defs><radialGradient id="kisKA" cx=".38" cy=".35" r=".75"><stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#e3f1fc"/><stop offset="1" stop-color="#a9cdec"/></radialGradient></defs>
    <path d="M14 52 L2 40 M5 43 L1 45 M58 52 L70 38 M67 41 L71 42" stroke="#6b4a33" stroke-width="2.2" stroke-linecap="round" fill="none"/>
    <circle cx="36" cy="74" r="21" fill="url(#kisKA)"/><circle cx="36" cy="46" r="15" fill="url(#kisKA)"/><circle cx="36" cy="22" r="11.5" fill="url(#kisKA)"/>
    <path d="M24 34 Q36 40 48 34 L48 38.5 Q36 44 24 38.5 Z" fill="#ff5c7a"/><path d="M42 37 L46 52 L41 52 L38.5 39 Z" fill="#e64563"/>
    <g class="ka-sapka"><rect x="25" y="1.5" width="22" height="13" rx="2" fill="#0d2240"/><rect x="21" y="12.5" width="30" height="4" rx="2" fill="#0d2240"/><rect x="25" y="9.5" width="22" height="3" fill="#8fd8ff"/></g>
    <circle cx="32" cy="20" r="1.7" fill="#0d1b2e"/><circle cx="40.5" cy="20" r="1.7" fill="#0d1b2e"/><path d="M36 23 L46 25.5 L36 26 Z" fill="#ff8a2a"/>
    <path d="M31 28.5 Q36 31 41 28.5" stroke="#0d1b2e" stroke-width="1.3" fill="none" stroke-linecap="round" stroke-dasharray=".1 2.6"/>
    <circle cx="36" cy="44" r="1.6" fill="#0d1b2e"/><circle cx="36" cy="50" r="1.6" fill="#0d1b2e"/><circle cx="36" cy="68" r="1.8" fill="#0d1b2e"/></svg>`;

  // ---------- Süslü yılbaşı ağacı (tıklanınca sallanır, kartopu modu açılır) ----------
  function agacSvg(){
    const sus = [[36,112,"#ff5c7a"],[62,121,"#ffcf6b"],[88,113,"#8fd8ff"],[48,91,"#8fd8ff"],[74,89,"#ff8fb1"],[57,66,"#ffcf6b"],[69,52,"#ff5c7a"],[44,124,"#b99bff"],[80,127,"#ff5c7a"]];
    const isik = [[30,101],[40,106],[52,110],[64,111],[76,108],[88,101],[42,72],[52,77],[62,78],[72,75],[80,70],[28,124],[44,131],[60,133],[76,131],[92,125],[50,50],[60,54],[70,51]];
    let s = `<svg viewBox="0 0 120 160" aria-hidden="true" focusable="false"><defs>
      <radialGradient id="kisAgIs" cx=".5" cy=".45" r=".55"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".35"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient>
      <linearGradient id="kisAgY" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2fa765"/><stop offset="1" stop-color="#17583a"/></linearGradient></defs>
      <ellipse cx="60" cy="88" rx="58" ry="70" fill="url(#kisAgIs)"/>
      <ellipse cx="60" cy="152" rx="50" ry="6" fill="#eaf6ff"/>
      <rect x="53" y="130" width="14" height="18" rx="2" fill="#6b4a33"/>
      <g class="ag-govde">
      <path d="M60 68 L106 138 Q60 129 14 138 Z" fill="url(#kisAgY)"/>
      <path d="M14 138 Q37 128 60 131 Q83 128 106 138 Q98 143 90 137 Q76 141 60 136 Q44 141 30 137 Q22 143 14 138 Z" fill="#eef8ff"/>
      <path d="M60 44 L95 106 Q60 98 25 106 Z" fill="url(#kisAgY)"/>
      <path d="M25 106 Q42 97 60 99 Q78 97 95 106 Q88 110 81 105 Q70 109 60 104 Q50 109 39 105 Q32 110 25 106 Z" fill="#eef8ff"/>
      <path d="M60 22 L85 76 Q60 69 35 76 Z" fill="url(#kisAgY)"/>
      <path d="M35 76 Q47 69 60 71 Q73 69 85 76 Q79 79 73 75 Q66 79 60 75 Q54 79 47 75 Q41 79 35 76 Z" fill="#eef8ff"/>
      <path d="M53 34 Q60 29 67 34 Q62 37 60 35 Q57 37 53 34Z" fill="#eef8ff"/>
      <path d="M28 98 Q58 118 92 96M38 68 Q60 84 82 66M22 122 Q60 142 100 120" fill="none" stroke="#ffd46b" stroke-width="1.8" stroke-linecap="round" opacity=".9"/>`;
    isik.forEach(([x,y],i) => { s += `<circle class="ag-isik" cx="${x}" cy="${y}" r="1.9" fill="${["#fff6c8","#cfeeff","#ffd0e0","#d4ffe9"][i%4]}" style="animation-delay:${(i*0.23%1.6).toFixed(2)}s"/>`; });
    sus.forEach(([x,y,c],i) => { s += `<g class="ag-sus" style="--d:${(i*0.06).toFixed(2)}s"><line x1="${x}" y1="${y-6}" x2="${x}" y2="${y-4}" stroke="#d9c07a" stroke-width="1"/><circle cx="${x}" cy="${y}" r="4.6" fill="${c}"/><circle cx="${x-1.5}" cy="${y-1.6}" r="1.3" fill="#fff" opacity=".85"/></g>`; });
    s += `</g>
      <g class="ag-hediye"><rect x="14" y="136" width="24" height="18" rx="2" fill="#ff5c7a"/><rect x="24" y="136" width="4" height="18" fill="#ffe08a"/><rect x="12" y="133" width="28" height="5" rx="1.5" fill="#ff7b93"/><path d="M26 133 Q20 126 17 131 Q21 134 26 133 Q32 126 35 131 Q31 134 26 133" fill="#ffe08a"/>
      <rect x="80" y="141" width="26" height="13" rx="2" fill="#6fb8ff"/><rect x="91" y="141" width="4" height="13" fill="#fff"/><rect x="78" y="138" width="30" height="4.5" rx="1.5" fill="#8fcbff"/><path d="M93 138 Q88 132 85 136 Q89 139 93 138 Q98 132 101 136 Q97 139 93 138" fill="#fff"/></g>
      <g class="ag-yildiz"><circle cx="60" cy="16" r="13" fill="#ffe28a" opacity=".25"/><path d="M60 4 L63.2 12.6 L72.4 12.9 L65.2 18.6 L67.8 27.4 L60 22.3 L52.2 27.4 L54.8 18.6 L47.6 12.9 L56.8 12.6 Z" fill="#ffd76b" stroke="#fff3c0" stroke-width="1.2" stroke-linejoin="round"/></g></svg>`;
    return s;
  }

  // ---------- Kütük ev: pencereleri yanan, bacası tüten, kapısında çelenk; camda arada bir kedi ----------
  function evSvg(){
    let kutuk = "";
    for (let i = 0; i < 7; i++){ const y = 64 + i * 9.4;
      kutuk += `<rect x="22" y="${y.toFixed(1)}" width="136" height="9.6" rx="4.8" fill="${i % 2 ? "#6b3f22" : "#7d4b29"}"/><circle cx="22" cy="${(y + 4.8).toFixed(1)}" r="4.8" fill="#b07a45"/><circle cx="22" cy="${(y + 4.8).toFixed(1)}" r="2" fill="#8a5a32"/><circle cx="158" cy="${(y + 4.8).toFixed(1)}" r="4.8" fill="#b07a45"/><circle cx="158" cy="${(y + 4.8).toFixed(1)}" r="2" fill="#8a5a32"/><path d="M30 ${(y + 3).toFixed(1)}h30M96 ${(y + 6).toFixed(1)}h40" stroke="rgba(0,0,0,.22)" stroke-width="1"/>`; }
    const pencere = (x) => `<g class="ev-pen"><rect x="${x - 2}" y="80" width="32" height="28" rx="2" fill="#3a200f"/><rect x="${x}" y="82" width="28" height="24" fill="url(#kisPen)"/><path d="M${x + 14} 82v24M${x} 94h28" stroke="#3a200f" stroke-width="2.4"/><path d="M${x - 4} 108 Q${x + 14} 104 ${x + 32} 108 L${x + 32} 111 L${x - 4} 111 Z" fill="#f2f9ff"/></g>`;
    return `<svg viewBox="0 0 180 140" aria-hidden="true" focusable="false"><defs>
      <linearGradient id="kisPen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe08a"/><stop offset="1" stop-color="#ff9a3c"/></linearGradient>
      <radialGradient id="kisIc" cx=".5" cy=".75" r=".8"><stop offset="0" stop-color="#ffd27a"/><stop offset=".6" stop-color="#e07a2c"/><stop offset="1" stop-color="#5a2a10"/></radialGradient>
      <radialGradient id="kisEvIs" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffb35c" stop-opacity=".55"/><stop offset="1" stop-color="#ffb35c" stop-opacity="0"/></radialGradient></defs>
      <ellipse class="ev-isik" cx="90" cy="128" rx="96" ry="22" fill="url(#kisEvIs)"/>
      <rect x="118" y="16" width="18" height="40" fill="#5d5049"/><path d="M118 24h18M118 34h18M118 44h18M127 16v8M122 24v10M131 34v10" stroke="#433833" stroke-width="1.2"/><path d="M115 17 Q127 9 139 17 L139 20 L115 20Z" fill="#f2f9ff"/>
      ${kutuk}
      <path d="M8 68 L90 14 L172 68 Z" fill="#4a2a16"/><path d="M14 66 L90 18 L166 66" fill="none" stroke="#2e180b" stroke-width="2"/>
      <path d="M4 68 L90 10 L176 68 Q170 74 162 69 Q156 76 148 70 L90 22 L32 70 Q24 76 18 69 Q10 74 4 68 Z" fill="#f4fbff"/>
      <path d="M90 10 L120 30" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".9"/>
      ${pencere(34)}${pencere(118)}
      <g class="ev-kedi"><path d="M40 106 Q40 94 46 92 L44 86 L48 90 Q50 89 52 90 L56 86 L54 92 Q60 94 60 106 Z" fill="#1a0f08"/><circle cx="47.5" cy="95" r="1.2" fill="#ffd76b"/><circle cx="52.5" cy="95" r="1.2" fill="#ffd76b"/><path d="M60 104 Q68 100 64 92" stroke="#1a0f08" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>
      <rect x="76" y="90" width="28" height="38" rx="3" fill="url(#kisIc)"/>
      <g class="ev-kapi"><rect x="76" y="90" width="28" height="38" rx="3" fill="#3a200f"/><path d="M83 94v30M90 94v30M97 94v30" stroke="#2a1608" stroke-width="1.4"/><circle cx="99" cy="110" r="1.8" fill="#ffd76b"/>
      <circle cx="90" cy="100" r="6.5" fill="none" stroke="#2f8a52" stroke-width="3.2"/><circle cx="86" cy="96" r="1.3" fill="#ff5c7a"/><circle cx="94" cy="98" r="1.3" fill="#ff5c7a"/><circle cx="88" cy="105" r="1.3" fill="#ffd76b"/><path d="M87 106 L90 103 L93 106 L90 108Z" fill="#ff5c7a"/></g>
      <path d="M70 128 Q90 122 110 128 L112 132 L68 132 Z" fill="#f2f9ff"/></svg>
      <span class="ev-duman" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
      <span class="kis-davet" aria-hidden="true"></span>
      <span class="kis-sarkici" aria-hidden="true">${davoSvg()}</span>`;
  }
  // ---------- Davolta'nın piksel karakteri (profil fotoğrafından): uzun saç, güneş gözlüğü, bıyık-sakal, siyah tişört,
  // gümüş zincir, ince yapılı; şakasına Noel şapkası. Ağız: kapalı / açık. Sol kol: aşağıda ya da el sallıyor. ----------
  const DAVO = [
    "..............WW....", "............rRWW....", ".........RRRRr......", "........RRRRRr......",
    ".......RRRRRRRr.....", "......RRRRRRRRr.....", "....WWWWWWWWWWWW....", "....WWWWWWWWWWWW....",
    "....HHSSSSSSSSHH....", "....HHGGGFFGGGHH....", "....HHGLGSSGLGHH....", "....HHSSSsSSSSHH....",
    "....HHSBBBBBBSHH....", "....HHSBSSSSBSHH....", "....HHHSBBBBSHHH....", "....HHHHsBBsHHHH....",
    "....HHHHHssHHHHH....", "...HHHTTCSSCTTHHH...", "...HHHTTTCCTTTHHHT..", "..TTHHTTTTTTTTHHTT..",
    "..TTHhTTTTTTTThHTT..", ".....TTTTTTTTTT.SS..", ".....TTTTTTTTTT.SS..", ".....TTTTtTTTTT.SS..",
    ".....TTTTTTTTTT.SS..", ".....TTTTTTTTTT.SS..", ".....JJJJJJJJJJ.....", ".....JJJJJJJJJJ.....",
    ".....JJJJ..JJJJ.....", ".....JJJj..jJJJ.....", ".....JJJj..jJJJ.....", ".....JJJJ..JJJJ.....",
    ".....JJJJ..JJJJ.....", "....OOOOO..OOOOO....", "....OOOOO..OOOOO...."];
  const DAVO_RENK = { R:"#d63b3b", r:"#a52626", W:"#f6f3ee", H:"#3a2416", h:"#5b3a24", S:"#c98e64", s:"#a8724c", G:"#121217", L:"#6d7480", F:"#c3cad2",
    B:"#2b190e", T:"#1c1c21", t:"#34343d", C:"#e4e8ec", J:"#2f416a", j:"#23324f", O:"#1d140d" };
  function davoSvg(){
    let s = "";
    DAVO.forEach((satir, y) => { for (let x = 0; x < satir.length;){ const c = satir[x]; let n = 1; while (satir[x + n] === c) n++;
      if (c !== ".") s += `<rect x="${x}" y="${y}" width="${n}" height="1.04" fill="${DAVO_RENK[c]}"/>`; x += n; } });
    return `<svg viewBox="0 0 20 35" shape-rendering="crispEdges" focusable="false">${s}
      <g class="ds-kol-a" fill="#c98e64"><rect x="2" y="21" width="2" height="5"/></g>
      <g class="ds-kol-y" fill="#c98e64"><rect x="1" y="11" width="2" height="3"/><rect x="2" y="14" width="1" height="1"/><rect x="2" y="15" width="2" height="3"/><rect x="2" y="18" width="1" height="1"/></g>
      <rect class="ds-agiz-k" x="8" y="13.2" width="4" height=".8" fill="#5a2418"/><g class="ds-agiz-a"><rect x="8" y="13" width="4" height="2" fill="#2a0c08"/><rect x="9" y="14" width="2" height="1" fill="#d9665a"/></g></svg>`;
  }
  // ---------- Kamp ateşi: titreyen alevler, yükselen kıvılcımlar, karı ısıtan sıcak ışık ----------
  function atesSvg(){
    return `<span class="ates-isik" aria-hidden="true"></span><svg viewBox="0 0 90 90" aria-hidden="true" focusable="false"><defs>
      <radialGradient id="kisKor" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffcf6b"/><stop offset="1" stop-color="#ff5a1a" stop-opacity="0"/></radialGradient></defs>
      <ellipse cx="45" cy="78" rx="30" ry="7" fill="url(#kisKor)" opacity=".8"/>
      <g class="ates-alev"><path class="a-dis" d="M45 12 Q58 30 60 46 Q66 40 64 32 Q76 50 68 66 Q60 78 45 78 Q30 78 22 66 Q14 52 26 36 Q26 46 32 50 Q30 30 45 12Z" fill="#ff6a1a"/>
      <path class="a-orta" d="M45 28 Q55 42 56 54 Q60 50 60 46 Q66 60 58 70 Q52 77 45 77 Q36 77 31 70 Q25 60 32 50 Q34 56 38 58 Q36 42 45 28Z" fill="#ffa62b"/>
      <path class="a-ic" d="M45 46 Q52 56 52 64 Q52 75 45 75 Q38 75 38 66 Q38 58 45 46Z" fill="#ffe07a"/></g>
      <rect x="16" y="70" width="58" height="9" rx="4.5" fill="#6b3f22" transform="rotate(14 45 75)"/><rect x="16" y="70" width="58" height="9" rx="4.5" fill="#7d4b29" transform="rotate(-14 45 75)"/>
      <circle cx="19" cy="68.5" r="4.4" fill="#b07a45" transform="rotate(-14 45 75)"/><circle cx="71" cy="68.5" r="4.4" fill="#b07a45" transform="rotate(14 45 75)"/>
      ${[[12,82],[22,86],[34,88],[47,89],[60,88],[71,86],[80,82]].map(([x,y]) => `<ellipse cx="${x}" cy="${y}" rx="6" ry="4" fill="#6f6a72"/><ellipse cx="${x - 1}" cy="${y - 1.4}" rx="3.6" ry="1.4" fill="#f2f9ff" opacity=".9"/>`).join("")}</svg>
      <span class="ates-kiv" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>`;
  }

  // ---------- Süsler: bir kez kurulur, CSS .kis ile görünür / gizlenir ----------
  let susHazir = false;
  function susleriKur(){
    if (susHazir) return; susHazir = true;
    try { if (localStorage.getItem("kis_agac")) root.classList.add("kis-agac-gordu"); } catch (e) {}
    const ekle = (ebeveyn, sinif, html, once) => { if (!ebeveyn) return null; const e = document.createElement(sinif === "kis-gok" ? "div" : "i"); e.className = sinif; e.setAttribute("aria-hidden", "true"); if (html) e.innerHTML = html; once ? ebeveyn.prepend(e) : ebeveyn.appendChild(e); return e; };
    ekle(document.body, "kis-gok", '<i class="a1"></i><i class="a2"></i><i class="a3"></i>', true);
    const koy = (el) => {
      if (el.querySelector(":scope > .kis-sapka")) return;
      const i = ekle(el, "kis-sapka", sapkaSvg(el.offsetWidth || 200)); el.classList.add("kis-ev");
    };
    document.querySelectorAll(SAPKA_SEC).forEach(koy);
    const logo = document.querySelector(".top .logo"); if (logo) koy(logo);
    const top = document.querySelector("header.top"); ekle(top, "kis-sacak"); ekle(top, "kis-isik");
    const ust = document.querySelector(".hero .hero-ust");
    if (ust){ const sh = document.createElement("div"); sh.className = "kis-sahne"; sh.setAttribute("aria-hidden", "true"); sh.innerHTML = sahneSvg(); ust.after(sh);
      const yer = document.createElement("div"); yer.className = "kis-agac-yer"; sh.after(yer);
      const b = document.createElement("button"); b.type = "button"; b.className = "kis-agac"; b.innerHTML = agacSvg() + '<span class="kis-agac-ipucu" aria-hidden="true"></span>';
      yer.appendChild(b); b.addEventListener("click", agacTik);
      const ev = document.createElement("button"); ev.type = "button"; ev.className = "kis-evcik"; ev.innerHTML = evSvg(); yer.appendChild(ev); ev.addEventListener("click", evTik);
      const hg = document.createElement("div"); hg.className = "kis-hosgel"; hg.hidden = true; hg.setAttribute("role", "status");
      hg.innerHTML = '<b></b><span class="kh-p"><i></i><i></i></span><a href="#geribildirim"></a><button type="button" class="kh-x">×</button>'; yer.appendChild(hg);
      hg.querySelector("a").addEventListener("click", () => setTimeout(() => kapiKapa(), 400));
      hg.querySelector(".kh-x").addEventListener("click", () => kapiKapa());
      const at = document.createElement("button"); at.type = "button"; at.className = "kis-ates"; at.innerHTML = atesSvg(); yer.appendChild(at); at.addEventListener("click", atesTik);
      agacEtiket(); }
    const ft = document.querySelector("body > footer"); ekle(ft, "kis-cit"); ekle(ft, "kis-yigin"); ekle(ft, "kis-adam", KARDAN_ADAM);
  }
  function sapkaSalla(el){
    const s = el.querySelector(":scope > .kis-sapka"); if (!s) return;
    s.classList.remove("kis-silk"); void s.offsetWidth; s.classList.add("kis-silk");
  }

  // ---------- Kar yağışı: iki kanvas, tek döngü ----------
  const kar = (function(){
    let arka = null, on = null, ca = null, co = null, yumus = null, kristal = null;
    let W = 0, H = 0, dpr = 1, raf = 0, son = 0, calisiyor = false, ruzgar = 0, firtina = 0, firtinaHedef = 0, sonFirtina = 0;
    let uzak = [], yakin = [], parca = [];
    const im = { x: -999, y: -999, vx: 0, vy: 0, t: 0 };

    function sprite(){
      yumus = document.createElement("canvas"); yumus.width = yumus.height = 32;
      let g = yumus.getContext("2d"), rg = g.createRadialGradient(16, 16, 0, 16, 16, 16);
      rg.addColorStop(0, "rgba(255,255,255,1)"); rg.addColorStop(.4, "rgba(245,251,255,.9)"); rg.addColorStop(1, "rgba(220,240,255,0)");
      g.fillStyle = rg; g.fillRect(0, 0, 32, 32);
      kristal = document.createElement("canvas"); kristal.width = kristal.height = 64;   // altı kollu kar kristali
      g = kristal.getContext("2d"); g.translate(32, 32); g.strokeStyle = "#fff"; g.lineCap = "round";
      g.shadowColor = "rgba(190,230,255,.95)"; g.shadowBlur = 6;
      for (let i = 0; i < 6; i++){
        g.save(); g.rotate(i * Math.PI / 3);
        g.lineWidth = 2.6; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -24); g.stroke();
        g.lineWidth = 2; g.beginPath(); g.moveTo(0, -9); g.lineTo(-6, -15); g.moveTo(0, -9); g.lineTo(6, -15);
        g.moveTo(0, -16); g.lineTo(-4.5, -20.5); g.moveTo(0, -16); g.lineTo(4.5, -20.5); g.stroke();
        g.restore();
      }
      g.fillStyle = "#fff"; g.beginPath(); g.arc(0, 0, 3.2, 0, 6.29); g.fill();
    }
    function kanvas(id){ const c = document.createElement("canvas"); c.id = id; c.className = "kis-kar"; c.setAttribute("aria-hidden", "true"); return c; }
    function hazirla(){
      if (on) return;
      arka = kanvas("kisKarArka"); on = kanvas("kisKarOn");
      const gok = document.querySelector(".kis-gok"); gok ? gok.after(arka) : document.body.prepend(arka);
      document.body.appendChild(on); ca = arka.getContext("2d"); co = on.getContext("2d"); sprite();
      boyut(); addEventListener("resize", boyutGecikmeli, { passive: true });
      addEventListener("pointermove", e => { if (e.pointerType === "mouse") imlec(e.clientX, e.clientY); }, { passive: true });
      addEventListener("touchstart", e => { const t = e.touches[0]; if (t){ im.x = t.clientX; im.y = t.clientY; im.vx = im.vy = 0; im.t = performance.now(); } }, { passive: true });
      addEventListener("touchmove", e => { const t = e.touches[0]; if (t) imlec(t.clientX, t.clientY); }, { passive: true });
      addEventListener("pointerdown", e => { if (e.target.closest && e.target.closest("input,textarea,select,iframe")) return; patlat(e.clientX, e.clientY, e.pointerType === "mouse" ? 22 : 14); }, { passive: true });
    }
    function imlec(x, y){
      const now = performance.now(), dt = Math.max(8, now - im.t);
      if (now - im.t < 120){ im.vx = im.vx * 0.5 + (x - im.x) / dt * 8; im.vy = im.vy * 0.5 + (y - im.y) / dt * 8; } else { im.vx = im.vy = 0; }
      im.x = x; im.y = y; im.t = now;
    }
    let bz = 0;
    function boyutGecikmeli(){ clearTimeout(bz); bz = setTimeout(boyut, 150); }
    function boyut(){
      const eW = W, eH = H;
      dpr = Math.min(window.devicePixelRatio || 1, dokunmatik ? 1.25 : 1.5);
      W = innerWidth; H = innerHeight;
      for (const [c, x] of [[arka, ca], [on, co]]){ c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); x.setTransform(dpr, 0, 0, dpr, 0, 0); }
      const hafif = dokunmatik || root.classList.contains("hafif"), alan = W * H;
      const nU = Math.round(Math.min(hafif ? 70 : 190, Math.max(hafif ? 40 : 90, alan / (hafif ? 5000 : 7000))));
      const nY = Math.round(Math.min(hafif ? 30 : 75, Math.max(hafif ? 18 : 35, alan / (hafif ? 11000 : 15000))));
      if (eW && eH) [...uzak, ...yakin].forEach(t => { t.x *= W / eW; t.y *= H / eH; });
      while (uzak.length < nU) uzak.push(yeniUzak(true)); uzak.length = nU;
      while (yakin.length < nY) yakin.push(yeniYakin(true)); yakin.length = nY;
    }
    function yeniUzak(her){
      const r0 = r(0.6, 1.7);
      return { x: Math.random() * W, y: her ? Math.random() * H : r(-30, -5), r: r0, vy: 0.25 + r0 * 0.22, sal: r(0.1, 0.35), f: r(0.0004, 0.0012), ph: r(0, 6.28), a: r(0.35, 0.75), ex: 0, ey: 0, z: 0.5 };
    }
    function yeniYakin(her){
      const kr = Math.random() < (dokunmatik ? 0.2 : 0.22);
      const r0 = kr ? r(6, 12) : r(1.8, 4.2);
      return { x: Math.random() * W, y: her ? Math.random() * H : r(-60, -10), r: r0, kr, vy: kr ? r(0.55, 0.95) : 0.55 + r0 * 0.2 + r(0, 0.2), sal: r(0.2, 0.6), f: r(0.0005, 0.0016),
        ph: r(0, 6.28), a: kr ? r(0.75, 1) : r(0.7, 1), ex: 0, ey: 0, z: 1, rot: r(0, 6.28), dr: r(-0.02, 0.02) };
    }
    let toplar = [], topSpr = null;
    function topCiz(){
      topSpr = document.createElement("canvas"); topSpr.width = topSpr.height = 64;
      const g = topSpr.getContext("2d"), rg = g.createRadialGradient(24, 22, 2, 32, 32, 30);
      rg.addColorStop(0, "#ffffff"); rg.addColorStop(.6, "#e6f3fd"); rg.addColorStop(1, "#9cc6ea");
      g.fillStyle = rg; g.beginPath(); g.arc(32, 32, 29, 0, 6.29); g.fill();
      g.fillStyle = "rgba(170,205,235,.55)"; [[40,40,5],[22,42,3.5],[42,22,3],[30,30,2.4]].forEach(([x,y,r0]) => { g.beginPath(); g.arc(x, y, r0, 0, 6.29); g.fill(); });
    }
    // Kartopu: ekranın altından (atan sen) hedefe kavisle uçar, küçülür; varınca dağılır
    function top(x1, y1, varis){
      if (!calisiyor){ varis(x1, y1); return; }
      if (!topSpr) topCiz();
      const x0 = W / 2 + (x1 - W / 2) * 0.25 + r(-30, 30), y0 = H + 40, d = Math.hypot(x1 - x0, y1 - y0);
      toplar.push({ t0: performance.now(), sure: Math.min(620, 300 + d * 0.45), x0, y0, x1, y1, h: Math.min(260, 60 + d * 0.35), varis });
    }
    function patlat(x, y, n){
      if (!calisiyor) return;
      for (let i = 0; i < n && parca.length < 220; i++){ const a = r(0, 6.28), v = r(1, 4.2);
        parca.push({ x, y, r: r(1, 2.6), vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.2, a: 1, life: 1 }); }
      // yakındaki taneleri de it
      for (const k of yakin){ const dx = k.x - x, dy = k.y - y, d = Math.hypot(dx, dy); if (d < 160 && d > 0.1){ const g = (1 - d / 160) * 6; k.ex += dx / d * g; k.ey += dy / d * g; } }
    }
    function sac(el){
      if (!calisiyor) return;
      const b = el.getBoundingClientRect(); if (b.bottom < 0 || b.top > H) return;
      const n = Math.min(22, 8 + Math.round(b.width / 40));
      for (let i = 0; i < n && parca.length < 220; i++)
        parca.push({ x: b.left + 8 + Math.random() * Math.max(1, b.width - 16), y: b.top - 4 - Math.random() * 6, r: r(0.9, 2.4),
          vx: r(-1.3, 1.3) + im.vx * 0.1, vy: r(-2.6, -0.6), a: 1, life: 1 });
    }
    function adim(k, dt, t, aktif, R, R2){
      if (aktif){ const dx = k.x - im.x, dy = k.y - im.y, d2 = dx * dx + dy * dy;
        if (d2 < R2 && d2 > 0.01){ const d = Math.sqrt(d2), g = (1 - d / R) * k.z;
          k.ex += (dx / d * 2.2 * g + im.vx * 0.07 * g) * dt; k.ey += (dy / d * 2.2 * g + im.vy * 0.07 * g) * dt; } }
      const s = Math.pow(0.95, dt); k.ex *= s; k.ey *= s;
      k.x += (Math.sin(t * k.f + k.ph) * k.sal + k.ex + ruzgar * k.z) * dt;
      k.y += (k.vy + k.ey) * dt;
    }
    function kare(now){
      raf = 0; if (!calisiyor) return;
      const dt = Math.min(3, (now - (son || now)) / 16.67 || 1); son = now;
      // rüzgâr: yavaş salınım + ara sıra kısa bir esinti
      if (now - sonFirtina > 9000 && Math.random() < 0.004){ firtinaHedef = r(-1.6, 1.6); sonFirtina = now; }
      if (now - sonFirtina > 2600) firtinaHedef = 0;
      firtina += (firtinaHedef - firtina) * 0.02 * dt;
      ruzgar = Math.sin(now * 0.00011) * 0.35 + firtina;
      const aktif = now - im.t < 220, R = dokunmatik ? 120 : 130, R2 = R * R;
      ca.clearRect(0, 0, W, H); co.clearRect(0, 0, W, H);
      for (const k of uzak){
        adim(k, dt, now, aktif, R, R2);
        if (k.y > H + 6 || k.y < -150) Object.assign(k, yeniUzak(false));
        if (k.x < -10) k.x = W + 8; else if (k.x > W + 10) k.x = -8;
        const s = k.r * 4; ca.globalAlpha = k.a; ca.drawImage(yumus, k.x - s / 2, k.y - s / 2, s, s);
      }
      for (const k of yakin){
        adim(k, dt, now, aktif, R, R2);
        if (k.y > H + 20 || k.y < -200) Object.assign(k, yeniYakin(false));
        if (k.x < -24) k.x = W + 20; else if (k.x > W + 24) k.x = -20;
        co.globalAlpha = k.a;
        if (k.kr){ k.rot += (k.dr + k.ex * 0.01) * dt; const s = k.r * 2.4;
          co.setTransform(dpr * Math.cos(k.rot), dpr * Math.sin(k.rot), -dpr * Math.sin(k.rot), dpr * Math.cos(k.rot), k.x * dpr, k.y * dpr);
          co.drawImage(kristal, -s / 2, -s / 2, s, s); co.setTransform(dpr, 0, 0, dpr, 0, 0); }
        else { const s = k.r * 4; co.drawImage(yumus, k.x - s / 2, k.y - s / 2, s, s); }
      }
      for (let i = parca.length - 1; i >= 0; i--){
        const p = parca[i]; p.vy += 0.07 * dt; p.vx *= Math.pow(0.985, dt); p.x += (p.vx + ruzgar * 0.5) * dt; p.y += p.vy * dt; p.life -= 0.011 * dt;
        if (p.life <= 0 || p.y > H + 10){ parca.splice(i, 1); continue; }
        const s = p.r * 4; co.globalAlpha = p.a * Math.min(1, p.life * 2); co.drawImage(yumus, p.x - s / 2, p.y - s / 2, s, s);
      }
      for (let i = toplar.length - 1; i >= 0; i--){
        const b = toplar[i], p = Math.min(1, (now - b.t0) / b.sure), e = 1 - (1 - p) * (1 - p);
        const x = b.x0 + (b.x1 - b.x0) * e, y = b.y0 + (b.y1 - b.y0) * e - Math.sin(Math.PI * p) * b.h, rr = 30 * (1 - p) + 9 * p;
        co.globalAlpha = 1; co.drawImage(topSpr, x - rr, y - rr, rr * 2, rr * 2);
        if (p >= 1){ toplar.splice(i, 1); patlat(b.x1, b.y1, 30); b.varis(b.x1, b.y1); }
      }
      ca.globalAlpha = co.globalAlpha = 1;
      raf = requestAnimationFrame(kare);
    }
    function basla(){
      if (azHareket.matches) return dur();
      hazirla(); arka.style.display = on.style.display = "";
      if (calisiyor) return; calisiyor = true;
      if (!document.hidden){ son = 0; raf = requestAnimationFrame(kare); }
    }
    function dur(){
      calisiyor = false; if (raf) cancelAnimationFrame(raf); raf = 0; parca = []; toplar = [];
      if (on){ ca.clearRect(0, 0, W, H); co.clearRect(0, 0, W, H); arka.style.display = on.style.display = "none"; }
    }
    document.addEventListener("visibilitychange", () => {
      if (!calisiyor) return;
      if (document.hidden){ if (raf) cancelAnimationFrame(raf); raf = 0; }
      else if (!raf){ son = 0; raf = requestAnimationFrame(kare); }
    });
    return { basla, dur, sac, top };
  })();

  // ---------- Karlı yere gelince kar saçılsın (fare: üzerine gelince, telefon: dokununca) ----------
  const sonSacma = new WeakMap();
  function sacmaDene(el){
    if (!el || !root.classList.contains("kis") || azHareket.matches) return;
    const now = performance.now(); if (now - (sonSacma.get(el) || 0) < 700) return; sonSacma.set(el, now);
    sapkaSalla(el); kar.sac(el);
  }
  document.addEventListener("mouseover", e => {
    const el = e.target.closest && e.target.closest(SACILAN_SEC);
    if (el && !el.contains(e.relatedTarget)) sacmaDene(el);
  });
  document.addEventListener("touchstart", e => {
    const el = e.target.closest && e.target.closest(SACILAN_SEC); if (el) sacmaDene(el);
  }, { passive: true });

  // ---------- Ev ve ateş tepkileri ----------
  function balon(el, metin, ms){
    let b = el.querySelector(":scope > .kis-balon");
    if (!b){ b = document.createElement("span"); b.className = "kis-balon"; b.setAttribute("aria-live", "polite"); el.appendChild(b); }
    b.textContent = metin; b.classList.remove("on"); void b.offsetWidth; b.classList.add("on");
    clearTimeout(b._z); b._z = setTimeout(() => b.classList.remove("on"), ms || 1700);
  }
  function sinifBir(el, sinif, ms){ el.classList.remove(sinif); void el.offsetWidth; el.classList.add(sinif); clearTimeout(el["_" + sinif]); el["_" + sinif] = setTimeout(() => el.classList.remove(sinif), ms); }
  function kivilcimSac(el, n){
    if (azHareket.matches) return;
    const k = el.querySelector(".ates-kiv");
    for (let i = 0; i < n; i++){ const s = document.createElement("b"); s.style.setProperty("--x", Math.round(r(-60, 60)) + "px"); s.style.setProperty("--y", Math.round(r(-150, -70)) + "px"); s.style.animationDelay = (i * 0.03).toFixed(2) + "s"; k.appendChild(s); setTimeout(() => s.remove(), 1300); }
  }
  // ---------- Kulübe kapısı: çal → içeriden "Kim o?" → bir daha çal → "Geldim!" → kapı açılır,
  // Davolta'nın piksel karakteri çıkıp el sallar: "O kanki, hoş geldin!" + geri bildirime davet. Sonra içeri girer. ----------
  // Davolta'nın kendi sesi (ses/kapi/). Birden çok varyasyon varsa her seferinde biri rastgele seçilir.
  // Dosya açılamazsa yalnızca konuşma balonu görünür, akış süreye göre devam eder.
  const SESLER = {
    kimO: ["ses/kapi/kim-o-1.mp3", "ses/kapi/kim-o-2.mp3"], geldim: ["ses/kapi/geldim-1.mp3", "ses/kapi/geldim-2.mp3"],
    selam: ["ses/kapi/selam-1.mp3", "ses/kapi/selam-2.mp3"], gez: ["ses/kapi/gez-1.mp3", "ses/kapi/gez-2.mp3"],
    yaz: ["ses/kapi/geri-bildirim.mp3"], ocak: ["ses/kapi/ocak.mp3"] };
  let kapiAsama = 0, kapiZ = [], actx = null, agizZ = 0, sesNesne = null, kapiSira = 0, hgAdim = 0, secili = null;   // 0 kapalı · 1 "kim o" dendi · 2 geliyor · 3 dışarıda
  const zaman = (fn, ms) => kapiZ.push(setTimeout(fn, ms));
  const evEl = () => document.querySelector(".kis-evcik");
  function vur(){   // tok tok tok: ahşap kapıya üç vuruş
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try { if (!actx) actx = new AC(); if (actx.state === "suspended") actx.resume(); } catch (e) { return; }
    const t0 = actx.currentTime + 0.02;
    [0, 0.17, 0.34].forEach((d, i) => {
      const t = t0 + d, o = actx.createOscillator(), f = actx.createBiquadFilter(), g = actx.createGain();
      o.type = "triangle"; o.frequency.setValueAtTime(200 - i * 8, t); o.frequency.exponentialRampToValueAtTime(85, t + 0.09);
      f.type = "lowpass"; f.frequency.value = 1100;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.55, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
      o.connect(f); f.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + 0.16);
      const n = 700, b = actx.createBuffer(1, n, actx.sampleRate), dd = b.getChannelData(0);
      for (let k = 0; k < n; k++) dd[k] = (Math.random() * 2 - 1) * (1 - k / n) ** 3;
      const src = actx.createBufferSource(), ng = actx.createGain(); ng.gain.value = 0.14; src.buffer = b; src.connect(ng); ng.connect(actx.destination); src.start(t);
    });
  }
  function sesleriHazirla(){   // ilk tıklamada bu ziyaretin varyasyonlarını seç ve önceden yükle (kapı açılınca bekleme olmasın)
    secili = {};
    for (const k in SESLER){ const l = SESLER[k]; if (!l.length) continue; const a = new Audio(l[Math.floor(Math.random() * l.length)]); a.preload = "auto"; secili[k] = a; }
    // Telefon tarayıcıları (özellikle iPhone) tıklamadan sonra gecikmeli başlayan sesi engeller.
    // Bu yüzden tıklama anında her sesi sessizce başlatıp durduruyoruz: o andan sonra istediğimiz zaman çalabilir.
    for (const k in secili){ const a = secili[k]; a._kilit = true; a.muted = true;
      try { const p = a.play(); if (p && p.then) p.then(() => { if (a._kilit){ a.pause(); a.currentTime = 0; a.muted = false; a._kilit = false; } }, () => { a.muted = false; a._kilit = false; }); }
      catch (e) { a.muted = false; a._kilit = false; } }
  }
  function konus(anahtar, ms, bitince){   // kayıt varsa çalar; konuşurken ağız oynar; kapı kapanırsa (jeton değişir) devam etmez
    const ev = evEl(), jeton = kapiSira; let bitti = false;
    const son = () => { if (bitti) return; bitti = true; clearInterval(agizZ); if (ev) ev.classList.remove("agiz"); if (bitince && jeton === kapiSira) bitince(); };
    clearInterval(agizZ); agizZ = setInterval(() => ev && ev.classList.toggle("agiz"), 120);
    const a = secili && secili[anahtar];
    if (a){
      if (sesNesne && sesNesne !== a) sesNesne.pause();
      sesNesne = a; a._kilit = false; a.muted = false; a.currentTime = 0; a.onended = son; a.onerror = () => zaman(son, ms);
      a.play().catch(() => zaman(son, ms));
      zaman(son, 12000);   // emniyet
    } else zaman(son, ms);
  }
  function hosgelYaz(){   // hoş geldin balonu konuşmayla birlikte satır satır dolar
    const h = document.querySelector(".kis-hosgel"); if (!h) return;
    h.querySelector("b").textContent = M().hosB;
    const sat = h.querySelectorAll(".kh-p i"); sat[0].textContent = M().hosGez; sat[1].textContent = M().hosYaz;
    sat[0].hidden = hgAdim < 2; sat[1].hidden = hgAdim < 3;
    const a = h.querySelector("a"); a.textContent = M().hosA; a.hidden = hgAdim < 3;
    h.querySelector(".kh-x").setAttribute("aria-label", M().kapa);
  }
  function davetYaz(){
    const ev = evEl(); if (!ev) return;
    const d = ev.querySelector(".kis-davet"), dar = innerWidth <= 860;
    if (d) d.textContent = kapiAsama === 0 ? (dar ? M().davetK : M().davet) : kapiAsama === 1 ? (dar ? M().davet2K : M().davet2) : "";
    ev.setAttribute("aria-label", kapiAsama === 3 ? M().evKapa : M().ev);
  }
  function kapiVur(ev){ vur(); sinifBir(ev, "vuruldu", 450); }
  function evTik(e){
    if (e && topModu) return;   // kartopu modunda tıklama = kartopu at (belge dinleyicisi halleder)
    if (e) e.stopPropagation();
    const ev = evEl(); if (!ev) return;
    if (kapiAsama === 0){
      kapiAsama = 1; kapiSira++; sesleriHazirla(); kapiVur(ev); davetYaz();
      zaman(() => { balon(ev, M().kimO); konus("kimO", 1200); }, 700);
      zaman(() => { if (kapiAsama === 1){ kapiAsama = 0; davetYaz(); } }, 20000);   // kimse çalmazsa baştan
    } else if (kapiAsama === 1){
      kapiTemizle(); kapiAsama = 2; kapiVur(ev); davetYaz();
      zaman(() => { balon(ev, M().geldim); konus("geldim", 1300, () => zaman(kapiAc, 350)); }, 700);
    } else if (kapiAsama === 2){
      balon(ev, M().sabir);
    } else kapiKapa();
  }
  function kapiTemizle(){ kapiZ.forEach(clearTimeout); kapiZ = []; }
  function kapiAc(){
    const ev = evEl(); if (!ev || kapiAsama !== 2) return;
    kapiAsama = 3; ev.classList.remove("donuyor"); ev.classList.add("acik"); davetYaz();
    const h = document.querySelector(".kis-hosgel");
    const adim = n => { hgAdim = n; hosgelYaz(); };
    zaman(() => {
      ev.classList.add("selam"); adim(1);
      if (h){ h.hidden = false; requestAnimationFrame(() => h.classList.add("on")); }
      konus("selam", 1800, () => {
        adim(2); konus("gez", 2200, () => {
          adim(3); ev.classList.remove("selam"); konus("yaz", 2200, () => {
            zaman(() => {   // biraz bekler... sonra ocaktaki yemek aklına gelir
              if (h) h.classList.remove("on");
              balon(ev, M().ocak, 2900); konus("ocak", 2400, () => zaman(kapiKapa, 300));
            }, 4500);
          });
        });
      });
    }, 1250);
    zaman(kapiKapa, 45000);   // emniyet
  }
  function kapiKapa(hemen){
    if (kapiAsama === 0) return;
    kapiTemizle(); kapiSira++; clearInterval(agizZ); if (sesNesne) sesNesne.pause();
    const ev = evEl(), h = document.querySelector(".kis-hosgel");
    if (h){ h.classList.remove("on"); setTimeout(() => { if (!h.classList.contains("on")) h.hidden = true; }, 250); }
    const disarida = kapiAsama === 3; kapiAsama = 0; davetYaz();
    if (!ev) return;
    ev.classList.remove("agiz", "selam");
    if (hemen || !disarida){ ev.classList.remove("acik", "donuyor"); return; }
    ev.classList.add("donuyor");
    setTimeout(() => { if (kapiAsama === 0) ev.classList.remove("acik", "donuyor"); }, 850);
  }
  function kediGoster(){   // kartopu kulübeye çarpınca camda kedi belirir
    const ev = evEl(); if (!ev) return;
    sinifBir(ev, "kedili", 2600); sinifBir(ev, "tuttu", 1600);
    balon(ev, M().miyav[Math.floor(Math.random() * M().miyav.length)]);
  }
  function atesTik(e){
    if (e && topModu) return;
    if (e) e.stopPropagation();
    const at = document.querySelector(".kis-ates"); if (!at) return;
    if (at.classList.contains("sondu")) return;
    sinifBir(at, "harla", 1100); kivilcimSac(at, 16); balon(at, M().citir);
  }
  function atesSondur(at){
    sinifBir(at, "sondu", 1500); balon(at, M().tsss);
  }

  // ---------- Kartopu modu: ağaca tıkla → nereye tıklarsan oraya kartopu ----------
  const en = () => root.lang === "en";
  const METIN = {
    tr: { agac: "Yılbaşı ağacı: kartopu savaşını başlat", agacKapa: "Yılbaşı ağacı: kartopu savaşını bitir", ipucu: "Tıkla!", mod: "❄ Kartopu modu: bir yere tıkla, fırlat!", isabet: n => `⛄ ${n} isabet`, kapa: "Kapat",
          ay: ["Ay!", "Hey!", "Bir daha!", "Iskaladın... şaka!", "Brrr!", "Bu kaçıncı?!"], selam: "Selam! Ağaca tıkla, kartopu savaşı yapalım ☃",
          miyav: ["Miyav!", "Mrr... sıcacık burası", "Miyav? 🐾"], citir: "Çıtır çıtır 🔥", tsss: "Tsss! Ateşi söndürme!", ev: "Kütük ev: kapıyı çal", evKapa: "Kapıyı kapat", ates: "Kamp ateşi",
          davet: "🚪 Kapıyı çal", davetK: "🚪 Çal!", davet2: "🚪 Bir daha çal", davet2K: "🚪 Tekrar!",
          kimO: "Kim o?", geldim: "Geldim, geldim!", sabir: "Geliyorum be, sabret! 😅",
          hosB: "O kanki, hoş geldin! 👋", hosGez: "Şöyle siteyi bir gez, bak.", hosYaz: "Bir şey olursa geri bildirim kısmından yazarsın.", ocak: "Benim ocakta yemeğim var, ben kaçtım! 🍲", hosA: "✍️ Geri bildirim yaz",
          topAy: ["Ev sahibine kartopu atılır mı kanki?!", "Hey! Misafirliğe böyle mi gelinir? 😤", "Brr! Kapıyı kapatıyorum ha!"] },
    en: { agac: "Christmas tree: start a snowball fight", agacKapa: "Christmas tree: stop the snowball fight", ipucu: "Click!", mod: "❄ Snowball mode: click anywhere to throw!", isabet: n => `⛄ ${n} hits`, kapa: "Close",
          ay: ["Ouch!", "Hey!", "Again!", "Missed... kidding!", "Brrr!", "Not again?!"], selam: "Hi! Click the tree for a snowball fight ☃",
          miyav: ["Meow!", "Purr... so cozy in here", "Meow? 🐾"], citir: "Crackle crackle 🔥", tsss: "Tsss! Don't put out the fire!", ev: "Log cabin: knock on the door", evKapa: "Close the door", ates: "Campfire",
          davet: "🚪 Knock on the door", davetK: "🚪 Knock!", davet2: "🚪 Knock again", davet2K: "🚪 Again!",
          kimO: "Who's there?", geldim: "Coming, coming!", sabir: "I'm coming, hold on! 😅",
          hosB: "Hey buddy, welcome! 👋", hosGez: "Have a look around the site.", hosYaz: "If you need anything, just write it in the feedback section.", ocak: "I've got food on the stove, gotta run! 🍲", hosA: "✍️ Write feedback",
          topAy: ["Snowballing the host, buddy?!", "Hey! Is that how guests say hi? 😤", "Brr! I'm closing the door!"] }
  };
  const M = () => METIN[en() ? "en" : "tr"];
  let topModu = false, isabet = 0, pill = null;
  function agacEtiket(){
    const b = document.querySelector(".kis-agac"); if (!b) return;
    b.setAttribute("aria-label", topModu ? M().agacKapa : M().agac); b.setAttribute("aria-pressed", String(topModu));
    const ip = b.querySelector(".kis-agac-ipucu"); if (ip) ip.textContent = M().ipucu;
    const ev = document.querySelector(".kis-evcik"), at = document.querySelector(".kis-ates");
    if (ev){ davetYaz(); hosgelYaz(); } if (at) at.setAttribute("aria-label", M().ates);
    if (pill){ pill.querySelector(".km-tx").textContent = M().mod; pill.querySelector(".km-x").setAttribute("aria-label", M().kapa); pillSayac(); }
  }
  function pillSayac(){ if (pill) pill.querySelector(".km-say").textContent = isabet ? M().isabet(isabet) : ""; }
  function modAyarla(on){
    topModu = on; root.classList.toggle("kis-top-modu", on);
    if (on && !pill){
      pill = document.createElement("div"); pill.className = "kis-mod"; pill.setAttribute("role", "status");
      pill.innerHTML = '<span class="km-tx"></span><b class="km-say"></b><button type="button" class="km-x">✕</button>';
      document.body.appendChild(pill); pill.querySelector(".km-x").addEventListener("click", e => { e.stopPropagation(); modAyarla(false); });
    }
    if (pill) pill.hidden = !on;
    agacEtiket();
  }
  function agacTik(e){
    e.stopPropagation();
    const b = e.currentTarget;
    b.classList.remove("sallan"); void b.offsetWidth; b.classList.add("sallan");
    try { localStorage.setItem("kis_agac", "1"); } catch (x) {}
    b.classList.add("gordu");
    if (!azHareket.matches) kar.sac(b);
    modAyarla(!topModu);
  }
  function lekeBirak(x, y){
    const l = document.createElement("i"); l.className = "kis-leke"; l.setAttribute("aria-hidden", "true");
    l.style.left = (x + scrollX) + "px"; l.style.top = (y + scrollY) + "px"; l.style.setProperty("--a", Math.round(r(0, 360)) + "deg");
    l.innerHTML = '<svg viewBox="-30 -30 60 60"><path d="M0 -14 Q6 -20 9 -12 Q18 -14 15 -5 Q24 0 15 5 Q19 14 9 12 Q6 21 0 14 Q-7 20 -9 12 Q-19 14 -15 5 Q-23 0 -15 -5 Q-18 -15 -9 -12 Q-6 -21 0 -14Z" fill="#f2f9ff"/><circle cx="-20" cy="-8" r="3" fill="#f2f9ff"/><circle cx="21" cy="10" r="2.4" fill="#f2f9ff"/><circle cx="6" cy="-23" r="2" fill="#f2f9ff"/><circle cx="-4" cy="-4" r="6" fill="#fff"/></svg>';
    document.body.appendChild(l); setTimeout(() => l.remove(), 2700);
  }
  function adamSendele(adam){   // sendeleme bitince eski hafif sallanmaya döner
    adam.classList.remove("vurdu"); void adam.offsetWidth; adam.classList.add("vurdu");
    clearTimeout(adam._vz); adam._vz = setTimeout(() => adam.classList.remove("vurdu"), 750);
  }
  function adamVur(adam){
    adamSendele(adam);
    isabet++; pillSayac(); adamKonus(adam, M().ay[Math.floor(Math.random() * M().ay.length)]);
  }
  let balZaman = 0;
  function adamKonus(adam, metin){
    let bal = adam.parentNode.querySelector(".kis-adam-bal");
    if (!bal){ bal = document.createElement("span"); bal.className = "kis-adam-bal"; bal.setAttribute("aria-live", "polite"); adam.parentNode.appendChild(bal); }
    bal.textContent = metin; bal.classList.remove("on"); void bal.offsetWidth; bal.classList.add("on");
    clearTimeout(balZaman); balZaman = setTimeout(() => bal.classList.remove("on"), 1800);
  }
  const icinde = (el, x, y) => { if (!el) return false; const b = el.getBoundingClientRect(); return x >= b.left && x <= b.right && y >= b.top && y <= b.bottom; };
  function vardi(x, y){
    const adam = document.querySelector(".kis-adam"), agac = document.querySelector(".kis-agac");
    if (icinde(adam, x, y)) return adamVur(adam);
    if (icinde(agac, x, y)){ agac.classList.remove("sallan"); void agac.offsetWidth; agac.classList.add("sallan"); return; }
    const at = document.querySelector(".kis-ates"), ev = document.querySelector(".kis-evcik");
    if (icinde(at, x, y)) return atesSondur(at);
    if (icinde(ev, x, y)){ kar.sac(ev); return kapiAsama === 3 ? balon(ev, M().topAy[Math.floor(Math.random() * M().topAy.length)]) : kediGoster(); }
    lekeBirak(x, y);
    const el = document.elementFromPoint(x, y), kart = el && el.closest && el.closest(SACILAN_SEC);
    if (kart){ sonSacma.delete(kart); sacmaDene(kart); }
  }
  document.addEventListener("click", e => {
    if (!topModu || !root.classList.contains("kis")) return;
    const hedefSahne = e.target.closest(".kis-ates,.kis-evcik");   // ateş ve ev kartopu hedefi
    if (!hedefSahne && e.target.closest("a,button,input,textarea,select,label,iframe,summary,[role=button],.kis-mod")) return;   // tıklanabilir şeyler normal çalışsın
    kar.top(e.clientX, e.clientY, vardi);
  });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && topModu) modAyarla(false); });
  // kardan adama doğrudan tıklayınca selam verir
  document.addEventListener("click", e => {
    const adam = e.target.closest && e.target.closest(".kis-adam"); if (!adam || topModu) return;
    adamSendele(adam); adamKonus(adam, M().selam);
  });

  // ---------- Aç / kapa ----------
  const tema = document.querySelector('meta[name="theme-color"]'), temaEski = tema && tema.content;
  function etiket(){
    const acik = root.classList.contains("kis"), en = root.lang === "en";
    const t = en ? (acik ? "Turn off winter theme" : "Turn on winter theme") : (acik ? "Kış temasını kapat" : "Kış temasını aç");
    btnler.forEach(b => { b.setAttribute("aria-label", t); b.title = t; b.setAttribute("aria-pressed", String(acik)); });
  }
  function ayarla(acik, kaydet){
    root.classList.toggle("kis", acik);
    if (kaydet){ try { localStorage.setItem(ANAHTAR, acik ? "1" : "0"); } catch (e) {} }
    if (tema) tema.content = acik ? "#2a1a10" : temaEski;
    if (acik){ susleriKur(); kar.basla(); } else { kar.dur(); if (topModu) modAyarla(false); kapiKapa(true); }
    etiket();
  }
  btnler.forEach(b => b.addEventListener("click", () => ayarla(!root.classList.contains("kis"), true)));
  document.addEventListener("dil", () => { etiket(); agacEtiket(); });
  addEventListener("resize", davetYaz, { passive: true });   // dar ekranda kısa davet yazısı
  if (azHareket.addEventListener) azHareket.addEventListener("change", () => { if (root.classList.contains("kis")) ayarla(true, false); });
  ayarla(kayitli(), false);
})();
