(function(){ const bar=document.getElementById("sbar"); const links=[...document.querySelectorAll('.nav a[href^="#"],.mnav a[href^="#"]')];
  const secs=[...new Set(links.map(a=>a.getAttribute("href")))].map(h=>document.querySelector(h)).filter(Boolean).sort((a,b)=>a.offsetTop-b.offsetTop);
  let tick=false; const upd=()=>{ const h=document.documentElement; bar.style.transform=`scaleX(${h.scrollTop/(h.scrollHeight-h.clientHeight)||0})`;
    let cur=null; secs.forEach(s=>{ if(s.getBoundingClientRect().top<innerHeight*.35) cur="#"+s.id; });
    links.forEach(a=>a.classList.toggle("cur",a.getAttribute("href")===cur));
    const m=document.querySelector(".mnav a.cur"); if(m&&m.dataset.lastcur!=="1"){ document.querySelectorAll(".mnav a").forEach(x=>x.dataset.lastcur=""); m.dataset.lastcur="1"; m.scrollIntoView({inline:"center",block:"nearest",behavior:"smooth"}); }
    tick=false; };
  addEventListener("scroll",()=>{ if(!tick){ tick=true; requestAnimationFrame(upd);} },{passive:true}); upd();
})();
