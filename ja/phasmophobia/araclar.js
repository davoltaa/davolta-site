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
    { id: "tutsu", ad: "浄化香", alt: "焚いた瞬間にスタート。再びハントできるタイミングを示す。", sure: 180, yukari: true, tus: "t",
      isaret: [[60, "デーモン (Demon)"], [90, "その他"], [180, "スピリット (Spirit)"]] },
    { id: "bekleme", ad: "ハントのクールダウン", alt: "ハント終了時にスタート：この間は次のハントが来ない。", sure: 25, tus: "b", isaret: [[20, "デーモン準備完了"]] },
    { id: "av", ad: "ハント時間", alt: "ハント開始時にスタート（猶予は含まない）。", sure: 50, tus: "a", av: true },
    { id: "hazirlik", ad: "準備時間", alt: "玄関のドアが開いたらスタート。この間はハントがない。", sure: 300, secenek: [[300, "5分（アマチュア）"], [120, "2分（中級）"]] },
  ];
  document.querySelectorAll("[data-zamanlayicilar]").forEach((kap) => {
    kap.innerHTML = TANIM.map((z) => `<div class="zm" data-z="${z.id}">
      <h3>${PH.ikon("saat")} ${z.ad}</h3><p class="alt">${z.alt}</p>
      ${z.av ? `<div class="secim" style="margin-bottom:8px"><select data-boyut aria-label="マップの大きさ" style="background:var(--zemin2);border:1px solid var(--cizgi2);border-radius:7px;padding:4px 6px"><option value="kucuk">小</option><option value="orta" selected>中級</option><option value="buyuk">大</option></select><select data-uzun aria-label="ハントの長さ" style="background:var(--zemin2);border:1px solid var(--cizgi2);border-radius:7px;padding:4px 6px"><option value="0">短（アマチュア）</option><option value="1">中級</option><option value="2" selected>長（プロ以上）</option></select></div>` : ""}
      ${z.secenek ? `<div class="secim" style="margin-bottom:8px">${z.secenek.map(([s, a], i) => `<button type="button" data-sec="${s}" aria-pressed="${i === 0}">${a}</button>`).join("")}</div>` : ""}
      <div class="sure" aria-live="off">${fmt(z.yukari ? 0 : z.sure)}</div>
      <div class="cubuk"><i></i>${(z.isaret || []).map(([s]) => `<u style="left:${(s / z.sure) * 100}%"></u>`).join("")}</div>
      ${z.isaret ? `<div class="isaretler">${z.isaret.map(([s, a]) => `<span data-is="${s}">${s} 秒 · ${a}</span>`).join("")}</div>` : ""}
      <div class="dgm"><button type="button" class="dugme ana kucuk" data-basla>スタート${z.tus ? ` <kbd style="opacity:.6">${z.tus.toUpperCase()}</kbd>` : ""}</button><button type="button" class="dugme kucuk" data-sifir>リセット</button></div>
    </div>`).join("") + `<div class="zm"><h3>音</h3><p class="alt">時間切れとマーカーで短いビープ音。</p><button type="button" class="dugme kucuk" data-sessiz>${sessiz ? "🔇 ミュート" : "🔊 オン"}</button></div>`;
    kap.querySelector("[data-sessiz]").addEventListener("click", (e) => { sessiz = !sessiz; e.currentTarget.textContent = sessiz ? "🔇 ミュート" : "🔊 オン"; try { localStorage.setItem("ph_sessiz", sessiz ? "1" : "0"); } catch (x) {} });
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
        if (gecen >= sure) { calis = false; el.classList.remove("calisiyor"); el.classList.add("bitti"); dugme.firstChild.textContent = "やり直す "; bip(990, 300); return; }
        raf = requestAnimationFrame(adim);
      }
      function basla() { cancelAnimationFrame(raf); bas = performance.now(); son = -1; calis = true; el.classList.add("calisiyor"); el.classList.remove("bitti"); dugme.firstChild.textContent = "やり直す "; raf = requestAnimationFrame(adim); }
      function sifirla() { cancelAnimationFrame(raf); calis = false; el.classList.remove("calisiyor", "bitti"); dugme.firstChild.textContent = "スタート "; ciz(0); }
      dugme.addEventListener("click", basla);
      $("[data-sifir]", el).addEventListener("click", sifirla);
      if (z.tus) document.addEventListener("keydown", (e) => { if (e.key.toLowerCase() === z.tus && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) && !e.ctrlKey && !e.metaKey && !e.altKey) basla(); });
      ciz(0);
    });
  });

  /* ---------- Ayak sesi hız ölçer ---------- */
  // Ayak sesi BPM → m/s:  hız = BPM / (60 + 0.075 × BPM)
  const HIZLAR = [
    ["普通のゴースト", [1.7]], ["普通（視認時、最高速度）", [2.8]], ["レヴナント (Revenant)", [1, 3]], ["ジン (Jinn)", [2.5]], ["雷獣 (Raiju)", [2.5]],
    ["ハントゥ (Hantu)", [1.4, 1.75, 2.1, 2.3, 2.4, 2.5, 2.7]], ["モーロイ (Moroi)", [1.5, 1.58, 1.66, 1.75, 1.83, 1.92, 2, 2.08, 2.16, 2.25]],
    ["デオヘン (Deogen)", [0.4, 0.6, 1.2, 2.4, 3]], ["セーイ (Thaye)", [2.75, 2.575, 2.4, 2.225, 2.05, 1.875, 1.7, 1.525, 1.35, 1.175, 1]],
    ["ツインズ (The Twins)", [1.5, 1.9]], ["アスワング（開始時）", [1.53]], ["ガルル (Gallu)", [1.36, 1.7, 1.955]], ["オバンボ (Obambo)", [1.445, 1.955]],
    ["ダヤン (Dayan)", [1.2, 1.7, 2.25]], ["ディルデガスト (Deildegast)", [3, 2.5, 2, 1.5, 1, 0.4]], ["コルモス（音を追うとき）", [2.2]],
  ];
  document.querySelectorAll("[data-bpm]").forEach((kap) => {
    const isaret = [0.5, 1, 1.5, 1.7, 2, 2.5, 3, 3.5];
    const MIN = 0.3, MAX = 3.8, yuzde = (v) => ((v - MIN) / (MAX - MIN)) * 100;
    kap.innerHTML = `<div class="bpm">
      <button type="button" class="bpm-tus" data-tus><span><b>足音に合わせてタップ</b><small>足音ごとにクリックかFキー</small></span></button>
      <div>
        <div class="bpm-sonuc" data-ms>—<small>m/s</small></div>
        <p class="not" data-bpmyazi>最低4回のタップが必要。3秒止まるとやり直し。</p>
        <div class="hiz-cetvel" aria-hidden="true"><i data-ok style="left:${yuzde(1.7)}%"></i>${isaret.map((v) => `<span style="left:${yuzde(v)}%">${v}</span>`).join("")}</div>
        <div class="secim" style="margin-top:12px" data-carpan><span class="not" style="align-self:center">ゴーストの速度設定：</span>${[50, 75, 100, 125, 150].map((p) => `<button type="button" data-p="${p}" aria-pressed="${p === 100}">%${p}</button>`).join("")}</div>
        <p style="margin:12px 0 0" data-eslesme class="not">測定すると、その速度に合うゴーストがここに表示される。</p>
      </div>
    </div>`;
    let vurus = [], carpan = 1, zam = 0;
    const tus = $("[data-tus]", kap), msEl = $("[data-ms]", kap), yaz = $("[data-bpmyazi]", kap), ok = $("[data-ok]", kap), esl = $("[data-eslesme]", kap);
    function hesapla() {
      if (vurus.length < 4) { yaz.textContent = `${vurus.length} タップ…（最低4回）`; return; }
      const son = vurus.slice(-10); const ara = (son[son.length - 1] - son[0]) / (son.length - 1);
      const bpm = 60000 / ara; let ms = bpm / (60 + 0.075 * bpm); ms = ms / carpan;
      msEl.innerHTML = `${ms.toFixed(2)}<small>m/s</small>`;
      yaz.textContent = `${Math.round(bpm)} BPM · タップ： ${son.length}`;
      ok.style.left = Math.max(0, Math.min(100, yuzde(ms))) + "%";
      const uyan = HIZLAR.filter(([, v]) => v.some((x) => Math.abs(x - ms) <= 0.18)).map(([a]) => a);
      esl.innerHTML = uyan.length ? `<b style="color:var(--yazi)">この速度に合う：</b> ${uyan.map(PH.esc).join(", ")}` : "この速度にぴったり合うゴーストはいない。もう一度測ろう。";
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
      $("#ahCikti").innerHTML = `${(hiz * 60).toFixed(1)}<small> % / 分</small><br><small>50%まで： ${t50 ? fmt(t50) : "すでに下回っている"} · 0%まで： ${fmt(t0)} （分:秒）</small>`;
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
      $("#kzCikti").innerHTML = `${top.toLocaleString("ja-JP")}$<small> · ${top.toLocaleString("ja-JP")} XP</small>`;
    };
    kz.querySelectorAll("select,input").forEach((x) => x.addEventListener("input", hesap)); hesap();
  }
})();
