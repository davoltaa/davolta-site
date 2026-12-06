// Kış teması: sayfa çizilmeden önce <html class="kis"> koyar (aksi hâlde açılışta bir an eski renkler görünür).
// Senkron ve küçük; asıl iş js/kis.js'te. VARSAYILAN kis.js ile aynı olmalı.
(function(){
  var VARSAYILAN = true, on = VARSAYILAN;
  try {
    var q = new URLSearchParams(location.search).get("kis"), v = localStorage.getItem("kis");
    on = (q === "1" || q === "0") ? q === "1" : (v === null ? VARSAYILAN : v === "1");
  } catch (e) {}
  if (on) document.documentElement.classList.add("kis");
})();
