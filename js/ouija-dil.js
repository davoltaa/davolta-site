/* Ouija: sayfa dili, sitenin dil tercihini izler (js/dil.js ile aynı "lang" anahtarı). Türkçe dışındaki her dil İngilizce sayfaya gider.
   ?lang=tr / ?lang=en adres parametresi tercihi kaydeder; böylece iki sayfa arasında döngü olmaz. Arama motorları (kayıt yok) yönlendirilmez. */
(function () {
  var l = null, q = null;
  try { q = new URLSearchParams(location.search).get("lang"); } catch (e) {}
  if (q && !/^[a-z]{2}(-[a-z]{2})?$/i.test(q)) q = null;
  try { if (q) localStorage.setItem("lang", q); l = q || localStorage.getItem("lang"); } catch (e) { l = q; }
  if (!l) return;
  var hedef = l === "tr" ? "tr" : "en", sayfa = document.documentElement.lang === "en" ? "en" : "tr";
  if (hedef !== sayfa) location.replace(hedef === "en" ? "/en/ouija" : "/ouija");
})();
