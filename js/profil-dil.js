// Profil sayfası dil seçimi: ana sayfayla aynı tercih (giris.js'den önce yüklenir).
(function(){ let l=null; try{l=localStorage.getItem("lang")}catch(e){} document.documentElement.lang=l||((navigator.language||"tr").toLowerCase().startsWith("tr")?"tr":"en"); })();
