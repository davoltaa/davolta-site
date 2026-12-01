// "💬 Geri bildirim" düğmesi + kısa form (ana sayfa ve kamp). Girişsiz de gönderilir; giriş yapılmışsa Kick adı eklenir.
// Form ilk tıklamada çizilir (sayfa yüküne etkisi: tek küçük düğme). Sunucu: Worker POST /geribildirim.
(function () {
  if (window.__dvGb) return; window.__dvGb = 1;
  const API = "https://davolta-giris.davolta.workers.dev";
  const en = () => document.documentElement.lang === "en";
  const T = {
    tr: { btn: "Geri bildirim", h: "Geri bildirim", sub: "Hata, öneri, fikir… Ne olursa yaz, doğrudan Davolta'ya gider.", konu: "Konu", site: "Site", kamp: "Kamp oyunu", diger: "Diğer",
      msg: "Mesajın", ph: "ör. Telefonda kamp yavaş açılıyor / Balıklara yeni tür ekleyin", ek: "Sayfa ve ekran genişliğini ekle (hata bulmaya yardım eder)",
      kim: (n) => `Kick adınla gönderilecek: <b>${n}</b>`, anon: "Giriş yapmadan gönderiyorsun (isimsiz).", gonder: "Gönder", iptal: "Kapat", gidiyor: "Gönderiliyor…",
      tamam: "Teşekkürler! Mesajın ulaştı. 💜", err: { kisa: "Biraz daha yaz.", sinir: "Saatte en fazla 5 mesaj gönderebilirsin, biraz sonra tekrar dene.", yavas: "Çok hızlı gidiyorsun, bir dakika bekle.", def: "Gönderilemedi, tekrar dener misin?" } },
    en: { btn: "Feedback", h: "Feedback", sub: "Bugs, ideas, suggestions… Anything goes, it goes straight to Davolta.", konu: "Topic", site: "Website", kamp: "Camp game", diger: "Other",
      msg: "Your message", ph: "e.g. The camp loads slowly on my phone / Add new fish", ek: "Include page and screen width (helps find bugs)",
      kim: (n) => `Sending as Kick user <b>${n}</b>`, anon: "You're sending without logging in (anonymous).", gonder: "Send", iptal: "Close", gidiyor: "Sending…",
      tamam: "Thanks! Your message got through. 💜", err: { kisa: "Write a bit more.", sinir: "You can send up to 5 messages an hour, try again later.", yavas: "Too fast, wait a minute.", def: "Couldn't send, mind trying again?" } },
  };
  const t = () => T[en() ? "en" : "tr"];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const kampta = /kamp/.test(location.pathname);

  const st = document.createElement("style");
  st.textContent = `.gb-b{position:fixed;right:14px;bottom:14px;z-index:45;display:flex;align-items:center;gap:6px;padding:8px 13px;border-radius:999px;border:1px solid rgba(255,255,255,.14);background:rgba(20,27,30,.88);color:#eaf3f3;font:600 13px Onest,system-ui,sans-serif;cursor:pointer;backdrop-filter:blur(6px);box-shadow:0 4px 16px rgba(0,0,0,.35);opacity:.85;transition:opacity .2s,transform .2s}
.gb-b:hover,.gb-b:focus-visible{opacity:1;transform:translateY(-1px)}
@media (max-width:600px){.gb-b{padding:9px 11px;right:10px;bottom:10px}.gb-b span{display:none}body{padding-bottom:56px}}
.gb-o{position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:14px}
.gb-k{width:min(460px,100%);max-height:calc(100vh - 28px);overflow:auto;background:#141b1e;color:#eaf3f3;border:1px solid #24373a;border-radius:16px;padding:18px;font:14px/1.45 Onest,system-ui,sans-serif;box-shadow:0 12px 40px rgba(0,0,0,.5)}
.gb-k h3{margin:0 0 4px;font:700 18px "Bricolage Grotesque",Onest,system-ui,sans-serif}.gb-k p{margin:0 0 12px;color:#9db1b1;font-size:13px}
.gb-k label{display:block;margin:10px 0 4px;font-weight:600;font-size:13px}
.gb-k select,.gb-k textarea{width:100%;box-sizing:border-box;background:#0d1214;color:#eaf3f3;border:1px solid #24373a;border-radius:10px;padding:9px 10px;font:inherit}
.gb-k textarea{min-height:120px;resize:vertical}.gb-k select:focus,.gb-k textarea:focus{outline:2px solid #36e5d3;outline-offset:1px}
.gb-k .gb-c{display:flex;gap:8px;align-items:flex-start;font-weight:400;color:#9db1b1;font-size:12.5px}.gb-k .gb-c input{margin-top:2px}
.gb-k .gb-n{float:right;font-weight:400;color:#9db1b1;font-size:12px}
.gb-k .gb-w{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}
.gb-k .gb-a{display:flex;gap:8px;justify-content:flex-end;margin-top:14px}
.gb-k button{border-radius:10px;padding:9px 16px;font:600 14px Onest,system-ui,sans-serif;cursor:pointer;border:1px solid #24373a;background:#1a2427;color:#eaf3f3}
.gb-k button.gb-p{background:#2fd8c6;color:#03201d;border-color:#2fd8c6}.gb-k button:disabled{opacity:.6;cursor:default}
.gb-k .gb-m{margin-top:10px;min-height:1.2em;font-size:13px}.gb-k .gb-m.e{color:#ff8a9e}.gb-k .gb-m.o{color:#9af5ec}`;
  document.head.appendChild(st);

  const b = document.createElement("button");
  b.type = "button"; b.className = "gb-b";
  const etiket = () => { b.innerHTML = `💬<span>${t().btn}</span>`; b.setAttribute("aria-label", t().btn); };
  etiket(); document.body.appendChild(b);
  document.addEventListener("dil", etiket);

  let o = null, onceki = null;
  function kapat() { if (!o) return; o.remove(); o = null; document.removeEventListener("keydown", tus); if (onceki) onceki.focus(); }
  function tus(e) { if (e.key === "Escape") kapat(); }
  function ac() {
    if (o) return; onceki = document.activeElement;
    const x = t(), G = window.DV_GIRIS, me = G && G.me && G.me();
    o = document.createElement("div"); o.className = "gb-o";
    o.innerHTML = `<form class="gb-k" role="dialog" aria-modal="true" aria-labelledby="gbH" novalidate>
      <h3 id="gbH">💬 ${x.h}</h3><p>${x.sub}</p>
      <label for="gbK">${x.konu}</label><select id="gbK"><option value="site">${x.site}</option><option value="kamp"${kampta ? " selected" : ""}>${x.kamp}</option><option value="diger">${x.diger}</option></select>
      <label for="gbM">${x.msg} <span class="gb-n" id="gbN">0/1000</span></label><textarea id="gbM" maxlength="1000" placeholder="${esc(x.ph)}" required></textarea>
      <div class="gb-w" aria-hidden="true"><label>Web<input type="text" id="gbW" name="web" tabindex="-1" autocomplete="off"></label></div>
      <label class="gb-c"><input type="checkbox" id="gbE" checked>${x.ek}</label>
      <p style="margin:10px 0 0">${me ? x.kim(esc(me.n || me.name || "")) : x.anon}</p>
      <div class="gb-m" id="gbS" role="status"></div>
      <div class="gb-a"><button type="button" id="gbI">${x.iptal}</button><button type="submit" class="gb-p" id="gbG">${x.gonder}</button></div></form>`;
    document.body.appendChild(o);
    const f = o.querySelector("form"), m = o.querySelector("#gbM"), s = o.querySelector("#gbS"), g = o.querySelector("#gbG");
    o.addEventListener("mousedown", (e) => { if (e.target === o) kapat(); });
    o.querySelector("#gbI").onclick = kapat;
    document.addEventListener("keydown", tus);
    m.addEventListener("input", () => { o.querySelector("#gbN").textContent = m.value.length + "/1000"; });
    m.focus();
    f.onsubmit = async (e) => {
      e.preventDefault();
      const mesaj = m.value.trim(); s.className = "gb-m";
      if (mesaj.length < 3) { s.className = "gb-m e"; s.textContent = x.err.kisa; m.focus(); return; }
      const ek = o.querySelector("#gbE").checked;
      const govde = { konu: o.querySelector("#gbK").value, mesaj, web: o.querySelector("#gbW").value, ...(ek ? { sayfa: location.pathname + location.search, gen: window.innerWidth } : {}) };
      const tok = G && G.tok && G.tok();
      g.disabled = true; s.textContent = x.gidiyor;
      try {
        const r = await fetch(API + "/geribildirim", { method: "POST", headers: { "Content-Type": "application/json", ...(tok ? { Authorization: "Bearer " + tok } : {}) }, body: JSON.stringify(govde), cache: "no-store" });
        const j = await r.json().catch(() => ({}));
        if (j.ok) { s.className = "gb-m o"; s.textContent = x.tamam; m.value = ""; m.disabled = true; g.style.display = "none"; setTimeout(kapat, 2200); return; }
        s.className = "gb-m e"; s.textContent = x.err[j.err] || x.err.def;
      } catch (err) { s.className = "gb-m e"; s.textContent = x.err.def; }
      g.disabled = false;
    };
  }
  b.addEventListener("click", ac);
})();
