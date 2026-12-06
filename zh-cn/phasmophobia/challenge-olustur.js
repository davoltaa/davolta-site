/* Kendi challenge'ını oluştur: rastgele özel zorluk + ekipman kısıtı + takım kuralları. Paylaşılabilir bağlantı. */
(function () {
  const PH = window.PH, kap = document.getElementById("chOlustur"); if (!kap) return;
  const esc = PH.esc;

  // Her ayar: değerler kolaydan zora sıralı.
  const AYAR = [
    ["bas", "初始理智", ["100%", "75%", "50%", "25%", "0%"]],
    ["kayip", "理智下降速度", ["50%", "100%", "150%", "200%"]],
    ["ilac", "理智药恢复量", ["50%", "40%", "30%", "20%", "10%", "0%"]],
    ["kosma", "冲刺", ["无限", "开", "关"]],
    ["oyuncu", "玩家速度", ["125%", "100%", "75%", "50%"]],
    ["fener", "手电筒", ["开", "开", "关"]],
    ["kanit", "提供的证据", ["3", "2", "1", "0"]],
    ["hhiz", "鬼魂速度", ["75%", "100%", "125%", "150%"]],
    ["dolasma", "鬼魂游荡", ["低", "中级", "高"]],
    ["oda", "最喜欢的房间变化", ["无", "低", "中级", "高"]],
    ["etk", "互动数量", ["高", "中级", "低"]],
    ["olay", "事件频率", ["高", "中级", "低"]],
    ["grace", "猎杀开始缓冲", ["5 秒", "4 秒", "3 秒", "2 秒", "1 秒", "0 秒"]],
    ["avsure", "猎杀时长", ["低", "中级", "高"]],
    ["olum", "死亡延长猎杀", ["关", "少", "中级", "多"]],
    ["iz", "指纹几率", ["100%", "75%", "50%", "25%"]],
    ["hazirlik", "准备时间", ["300 秒", "240 秒", "180 秒", "120 秒", "60 秒", "30 秒", "0 秒"]],
    ["hava", "天气", ["晴朗", "日出", "风", "小雨", "雾气", "大雨", "雪"]],
    ["sakla", "藏身处", ["多", "中级", "少", "无"]],
    ["monitor", "理智监视器", ["开", "关"]],
    ["aktivite", "活动监视器", ["开", "关"]],
    ["sigorta", "开局电闸", ["开", "关", "损坏"]],
    ["lanet", "诅咒物品数量", ["0", "1", "2", "3", "5", "7"]],
  ];
  const KURAL = [
    "没人留在卡车里；所有人都进去。", "鬼魂房间里同一时间只能有 1 个人。", "猎杀时禁止躲进柜子；只能靠逃跑活下来。",
    "禁止碰电灯开关。", "找到骨头之前不能离开。", "完成 3 个可选任务之前不能离开。", "猜之前至少拍 3 张照片。",
    "禁止用对讲机；只能近距离语音。", "死去的玩家不能在卡车里给提示。", "每次猎杀后必须点 1 根熏香。",
    "禁止使用鬼魂识别器；凭记忆找证据。", "谁放下装备，就不能再捡起来。", "谁把门开着，下次猎杀就当诱饵：不能躲柜子。",
    "准备阶段结束后才能从前门出去。", "找到诅咒物品就必须使用一次。",
  ];
  const AD1 = ["寂静的", "黑暗的", "盲目的", "冰冻的", "被诅咒的", "迷雾中的", "血腥的", "疲惫的", "最后的", "被遗忘的", "低语的", "迷失的"];
  const AD2 = ["夜晚", "猎杀", "合同", "守夜", "奔跑", "蜡烛", "柜子", "夜班", "仪式", "走廊", "尖叫", "访客"];
  const SEVIYE = [["kolay", "热身", [0, 0.4], 14, 1], ["orta", "紧张", [0.2, 0.65], 10, 2], ["zor", "噩梦级", [0.45, 0.9], 7, 3], ["cilgin", "疯狂", [0.7, 1], 4, 4]];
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
    return `👻 Davolta Challenge: ${S.ad}\n地图： ${m.ad}\n` + AYAR.map(([id, ad]) => `${ad}: ${S.d[id]}`).join("\n") +
      (S.ekipKisit ? `\n装备（等级 ${S.tier}): ${ekipAd.join(", ")}` : "") + (S.kuralVar && S.kural.length ? `\n规则：\n- ${S.kural.join("\n- ")}` : "") + `\n${link()}`;
  }
  function link() {
    const o = { t: S.tohum, s: S.sv, a: S.ad, h: S.hr, d: S.d, e: S.ekipKisit ? S.ekip : 0, r: S.tier, k: S.kuralVar ? S.kural : 0 };
    return `${location.origin}/zh-cn/phasmophobia/challenges.html#ozel=${encodeURIComponent(btoa(unescape(encodeURIComponent(JSON.stringify(o)))))}`;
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
    <div class="secim" role="group" aria-label="难度" id="choSv">${SEVIYE.map(([id, ad], i) => `<button type="button" data-sv="${i}">${ad}</button>`).join("")}</div>
    <label class="cho-sec">地图 <select id="choHarita"><option value="">随机</option>${PH.haritalar.map((m) => `<option value="${m.id}">${esc(m.ad)}</option>`).join("")}</select></label>
    <label class="cho-onay"><input type="checkbox" id="choEkip" checked> 装备限制</label>
    <label class="cho-onay"><input type="checkbox" id="choKural" checked> 队伍规则</label>
    <button type="button" class="dugme ana" id="choUret">🎲 创建挑战</button>
  </div>
  <div id="choKart" class="cho-kart" aria-live="polite"></div>`;

  function ciz() {
    const m = harita();
    document.querySelectorAll("#choSv button").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.sv === S.sv));
    const ekipAd = S.ekip.map((id) => EKIP.find((e) => e.id === id));
    const bolum = (baslik, ic) => `<div class="cho-bolum"><h4>${baslik}</h4>${ic}</div>`;
    document.getElementById("choKart").innerHTML = `
      <div class="cho-baslik"><div><span class="etiket mor">${esc(SEVIYE[S.sv][1])}</span><h3>${esc(S.ad)} <button type="button" class="ib" data-yeni="ad" title="换名字" aria-label="换名字">↻</button></h3></div>
        <div class="cho-harita"><img src="/phasmophobia/img/harita/${m.id}.webp" alt="" width="160" height="90"><span><b>${esc(m.ad)}</b><br><span class="not">${PH.haritaBoyut[m.boyut].ad} harita</span></span><button type="button" class="ib" data-yeni="harita" title="换地图" aria-label="换地图">↻</button></div></div>
      ${bolum("自定义难度设置 <span class='not'>（在大厅选择自定义难度并输入这些数值）</span>", `<dl class="cho-ayar">${AYAR.map(([id, ad]) => `<div><dt>${ad}</dt><dd><b>${esc(S.d[id])}</b><button type="button" class="ib" data-yeni="${id}" title="更换此设置" aria-label="更换： ${ad}">↻</button></dd></div>`).join("")}</dl>`)}
      ${S.ekipKisit ? bolum(`可以携带的装备 <span class='not'>（全部为等级 ${S.tier}；不要从卡车拿别的东西）</span>`, `<div class="cho-ekip">${ekipAd.map((e) => `<a class="etiket" href="/zh-cn/phasmophobia/equipment.html#${e.id}">${esc(e.ad)}</a>`).join("")}</div>`) : ""}
      ${S.kuralVar && S.kural.length ? bolum(`队伍规则 <button type="button" class="ib" data-yeni="kural" title="更换规则" aria-label="更换规则">↻</button>`, `<ol class="liste">${S.kural.map((k) => `<li>${esc(k)}</li>`).join("")}</ol>`) : ""}
      <div class="cho-alt"><button type="button" class="dugme" id="choKopyala">复制文本</button><button type="button" class="dugme" id="choPaylas">分享链接</button><span class="not">成功：猜对鬼魂，且至少 1 人活着出来。</span></div>`;
  }

  document.getElementById("choSv").addEventListener("click", (e) => { const b = e.target.closest("[data-sv]"); if (!b) return; S.sv = +b.dataset.sv; uret((Math.random() * 2 ** 31) >>> 0); ciz(); });
  document.getElementById("choHarita").addEventListener("change", (e) => { S.harita = e.target.value; if (S.harita) S.hr = S.harita; ciz(); });
  document.getElementById("choEkip").addEventListener("change", (e) => { S.ekipKisit = e.target.checked; ciz(); });
  document.getElementById("choKural").addEventListener("change", (e) => { S.kuralVar = e.target.checked; if (S.kuralVar && !S.kural.length) S.kural = karistir(rng(Date.now()), KURAL).slice(0, S.sv + 1); ciz(); });
  document.getElementById("choUret").addEventListener("click", () => { uret((Math.random() * 2 ** 31) >>> 0); ciz(); const k = document.getElementById("choKart"); k.classList.remove("yeni"); void k.offsetWidth; k.classList.add("yeni"); });
  kap.addEventListener("click", async (e) => {
    const y = e.target.closest("[data-yeni]"); if (y) { yeniden(y.dataset.yeni); return; }
    if (e.target.id === "choKopyala") { try { await navigator.clipboard.writeText(metin()); PH.tost("挑战已复制"); } catch (x) {} }
    if (e.target.id === "choPaylas") { const u = link(); try { if (navigator.share && matchMedia("(pointer: coarse)").matches) await navigator.share({ title: `Davolta Challenge: ${S.ad}`, url: u }); else { await navigator.clipboard.writeText(u); PH.tost("链接已复制"); } } catch (x) {} }
  });

  if (linktenOku()) {
    document.getElementById("choEkip").checked = S.ekipKisit; document.getElementById("choKural").checked = S.kuralVar;
    ciz(); setTimeout(() => document.getElementById("olustur").scrollIntoView({ behavior: PH.az ? "auto" : "smooth" }), 300);
  } else { uret((Math.random() * 2 ** 31) >>> 0); ciz(); }
})();
