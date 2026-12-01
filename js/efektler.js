// Görsel efektler: kaydırma çubuğu, belirme, başlık parıltısı, kart ışığı/eğimi, arka plan kıvılcımları.
// Performans kuralları: görünmeyen yerde ve arka plan sekmesinde durur, mobilde hafifler, reduced-motion'da kapanır.
(function(){
  const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine=matchMedia("(hover:hover) and (pointer:fine)").matches;
  const weak=(navigator.hardwareConcurrency||8)<=4||(navigator.connection&&navigator.connection.saveData)||innerWidth<700;
  const root=document.documentElement;
  if(weak) root.classList.add("hafif");

  // 1) Kaydırma çubuğu + menüde aktif bölüm (bölüm konumları önbellekte, kaydırmada yerleşim hesabı yok)
  (function(){ const bar=document.getElementById("sbar"); if(!bar) return;
    const links=[...document.querySelectorAll('.nav a[href^="#"],.mnav a[href^="#"]')];
    let secs=[], max=1, lastCur;
    const measure=()=>{ max=Math.max(1,root.scrollHeight-root.clientHeight);
      secs=[...new Set(links.map(a=>a.getAttribute("href")))].map(h=>{ try{ return document.querySelector(h); }catch(e){ return null; } }).filter(Boolean)
        .map(s=>({id:"#"+s.id,top:s.getBoundingClientRect().top+scrollY})).sort((a,b)=>a.top-b.top); };
    let tick=false;
    const upd=()=>{ tick=false; const y=scrollY; bar.style.transform=`scaleX(${Math.min(1,y/max)})`;
      let cur=null; for(const s of secs){ if(s.top-y<innerHeight*.35) cur=s.id; }
      if(cur===lastCur) return; lastCur=cur;
      links.forEach(a=>{ const on=a.getAttribute("href")===cur; a.classList.toggle("cur",on); if(on) a.setAttribute("aria-current","true"); else a.removeAttribute("aria-current"); });
      const m=document.querySelector(".mnav a.cur"); if(m) m.scrollIntoView({inline:"center",block:"nearest",behavior:reduce?"auto":"smooth"}); };
    measure(); addEventListener("load",()=>{ measure(); upd(); }); addEventListener("resize",()=>{ measure(); upd(); },{passive:true});
    if("ResizeObserver" in window) new ResizeObserver(()=>{ measure(); }).observe(document.body);
    addEventListener("scroll",()=>{ if(!tick){ tick=true; requestAnimationFrame(upd); } },{passive:true}); upd();
  })();

  // 2) Kaydırınca beliren öğeler
  if(!reduce){
    root.classList.add("js");
    // Hero (ilk ekran) bilerek yok: görünmez başlarsa LCP gecikiyor
    const groups=["section .head",".plats > *",".grid4 > *",".grid2 > *",".livebox > *",".podium > *",".comm > *",".offer > *",".proof > div",".contact .wrap > *",".clipcols h3",".note"];
    groups.forEach(sel=>document.querySelectorAll(sel).forEach((e,i)=>{ e.classList.add("rv"); e.style.setProperty("--d",(Math.min(i,7)*0.08)+"s"); }));
    // Daha zengin geçişler: grup başlıkları piksel piksel açılır, kartlar zıplayarak, iki sütunlu bloklar yanlardan gelir
    document.querySelectorAll(".grup").forEach(e=>e.classList.add("rv"));
    [".yaplar > *",".offer > *",".plats > *",".grid4 > *",".grid2 > *"].forEach(sel=>document.querySelectorAll(sel).forEach(e=>{ e.classList.add("rv","rv-pop"); }));
    document.querySelectorAll(".yaplar > *").forEach((e,i)=>e.style.setProperty("--d",(0.25+Math.min(i,7)*0.06)+"s"));
    document.querySelectorAll(".sp-ust > *, .livebox > *, .clipcols > *, .comm > *").forEach(e=>{ e.classList.add("rv",e.previousElementSibling?"rv-sag":"rv-sol"); });
    const io=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target); } }),{threshold:.15,rootMargin:"0px 0px -40px 0px"});
    document.querySelectorAll(".rv, .ayin").forEach(e=>io.observe(e));
  }

  // 3) Bölüm görününce başlık parıltısı (bir kez) + ekran dışındaki sürekli animasyonları duraklat
  const once=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add("in-view"); once.unobserve(e.target); } }),{threshold:.25});
  document.querySelectorAll("section").forEach(s=>once.observe(s));
  const pause=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle("durdu",!e.isIntersecting)),{rootMargin:"100px 0px"});
  document.querySelectorAll(".hero,#ayin,#canli").forEach(s=>pause.observe(s));

  if(reduce) return;

  // 4) Kartlarda fareyi izleyen ışık + hafif 3B eğim (yalnızca fare; olay başına değil kare başına bir hesap)
  if(fine){
    let pend=null, raf=0, curEl=null;
    const apply=()=>{ raf=0; const e=pend; if(!e) return; const el=e.target.closest&&e.target.closest(".plat,.vid,.card,.pod,.gift");
      if(curEl&&curEl!==el) curEl.classList.remove("tilt"); curEl=el; if(!el) return;
      const r=el.getBoundingClientRect(), x=e.clientX-r.left, y=e.clientY-r.top;
      el.style.setProperty("--mx",x+"px"); el.style.setProperty("--my",y+"px");
      el.classList.add("tilt"); el.style.setProperty("--ry",((x/r.width)-.5)*6+"deg"); el.style.setProperty("--rx",(.5-(y/r.height))*6+"deg"); };
    document.addEventListener("pointermove",e=>{ pend=e; if(!raf) raf=requestAnimationFrame(apply); },{passive:true});
    document.addEventListener("pointerout",e=>{ const el=e.target.closest&&e.target.closest(".tilt"); if(el&&!el.contains(e.relatedTarget)){ el.classList.remove("tilt"); if(curEl===el) curEl=null; } });
  }

  // 4b) Gece gökyüzünde ara sıra kayan yıldız (zayıf cihazda yok, sekme gizliyken yok)
  if(!weak){ const kay=()=>{ setTimeout(kay,9000+Math.random()*12000); if(document.hidden) return;
      const m=document.createElement("i"); m.className="meteor"; m.style.left=(Math.random()*70)+"vw"; m.style.top=(Math.random()*35)+"vh";
      document.body.appendChild(m); m.addEventListener("animationend",()=>m.remove(),{once:true}); setTimeout(()=>m.remove(),3000); };
    setTimeout(kay,4000); }

  // 5) Arka planda süzülen kıvılcımlar: hazır parıltı resmi (shadowBlur yok), 30 fps, sekme gizliyken tamamen durur
  const cv=document.getElementById("fx"); if(!cv) return;
  if(weak){ cv.remove(); return; }
  const cx=cv.getContext("2d"), dpr=Math.min(1.5,devicePixelRatio||1); let W=0,Hh=0;
  const size=()=>{ W=cv.width=Math.round(innerWidth*dpr); Hh=cv.height=Math.round(innerHeight*dpr); cv.style.width=innerWidth+"px"; cv.style.height=innerHeight+"px"; };
  size(); let rs; addEventListener("resize",()=>{ clearTimeout(rs); rs=setTimeout(size,150); },{passive:true});
  const sprite=(col)=>{ const s=document.createElement("canvas"), R=16; s.width=s.height=R*2; const g=s.getContext("2d"), gr=g.createRadialGradient(R,R,0,R,R,R);
    gr.addColorStop(0,col.replace("A","1")); gr.addColorStop(.18,col.replace("A",".8")); gr.addColorStop(.45,col.replace("A",".18")); gr.addColorStop(1,col.replace("A","0"));
    g.fillStyle=gr; g.fillRect(0,0,R*2,R*2); return s; };
  const SP=[sprite("rgba(54,229,211,A)"),sprite("rgba(231,180,90,A)")];
  const N=Math.min(40,Math.round(innerWidth/32)), P=[];
  for(let i=0;i<N;i++) P.push({x:Math.random()*W,y:Math.random()*Hh,s:(Math.random()*1.6+.4)*dpr*5,v:(Math.random()*.35+.08)*dpr,g:Math.random()<.18?1:0});
  let last=0, id=0;
  const loop=t=>{ id=requestAnimationFrame(loop); if(t-last<33) return; last=t; cx.clearRect(0,0,W,Hh);
    for(const p of P){ p.y-=p.v; p.x+=Math.sin((t/1500)+p.y/90)*.25*dpr; if(p.y<-20){ p.y=Hh+20; p.x=Math.random()*W; }
      cx.globalAlpha=p.g?.6:.5; cx.drawImage(SP[p.g],p.x-p.s,p.y-p.s,p.s*2,p.s*2); } };
  const start=()=>{ if(!id) id=requestAnimationFrame(loop); }, stop=()=>{ cancelAnimationFrame(id); id=0; };
  document.addEventListener("visibilitychange",()=>document.hidden?stop():start());
  if(!document.hidden) start();
})();
