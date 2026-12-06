// Üst menüdeki "Oyunlar" açılır kutusu (masaüstü) ve telefondaki "Oyunlar" satırı.
// Masaüstü: tıklayınca ya da fareyle üzerine gelince açılır; Esc, dışarı tıklama ya da fareyle çıkınca kapanır.
// Telefon: "Oyunlar" düğmesi menünün altında üç oyunun olduğu küçük bir satırı açıp kapar.
(function(){
  const fare=matchMedia("(hover: hover) and (pointer: fine)");

  // Masaüstü açılır kutu
  const dd=document.getElementById("oyDd"), btn=document.getElementById("oyBtn"), menu=document.getElementById("oyMenu");
  if(dd&&btn&&menu){
    let kapaZaman=0;
    const ac=()=>{ clearTimeout(kapaZaman); menu.hidden=false; btn.setAttribute("aria-expanded","true"); dd.classList.add("acik"); };
    const kapa=()=>{ clearTimeout(kapaZaman); menu.hidden=true; btn.setAttribute("aria-expanded","false"); dd.classList.remove("acik"); };
    btn.addEventListener("click",()=>{ menu.hidden?ac():kapa(); });
    dd.addEventListener("mouseenter",()=>{ if(fare.matches) ac(); });
    dd.addEventListener("mouseleave",()=>{ if(fare.matches){ clearTimeout(kapaZaman); kapaZaman=setTimeout(kapa,180); } });
    document.addEventListener("click",e=>{ if(!dd.contains(e.target)) kapa(); });
    dd.addEventListener("keydown",e=>{
      const linkler=[...menu.querySelectorAll("a")], i=linkler.indexOf(document.activeElement);
      if(e.key==="Escape"){ kapa(); btn.focus(); }
      else if(e.key==="ArrowDown"){ e.preventDefault(); if(menu.hidden) ac(); (linkler[i+1]||linkler[0]).focus(); }
      else if(e.key==="ArrowUp"&&i>=0){ e.preventDefault(); (linkler[i-1]||btn).focus(); }
    });
    dd.addEventListener("focusout",e=>{ if(!dd.contains(e.relatedTarget)) kapa(); });
  }

  // Telefon satırı
  const mb=document.getElementById("mOyBtn"), satir=document.getElementById("mOy");
  if(mb&&satir){
    mb.addEventListener("click",()=>{ const ac=satir.hidden; satir.hidden=!ac; mb.setAttribute("aria-expanded",String(ac)); mb.classList.toggle("cur",ac); });
  }
})();
