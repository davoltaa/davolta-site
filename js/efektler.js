(function(){
  const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
  // son Kick klipleri
  const C=(Array.isArray(window.DAVOLTA_CLIPS)?window.DAVOLTA_CLIPS:[]).filter(c=>c&&/^clip_\w+$/.test(c.id||"")), box=document.getElementById("kclips");
  if(box){ const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
    const fd=s=>{const m=Math.floor(s/60),x=s%60;return m+":"+String(x).padStart(2,"0")};
    const safe=u=>/^https:\/\/[^\s"'<>()]+$/.test(u||"")?u:"";
    box.innerHTML=!C.length?veriYok():C.slice(0,4).map(c=>`<a class="vid" href="https://kick.com/davoltaa/clips/${c.id}" target="_blank" rel="noopener"><div class="th wide"${safe(c.thumb)?` data-bg="${safe(c.thumb)}"`:""}><span class="badge br">${fd(+c.dur||0)}</span></div><div class="t">${esc(c.title)||"—"}</div><div class="m">${esc(c.game)} · ${esc(c.by)}</div></a>`).join(""); }
  // bölüm görününce başlık parıltısı
  const io=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add("in-view"); io.unobserve(e.target);} }),{threshold:.25});
  document.querySelectorAll("section").forEach(s=>io.observe(s));
  if(reduce) return;
  // fareyi takip eden ışık + eğim
  document.addEventListener("pointermove",e=>{ const el=e.target.closest(".plat,.vid,.card,.pod,.gift"); if(!el) return;
    const r=el.getBoundingClientRect(), x=e.clientX-r.left, y=e.clientY-r.top;
    el.style.setProperty("--mx",x+"px"); el.style.setProperty("--my",y+"px");
    if(matchMedia("(hover:hover)").matches){ el.classList.add("tilt"); el.style.setProperty("--ry",((x/r.width)-.5)*6+"deg"); el.style.setProperty("--rx",(.5-(y/r.height))*6+"deg"); } },{passive:true});
  document.addEventListener("pointerout",e=>{ const el=e.target.closest&&e.target.closest(".tilt"); if(el&&!el.contains(e.relatedTarget)) el.classList.remove("tilt"); });
  // arka planda süzülen kıvılcımlar (hafif)
  const cv=document.getElementById("fx"), cx=cv.getContext("2d"); let W,H,P=[];
  const size=()=>{W=cv.width=innerWidth*devicePixelRatio;H=cv.height=innerHeight*devicePixelRatio;cv.style.width=innerWidth+"px";cv.style.height=innerHeight+"px";};
  size(); addEventListener("resize",size);
  const N=Math.min(46,Math.round(innerWidth/30));
  for(let i=0;i<N;i++) P.push({x:Math.random()*W,y:Math.random()*H,r:(Math.random()*1.6+.4)*devicePixelRatio,v:(Math.random()*.35+.08)*devicePixelRatio,g:Math.random()<.18});
  let last=0; (function loop(t){ if(document.hidden){requestAnimationFrame(loop);return;} if(t-last>33){ last=t; cx.clearRect(0,0,W,H);
    for(const p of P){ p.y-=p.v; p.x+=Math.sin((t/1500)+p.y/90)*.25*devicePixelRatio; if(p.y<-10){p.y=H+10;p.x=Math.random()*W;}
      cx.beginPath(); cx.arc(p.x,p.y,p.r,0,6.283); cx.fillStyle=p.g?"rgba(231,180,90,.55)":"rgba(54,229,211,.45)"; cx.shadowBlur=8*devicePixelRatio; cx.shadowColor=p.g?"#e7b45a":"#36e5d3"; cx.fill(); } }
    requestAnimationFrame(loop); })(0);
})();
