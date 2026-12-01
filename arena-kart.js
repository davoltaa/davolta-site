// Arena: ana sayfada çekiliş + düello kartı, profilde düello istatistiği. Veri: Worker /arena, /cekilis, /duello/istatistik.
(function () {
  const API = "https://davolta-giris.davolta.workers.dev";
  const en = () => document.documentElement.lang === "en";
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const G = () => window.DV_GIRIS, me = () => { const g = G(); return g && g.me && g.me(); };
  const T = {
    tr: { cek: "🎁 Çekiliş", katil: "Katıl (bedava)", katildin: (n) => `✓ Katıldın · ${n} bilet`, ek: (f) => `+1 bilet (${f} 🪙)`, giris: "Katılmak için Kick ile giriş yap", sohbet: "ya da Kick sohbetine <b>!katıl</b> yaz",
      kalan: (d) => `bitişe ${d}`, doldu: "Süre doldu, çekim bekleniyor", kazandi: (a, o) => `🎉 <b>${a}</b> kazandı: ${o}`, kimse: "Katılan olmadı", iptal: "İptal edildi",
      kisi: (k, b) => `${k} kişi · ${b} bilet`, err: { coin: "DavCoin yetmiyor", tavan: "Bilet sınırına ulaştın", kapali: "Çekiliş kapandı", "ek-kapali": "Ek bilet kapalı", def: "Olmadı, tekrar dene" },
      du: "⚔️ Düello", duNasil: "Kick sohbetinde <b>!düello @ad 50</b> yaz, rakip 60 sn içinde <b>!kabul</b> yazsın. Kazanan havuzu alır (%5 yakılır). Silahlar sadece görünüş, şans %50.", sam: (a, g) => `Ayın şampiyonu: <b>${a}</b> · ${g} galibiyet`, duG: "düello G/M" },
    en: { cek: "🎁 Giveaway", katil: "Join (free)", katildin: (n) => `✓ You're in · ${n} ticket${n > 1 ? "s" : ""}`, ek: (f) => `+1 ticket (${f} 🪙)`, giris: "Log in with Kick to join", sohbet: "or type <b>!katıl</b> in Kick chat",
      kalan: (d) => `ends in ${d}`, doldu: "Time's up, draw pending", kazandi: (a, o) => `🎉 <b>${a}</b> won: ${o}`, kimse: "Nobody joined", iptal: "Cancelled",
      kisi: (k, b) => `${k} people · ${b} tickets`, err: { coin: "Not enough DavCoin", tavan: "Ticket limit reached", kapali: "Giveaway closed", "ek-kapali": "Extra tickets off", def: "Didn't work, try again" },
      du: "⚔️ Duel", duNasil: "Type <b>!düello @name 50</b> in Kick chat, they have 60 s to type <b>!kabul</b>. Winner takes the pot (5% burned). Weapons are cosmetic, odds are 50/50.", sam: (a, g) => `Champion of the month: <b>${a}</b> · ${g} wins`, duG: "duel W/L" },
  };
  const t = () => T[en() ? "en" : "tr"];
  const sure = (ms) => { const s = Math.max(0, Math.round(ms / 1000)), d = Math.floor(s / 60); if (d < 60) return `${d}:${String(s % 60).padStart(2, "0")}`; return en() ? `${Math.floor(d / 60)}h ${d % 60}m` : `${Math.floor(d / 60)} sa ${d % 60} dk`; };

  // Profil: düello istatistiği çipi (profil sayfası çipleri sonradan çizer)
  const duelloDoldur = () => document.querySelectorAll("[data-duello]:not([data-dy])").forEach(async (el) => {
    el.dataset.dy = 1;
    try { const j = await (await fetch(API + "/duello/istatistik?u=" + encodeURIComponent(el.dataset.duello))).json(); if (j.g + j.m > 0) { el.querySelector("b").textContent = `${j.g} / ${j.m}`; el.querySelector("small").textContent = t().duG; el.style.display = ""; } } catch (e) {}
  });
  if (/profil/.test(location.pathname)) { duelloDoldur(); new MutationObserver(duelloDoldur).observe(document.body, { childList: true, subtree: true }); }

  // Ana sayfa kartı
  const kap = document.querySelector("#topluluk .wrap"); if (!kap) return;
  const kart = document.createElement("div"); kart.id = "arenaKart";
  kart.style.cssText = "margin:0 0 22px;display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(280px,1fr))";
  const yerles = () => { const ct = document.getElementById("canliTahmin"), h = kap.querySelector(".head"); (ct || h) ? (ct || h).after(kart) : kap.prepend(kart); };
  yerles();
  let A = null, C = null, not = "", sayac = null;
  const kutu = "background:var(--bg2,#141b1e);border:1px solid var(--line,#24373a);border-radius:16px;padding:16px 18px";
  async function yukle() {
    try { A = await (await fetch(API + "/arena")).json(); } catch (e) { return; }
    if (A.cekilis && A.cekilis.durum === "acik" && me()) { try { C = (await (await fetch(API + "/cekilis", { headers: { Authorization: "Bearer " + G().tok() }, cache: "no-store" })).json()).cekilis; } catch (e) { C = A.cekilis; } }
    else C = A.cekilis;
    ciz();
  }
  function ciz() {
    const x = t(); let h = "";
    if (C) {
      let ic;
      if (C.durum === "acik" && !C.kapali) {
        const benim = C.benim || 0;
        const btn = !me() ? `<button type="button" class="btn" data-a="giris">${x.giris}</button>` : benim ? `<span style="color:var(--accent,#36e5d3);font-weight:600">${x.katildin(benim)}</span>${C.ek && benim < C.maxb ? ` <button type="button" class="btn" data-a="ek">${x.ek(C.fiyat)}</button>` : ""}` : `<button type="button" class="btn pri" data-a="katil">${x.katil}</button>`;
        ic = `<div style="margin:8px 0 10px;color:var(--muted,#9db1b1);font-size:13px">${x.kisi(C.kisi, C.bilet)} · <span data-kalan>${x.kalan(sure(C.bit - Date.now()))}</span></div><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">${btn}</div><div style="font-size:12px;color:var(--muted,#9db1b1);margin-top:8px">${x.sohbet}</div>`;
      } else if (C.durum === "acik") ic = `<div style="margin-top:8px;color:var(--muted,#9db1b1)">${x.doldu} · ${x.kisi(C.kisi, C.bilet)}</div>`;
      else if (C.durum === "bitti") ic = `<div style="margin-top:8px">${C.kazanan ? x.kazandi(esc(C.kazanan), esc(C.odul)) : x.kimse}</div>`;
      else ic = `<div style="margin-top:8px;color:var(--muted,#9db1b1)">${x.iptal}</div>`;
      h += `<div style="${kutu}"><div style="display:flex;justify-content:space-between;gap:8px"><b>${x.cek}</b><b style="color:var(--gold,#e7b45a)">${esc(C.odul)}</b></div>${ic}${not ? `<div style="font-size:13px;color:#ff8a9e;margin-top:6px">${esc(not)}</div>` : ""}</div>`;
    }
    h += `<div style="${kutu}"><b>${x.du}</b><div style="font-size:13px;color:var(--muted,#9db1b1);margin-top:6px;line-height:1.45">${x.duNasil}</div>${A && A.sampiyon ? `<div style="margin-top:8px">${x.sam(esc(A.sampiyon.ad), A.sampiyon.g)}</div>` : ""}</div>`;
    kart.innerHTML = h;
    kart.querySelectorAll("[data-a]").forEach((b) => b.onclick = async () => {
      if (b.dataset.a === "giris") { G() && G().login && G().login(); return; }
      b.disabled = true; not = "";
      try {
        const r = await fetch(API + "/cekilis/katil", { method: "POST", headers: { Authorization: "Bearer " + G().tok(), "Content-Type": "application/json" }, body: JSON.stringify(b.dataset.a === "ek" ? { ek: 1 } : {}) });
        const j = await r.json().catch(() => ({})); if (j.cekilis) C = j.cekilis; if (!j.ok) not = x.err[j.err] || x.err.def;
        if (j.ok && window.DV_COIN && window.DV_COIN.al) try { window.DV_COIN.al(true); } catch (e) {}
      } catch (e) { not = x.err.def; }
      ciz();
    });
    clearInterval(sayac);
    if (C && C.durum === "acik" && !C.kapali) sayac = setInterval(() => { const k = kart.querySelector("[data-kalan]"); if (!k) return; if (Date.now() > C.bit) { C.kapali = true; ciz(); } else k.textContent = t().kalan(sure(C.bit - Date.now())); }, 1000);
  }
  yukle();
  setInterval(() => { if (!document.hidden) yukle(); }, 30000);
  document.addEventListener("dil", ciz);
  document.addEventListener("giris", yukle);
})();
