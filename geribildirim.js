// Geri bildirim formu (Öneri / Görüş / Hata). Sunucu: Worker POST /geribildirim.
// Ana sayfa: #geribildirim bölümünde form sayfanın içinde açık durur, hero'daki [data-gb-kart] oraya götürür (yüzen düğme yok).
// Kamp ve diğer sayfalar: sağ altta küçük "💬 Geri bildirim" düğmesi, form tıklayınca açılır.
// Giriş yapılmışsa varsayılan Kick adıyla gider; "İsimsiz gönder" işaretlenirse kimlik hiç gönderilmez (sunucu ad/kimlik kaydetmez).
(function () {
  if (window.__dvGb) return; window.__dvGb = 1;
  const API = "https://davolta-giris.davolta.workers.dev";
  const en = () => document.documentElement.lang === "en";
  const T = {
    tr: { btn: "Geri bildirim", h: "Geri bildirim yapın", sub: "Öneri, görüş ve hatalar için.", konu: "Konu", oneri: "💡 Öneri", gorus: "💬 Görüş", hata: "🐞 Hata",
      msg: "Mesajın", ph: "ör. Telefonda kamp yavaş açılıyor / Balıklara yeni tür ekleyin / Skor tablosu çok iyi olmuş", ek: "Ekran genişliğimi ekle (hata bulmaya yardım eder)",
      kim: (n) => `<b>${n}</b> olarak gönderiliyor`, isimsiz: "İsimsiz gönder", anon: "İsimsiz gönderiliyor. Kick ile giriş yaparsan adınla da gönderebilirsin.", anonSec: "İsimsiz gönderiliyor, adın ve hesabın kaydedilmez.",
      gonder: "Gönder", iptal: "Kapat", gidiyor: "Gönderiliyor…", tamam: "Teşekkürler! Mesajın ulaştı. 💜", yeni: "Yeni mesaj yaz",
      kart: "Geri bildirim yap", kartp: "Öneri, görüş ve hatalar için.",
      err: { kisa: "Biraz daha yaz.", sinir: "Saatte en fazla 5 mesaj gönderebilirsin, biraz sonra tekrar dene.", yavas: "Çok hızlı gidiyorsun, bir dakika bekle.", def: "Gönderilemedi, tekrar dener misin?" } },
    en: { btn: "Feedback", h: "Send feedback", sub: "For suggestions, opinions and bugs.", konu: "Topic", oneri: "💡 Suggestion", gorus: "💬 Opinion", hata: "🐞 Bug",
      msg: "Your message", ph: "e.g. The camp loads slowly on my phone / Add new fish / Love the leaderboard", ek: "Include my screen width (helps find bugs)",
      kim: (n) => `Sending as <b>${n}</b>`, isimsiz: "Send anonymously", anon: "Sending anonymously. Log in with Kick to send with your name.", anonSec: "Sending anonymously, your name and account aren't stored.",
      gonder: "Send", iptal: "Close", gidiyor: "Sending…", tamam: "Thanks! Your message got through. 💜", yeni: "Write another",
      kart: "Send feedback", kartp: "For suggestions, opinions and bugs.",
      err: { kisa: "Write a bit more.", sinir: "You can send up to 5 messages an hour, try again later.", yavas: "Too fast, wait a minute.", def: "Couldn't send, mind trying again?" } },
  };
  const t = () => T[en() ? "en" : "tr"];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const G = () => window.DV_GIRIS, me = () => { const g = G(); return g && g.me && g.me(); };

  const st = document.createElement("style");
  st.textContent = `.gb-b{position:fixed;right:14px;bottom:14px;z-index:45;display:flex;align-items:center;gap:6px;padding:8px 13px;border-radius:999px;border:1px solid rgba(255,255,255,.14);background:rgba(20,27,30,.88);color:#eaf3f3;font:600 13px Onest,system-ui,sans-serif;cursor:pointer;backdrop-filter:blur(6px);box-shadow:0 4px 16px rgba(0,0,0,.35);opacity:.85;transition:opacity .2s,transform .2s}
.gb-b:hover,.gb-b:focus-visible{opacity:1;transform:translateY(-1px)}
@media (max-width:600px){.gb-b{padding:9px 11px;right:10px;bottom:10px}.gb-b span{display:none}body.gb-yuzen{padding-bottom:56px}}
.gb-o{position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:14px}
.gb-k{width:min(460px,100%);max-height:calc(100vh - 28px);overflow:auto;background:#141b1e;color:#eaf3f3;border:1px solid #24373a;border-radius:16px;padding:18px;font:14px/1.45 Onest,system-ui,sans-serif;box-shadow:0 12px 40px rgba(0,0,0,.5);box-sizing:border-box}
.gb-sec .gb-k{width:100%;max-width:640px;max-height:none;margin:0 auto;box-shadow:none;background:var(--bg2,#141b1e);border-color:var(--line,#24373a);padding:22px}
.gb-k h3{margin:0 0 4px;font:700 18px "Bricolage Grotesque",Onest,system-ui,sans-serif}.gb-k p{margin:0 0 12px;color:#9db1b1;font-size:13px}
.gb-k label{display:block;margin:10px 0 4px;font-weight:600;font-size:13px}
.gb-k textarea{width:100%;box-sizing:border-box;background:#0d1214;color:#eaf3f3;border:1px solid #24373a;border-radius:10px;padding:9px 10px;font:inherit;min-height:120px;resize:vertical}
.gb-k textarea:focus{outline:2px solid #36e5d3;outline-offset:1px}
.gb-kn{display:flex;gap:6px;flex-wrap:wrap;border:0;padding:0;margin:0}.gb-kn legend{font-weight:600;font-size:13px;margin:10px 0 6px;padding:0}
.gb-kn label{margin:0;font-weight:600}.gb-kn input{position:absolute;opacity:0;width:1px;height:1px}
.gb-kn span{display:inline-block;padding:7px 13px;border-radius:999px;border:1px solid #24373a;background:#0d1214;cursor:pointer;font-size:13px}
.gb-kn input:checked+span{background:#36e5d3;color:#03201d;border-color:#36e5d3}.gb-kn input:focus-visible+span{outline:2px solid #9af5ec;outline-offset:2px}
.gb-k .gb-c{display:flex;gap:8px;align-items:flex-start;font-weight:400;color:#9db1b1;font-size:12.5px}.gb-k .gb-c input{margin-top:2px}
.gb-k .gb-n{float:right;font-weight:400;color:#9db1b1;font-size:12px}
.gb-k .gb-w{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}
.gb-kim{display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin-top:12px;font-size:13px;color:#cfe3e3}
.gb-k .gb-a{display:flex;gap:8px;justify-content:flex-end;margin-top:14px}
.gb-k button{border-radius:10px;padding:9px 16px;font:600 14px Onest,system-ui,sans-serif;cursor:pointer;border:1px solid #24373a;background:#1a2427;color:#eaf3f3}
.gb-k button.gb-p{background:#2fd8c6;color:#03201d;border-color:#2fd8c6}.gb-k button:disabled{opacity:.6;cursor:default}
.gb-k .gb-m{margin-top:10px;min-height:1.2em;font-size:13px}.gb-k .gb-m.e{color:#ff8a9e}.gb-k .gb-m.o{color:#9af5ec}`;
  document.head.appendChild(st);

  // Form: hem bölümde (gomulu) hem açılır pencerede aynı
  function formKur(kap, gomulu, kapat) {
    let konu = "oneri", isimsiz = false, deger = "";
    function ciz(durum) {
      const x = t(), m = me();
      kap.innerHTML = `<form class="gb-k" ${gomulu ? "" : 'role="dialog" aria-modal="true" aria-labelledby="gbH"'} novalidate>
        ${gomulu ? "" : `<h3 id="gbH">💬 ${x.h}</h3><p>${x.sub}</p>`}
        <fieldset class="gb-kn"><legend>${x.konu}</legend>${["oneri", "gorus", "hata"].map((k) => `<label><input type="radio" name="gbKonu" value="${k}"${k === konu ? " checked" : ""}><span>${x[k]}</span></label>`).join("")}</fieldset>
        <label for="gbM${gomulu ? "g" : ""}">${x.msg} <span class="gb-n">${deger.length}/1000</span></label><textarea id="gbM${gomulu ? "g" : ""}" maxlength="1000" placeholder="${esc(x.ph)}" required>${esc(deger)}</textarea>
        <div class="gb-w" aria-hidden="true"><label>Web<input type="text" name="web" tabindex="-1" autocomplete="off"></label></div>
        <label class="gb-c"><input type="checkbox" name="ek" checked>${x.ek}</label>
        <div class="gb-kim"><span>${m ? (isimsiz ? x.anonSec : x.kim(esc(m.n))) : x.anon}</span>${m ? `<label class="gb-c" style="margin:0"><input type="checkbox" name="isimsiz"${isimsiz ? " checked" : ""}>${x.isimsiz}</label>` : ""}</div>
        <div class="gb-m${durum && durum.c ? " " + durum.c : ""}" role="status">${durum ? esc(durum.m) : ""}</div>
        <div class="gb-a">${gomulu ? "" : `<button type="button" data-k="kapat">${x.iptal}</button>`}<button type="submit" class="gb-p">${x.gonder}</button></div></form>`;
      const f = kap.querySelector("form"), ta = f.querySelector("textarea"), s = f.querySelector(".gb-m"), g = f.querySelector(".gb-p");
      f.querySelectorAll('[name="gbKonu"]').forEach((r) => r.onchange = () => { konu = r.value; });
      ta.addEventListener("input", () => { deger = ta.value; f.querySelector(".gb-n").textContent = ta.value.length + "/1000"; });
      const ic = f.querySelector('[name="isimsiz"]'); if (ic) ic.onchange = () => { isimsiz = ic.checked; ciz(); };
      const kp = f.querySelector('[data-k="kapat"]'); if (kp) kp.onclick = kapat;
      f.onsubmit = async (e) => {
        e.preventDefault();
        const mesaj = ta.value.trim();
        if (mesaj.length < 3) { s.className = "gb-m e"; s.textContent = x.err.kisa; ta.focus(); return; }
        const govde = { konu, mesaj, web: f.querySelector('[name="web"]').value, sayfa: location.pathname, ...(f.querySelector('[name="ek"]').checked ? { gen: window.innerWidth } : {}) };
        const tok = !isimsiz && m && G().tok && G().tok();   // isimsizse kimlik hiç gönderilmez
        g.disabled = true; s.className = "gb-m"; s.textContent = x.gidiyor;
        try {
          const r = await fetch(API + "/geribildirim", { method: "POST", headers: { "Content-Type": "application/json", ...(tok ? { Authorization: "Bearer " + tok } : {}) }, body: JSON.stringify(govde), cache: "no-store" });
          const j = await r.json().catch(() => ({}));
          if (j.ok) {
            deger = "";
            if (gomulu) { kap.innerHTML = `<div class="gb-k" style="text-align:center"><p style="font-size:15px;color:#9af5ec;margin:6px 0 14px">${x.tamam}</p><button type="button" class="gb-p">${x.yeni}</button></div>`; kap.querySelector("button").onclick = () => ciz(); }
            else { s.className = "gb-m o"; s.textContent = x.tamam; ta.disabled = true; g.style.display = "none"; setTimeout(kapat, 2200); }
            return;
          }
          s.className = "gb-m e"; s.textContent = x.err[j.err] || x.err.def;
        } catch (err) { s.className = "gb-m e"; s.textContent = x.err.def; }
        g.disabled = false;
      };
      return ta;
    }
    return ciz;
  }

  const bolum = document.getElementById("geribildirim");
  if (bolum) {
    // Ana sayfa: sayfa içi bölüm
    bolum.classList.add("gb-sec");
    bolum.innerHTML = `<div class="wrap"><div class="head" style="flex-direction:column;align-items:center;text-align:center"><h2 data-gb="h"></h2><p data-gb="sub" style="color:var(--muted);font-size:14px;margin-top:8px"></p></div><div data-gb="form"></div></div>`;
    const ciz = formKur(bolum.querySelector('[data-gb="form"]'), true);
    const metin = () => { const x = t(); bolum.querySelector('[data-gb="h"]').textContent = x.h; bolum.querySelector('[data-gb="sub"]').textContent = x.sub;
      document.querySelectorAll("[data-gb-kart]").forEach((a) => { a.querySelector("b").textContent = x.kart; a.querySelector("span:last-child").textContent = x.kartp; }); };
    metin(); ciz();
    document.addEventListener("dil", () => { metin(); ciz(); });
    document.addEventListener("giris", () => ciz());
    return;
  }

  // Diğer sayfalar (kamp): yüzen düğme + açılır form
  const b = document.createElement("button");
  b.type = "button"; b.className = "gb-b";
  const etiket = () => { b.innerHTML = `💬<span>${t().btn}</span>`; b.setAttribute("aria-label", t().btn); };
  etiket(); document.body.appendChild(b); document.body.classList.add("gb-yuzen");
  document.addEventListener("dil", etiket);
  let o = null, onceki = null;
  function kapat() { if (!o) return; o.remove(); o = null; document.removeEventListener("keydown", tus); if (onceki) onceki.focus(); }
  function tus(e) { if (e.key === "Escape") kapat(); }
  b.addEventListener("click", () => {
    if (o) return; onceki = document.activeElement;
    o = document.createElement("div"); o.className = "gb-o"; document.body.appendChild(o);
    o.addEventListener("mousedown", (e) => { if (e.target === o) kapat(); });
    document.addEventListener("keydown", tus);
    const ta = formKur(o, false, kapat)(); ta.focus();
  });
})();
