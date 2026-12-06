/* Kendi challenge'ını oluştur: rastgele özel zorluk + ekipman kısıtı + takım kuralları. Paylaşılabilir bağlantı. */
(function () {
  const PH = window.PH, kap = document.getElementById("chOlustur"); if (!kap) return;
  const esc = PH.esc;

  // Her ayar: değerler kolaydan zora sıralı.
  const AYAR = [
    ["bas", "시작 정신력", ["100%", "75%", "50%", "25%", "0%"]],
    ["kayip", "정신력 감소 속도", ["50%", "100%", "150%", "200%"]],
    ["ilac", "약으로 회복하는 정신력", ["50%", "40%", "30%", "20%", "10%", "0%"]],
    ["kosma", "달리기", ["무제한", "켜짐", "꺼짐"]],
    ["oyuncu", "플레이어 속도", ["125%", "100%", "75%", "50%"]],
    ["fener", "손전등", ["켜짐", "켜짐", "꺼짐"]],
    ["kanit", "제공되는 증거", ["3", "2", "1", "0"]],
    ["hhiz", "유령 속도", ["75%", "100%", "125%", "150%"]],
    ["dolasma", "유령 배회", ["낮음", "중급", "높음"]],
    ["oda", "선호하는 방 변경", ["없음", "낮음", "중급", "높음"]],
    ["etk", "상호작용 양", ["높음", "중급", "낮음"]],
    ["olay", "이벤트 빈도", ["높음", "중급", "낮음"]],
    ["grace", "사냥 시작 유예", ["5초", "4초", "3초", "2초", "1초", "0초"]],
    ["avsure", "사냥 시간", ["낮음", "중급", "높음"]],
    ["olum", "사망 시 사냥 연장", ["꺼짐", "적음", "중급", "많음"]],
    ["iz", "지문 확률", ["100%", "75%", "50%", "25%"]],
    ["hazirlik", "준비 시간", ["300초", "240초", "180초", "120초", "60초", "30초", "0초"]],
    ["hava", "날씨", ["맑음", "일출", "바람", "약한 비", "안개", "폭우", "눈"]],
    ["sakla", "숨을 곳", ["많음", "중급", "적음", "없음"]],
    ["monitor", "정신력 모니터", ["켜짐", "꺼짐"]],
    ["aktivite", "활동 모니터", ["켜짐", "꺼짐"]],
    ["sigorta", "시작 시 차단기", ["켜짐", "꺼짐", "고장"]],
    ["lanet", "저주받은 물건 수", ["0", "1", "2", "3", "5", "7"]],
  ];
  const KURAL = [
    "트럭에서 기다리는 사람 없음. 모두 안으로 들어갑니다.", "유령 방에는 한 번에 1명만 들어갑니다.", "사냥 중 사물함에 숨기 금지. 도망쳐서만 살아남으세요.",
    "조명 스위치 만지기 금지.", "뼈를 찾기 전에는 나갈 수 없습니다.", "선택 목표 3개를 끝내기 전에는 나갈 수 없습니다.", "추리하기 전에 사진을 최소 3장 찍으세요.",
    "무전기 금지. 근거리 대화만.", "죽은 플레이어는 트럭에서 힌트를 줄 수 없습니다.", "사냥이 끝날 때마다 향을 1개 피워야 합니다.",
    "유령 판별기 사용 금지. 증거는 기억으로 찾으세요.", "장비를 내려놓은 사람은 다시 주울 수 없습니다.", "문을 열어 둔 사람은 다음 사냥의 미끼: 사물함 금지.",
    "현관문으로 나가는 것은 준비 시간이 끝난 뒤에만 가능합니다.", "저주받은 물건을 찾으면 반드시 한 번 사용합니다.",
  ];
  const AD1 = ["고요한", "어두운", "눈먼", "얼어붙은", "저주받은", "안개 낀", "피 묻은", "지친", "마지막", "잊힌", "속삭이는", "길 잃은"];
  const AD2 = ["밤", "사냥", "계약", "경계", "질주", "양초", "사물함", "야간 근무", "의식", "복도", "비명", "손님"];
  const SEVIYE = [["kolay", "몸풀기", [0, 0.4], 14, 1], ["orta", "긴장", [0.2, 0.65], 10, 2], ["zor", "악몽 같은", [0.45, 0.9], 7, 3], ["cilgin", "광기", [0.7, 1], 4, 4]];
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
    return `👻 Davolta Challenge: ${S.ad}\n맵: ${m.ad}\n` + AYAR.map(([id, ad]) => `${ad}: ${S.d[id]}`).join("\n") +
      (S.ekipKisit ? `\n장비 (단계 ${S.tier}): ${ekipAd.join(", ")}` : "") + (S.kuralVar && S.kural.length ? `\n규칙:\n- ${S.kural.join("\n- ")}` : "") + `\n${link()}`;
  }
  function link() {
    const o = { t: S.tohum, s: S.sv, a: S.ad, h: S.hr, d: S.d, e: S.ekipKisit ? S.ekip : 0, r: S.tier, k: S.kuralVar ? S.kural : 0 };
    return `${location.origin}/ko/phasmophobia/challenges.html#ozel=${encodeURIComponent(btoa(unescape(encodeURIComponent(JSON.stringify(o)))))}`;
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
    <div class="secim" role="group" aria-label="난이도" id="choSv">${SEVIYE.map(([id, ad], i) => `<button type="button" data-sv="${i}">${ad}</button>`).join("")}</div>
    <label class="cho-sec">맵 <select id="choHarita"><option value="">무작위</option>${PH.haritalar.map((m) => `<option value="${m.id}">${esc(m.ad)}</option>`).join("")}</select></label>
    <label class="cho-onay"><input type="checkbox" id="choEkip" checked> 장비 제한</label>
    <label class="cho-onay"><input type="checkbox" id="choKural" checked> 팀 규칙</label>
    <button type="button" class="dugme ana" id="choUret">🎲 챌린지 만들기</button>
  </div>
  <div id="choKart" class="cho-kart" aria-live="polite"></div>`;

  function ciz() {
    const m = harita();
    document.querySelectorAll("#choSv button").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.sv === S.sv));
    const ekipAd = S.ekip.map((id) => EKIP.find((e) => e.id === id));
    const bolum = (baslik, ic) => `<div class="cho-bolum"><h4>${baslik}</h4>${ic}</div>`;
    document.getElementById("choKart").innerHTML = `
      <div class="cho-baslik"><div><span class="etiket mor">${esc(SEVIYE[S.sv][1])}</span><h3>${esc(S.ad)} <button type="button" class="ib" data-yeni="ad" title="이름 바꾸기" aria-label="이름 바꾸기">↻</button></h3></div>
        <div class="cho-harita"><img src="/phasmophobia/img/harita/${m.id}.webp" alt="" width="160" height="90"><span><b>${esc(m.ad)}</b><br><span class="not">${PH.haritaBoyut[m.boyut].ad} harita</span></span><button type="button" class="ib" data-yeni="harita" title="맵 바꾸기" aria-label="맵 바꾸기">↻</button></div></div>
      ${bolum("사용자 지정 난이도 설정 <span class='not'>(로비에서 사용자 지정 난이도를 고르고 이 값을 입력하세요)</span>", `<dl class="cho-ayar">${AYAR.map(([id, ad]) => `<div><dt>${ad}</dt><dd><b>${esc(S.d[id])}</b><button type="button" class="ib" data-yeni="${id}" title="이 설정 바꾸기" aria-label="바꾸기: ${ad}">↻</button></dd></div>`).join("")}</dl>`)}
      ${S.ekipKisit ? bolum(`가져갈 수 있는 장비 <span class='not'>(모두 단계 ${S.tier}; 트럭에서 다른 것은 가져가지 않기)</span>`, `<div class="cho-ekip">${ekipAd.map((e) => `<a class="etiket" href="/ko/phasmophobia/equipment.html#${e.id}">${esc(e.ad)}</a>`).join("")}</div>`) : ""}
      ${S.kuralVar && S.kural.length ? bolum(`팀 규칙 <button type="button" class="ib" data-yeni="kural" title="규칙 바꾸기" aria-label="규칙 바꾸기">↻</button>`, `<ol class="liste">${S.kural.map((k) => `<li>${esc(k)}</li>`).join("")}</ol>`) : ""}
      <div class="cho-alt"><button type="button" class="dugme" id="choKopyala">텍스트 복사</button><button type="button" class="dugme" id="choPaylas">링크 공유</button><span class="not">성공: 유령을 맞히고 최소 1명이 살아서 나와야 합니다.</span></div>`;
  }

  document.getElementById("choSv").addEventListener("click", (e) => { const b = e.target.closest("[data-sv]"); if (!b) return; S.sv = +b.dataset.sv; uret((Math.random() * 2 ** 31) >>> 0); ciz(); });
  document.getElementById("choHarita").addEventListener("change", (e) => { S.harita = e.target.value; if (S.harita) S.hr = S.harita; ciz(); });
  document.getElementById("choEkip").addEventListener("change", (e) => { S.ekipKisit = e.target.checked; ciz(); });
  document.getElementById("choKural").addEventListener("change", (e) => { S.kuralVar = e.target.checked; if (S.kuralVar && !S.kural.length) S.kural = karistir(rng(Date.now()), KURAL).slice(0, S.sv + 1); ciz(); });
  document.getElementById("choUret").addEventListener("click", () => { uret((Math.random() * 2 ** 31) >>> 0); ciz(); const k = document.getElementById("choKart"); k.classList.remove("yeni"); void k.offsetWidth; k.classList.add("yeni"); });
  kap.addEventListener("click", async (e) => {
    const y = e.target.closest("[data-yeni]"); if (y) { yeniden(y.dataset.yeni); return; }
    if (e.target.id === "choKopyala") { try { await navigator.clipboard.writeText(metin()); PH.tost("챌린지를 복사했습니다"); } catch (x) {} }
    if (e.target.id === "choPaylas") { const u = link(); try { if (navigator.share && matchMedia("(pointer: coarse)").matches) await navigator.share({ title: `Davolta Challenge: ${S.ad}`, url: u }); else { await navigator.clipboard.writeText(u); PH.tost("링크를 복사했습니다"); } } catch (x) {} }
  });

  if (linktenOku()) {
    document.getElementById("choEkip").checked = S.ekipKisit; document.getElementById("choKural").checked = S.kuralVar;
    ciz(); setTimeout(() => document.getElementById("olustur").scrollIntoView({ behavior: PH.az ? "auto" : "smooth" }), 300);
  } else { uret((Math.random() * 2 ** 31) >>> 0); ciz(); }
})();
