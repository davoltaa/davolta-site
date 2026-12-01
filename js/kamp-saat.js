// Canlı Kamp bölümünün köşesinde "● CANLI KAMP" etiketi + Türkiye saatiyle canlı saat.
// Bölümün içini yayin-odasi/oda.js kurar; bu dosya yalnızca kendi küçük etiketini ekler, yeniden çizilirse tekrar ekler.
(function(){
  const kap=document.getElementById("yayin-odasi"); if(!kap) return;
  let f; try{ f=new Intl.DateTimeFormat("tr-TR",{timeZone:"Europe/Istanbul",hour:"2-digit",minute:"2-digit",second:"2-digit",hour12:false}); }catch(e){ return; }
  const en=()=>document.documentElement.lang==="en";
  let el=null, t=0;
  function yaz(){ if(!el) return; el.querySelector(".kamp-etiket").textContent=en()?"● LIVE CAMP":"● CANLI KAMP";
    const s=el.querySelector(".kamp-saat"); s.textContent="🕒 "+f.format(new Date())+(en()?" TRT":" TR"); s.title=en()?"Turkey time":"Türkiye saati"; }
  function kur(){ const w=kap.querySelector(":scope > .wrap"); if(!w||w.querySelector(".kamp-ust")) return;
    el=document.createElement("div"); el.className="kamp-ust"; el.innerHTML='<span class="kamp-etiket"></span><span class="kamp-saat" role="timer" aria-live="off"></span>';
    w.prepend(el); yaz(); }
  new MutationObserver(kur).observe(kap,{childList:true}); kur();
  // Saniyede bir; sekme gizliyken ya da bölüm ekranda değilken durur
  let gorunur=false;
  const bas=()=>{ if(!t&&gorunur&&!document.hidden){ yaz(); t=setInterval(yaz,1000); } }, dur=()=>{ clearInterval(t); t=0; };
  new IntersectionObserver(es=>{ gorunur=es[0].isIntersecting; gorunur?bas():dur(); },{rootMargin:"200px 0px"}).observe(kap);
  document.addEventListener("visibilitychange",()=>document.hidden?dur():bas());
  document.addEventListener("dil",yaz);
})();
