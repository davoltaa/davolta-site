// Ana sayfa tanıtım videosu: ilk ziyarette site açıldıktan ~1,5 sn sonra ortada açılır.
// Ziyaretçi kapatabilir ya da sağ alta küçültüp siteyi gezerken izlemeye devam edebilir.
// Kapatılınca ya da video bitince localStorage'da hatırlanır, bir daha kendiliğinden açılmaz.
// Adres sonuna ?tanitim yazılırsa her zaman açılır (deneme ve paylaşım için).
(function () {
  if (document.documentElement.lang === "en") return; // video Türkçe
  const KEY = "dv_tanitim_v1";
  const zorla = /[?&]tanitim\b/.test(location.search);
  try { if (!zorla && localStorage.getItem(KEY)) return; } catch (e) { return; }
  const hatirla = () => { try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {} };
  const azHareket = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const css = `
.tnt-perde{position:fixed;inset:0;z-index:205;background:rgba(5,8,10,.72);backdrop-filter:blur(6px);opacity:0;transition:opacity .35s}
.tnt-perde.acik{opacity:1}
.tnt{position:fixed;z-index:206;left:50%;top:50%;width:min(960px,92vw);transform:translate(-50%,-50%) scale(.94);opacity:0;
  border-radius:20px;overflow:hidden;background:#0b0f11;border:1px solid rgba(54,229,211,.35);
  box-shadow:0 30px 80px rgba(0,0,0,.6);transition:opacity .4s,transform .45s cubic-bezier(.2,.8,.2,1),width .45s cubic-bezier(.2,.8,.2,1),left .45s cubic-bezier(.2,.8,.2,1),top .45s cubic-bezier(.2,.8,.2,1),border-radius .45s}
.tnt.acik{opacity:1;transform:translate(-50%,-50%) scale(1)}
.tnt.mini{left:calc(100% - 18px);top:calc(100% - 18px);width:min(340px,58vw);transform:translate(-100%,-100%);border-radius:14px}
.tnt video{display:block;width:100%;aspect-ratio:16/9;background:#000;cursor:pointer}
.tnt-ust{position:absolute;top:10px;right:10px;display:flex;gap:8px}
.tnt-ust button,.tnt-ses{font:600 14px/1 var(--body,system-ui);color:#eaf3f3;background:rgba(10,14,16,.78);border:1px solid rgba(255,255,255,.16);
  border-radius:999px;height:38px;min-width:38px;padding:0 14px;display:inline-flex;align-items:center;justify-content:center;gap:8px;cursor:pointer;backdrop-filter:blur(8px)}
.tnt-ust button:hover,.tnt-ses:hover{border-color:rgba(54,229,211,.7)}
.tnt-ust button:focus-visible,.tnt-ses:focus-visible{outline:2px solid #36e5d3;outline-offset:2px}
.tnt-ses{position:absolute;left:50%;bottom:22px;transform:translateX(-50%);height:46px;padding:0 22px;font-size:16px;background:#2fd8c6;color:#03201d;border-color:transparent}
.tnt-ses[hidden]{display:none}
.tnt-cubuk{position:absolute;left:0;right:0;bottom:0;height:3px;background:rgba(255,255,255,.12)}
.tnt-cubuk i{display:block;height:100%;width:0;background:#36e5d3}
.tnt.mini .tnt-ust{top:6px;right:6px;gap:6px}
.tnt.mini .tnt-ust button{height:32px;min-width:32px;padding:0 10px;font-size:13px}
.tnt.mini .tnt-ust .yazi{display:none}
.tnt.mini .tnt-ses{bottom:10px;height:34px;padding:0 14px;font-size:13px}
@media(max-width:560px){.tnt{width:94vw}.tnt-ust .yazi{display:none}}
@media(prefers-reduced-motion:reduce){.tnt,.tnt-perde{transition:none}}`;

  function kur() {
    const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    // Kamp karşılama kartı (karsilama.js) açık bir oynatıcı görünce bekler: büyük haldeyken onu beklet.
    const isaret = document.createElement("i"); isaret.className = "dvp"; isaret.style.display = "none"; isaret.setAttribute("aria-hidden", "true");
    const perde = document.createElement("div"); perde.className = "tnt-perde";
    const kutu = document.createElement("div"); kutu.className = "tnt";
    kutu.setAttribute("role", "dialog"); kutu.setAttribute("aria-label", "Davolta Media tanıtım videosu");
    kutu.innerHTML = `
      <video playsinline preload="auto" src="video/tanitim.mp4"></video>
      <div class="tnt-ust">
        <button type="button" class="tnt-kucult" aria-label="Küçült, siteyi gezerken izle" title="Küçült, siteyi gezerken izle"><span aria-hidden="true">⤡</span><span class="yazi">Küçült</span></button>
        <button type="button" class="tnt-kapat" aria-label="Kapat" title="Kapat"><span aria-hidden="true">✕</span></button>
      </div>
      <button type="button" class="tnt-ses" hidden><span aria-hidden="true">🔊</span> Sesi aç</button>
      <div class="tnt-cubuk" aria-hidden="true"><i></i></div>`;
    document.body.append(isaret, perde, kutu);
    const v = kutu.querySelector("video"), ses = kutu.querySelector(".tnt-ses"), kucultBtn = kutu.querySelector(".tnt-kucult"), cubuk = kutu.querySelector(".tnt-cubuk i");
    let mini = false, bitti = false;

    function kapat() {
      if (bitti) return; bitti = true; hatirla();
      v.pause(); kutu.classList.remove("acik"); perde.classList.remove("acik"); kutu.style.opacity = "0";
      document.removeEventListener("keydown", tus);
      setTimeout(() => { kutu.remove(); perde.remove(); isaret.remove(); st.remove(); }, azHareket ? 0 : 450);
    }
    function kucult(ac) {
      mini = ac === undefined ? !mini : ac;
      kutu.classList.toggle("mini", mini); perde.classList.toggle("acik", !mini);
      perde.style.pointerEvents = mini ? "none" : "";
      kutu.setAttribute("aria-modal", mini ? "false" : "true");
      kucultBtn.innerHTML = mini ? '<span aria-hidden="true">⤢</span><span class="yazi">Büyüt</span>' : '<span aria-hidden="true">⤡</span><span class="yazi">Küçült</span>';
      const ad = mini ? "Büyüt" : "Küçült, siteyi gezerken izle"; kucultBtn.setAttribute("aria-label", ad); kucultBtn.title = ad;
      if (mini) isaret.remove(); else if (!isaret.isConnected) document.body.appendChild(isaret);
    }
    function sesAc() { v.muted = false; ses.hidden = true; if (v.paused) v.play().catch(() => {}); }
    function tus(e) { if (e.key === "Escape") { if (mini) kapat(); else kucult(true); } }

    kucultBtn.addEventListener("click", () => kucult());
    kutu.querySelector(".tnt-kapat").addEventListener("click", kapat);
    ses.addEventListener("click", sesAc);
    perde.addEventListener("click", () => kucult(true));
    v.addEventListener("click", () => { if (v.muted) return sesAc(); v.paused ? v.play().catch(() => {}) : v.pause(); });
    v.addEventListener("timeupdate", () => { if (v.duration) cubuk.style.width = (v.currentTime / v.duration * 100) + "%"; });
    v.addEventListener("ended", () => setTimeout(kapat, 900));
    document.addEventListener("keydown", tus);

    requestAnimationFrame(() => requestAnimationFrame(() => { perde.classList.add("acik"); kutu.classList.add("acik"); }));
    kutu.setAttribute("aria-modal", "true");
    // Önce sesli dene; tarayıcı izin vermezse sessiz başlat ve "Sesi aç" düğmesini göster.
    v.muted = false;
    v.play().catch(() => { v.muted = true; ses.hidden = false; v.play().catch(() => { ses.hidden = false; }); });
  }

  const bas = () => setTimeout(kur, 1500);
  if (document.readyState === "complete") bas(); else addEventListener("load", bas, { once: true });
})();
