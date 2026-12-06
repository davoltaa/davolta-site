/* Kendi challenge'ını oluştur: rastgele özel zorluk + ekipman kısıtı + takım kuralları. Paylaşılabilir bağlantı. */
(function () {
  const PH = window.PH, kap = document.getElementById("chOlustur"); if (!kap) return;
  const esc = PH.esc;

  // Her ayar: değerler kolaydan zora sıralı.
  const AYAR = [
    ["bas", "初期正気度", ["100%", "75%", "50%", "25%", "0%"]],
    ["kayip", "正気度減少の速さ", ["50%", "100%", "150%", "200%"]],
    ["ilac", "薬で回復する正気度", ["50%", "40%", "30%", "20%", "10%", "0%"]],
    ["kosma", "ダッシュ", ["無制限", "オン", "オフ"]],
    ["oyuncu", "プレイヤーの速さ", ["125%", "100%", "75%", "50%"]],
    ["fener", "懐中電灯", ["オン", "オン", "オフ"]],
    ["kanit", "表示される証拠", ["3", "2", "1", "0"]],
    ["hhiz", "ゴーストの速さ", ["75%", "100%", "125%", "150%"]],
    ["dolasma", "ゴーストの徘徊", ["低い", "中級", "高い"]],
    ["oda", "お気に入り部屋の変更", ["なし", "低い", "中級", "高い"]],
    ["etk", "インタラクトの量", ["高い", "中級", "低い"]],
    ["olay", "イベント頻度", ["高い", "中級", "低い"]],
    ["grace", "ハント開始時の猶予", ["5秒", "4秒", "3秒", "2秒", "1秒", "0秒"]],
    ["avsure", "ハント時間", ["低い", "中級", "高い"]],
    ["olum", "死亡でハント延長", ["オフ", "少ない", "中級", "多い"]],
    ["iz", "指紋が残る確率", ["100%", "75%", "50%", "25%"]],
    ["hazirlik", "準備時間", ["300秒", "240秒", "180秒", "120秒", "60秒", "30秒", "0秒"]],
    ["hava", "天気", ["晴れ", "日の出", "風", "小雨", "霧", "豪雨", "雪"]],
    ["sakla", "隠れ場所", ["多い", "中級", "少ない", "なし"]],
    ["monitor", "正気度モニター", ["オン", "オフ"]],
    ["aktivite", "アクティビティモニター", ["オン", "オフ"]],
    ["sigorta", "開始時のブレーカー", ["オン", "オフ", "故障"]],
    ["lanet", "呪物の数", ["0", "1", "2", "3", "5", "7"]],
  ];
  const KURAL = [
    "トラックで待つ人はなし。全員が中に入る。", "ゴースト部屋に入れるのは同時に1人だけ。", "ハント中のロッカー禁止。逃げるだけで生き残ること。",
    "照明スイッチに触るのは禁止。", "骨を見つけるまで帰れない。", "オプション目標を3つ終えるまで帰れない。", "推理する前に写真を最低3枚撮る。",
    "無線禁止。近距離ボイスのみ。", "死んだプレイヤーはトラックからヒントを出せない。", "ハントのたびに浄化香を1つ焚くこと。",
    "ゴースト判別ツールの使用禁止。証拠は記憶で見つける。", "アイテムを置いた人はもう拾えない。", "ドアを開けっぱなしにした人は次のハントでおとり役：ロッカー禁止。",
    "玄関から出られるのは準備時間が終わってから。", "呪物を見つけたら必ず1回使う。",
  ];
  const AD1 = ["静かな", "暗い", "盲目の", "凍てつく", "呪われた", "霧の", "血まみれの", "疲れた", "最後の", "忘れられた", "ささやく", "失われた"];
  const AD2 = ["夜", "ハント", "契約", "見張り", "疾走", "キャンドル", "ロッカー", "夜勤", "儀式", "廊下", "悲鳴", "客人"];
  const SEVIYE = [["kolay", "ウォームアップ", [0, 0.4], 14, 1], ["orta", "緊迫", [0.2, 0.65], 10, 2], ["zor", "悪夢級", [0.45, 0.9], 7, 3], ["cilgin", "インサニティ", [0.7, 1], 4, 4]];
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
    return `👻 Davolta Challenge: ${S.ad}\nマップ： ${m.ad}\n` + AYAR.map(([id, ad]) => `${ad}: ${S.d[id]}`).join("\n") +
      (S.ekipKisit ? `\n装備（ティア ${S.tier}): ${ekipAd.join(", ")}` : "") + (S.kuralVar && S.kural.length ? `\nルール：\n- ${S.kural.join("\n- ")}` : "") + `\n${link()}`;
  }
  function link() {
    const o = { t: S.tohum, s: S.sv, a: S.ad, h: S.hr, d: S.d, e: S.ekipKisit ? S.ekip : 0, r: S.tier, k: S.kuralVar ? S.kural : 0 };
    return `${location.origin}/ja/phasmophobia/challenges.html#ozel=${encodeURIComponent(btoa(unescape(encodeURIComponent(JSON.stringify(o)))))}`;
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
    <div class="secim" role="group" aria-label="難易度" id="choSv">${SEVIYE.map(([id, ad], i) => `<button type="button" data-sv="${i}">${ad}</button>`).join("")}</div>
    <label class="cho-sec">マップ <select id="choHarita"><option value="">ランダム</option>${PH.haritalar.map((m) => `<option value="${m.id}">${esc(m.ad)}</option>`).join("")}</select></label>
    <label class="cho-onay"><input type="checkbox" id="choEkip" checked> 装備制限</label>
    <label class="cho-onay"><input type="checkbox" id="choKural" checked> チームルール</label>
    <button type="button" class="dugme ana" id="choUret">🎲 チャレンジを作る</button>
  </div>
  <div id="choKart" class="cho-kart" aria-live="polite"></div>`;

  function ciz() {
    const m = harita();
    document.querySelectorAll("#choSv button").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.sv === S.sv));
    const ekipAd = S.ekip.map((id) => EKIP.find((e) => e.id === id));
    const bolum = (baslik, ic) => `<div class="cho-bolum"><h4>${baslik}</h4>${ic}</div>`;
    document.getElementById("choKart").innerHTML = `
      <div class="cho-baslik"><div><span class="etiket mor">${esc(SEVIYE[S.sv][1])}</span><h3>${esc(S.ad)} <button type="button" class="ib" data-yeni="ad" title="名前を変える" aria-label="名前を変える">↻</button></h3></div>
        <div class="cho-harita"><img src="/phasmophobia/img/harita/${m.id}.webp" alt="" width="160" height="90"><span><b>${esc(m.ad)}</b><br><span class="not">${PH.haritaBoyut[m.boyut].ad} harita</span></span><button type="button" class="ib" data-yeni="harita" title="マップを変える" aria-label="マップを変える">↻</button></div></div>
      ${bolum("カスタム難易度の設定 <span class='not'>（ロビーでカスタム難易度を選び、この値を入力）</span>", `<dl class="cho-ayar">${AYAR.map(([id, ad]) => `<div><dt>${ad}</dt><dd><b>${esc(S.d[id])}</b><button type="button" class="ib" data-yeni="${id}" title="この設定を変える" aria-label="変更： ${ad}">↻</button></dd></div>`).join("")}</dl>`)}
      ${S.ekipKisit ? bolum(`持ち込める装備 <span class='not'>（すべてティア ${S.tier}。トラックから他の物は持ち出さない）</span>`, `<div class="cho-ekip">${ekipAd.map((e) => `<a class="etiket" href="/ja/phasmophobia/equipment.html#${e.id}">${esc(e.ad)}</a>`).join("")}</div>`) : ""}
      ${S.kuralVar && S.kural.length ? bolum(`チームルール <button type="button" class="ib" data-yeni="kural" title="ルールを変える" aria-label="ルールを変える">↻</button>`, `<ol class="liste">${S.kural.map((k) => `<li>${esc(k)}</li>`).join("")}</ol>`) : ""}
      <div class="cho-alt"><button type="button" class="dugme" id="choKopyala">テキストをコピー</button><button type="button" class="dugme" id="choPaylas">リンクを共有</button><span class="not">成功条件：ゴーストを当て、最低1人が生還する。</span></div>`;
  }

  document.getElementById("choSv").addEventListener("click", (e) => { const b = e.target.closest("[data-sv]"); if (!b) return; S.sv = +b.dataset.sv; uret((Math.random() * 2 ** 31) >>> 0); ciz(); });
  document.getElementById("choHarita").addEventListener("change", (e) => { S.harita = e.target.value; if (S.harita) S.hr = S.harita; ciz(); });
  document.getElementById("choEkip").addEventListener("change", (e) => { S.ekipKisit = e.target.checked; ciz(); });
  document.getElementById("choKural").addEventListener("change", (e) => { S.kuralVar = e.target.checked; if (S.kuralVar && !S.kural.length) S.kural = karistir(rng(Date.now()), KURAL).slice(0, S.sv + 1); ciz(); });
  document.getElementById("choUret").addEventListener("click", () => { uret((Math.random() * 2 ** 31) >>> 0); ciz(); const k = document.getElementById("choKart"); k.classList.remove("yeni"); void k.offsetWidth; k.classList.add("yeni"); });
  kap.addEventListener("click", async (e) => {
    const y = e.target.closest("[data-yeni]"); if (y) { yeniden(y.dataset.yeni); return; }
    if (e.target.id === "choKopyala") { try { await navigator.clipboard.writeText(metin()); PH.tost("チャレンジをコピーした"); } catch (x) {} }
    if (e.target.id === "choPaylas") { const u = link(); try { if (navigator.share && matchMedia("(pointer: coarse)").matches) await navigator.share({ title: `Davolta Challenge: ${S.ad}`, url: u }); else { await navigator.clipboard.writeText(u); PH.tost("リンクをコピーした"); } } catch (x) {} }
  });

  if (linktenOku()) {
    document.getElementById("choEkip").checked = S.ekipKisit; document.getElementById("choKural").checked = S.kuralVar;
    ciz(); setTimeout(() => document.getElementById("olustur").scrollIntoView({ behavior: PH.az ? "auto" : "smooth" }), 300);
  } else { uret((Math.random() * 2 ** 31) >>> 0); ciz(); }
})();
