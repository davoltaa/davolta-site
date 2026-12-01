// Hero'daki "Karakterini oluştur" düğmesi: Kick ile giriş panelini açar (giris.js'teki #kgBtn).
(function(){
  const b=document.getElementById("heroKatil"), k=document.getElementById("kgBtn");
  if(!b) return;
  // Dışarı tıklayınca paneli kapatan dinleyici aynı tıklamayı görmesin diye bir sonraki turda açılır
  b.addEventListener("click",()=>{ if(k) setTimeout(()=>{ k.scrollIntoView({block:"nearest"}); k.click(); },0); });
})();
