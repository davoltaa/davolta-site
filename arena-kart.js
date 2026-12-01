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
      du: "⚔️ Düello", duNasil: "Kick sohbetinde <b>!düello isim</b> yaz (bahis istersen sonuna sayı ekle: <b>!düello isim 50</b>), rakip 30 sn içinde <b>!kabul</b> yazsın. Kazanan havuzu alır (%5 yakılır). Silahlar sadece görünüş, şans %50.", sam: (a, g) => `Ayın şampiyonu: <b>${a}</b> · ${g} galibiyet`, duG: "düello G/M",
      kral: "👑 Arena kralları · bu ay", kralYok: "Bu ay henüz düello yok. İlk kral sen ol!",
      k: { h: "⚔️ Düello karnesi", gm: "Galibiyet / Mağlubiyet", oran: (o) => `%${o} kazanma`, seri: "Galibiyet serisi", seriAlt: (s, e) => `şu an ${s} · en uzun ${e}`, net: "Bahis net", netAlt: (k, y) => `+${k} kazanç · −${y} kayıp`,
        vurgun: "En büyük vurgun", vurgunAlt: (r) => `${r} karşısında`, yok: "—", vurus: "Vuruşlar", vurusAlt: "atılan / yenilen", ay: "Bu ay", ezeli: "Ezeli rakip", avi: "En çok yendiği", kabus: "Kâbusu", kez: (n) => `${n} düello`, kezG: (n) => `${n} kez yendi`, kezM: (n) => `${n} kez yenildi`,
        son: "Son düellolar", G: "Kazandı", M: "Kaybetti", dost: "dostluk", ago: (d) => d < 1 ? "bugün" : d < 2 ? "dün" : `${d} gün önce` } },
    en: { cek: "🎁 Giveaway", katil: "Join (free)", katildin: (n) => `✓ You're in · ${n} ticket${n > 1 ? "s" : ""}`, ek: (f) => `+1 ticket (${f} 🪙)`, giris: "Log in with Kick to join", sohbet: "or type <b>!katıl</b> in Kick chat",
      kalan: (d) => `ends in ${d}`, doldu: "Time's up, draw pending", kazandi: (a, o) => `🎉 <b>${a}</b> won: ${o}`, kimse: "Nobody joined", iptal: "Cancelled",
      kisi: (k, b) => `${k} people · ${b} tickets`, err: { coin: "Not enough DavCoin", tavan: "Ticket limit reached", kapali: "Giveaway closed", "ek-kapali": "Extra tickets off", def: "Didn't work, try again" },
      du: "⚔️ Duel", duNasil: "Type <b>!düello name</b> in Kick chat (add a number to bet: <b>!düello name 50</b>), they have 30 s to type <b>!kabul</b>. Winner takes the pot (5% burned). Weapons are cosmetic, odds are 50/50.", sam: (a, g) => `Champion of the month: <b>${a}</b> · ${g} wins`, duG: "duel W/L",
      kral: "👑 Arena kings · this month", kralYok: "No duels yet this month. Be the first king!",
      k: { h: "⚔️ Duel record", gm: "Wins / Losses", oran: (o) => `${o}% win rate`, seri: "Win streak", seriAlt: (s, e) => `now ${s} · best ${e}`, net: "Betting net", netAlt: (k, y) => `+${k} won · −${y} lost`,
        vurgun: "Biggest haul", vurgunAlt: (r) => `vs ${r}`, yok: "—", vurus: "Hits", vurusAlt: "landed / taken", ay: "This month", ezeli: "Arch-rival", avi: "Beat most", kabus: "Nemesis", kez: (n) => `${n} duels`, kezG: (n) => `beat ${n}×`, kezM: (n) => `lost to ${n}×`,
        son: "Recent duels", G: "Won", M: "Lost", dost: "friendly", ago: (d) => d < 1 ? "today" : d < 2 ? "yesterday" : `${d} days ago` } },
  };
  const t = () => T[en() ? "en" : "tr"];
  const sure = (ms) => { const s = Math.max(0, Math.round(ms / 1000)), d = Math.floor(s / 60); if (d < 60) return `${d}:${String(s % 60).padStart(2, "0")}`; return en() ? `${Math.floor(d / 60)}h ${d % 60}m` : `${Math.floor(d / 60)} sa ${d % 60} dk`; };

  // Profil: düello çipi + ayrıntılı "Düello karnesi" (profil sayfası çipleri sonradan çizer)
  const fN = (n) => Number(n || 0).toLocaleString(en() ? "en-GB" : "tr-TR");
  const pUrl = (a) => "profil.html?u=" + encodeURIComponent(a);
  const ic = "background:var(--bg3,#1a2427);border:1px solid var(--line,#24373a);border-radius:12px;padding:10px 12px;min-width:0";
  const kutuK = (b, v, alt, renk) => `<div style="${ic}"><div style="font-size:12px;color:var(--muted,#9db1b1)">${b}</div><div style="font:700 20px var(--display,inherit);margin:2px 0;${renk ? "color:" + renk : ""}">${v}</div><div style="font-size:12px;color:var(--muted,#9db1b1);overflow-wrap:anywhere">${alt}</div></div>`;
  function karne(j) {
    const x = t().k, gun = (at) => Math.floor((Date.now() - at) / 864e5), net = j.coin.net;
    const rakip = (b, o, alt) => `<div style="${ic}"><div style="font-size:12px;color:var(--muted,#9db1b1)">${b}</div>${o ? `<a href="${pUrl(o.ad)}" style="font-weight:700;color:inherit;text-decoration:none;overflow-wrap:anywhere">${esc(o.ad)}</a><div style="font-size:12px;color:var(--muted,#9db1b1)">${alt(o.n)}</div>` : `<div style="font-weight:700">${x.yok}</div>`}</div>`;
    return `<div style="margin-top:16px"><h3 style="font:700 16px var(--display,inherit);margin:0 0 10px">${x.h}</h3>
      <div style="display:grid;gap:8px;grid-template-columns:repeat(auto-fit,minmax(140px,1fr))">
        ${kutuK(x.gm, `${fN(j.g)} / ${fN(j.m)}`, x.oran(j.oran))}
        ${kutuK(x.seri, (j.seri.simdi >= 2 ? "🔥 " : "") + fN(j.seri.simdi), x.seriAlt(fN(j.seri.simdi), fN(j.seri.en)))}
        ${kutuK(x.net, (net > 0 ? "+" : net < 0 ? "−" : "") + fN(Math.abs(net)) + " 🪙", x.netAlt(fN(j.coin.kazanc), fN(j.coin.kayip)), net > 0 ? "var(--accent,#36e5d3)" : net < 0 ? "#ff8a9e" : "")}
        ${kutuK(x.vurgun, j.vurgun ? "+" + fN(j.vurgun.coin) + " 🪙" : x.yok, j.vurgun ? x.vurgunAlt(esc(j.vurgun.rakip)) : "", j.vurgun ? "var(--gold,#e7b45a)" : "")}
        ${kutuK(x.vurus, `${fN(j.vurus.atilan)} / ${fN(j.vurus.yenilen)}`, x.vurusAlt)}
        ${kutuK(x.ay, `${fN(j.ay.g)} / ${fN(j.ay.m)}`, x.gm)}
      </div>
      <div style="display:grid;gap:8px;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));margin-top:8px">
        ${rakip("🤝 " + x.ezeli, j.ezeli, x.kez)}${rakip("🎯 " + x.avi, j.avi, x.kezG)}${rakip("😈 " + x.kabus, j.kabusu, x.kezM)}
      </div>
      ${j.son.length ? `<div style="margin-top:12px;font-size:12.5px;color:var(--muted,#9db1b1)">${x.son}</div><ul style="list-style:none;margin:6px 0 0;padding:0;display:grid;gap:6px">${j.son.map((d) => `<li style="${ic};display:flex;gap:10px;align-items:center;padding:8px 12px"><span aria-hidden="true">${d.sonuc === "G" ? "✅" : "❌"}</span><span style="flex:1;min-width:0;overflow-wrap:anywhere"><b>${d.sonuc === "G" ? x.G : x.M}</b> · <a href="${pUrl(d.rakip)}" style="color:inherit">${esc(d.rakip)}</a></span><span style="font-size:12.5px;color:${d.bahis ? (d.sonuc === "G" ? "var(--accent,#36e5d3)" : "#ff8a9e") : "var(--muted,#9db1b1)"};white-space:nowrap">${d.bahis ? (d.sonuc === "G" ? "+" : "−") + fN(d.bahis) + " 🪙" : x.dost}</span><span style="font-size:12px;color:var(--muted,#9db1b1);white-space:nowrap">${x.ago(gun(d.at))}</span></li>`).join("")}</ul>` : ""}
    </div>`;
  }
  const duelloDoldur = () => document.querySelectorAll("[data-duello]:not([data-dy])").forEach(async (el) => {
    el.dataset.dy = 1;
    try {
      const j = await (await fetch(API + "/duello/istatistik?u=" + encodeURIComponent(el.dataset.duello))).json(); if (!(j.g + j.m > 0)) return;
      el.querySelector("b").textContent = `${j.g} / ${j.m}`; el.querySelector("small").textContent = t().duG; el.style.display = "";
      if (!j.seri) return;   // eski sunucu yanıtı
      const yer = el.closest(".rzst") || el; let k = document.getElementById("duelloKarne");
      if (!k) { k = document.createElement("div"); k.id = "duelloKarne"; yer.after(k); }
      k._j = j; k.innerHTML = karne(j);
    } catch (e) {}
  });
  document.addEventListener("dil", () => { const k = document.getElementById("duelloKarne"); if (k && k._j) k.innerHTML = karne(k._j); });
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
    const KR = (A && A.krallar) || [], mad = ["🥇", "🥈", "🥉"];
    const kral = A && A.krallar ? `<div style="margin-top:12px"><div style="font-weight:700;font-size:14px">${x.kral}</div>${KR.length ? `<ol style="list-style:none;margin:8px 0 0;padding:0;display:grid;gap:5px">${KR.map((k, i) => `<li style="display:flex;gap:8px;align-items:center;font-size:13.5px"><span style="width:22px;text-align:center">${mad[i] || i + 1 + "."}</span><a href="profil.html?u=${encodeURIComponent(k.ad)}" style="flex:1;min-width:0;color:inherit;font-weight:600;overflow-wrap:anywhere">${esc(k.ad)}</a><span style="color:var(--muted,#9db1b1);white-space:nowrap">${k.g}G ${k.m}M</span>${k.net ? `<span style="white-space:nowrap;color:${k.net > 0 ? "var(--accent,#36e5d3)" : "#ff8a9e"}">${k.net > 0 ? "+" : "−"}${Math.abs(k.net)} 🪙</span>` : ""}</li>`).join("")}</ol>` : `<div style="font-size:13px;color:var(--muted,#9db1b1);margin-top:6px">${x.kralYok}</div>`}</div>` : (A && A.sampiyon ? `<div style="margin-top:8px">${x.sam(esc(A.sampiyon.ad), A.sampiyon.g)}</div>` : "");
    h += `<div style="${kutu}"><b>${x.du}</b><div style="font-size:13px;color:var(--muted,#9db1b1);margin-top:6px;line-height:1.45">${x.duNasil}</div>${kral}</div>`;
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
