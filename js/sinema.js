// Sinema modu: dar ekranda Kamp / Sohbet sekmeleri. İkisi aynı yerde durur, biri görünmez olur
// (kamp tuvali boyutunu korur, sohbet her seferinde yeniden yüklenmez).
(function(){
  const iz=document.querySelector(".sn-izgara"), k=document.getElementById("snSekKamp"), s=document.getElementById("snSekSohbet");
  if(!iz||!k||!s) return;
  function sec(sohbet){ iz.classList.toggle("sohbette",sohbet); k.setAttribute("aria-selected",String(!sohbet)); s.setAttribute("aria-selected",String(sohbet)); }
  k.addEventListener("click",()=>sec(false)); s.addEventListener("click",()=>sec(true));
  [k,s].forEach(b=>b.addEventListener("keydown",e=>{ if(e.key==="ArrowRight"||e.key==="ArrowLeft"){ const o=b===k?s:k; o.focus(); o.click(); } }));
})();
