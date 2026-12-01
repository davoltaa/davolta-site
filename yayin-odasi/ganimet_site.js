// Site köprüsü: piksel oturumunun ganimet.js'i (ikonlar, eşya tablosu) → window.YOGanimet.
// GERÇEK ganimet SUNUCUDA (Worker giris/is.js: kullanıcı işi seçer, süreyi sunucu sayar, zarı sunucu atar).
// ganimet.js'in saatten hesaplanan otomatik balık/maden planı sunucuyla uyuşmaz (ekranda "tuttu" görünür ama çantaya girmez).
// Bu yüzden dünya isAta() kancasını (kullanıcının seçtiği işe kilitleme) desteklemiyorsa window.GANIMET dünyadan gizlenir:
// dünya eskisi gibi çalışır, ikonlar yine kullanılabilir. Kanca gelince otomatik açılır.
(function () {
  const G = window.GANIMET; if (!G) return;
  window.YOGanimet = { ikon: (tur, id, olcek = 3) => G.ikon(id, olcek), ESYA: G.ESYA, NADIRLIK: G.NADIRLIK };
  document.addEventListener("DOMContentLoaded", () => {
    const KD = window.KampDunyasi, hazir = KD && KD.prototype && typeof KD.prototype.isAta === "function";
    if (!hazir) { window.YO_GANIMET_KAPALI = true; try { delete window.GANIMET; } catch (e) { window.GANIMET = undefined; } }
  });
})();
