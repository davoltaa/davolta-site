/* Küçük sayfa etkileşimleri: hayalet listesi arama, ekipman seviye seçici, haftalık challenge. */
(function () {
  const PH = window.PH, $ = (s) => document.querySelector(s);

  // Hayaletler: isimle süz
  const hlAra = $("#hlAra");
  if (hlAra) hlAra.addEventListener("input", () => {
    const q = PH.kucult(hlAra.value.trim());
    document.querySelectorAll("#hlKartlar .hk").forEach((k) => { k.hidden = q && !PH.kucult(k.textContent).includes(q); });
  });

  // Ekipman: seviyeye göre kilit
  const sv = $("#svSec");
  if (sv) {
    try { const k = localStorage.getItem("ph_seviye"); if (k) sv.value = k; } catch (e) {}
    const ciz = () => {
      const lv = +sv.value; $("#svCikti").textContent = lv;
      document.querySelectorAll(".sv div[data-lv]").forEach((d) => d.classList.toggle("kilitli", +d.dataset.lv > lv));
      try { localStorage.setItem("ph_seviye", lv); } catch (e) {}
    };
    sv.addEventListener("input", ciz); ciz();
  }

  // Haftalık challenge: ISO hafta numarasına göre 26'lık döngü (53. hafta = Speedrun!)
  const chAd = $("#chAd");
  if (chAd) {
    const isoHafta = (d) => { const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); const g = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - g); const y = new Date(Date.UTC(t.getUTCFullYear(), 0, 1)); return Math.ceil(((t - y) / 86400000 + 1) / 7); };
    const sira = (h) => (h === 53 ? 11 : (h - 1) % 26);
    const bugun = new Date(), h = isoHafta(bugun), i = sira(h);
    const sonrakiTarih = new Date(bugun); sonrakiTarih.setDate(bugun.getDate() + ((8 - (bugun.getDay() || 7)) % 7 || 7)); sonrakiTarih.setHours(0, 0, 0, 0);
    const j = sira(isoHafta(sonrakiTarih));
    const c = PH.challenge[i], n = PH.challenge[j];
    chAd.textContent = c[0];
    $("#chHarita").innerHTML = `<b>Карта:</b> ${PH.esc(c[1])} · <b>Неделя:</b> ${h}`;
    $("#chKural").textContent = c[2];
    $("#chSonraki").innerHTML = `<b>${PH.esc(n[0])}</b> · ${PH.esc(n[1])}<br><span class="not">${PH.esc(n[2])}</span>`;
    const kalanYaz = () => { const ms = sonrakiTarih - new Date(); const g = Math.floor(ms / 86400000), s = Math.floor((ms % 86400000) / 3600000); $("#chSure").textContent = `Новое испытание примерно через ${g} дн. ${s} ч (понедельник).`; };
    kalanYaz(); setInterval(kalanYaz, 60000);
    const tr = document.querySelector(`#chTablo tr[data-i="${i}"]`); if (tr) tr.classList.add("bu");
  }
})();
/* Yeni başlayanlar: kontrol listesi (bu cihazda saklanır) */
(function () {
  const kap = document.querySelector("[data-kontrol]"); if (!kap) return;
  const A = "ph_kontrol_v1"; let d = {};
  try { d = JSON.parse(localStorage.getItem(A) || "{}"); } catch (e) {}
  const kutular = [...kap.querySelectorAll("input[data-k]")];
  kutular.forEach((k) => { k.checked = !!d[k.dataset.k]; k.addEventListener("change", () => { d[k.dataset.k] = k.checked; try { localStorage.setItem(A, JSON.stringify(d)); } catch (e) {} }); });
  kap.querySelector("[data-kontrol-sifirla]").addEventListener("click", () => { d = {}; kutular.forEach((k) => (k.checked = false)); try { localStorage.removeItem(A); } catch (e) {} });
})();
