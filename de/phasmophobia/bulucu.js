/* Hayalet bulucu: kanıt + davranış filtreleri, kart listesi, kaydet/paylaş. */
(function () {
  const PH = window.PH, $ = (s) => document.querySelector(s);
  const kartKap = $("#kartlar"); if (!kartKap) return;
  const K = Object.fromEntries(PH.kanitlar.map((k) => [k.id, k]));
  const HY = PH.hayaletler;
  const ANAHTAR = "ph_gunluk_v1";
  const bos = () => ({ d: {}, n: 3, hiz: "", gorus: "", av: "", cins: "", sira: "ad", gizle: false, ele: [], oldu: "" });
  let S = bos();
  try { Object.assign(S, JSON.parse(localStorage.getItem(ANAHTAR) || "{}")); } catch (e) {}
  // Paylaşılan bağlantı: #k=emf.1,dots.2&n=2
  if (location.hash.startsWith("#k=") || location.hash.includes("&n=")) {
    const p = new URLSearchParams(location.hash.slice(1)); S = bos();
    (p.get("k") || "").split(",").filter(Boolean).forEach((x) => { const [k, v] = x.split("."); if (K[k]) S.d[k] = +v === 2 ? 2 : 1; });
    if (p.has("n")) S.n = Math.max(0, Math.min(3, +p.get("n") || 0));
  }
  const kaydet = () => { try { localStorage.setItem(ANAHTAR, JSON.stringify(S)); } catch (e) {} };
  const hizPuan = (h) => Math.max(...h.ms.v);
  const hizAd = { yavas: "Langsam", normal: "Normal", hizli: "Schnell" };

  function kanitUyar(h, d, n) {
    const bul = [], yok = [];
    for (const k in d) { if (d[k] === 1) bul.push(k); else if (d[k] === 2) yok.push(k); }
    for (const f of bul) if (!h.kanit.includes(f) && h.ekstra !== f) return false;
    if (h.ekstra && yok.includes(h.ekstra)) return false;
    const gercekBul = bul.filter((k) => h.kanit.includes(k));
    if (gercekBul.length > n) return false;
    const gercekYok = yok.filter((k) => h.kanit.includes(k));
    if (gercekYok.length > 3 - n) return false;
    if (h.zorunlu && n > 0 && n < 3) {
      if (yok.includes(h.zorunlu)) return false;
      if (gercekBul.length === n && !gercekBul.includes(h.zorunlu)) return false;
    }
    return true;
  }
  function davranisUyar(h) {
    if (S.hiz && !h.hiz.includes(S.hiz)) return false;
    if (S.gorus !== "" && h.id !== "mimic" && String(+h.gorus) !== S.gorus) return false;
    if (S.av === "erken" && !h.av.some((x) => x > 50)) return false;
    if (S.av === "normal" && !h.av.includes(50)) return false;
    if (S.av === "gec" && !h.av.some((x) => x < 50)) return false;
    if (S.cins === "e" && (h.id === "banshee" || h.id === "dayan")) return false;
    return true;
  }
  const olasi = (h) => kanitUyar(h, S.d, S.n) && davranisUyar(h) && !S.ele.includes(h.id);

  // Kartları bir kez çiz
  const kanitCip = (id, h) => `<span class="kc${h.zorunlu === id ? " zorunlu" : ""}${h.ekstra === id ? " ekstra" : ""}" data-kc="${id}" style="--kr:${K[id].renk}" title="${PH.esc(K[id].ad)}">${PH.ikon(id)}${PH.esc(K[id].kisa)}</span>`;
  kartKap.innerHTML = HY.map((h) => `<article class="hk" data-h="${h.id}">
    <div class="hk-ust"><div class="hk-sprite" style="--gr:${h.renk}">${PH.ikon("hayalet")}</div><div><a class="hk-ad" href="/de/phasmophobia/ghost/${h.id}.html">${PH.esc(h.ad)}</a><span class="hk-koken">${PH.esc(h.koken)}</span></div>
      <div class="hk-araclar"><button type="button" class="ib" data-ele aria-pressed="false" title="Als ausgeschlossen markieren" aria-label="${PH.esc(h.ad)} elendi">✕</button><button type="button" class="ib" data-oldu aria-pressed="false" title="Der hat mich getötet" aria-label="Der hat mich getötet: ${PH.esc(h.ad)}">${PH.ikon("kurukafa")}</button></div></div>
    <div class="hk-kanit">${h.kanit.map((k) => kanitCip(k, h)).join("")}${h.ekstra ? kanitCip(h.ekstra, h) : ""}</div>
    <div class="hk-bilgi"><span class="etiket sari" title="Jagdschwelle">Jagd: ${PH.esc(h.avNot)}</span><span class="etiket ms" title="Jagdtempo (${PH.msTur[h.ms.tur].toLowerCase()}): ${PH.msLos(h)}">${PH.msYazi(h)}</span>${h.gorus ? "" : '<span class="etiket mor">Wird bei Sicht nicht schneller</span>'}</div>
    <p class="hk-ozet">${PH.esc(h.ozet)}</p>
    <p class="hk-test"><b>Test:</b> ${PH.esc(h.testler[0])}</p>
    <div class="hk-alt"><a class="dugme kucuk" href="/de/phasmophobia/ghost/${h.id}.html">Details</a>${h.video ? `<button type="button" class="dugme kucuk" data-vid="${h.video}">▶ Video</button>` : ""}</div>
  </article>`).join("") + '<p class="bos" id="bosMesaj" hidden>Kein Geist passt zu diesen Beweisen. Vielleicht hast du einen Beweis falsch markiert, oder prüfe die Schwierigkeit.</p>';
  const kartEl = Object.fromEntries([...kartKap.querySelectorAll(".hk")].map((e) => [e.dataset.h, e]));

  const dugmeler = [...document.querySelectorAll(".kd")];
  function guncelle() {
    // Kanıt düğmeleri
    dugmeler.forEach((b) => {
      const k = b.dataset.k, v = S.d[k] || 0;
      b.dataset.d = v;
      b.querySelector(".dur").textContent = v === 1 ? "JA" : v === 2 ? "NEIN" : "—";
      b.setAttribute("aria-label", `${K[k].ad}: ${v === 1 ? "gefunden" : v === 2 ? "ausgeschlossen" : "nicht markiert"}`);
      if (!v) {
        const dene = { ...S.d, [k]: 1 };
        const say = HY.filter((h) => kanitUyar(h, dene, S.n) && davranisUyar(h) && !S.ele.includes(h.id)).length;
        b.classList.toggle("imkansiz", say === 0);
        b.querySelector("[data-say]").textContent = say ? `${say} Geister möglich` : "bei keinem verbleibenden Geist";
      } else { b.classList.remove("imkansiz"); b.querySelector("[data-say]").textContent = ""; }
    });
    // Kartlar
    const sirali = [...HY].sort((a, b) => S.sira === "av" ? Math.max(...b.av) - Math.max(...a.av) || a.ad.localeCompare(b.ad) : S.sira === "hiz" ? hizPuan(b) - hizPuan(a) || a.ad.localeCompare(b.ad) : a.ad.localeCompare(b.ad));
    let kalan = 0;
    sirali.forEach((h, i) => {
      const e = kartEl[h.id], ok = olasi(h);
      if (ok) kalan++;
      e.style.order = ok ? i : 100 + i;
      e.classList.toggle("elendi", !ok);
      e.classList.toggle("manuel-elendi", S.ele.includes(h.id));
      e.classList.toggle("oldurdu", S.oldu === h.id);
      e.hidden = S.gizle && !ok;
      e.querySelector("[data-ele]").setAttribute("aria-pressed", S.ele.includes(h.id));
      e.querySelector("[data-oldu]").setAttribute("aria-pressed", S.oldu === h.id);
      e.querySelectorAll("[data-kc]").forEach((c) => c.classList.toggle("gefunden", S.d[c.dataset.kc] === 1));
    });
    Object.values(kartEl).forEach((e) => e.classList.remove("tek"));
    if (kalan === 1) { const h = HY.find(olasi); kartEl[h.id].classList.add("tek"); }
    $("#bosMesaj").hidden = kalan > 0;
    $("#kalanYazi").innerHTML = kalan === 1 ? `Gefunden: <b>${PH.esc(HY.find(olasi).ad)}</b>` : `<b>${kalan}</b> mögliche Geister`;
    // Seçim düğmeleri
    const secim = (id, deger, attr) => document.querySelectorAll(`#${id} button`).forEach((b) => b.setAttribute("aria-pressed", b.dataset[attr] === String(deger)));
    secim("zorluk", S.n, "n"); secim("hizFiltre", S.hiz, "v"); secim("gorusFiltre", S.gorus, "v"); secim("avFiltre", S.av, "v"); secim("cinsFiltre", S.cins, "v"); secim("sirala", S.sira, "v");
    $("#elenenler").setAttribute("aria-pressed", S.gizle); $("#elenenler").textContent = S.gizle ? "Ausgeschlossene zeigen" : "Ausgeschlossene ausblenden";
    kaydet();
  }
  const dongu = (k) => { S.d[k] = ((S.d[k] || 0) + 1) % 3; if (!S.d[k]) delete S.d[k]; guncelle(); };
  dugmeler.forEach((b) => b.addEventListener("click", () => dongu(b.dataset.k)));
  dugmeler.forEach((b) => b.addEventListener("contextmenu", (e) => { e.preventDefault(); const k = b.dataset.k; S.d[k] = S.d[k] === 2 ? 0 : 2; if (!S.d[k]) delete S.d[k]; guncelle(); }));
  const bagla = (id, alan, attr, sayi) => document.querySelectorAll(`#${id} button`).forEach((b) => b.addEventListener("click", () => { S[alan] = sayi ? +b.dataset[attr] : b.dataset[attr]; guncelle(); }));
  bagla("zorluk", "n", "n", true); bagla("hizFiltre", "hiz", "v"); bagla("gorusFiltre", "gorus", "v"); bagla("avFiltre", "av", "v"); bagla("cinsFiltre", "cins", "v"); bagla("sirala", "sira", "v");
  $("#elenenler").addEventListener("click", () => { S.gizle = !S.gizle; guncelle(); });
  kartKap.addEventListener("click", (e) => {
    const kart = e.target.closest(".hk"); if (!kart) return; const id = kart.dataset.h;
    if (e.target.closest("[data-ele]")) { S.ele = S.ele.includes(id) ? S.ele.filter((x) => x !== id) : [...S.ele, id]; guncelle(); }
    else if (e.target.closest("[data-oldu]")) { S.oldu = S.oldu === id ? "" : id; guncelle(); if (S.oldu) PH.tost(`Notiert: ${kart.querySelector(".hk-ad").textContent} hat dich getötet.`); }
  });
  $("#sifirla").addEventListener("click", () => { const sira = S.sira, n = S.n; S = bos(); S.sira = sira; S.n = n; history.replaceState(null, "", location.pathname); guncelle(); PH.tost("Tagebuch zurückgesetzt"); });
  $("#paylas").addEventListener("click", async () => {
    const k = Object.entries(S.d).map(([a, b]) => `${a}.${b}`).join(",");
    const u = `${location.origin}${location.pathname}#k=${k}&n=${S.n}`;
    try { if (navigator.share && matchMedia("(pointer: coarse)").matches) await navigator.share({ title: "Mein Phasmophobia-Tagebuch", url: u }); else { await navigator.clipboard.writeText(u); PH.tost("Link kopiert"); } } catch (e) {}
  });
  document.addEventListener("keydown", (e) => {
    if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) || e.ctrlKey || e.metaKey || e.altKey) return;
    const i = "1234567".indexOf(e.key);
    if (i >= 0) { dongu(PH.kanitlar[i].id); }
    else if (e.key === "r" || e.key === "R") $("#sifirla").click();
  });
  guncelle();
})();
