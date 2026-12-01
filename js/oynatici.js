// Site içi oynatıcı: YouTube videosu/Short'u, Kick klibi ya da KickBot klibine tıklayınca sayfadan çıkmadan oynatır.
// YouTube: youtube-nocookie gömme. Kick/KickBot: klibin HLS akışı (Safari'de yerel, diğerlerinde hls.js, ilk kullanımda yüklenir).
// "Kick'te izle" / "YouTube'da izle" düğmesi asıl sayfaya götürür. Esc, dışarı tıklama ve ✕ kapatır; odak pencerede kalır.
// Ctrl/Cmd/orta tık ile açmak isteyen için normal bağlantı davranışı korunur.
(function(){
  const en=()=>document.documentElement.lang==="en";
  const T=()=>en()?{close:"Close",yt:"Watch on YouTube",kick:"Watch on Kick",kb:"Watch on KickBot",err:"This clip can't be played here.",load:"Loading…",player:"Video player"}
                  :{close:"Kapat",yt:"YouTube'da izle",kick:"Kick'te izle",kb:"KickBot'ta izle",err:"Bu klip burada oynatılamadı.",load:"Yükleniyor…",player:"Video oynatıcı"};
  const KICK_IMG=/^https:\/\/clips\.kick\.com\/clips\/[A-Za-z0-9]+\/(clip_[A-Za-z0-9]+)\//;

  // Bağlantıdan ne oynatılacağını çıkar (bilinmiyorsa null: tarayıcı normal açar)
  function parse(a){
    let u; try{ u=new URL(a.href); }catch(e){ return null; }
    if(u.protocol!=="https:") return null;
    const h=u.hostname.replace(/^www\./,""), p=u.pathname;
    let m;
    if(h==="youtube.com"&&p==="/watch"&&/^[\w-]{11}$/.test(u.searchParams.get("v")||"")) return {k:"yt",id:u.searchParams.get("v"),ext:u.href};
    if(h==="youtube.com"&&(m=p.match(/^\/shorts\/([\w-]{11})$/))) return {k:"yt",id:m[1],dik:true,ext:u.href};
    if(h==="youtu.be"&&(m=p.match(/^\/([\w-]{11})$/))) return {k:"yt",id:m[1],ext:u.href};
    if(h==="kick.com"&&(m=p.match(/^\/[\w-]+\/clips\/(clip_[A-Za-z0-9]+)$/))){ const src=kickSrc(a,m[1]); return src?{k:"kick",src,ext:u.href}:null; }
    if(h==="kickbot.com"&&(m=p.match(/^\/clip\/([a-z0-9]{6,20})$/))) return {k:"kb",src:`https://clips.kickbot.com/kickbot-hls/${m[1]}/playlist.m3u8`,ext:u.href};
    return null;
  }
  // Kick klibinin akış adresi küçük resminin klasöründe: .../clip_ID/thumbnail.webp -> .../clip_ID/playlist.m3u8
  function kickSrc(a,id){
    const cands=[];
    a.querySelectorAll("img").forEach(i=>cands.push(i.currentSrc||i.src));
    [a,...a.querySelectorAll("*")].forEach(e=>{ if(e.dataset){ cands.push(e.dataset.bg,e.dataset.kbg); } const bg=e.style&&e.style.backgroundImage; if(bg){ const mm=bg.match(/url\(["']?([^"')]+)/); if(mm) cands.push(mm[1]); } });
    const lists=[window.DAVOLTA_CLIPS,window.DAVOLTA_ALL&&window.DAVOLTA_ALL.items];
    lists.forEach(L=>Array.isArray(L)&&L.forEach(c=>{ if(c&&c.id===id) cands.push(c.thumb,c.img); }));
    for(const c of cands){ const mm=typeof c==="string"&&c.match(KICK_IMG); if(mm&&mm[1]===id) return mm[0]+"playlist.m3u8"; }
    return null;
  }

  let box, stage, title, extA, closeB, last, hls=null;
  function build(){
    box=document.createElement("div"); box.className="dvp"; box.hidden=true;
    box.innerHTML=`<div class="dvp-bg" data-kapat></div><div class="dvp-win" role="dialog" aria-modal="true"><div class="dvp-hd"><b class="dvp-t"></b><button type="button" class="dvp-x" data-kapat>✕</button></div><div class="dvp-st"></div><div class="dvp-ft"><a class="dvp-ext" target="_blank" rel="noopener"></a></div></div>`;
    document.body.appendChild(box);
    stage=box.querySelector(".dvp-st"); title=box.querySelector(".dvp-t"); extA=box.querySelector(".dvp-ext"); closeB=box.querySelector(".dvp-x");
    box.addEventListener("click",e=>{ if(e.target.closest("[data-kapat]")) kapat(); });
    box.addEventListener("keydown",e=>{
      if(e.key==="Escape"){ e.preventDefault(); kapat(); return; }
      if(e.key!=="Tab") return;
      const f=[...box.querySelectorAll("button,a[href],video,iframe")].filter(x=>!x.hidden&&x.offsetParent!==null);
      if(!f.length) return; const i=f.indexOf(document.activeElement);
      if(e.shiftKey&&i<=0){ e.preventDefault(); f[f.length-1].focus(); } else if(!e.shiftKey&&i===f.length-1){ e.preventDefault(); f[0].focus(); }
    });
  }
  function hata(){ const t=T(); stage.innerHTML=""; const p=document.createElement("p"); p.className="dvp-err"; p.textContent=t.err; stage.appendChild(p); }
  let hlsYuk=null;
  const hlsGetir=()=>hlsYuk||(hlsYuk=new Promise((ok,no)=>{ if(window.Hls) return ok(window.Hls); const s=document.createElement("script"); s.src="js/vendor/hls.light.min.js"; s.onload=()=>ok(window.Hls); s.onerror=no; document.head.appendChild(s); }));
  function oynat(src){
    const v=document.createElement("video"); v.controls=true; v.autoplay=true; v.playsInline=true; v.setAttribute("playsinline",""); v.preload="auto";
    stage.appendChild(v);
    v.addEventListener("error",hata,{once:true});
    const yerel=()=>{ if(v.canPlayType("application/vnd.apple.mpegurl")){ v.src=src; v.play().catch(()=>{}); } else hata(); };
    // MSE varsa hls.js (Chrome "maybe" deyip oynatamayabiliyor); yoksa (eski iPhone) tarayıcının kendi HLS'i
    if(!(window.MediaSource||window.ManagedMediaSource)){ yerel(); return; }
    hlsGetir().then(Hls=>{
      if(!Hls||!Hls.isSupported()){ yerel(); return; }
      if(box.hidden) return;
      hls=new Hls({enableWorker:false,capLevelToPlayerSize:true});
      hls.on(Hls.Events.ERROR,(_,d)=>{ if(d&&d.fatal){ hls.destroy(); hls=null; hata(); } });
      hls.loadSource(src); hls.attachMedia(v); hls.on(Hls.Events.MANIFEST_PARSED,()=>v.play().catch(()=>{}));
    }).catch(yerel);
  }
  function ac(o,a){
    if(!box) build();
    const t=T(), ad=(a.querySelector(".t")||a).textContent.trim().slice(0,120)||t.player;
    last=a; title.textContent=ad; box.querySelector(".dvp-win").setAttribute("aria-label",ad);
    closeB.setAttribute("aria-label",t.close); closeB.title=t.close;
    extA.href=o.ext; extA.textContent=(o.k==="yt"?t.yt:o.k==="kb"?t.kb:t.kick)+" ↗";
    box.classList.toggle("dik",!!o.dik); stage.innerHTML="";
    if(o.k==="yt"){
      const f=document.createElement("iframe");
      f.src=`https://www.youtube-nocookie.com/embed/${o.id}?autoplay=1&rel=0&playsinline=1&modestbranding=1`;
      f.title=ad; f.allow="autoplay; encrypted-media; picture-in-picture; fullscreen"; f.allowFullscreen=true; f.referrerPolicy="strict-origin-when-cross-origin";
      stage.appendChild(f);
    } else oynat(o.src);
    box.hidden=false; document.documentElement.classList.add("dvp-acik");
    closeB.focus();
  }
  function kapat(){
    if(!box||box.hidden) return;
    if(hls){ hls.destroy(); hls=null; }
    stage.querySelectorAll("video").forEach(v=>{ v.pause(); v.removeAttribute("src"); v.load(); });
    stage.innerHTML=""; box.hidden=true; document.documentElement.classList.remove("dvp-acik");
    if(last&&document.contains(last)) last.focus({preventScroll:true});
  }
  document.addEventListener("click",e=>{
    if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey) return;
    const a=e.target.closest&&e.target.closest("a[href]"); if(!a||a.closest(".dvp")||a.hasAttribute("data-dis")) return;
    const o=parse(a); if(!o) return;
    e.preventDefault(); ac(o,a);
  });
  window.dvpKapat=kapat;
})();
