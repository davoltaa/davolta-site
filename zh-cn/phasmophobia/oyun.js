/* Günün Hayaleti (günlük tahmin oyunu) + hızlı hayalet testi. */
(function () {
  const PH = window.PH, $ = (s, el) => (el || document).querySelector(s);
  const kap = $("#gunluk"); if (!kap) return;
  const HY = PH.hayaletler, K = Object.fromEntries(PH.kanitlar.map((k) => [k.id, k]));
  const HAK = 6;

  // Türkiye günü ve tohumlu karıştırma
  const trGun = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" }).format(new Date());
  const gunNo = (s) => Math.floor((Date.parse(s + "T00:00:00Z") - Date.parse("2026-12-01T00:00:00Z")) / 86400000) + 1;
  function rastgele(t) { return () => { t |= 0; t = (t + 0x6d2b79f5) | 0; let r = Math.imul(t ^ (t >>> 15), 1 | t); r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r; return ((r ^ (r >>> 14)) >>> 0) / 4294967296; }; }
  function karistir(dizi, tohum) { const a = [...dizi], r = rastgele(tohum); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const bugun = trGun(), no = Math.max(1, gunNo(bugun));
  const tur = Math.floor((no - 1) / HY.length), sira = karistir(HY.map((h) => h.id), 7919 + tur * 104729);
  const hedef = HY.find((h) => h.id === sira[(no - 1) % HY.length]);

  const ANA = "ph_gunun_v1";
  let D = {}; try { D = JSON.parse(localStorage.getItem(ANA) || "{}"); } catch (e) {}
  if (D.gun !== bugun) D = { gun: bugun, tahmin: [], bitti: false, istat: D.istat || { oyun: 0, kazanc: 0, seri: 0, enSeri: 0, son: "" } };
  const kaydet = () => { try { localStorage.setItem(ANA, JSON.stringify(D)); } catch (e) {} };

  const gizle = (s) => s.replace(new RegExp(hedef.ad.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"), "???");
  const ipuclari = [
    ["猎杀阈值", hedef.avNot], ["速度", PH.msYazi(hedef) + " · " + hedef.hizNot], ["优势", gizle(hedef.guclu)], ["弱点", gizle(hedef.zayif)],
    ["它的证据之一", K[hedef.kanit[no % 3]].ad], ["测试", gizle(hedef.testler[0])],
  ];
  const maxAv = (h) => Math.max(...h.av);
  function satir(id) {
    const h = HY.find((x) => x.id === id), dogru = id === hedef.id;
    const kanit = h.kanit.map((k) => `<span class="kc${hedef.kanit.includes(k) ? " ortak bulundu" : ""}" style="--kr:${K[k].renk}">${PH.ikon(k)}${PH.esc(K[k].kisa)}</span>`).join("");
    const av = maxAv(h) === maxAv(hedef) ? "= 猎杀" : maxAv(hedef) > maxAv(h) ? "↑ 更早猎杀" : "↓ 更晚猎杀";
    const hiz = h.hiz.some((v) => hedef.hiz.includes(v)) ? "速度：相似" : "速度：不同";
    return `<div class="${dogru ? "dogru" : ""}"><b style="min-width:110px">${PH.esc(h.ad)}</b>${kanit}${dogru ? "" : `<span class="etiket sari">${av}</span><span class="etiket">${hiz}</span>`}</div>`;
  }
  function paylasMetni() {
    const k = D.tahmin.includes(hedef.id);
    const kareler = D.tahmin.map((id) => { const h = HY.find((x) => x.id === id); const o = h.kanit.filter((x) => hedef.kanit.includes(x)).length; return id === hedef.id ? "🟩🟩🟩" : "🟩".repeat(o) + "⬛".repeat(3 - o); }).join("\n");
    return `今日鬼魂 #${no} ${k ? D.tahmin.length : "X"}/${HAK} 👻\n${kareler}\ndavoltamedia.com/zh-cn/phasmophobia/ghost-of-the-day`;
  }
  function ciz() {
    const acik = Math.min(ipuclari.length, D.tahmin.length + 1);
    const kazandi = D.tahmin.includes(hedef.id), bitti = D.bitti;
    const kalanlar = HY.filter((h) => !D.tahmin.includes(h.id)).sort((a, b) => a.ad.localeCompare(b.ad));
    kap.innerHTML = `<h2 class="ph-h2" style="margin-top:0">#${no} · 隐藏的鬼魂是谁？</h2>
      <p class="not">剩余次数： ${HAK - D.tahmin.length} / ${HAK}</p>
      <div class="ipucu-liste">${ipuclari.slice(0, bitti ? ipuclari.length : acik).map(([a, b]) => `<div><b style="color:var(--mor)">${a}:</b> ${PH.esc(b)}</div>`).join("")}</div>
      ${bitti ? "" : `<div class="tahmin-satir"><select id="tahminSec" aria-label="选择鬼魂"><option value="">选择鬼魂…</option>${kalanlar.map((h) => `<option value="${h.id}">${PH.esc(h.ad)}</option>`).join("")}</select><button type="button" class="dugme ana" id="tahminEt">猜</button></div>`}
      <div class="tahminler">${D.tahmin.map(satir).join("")}</div>
      ${bitti ? `<div class="sonuc-kutu${kazandi ? "" : " kayip"}"><b style="font-size:18px">${kazandi ? `猜对了！次数： ${D.tahmin.length}` : "这次没猜中。"}</b><p style="margin:6px 0 10px">隐藏的鬼魂： <a href="/phasmophobia/hayalet/${hedef.id}.html"><b>${PH.esc(hedef.ad)}</b></a>。明天换新鬼魂。</p><button type="button" class="dugme ana" id="paylasSonuc">分享结果</button>${hedef.video ? ` <button type="button" class="dugme" data-vid="${hedef.video}">▶ ${PH.esc(hedef.ad)} 视频</button>` : ""}</div>` : ""}`;
    const btn = $("#tahminEt");
    if (btn) { const tahmin = () => { const v = $("#tahminSec").value; if (!v) return; D.tahmin.push(v); if (v === hedef.id || D.tahmin.length >= HAK) bitir(v === hedef.id); kaydet(); ciz(); }; btn.addEventListener("click", tahmin); $("#tahminSec").addEventListener("keydown", (e) => { if (e.key === "Enter") tahmin(); }); }
    const p = $("#paylasSonuc");
    if (p) p.addEventListener("click", async () => { const m = paylasMetni(); try { if (navigator.share && matchMedia("(pointer: coarse)").matches) await navigator.share({ text: m }); else { await navigator.clipboard.writeText(m); PH.tost("结果已复制"); } } catch (e) {} });
    istatCiz();
  }
  function bitir(k) {
    D.bitti = true; const s = D.istat; s.oyun++;
    const dun = new Date(Date.parse(bugun) - 86400000).toISOString().slice(0, 10);
    if (k) { s.kazanc++; s.seri = s.son === dun ? s.seri + 1 : 1; s.enSeri = Math.max(s.enSeri, s.seri); } else s.seri = 0;
    s.son = bugun;
  }
  function istatCiz() {
    const s = D.istat, el = $("#istat"); if (!el) return;
    el.innerHTML = `<div class="ph-istat" style="margin:0"><div><b>${s.oyun}</b><span>局</span></div><div><b>${s.oyun ? Math.round((s.kazanc / s.oyun) * 100) : 0}%</b><span>胜率</span></div><div><b>${s.seri}</b><span>连胜</span></div><div><b>${s.enSeri}</b><span>最佳连胜</span></div></div>`;
  }
  ciz();

  /* ---------- Hızlı test ---------- */
  const qk = $("#quizKutu");
  if (qk) {
    let puan = 0, soru = 0;
    const r = Math.random;
    function yeni() {
      const h = HY[Math.floor(r() * HY.length)];
      const tip = Math.floor(r() * 3);
      const soruMetni = tip === 0 ? `证据： <b>${h.kanit.map((k) => K[k].ad).join(", ")}</b>` : tip === 1 ? `行为： <b>${PH.esc(gizleAd(h, h.testler[0]))}</b>` : `特点： <b>${PH.esc(gizleAd(h, h.ozet))}</b>`;
      const secenek = karistir([h, ...karistir(HY.filter((x) => x.id !== h.id), Math.floor(r() * 1e9)).slice(0, 3)], Math.floor(r() * 1e9));
      soru++;
      qk.innerHTML = `<p class="not">问题 ${soru} · 得分 ${puan}</p><p style="font-size:17px">${soruMetni}</p><div class="quiz-secenek">${secenek.map((x) => `<button type="button" data-q="${x.id}">${PH.esc(x.ad)}</button>`).join("")}</div><p id="quizSonuc" class="not" style="margin-top:10px"></p>`;
      qk.querySelectorAll("[data-q]").forEach((b) => b.addEventListener("click", () => {
        const ok = b.dataset.q === h.id; if (ok) puan++;
        qk.querySelectorAll("[data-q]").forEach((x) => { x.disabled = true; if (x.dataset.q === h.id) x.classList.add("dogru"); else if (x === b) x.classList.add("yanlis"); });
        $("#quizSonuc").innerHTML = `${ok ? "正确！" : `错了，答案是 <a href="/phasmophobia/hayalet/${h.id}.html">${PH.esc(h.ad)}</a>.`} <button type="button" class="dugme kucuk" id="quizSonraki">下一题 →</button>`;
        $("#quizSonraki").addEventListener("click", yeni); $("#quizSonraki").focus();
      }));
    }
    const gizleAd = (h, s) => s.replace(new RegExp(h.ad.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"), "???");
    yeni();
  }
})();
