// Dışarıdan #bolum ile gelinince (ör. Kick panelindeki "İş birliği" → #iletisim) doğru yere in.
// Bölümler geç yüklendiği için sayfa boyu sonradan değişiyor; ziyaretçi kendisi kaydırmadıysa birkaç kez yeniden hizala.
(function(){
  const id = decodeURIComponent(location.hash.slice(1)); if (!id) return;
  let elle = false; const dur = () => { elle = true; };
  ["wheel","touchstart","keydown"].forEach(e => addEventListener(e, dur, { once: true, passive: true }));
  const git = () => { if (elle) return; const el = document.getElementById(id); if (el) el.scrollIntoView({ block: id === "iletisim" ? "center" : "start" }); };
  [0, 400, 1200, 2500, 4000].forEach(t => setTimeout(git, t));
  addEventListener("load", () => setTimeout(git, 50));
})();
