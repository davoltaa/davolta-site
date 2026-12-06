/* Kendi challenge'ını oluştur: rastgele özel zorluk + ekipman kısıtı + takım kuralları. Paylaşılabilir bağlantı. */
(function () {
  const PH = window.PH, kap = document.getElementById("chOlustur"); if (!kap) return;
  const esc = PH.esc;

  // Her ayar: değerler kolaydan zora sıralı.
  const AYAR = [
    ["bas", "Начальный рассудок", ["100 %", "75 %", "50 %", "25 %", "0 %"]],
    ["kayip", "Скорость потери рассудка", ["50 %", "100 %", "150 %", "200 %"]],
    ["ilac", "Рассудок от успокоительного", ["50 %", "40 %", "30 %", "20 %", "10 %", "0 %"]],
    ["kosma", "Бег", ["Бесконечно", "Включён", "Выключен"]],
    ["oyuncu", "Скорость игрока", ["125 %", "100 %", "75 %", "50 %"]],
    ["fener", "Фонарики", ["Включён", "Включён", "Выключен"]],
    ["kanit", "Показываемые улики", ["3", "2", "1", "0"]],
    ["hhiz", "Скорость призрака", ["75 %", "100 %", "125 %", "150 %"]],
    ["dolasma", "Блуждание призрака", ["Низкая", "Средний", "Высокая"]],
    ["oda", "Смена любимой комнаты", ["Нет", "Низкая", "Средний", "Высокая"]],
    ["etk", "Количество взаимодействий", ["Высокая", "Средний", "Низкая"]],
    ["olay", "Частота событий", ["Высокая", "Средний", "Низкая"]],
    ["grace", "Фора в начале охоты", ["5 с", "4 с", "3 с", "2 с", "1 с", "0 с"]],
    ["avsure", "Длительность охоты", ["Низкая", "Средний", "Высокая"]],
    ["olum", "Смерть продлевает охоту", ["Выключен", "Мало", "Средний", "Много"]],
    ["iz", "Шанс отпечатков", ["100 %", "75 %", "50 %", "25 %"]],
    ["hazirlik", "Время подготовки", ["300 с", "240 с", "180 с", "120 с", "60 с", "30 с", "0 с"]],
    ["hava", "Погода", ["Ясно", "Рассвет", "Ветер", "Слабый дождь", "Туман", "Сильный дождь", "Снег"]],
    ["sakla", "Укрытия", ["Много", "Средний", "Мало", "Нет"]],
    ["monitor", "Монитор рассудка", ["Включён", "Выключен"]],
    ["aktivite", "Монитор активности", ["Включён", "Выключен"]],
    ["sigorta", "Щиток в начале", ["Включён", "Выключен", "Сломан"]],
    ["lanet", "Число проклятых предметов", ["0", "1", "2", "3", "5", "7"]],
  ];
  const KURAL = [
    "В фургоне никто не ждёт; все идут внутрь.", "В комнате призрака одновременно только 1 человек.", "Прятаться в шкафчиках на охоте нельзя; спасайтесь только бегством.",
    "Трогать выключатели нельзя.", "Не уходить, пока не найдена кость.", "Не уходить, пока не выполнены все 3 доп. задачи.", "Сделайте минимум 3 фото, прежде чем угадывать.",
    "Рация запрещена; только голос рядом.", "Погибшие игроки не могут подсказывать из фургона.", "После каждой охоты обязательно зажечь 1 благовоние.",
    "Определитель призраков запрещён; ищите улики по памяти.", "Кто положил предмет, не может поднять его снова.", "Кто оставил дверь открытой, на следующей охоте — приманка: шкафчики ему нельзя.",
    "Выходить через входную дверь можно только после подготовки.", "Если найден проклятый предмет, его нужно использовать один раз.",
  ];
  const AD1 = ["Тишина ·", "Тьма ·", "Слепота ·", "Мороз ·", "Проклятие ·", "Туман ·", "Кровь ·", "Усталость ·", "Финал ·", "Забвение ·", "Шёпот ·", "Потеря ·"];
  const AD2 = ["Ночь", "Охота", "Контракт", "Дозор", "Забег", "Свеча", "Шкафчик", "Смена", "Ритуал", "Коридор", "Крик", "Гость"];
  const SEVIYE = [["kolay", "Разминка", [0, 0.4], 14, 1], ["orta", "Напряжённо", [0.2, 0.65], 10, 2], ["zor", "Кошмарно", [0.45, 0.9], 7, 3], ["cilgin", "Безумие", [0.7, 1], 4, 4]];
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
    return `👻 Davolta Challenge: ${S.ad}\nКарта: ${m.ad}\n` + AYAR.map(([id, ad]) => `${ad}: ${S.d[id]}`).join("\n") +
      (S.ekipKisit ? `\nСнаряжение (уровень ${S.tier}): ${ekipAd.join(", ")}` : "") + (S.kuralVar && S.kural.length ? `\nПравила:\n- ${S.kural.join("\n- ")}` : "") + `\n${link()}`;
  }
  function link() {
    const o = { t: S.tohum, s: S.sv, a: S.ad, h: S.hr, d: S.d, e: S.ekipKisit ? S.ekip : 0, r: S.tier, k: S.kuralVar ? S.kural : 0 };
    return `${location.origin}/ru/phasmophobia/challenges.html#ozel=${encodeURIComponent(btoa(unescape(encodeURIComponent(JSON.stringify(o)))))}`;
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
    <div class="secim" role="group" aria-label="Сложность" id="choSv">${SEVIYE.map(([id, ad], i) => `<button type="button" data-sv="${i}">${ad}</button>`).join("")}</div>
    <label class="cho-sec">Карта <select id="choHarita"><option value="">Случайно</option>${PH.haritalar.map((m) => `<option value="${m.id}">${esc(m.ad)}</option>`).join("")}</select></label>
    <label class="cho-onay"><input type="checkbox" id="choEkip" checked> Ограничения снаряжения</label>
    <label class="cho-onay"><input type="checkbox" id="choKural" checked> Правила команды</label>
    <button type="button" class="dugme ana" id="choUret">🎲 Создать испытание</button>
  </div>
  <div id="choKart" class="cho-kart" aria-live="polite"></div>`;

  function ciz() {
    const m = harita();
    document.querySelectorAll("#choSv button").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.sv === S.sv));
    const ekipAd = S.ekip.map((id) => EKIP.find((e) => e.id === id));
    const bolum = (baslik, ic) => `<div class="cho-bolum"><h4>${baslik}</h4>${ic}</div>`;
    document.getElementById("choKart").innerHTML = `
      <div class="cho-baslik"><div><span class="etiket mor">${esc(SEVIYE[S.sv][1])}</span><h3>${esc(S.ad)} <button type="button" class="ib" data-yeni="ad" title="Сменить название" aria-label="Сменить название">↻</button></h3></div>
        <div class="cho-harita"><img src="/phasmophobia/img/harita/${m.id}.webp" alt="" width="160" height="90"><span><b>${esc(m.ad)}</b><br><span class="not">${PH.haritaBoyut[m.boyut].ad} harita</span></span><button type="button" class="ib" data-yeni="harita" title="Сменить карту" aria-label="Сменить карту">↻</button></div></div>
      ${bolum("Пользовательские настройки сложности <span class='not'>(выберите в лобби пользовательскую сложность и введите эти значения)</span>", `<dl class="cho-ayar">${AYAR.map(([id, ad]) => `<div><dt>${ad}</dt><dd><b>${esc(S.d[id])}</b><button type="button" class="ib" data-yeni="${id}" title="Сменить эту настройку" aria-label="Сменить: ${ad}">↻</button></dd></div>`).join("")}</dl>`)}
      ${S.ekipKisit ? bolum(`Снаряжение, которое можно взять <span class='not'>(всё уровня ${S.tier}; больше ничего из фургона не брать)</span>`, `<div class="cho-ekip">${ekipAd.map((e) => `<a class="etiket" href="/ru/phasmophobia/equipment.html#${e.id}">${esc(e.ad)}</a>`).join("")}</div>`) : ""}
      ${S.kuralVar && S.kural.length ? bolum(`Правила команды <button type="button" class="ib" data-yeni="kural" title="Сменить правила" aria-label="Сменить правила">↻</button>`, `<ol class="liste">${S.kural.map((k) => `<li>${esc(k)}</li>`).join("")}</ol>`) : ""}
      <div class="cho-alt"><button type="button" class="dugme" id="choKopyala">Скопировать текст</button><button type="button" class="dugme" id="choPaylas">Поделиться ссылкой</button><span class="not">Успех: угадайте призрака, и хотя бы 1 человек выходит живым.</span></div>`;
  }

  document.getElementById("choSv").addEventListener("click", (e) => { const b = e.target.closest("[data-sv]"); if (!b) return; S.sv = +b.dataset.sv; uret((Math.random() * 2 ** 31) >>> 0); ciz(); });
  document.getElementById("choHarita").addEventListener("change", (e) => { S.harita = e.target.value; if (S.harita) S.hr = S.harita; ciz(); });
  document.getElementById("choEkip").addEventListener("change", (e) => { S.ekipKisit = e.target.checked; ciz(); });
  document.getElementById("choKural").addEventListener("change", (e) => { S.kuralVar = e.target.checked; if (S.kuralVar && !S.kural.length) S.kural = karistir(rng(Date.now()), KURAL).slice(0, S.sv + 1); ciz(); });
  document.getElementById("choUret").addEventListener("click", () => { uret((Math.random() * 2 ** 31) >>> 0); ciz(); const k = document.getElementById("choKart"); k.classList.remove("yeni"); void k.offsetWidth; k.classList.add("yeni"); });
  kap.addEventListener("click", async (e) => {
    const y = e.target.closest("[data-yeni]"); if (y) { yeniden(y.dataset.yeni); return; }
    if (e.target.id === "choKopyala") { try { await navigator.clipboard.writeText(metin()); PH.tost("Испытание скопировано"); } catch (x) {} }
    if (e.target.id === "choPaylas") { const u = link(); try { if (navigator.share && matchMedia("(pointer: coarse)").matches) await navigator.share({ title: `Davolta Challenge: ${S.ad}`, url: u }); else { await navigator.clipboard.writeText(u); PH.tost("Ссылка скопирована"); } } catch (x) {} }
  });

  if (linktenOku()) {
    document.getElementById("choEkip").checked = S.ekipKisit; document.getElementById("choKural").checked = S.kuralVar;
    ciz(); setTimeout(() => document.getElementById("olustur").scrollIntoView({ behavior: PH.az ? "auto" : "smooth" }), 300);
  } else { uret((Math.random() * 2 ** 31) >>> 0); ciz(); }
})();
