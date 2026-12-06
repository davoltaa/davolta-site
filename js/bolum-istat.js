// Elle yazılmış sayılar yerine istatistik.js (window.DAVOLTA_ISTAT, her gün 06:00 TR):
// hero toplam takipçi, sosyal medya kartları, "Yeni çıkanlar", "En çok izlenenler", markalar bölümündeki inceleme izlenmesi.
// Veri yoksa HTML'deki eski sabit değerler kalır. Dil değişince yeniden çizilir.
(function(){
  const I=window.DAVOLTA_ISTAT; if(!I||typeof I!=="object") return;
  const {esc,int,fmt,en,get,arr}=H;
  const Y=get(I,"youtube")||{}, TK=get(I,"takipci")||{};
  const vidUrl=x=>{ const id=H.id(x.id,/^[\w-]{11}$/); return id?(x.t==="short"?`https://www.youtube.com/shorts/${id}`:`https://www.youtube.com/watch?v=${id}`):""; };
  const thumb=x=>{ const id=H.id(x.id,/^[\w-]{11}$/); return id?`https://i.ytimg.com/vi/${id}/hqdefault.jpg`:""; };
  const fd=s=>{ s=int(s); if(!s) return ""; const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60,p=n=>String(n).padStart(2,"0"); return h?`${h}:${p(m)}:${p(x)}`:`${m}:${p(x)}`; };

  // Küçük sürpriz: sayı kartı ekrana ilk girdiğinde 0'dan gerçek değere sayar. Metin baştan doğru yazılır (JS/IO yoksa da doğru kalır);
  // hareket azaltma tercihinde ya da sayfa gizliyken çalışmaz, her öğe bir kez sayar.
  const AZ=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const io="IntersectionObserver" in window&&!AZ?new IntersectionObserver(es=>es.forEach(e=>{ if(!e.isIntersecting) return; io.unobserve(e.target);
    const el=e.target, n=+el.dataset.hedef, t0=performance.now(), sure=1100; if(!n||document.hidden) return;
    const adim=t=>{ const u=Math.min(1,(t-t0)/sure), v=Math.round(n*(1-Math.pow(1-u,3))); el.textContent=fmt(v); if(u<1) requestAnimationFrame(adim); else el.textContent=fmt(n); };
    requestAnimationFrame(adim); }),{threshold:.6}):null;
  const sayac=(el,n)=>{ if(!io||el.dataset.sayildi) return; el.dataset.sayildi="1"; el.dataset.hedef=n; io.observe(el); };

  // Takipçi hedef çubuğu: toplam takipçinin bir sonraki yuvarlak hedefe ilerlemesi. Bir hedef (adımın katı) önceki ziyaretten
  // bu yana geçildiyse çubuk ekrana girince bir kez konfeti patlar. Çubuğa tıklamak küçük bir konfeti atar (sürpriz).
  // Hareket azaltma tercihinde konfeti yok, sadece yazı. Ziyaretçinin son gördüğü toplam yalnızca bu cihazda (localStorage).
  const RENK=["#53fc18","#36e5d3","#e7b45a","#ff2b4a","#e1306c","#9af5ec"];
  function konfeti(x,y,adet){ if(AZ) return; const k=document.createElement("div"); k.className="konfeti"; k.setAttribute("aria-hidden","true");
    for(let i=0;i<adet;i++){ const p=document.createElement("i"), a=Math.random()*Math.PI*2, h=160+Math.random()*260;
      p.style.cssText=`--x:${x}px;--y:${y}px;--c:${RENK[i%RENK.length]};--dx:${Math.cos(a)*h}px;--dy:${Math.sin(a)*h*.6+220+Math.random()*200}px;--r:${(Math.random()-.5)*900}deg;--s:${1.4+Math.random()*1.1}s`;
      k.appendChild(p); }
    document.body.appendChild(k); setTimeout(()=>k.remove(),2800); }
  let hedefKutu=null, hedefIO=null, hedefGecilen;
  function hedef(tot,E){
    const plats=document.querySelector("#kanallar .plats"); if(!tot||!plats) return;
    const adim=tot<1000?100:tot<10000?500:tot<100000?5000:50000, h=Math.floor(tot/adim)*adim+adim, onceki=h-adim, kalan=h-tot;
    let gecilen=hedefGecilen;
    if(gecilen===undefined) try{ gecilen=null; const son=+localStorage.getItem("dv_hedef_son")||0; if(son&&son<tot){ const m=Math.floor(tot/adim)*adim; if(m>son&&m>0) gecilen=m; } localStorage.setItem("dv_hedef_son",String(tot)); }catch(e){}
    hedefGecilen=gecilen; // dil değişip yeniden çizilince kutlama yazısı kaybolmasın
    if(!hedefKutu){ hedefKutu=document.createElement("button"); hedefKutu.type="button"; hedefKutu.className="hedef"; plats.insertAdjacentElement("afterend",hedefKutu);
      let sonTik=0; hedefKutu.addEventListener("click",e=>{ if(Date.now()-sonTik<1500) return; sonTik=Date.now(); konfeti(e.clientX,e.clientY,26); }); }
    const yuzde=Math.max(2,Math.min(100,(tot-onceki)/adim*100)).toFixed(1);
    hedefKutu.style.setProperty("--w",yuzde+"%");
    hedefKutu.setAttribute("aria-label",E?`Next goal ${fmt(h)} followers, ${fmt(kalan)} to go`:`Sıradaki hedef ${fmt(h)} takipçi, ${fmt(kalan)} kaldı`);
    hedefKutu.innerHTML=`<span class="ht"><span>${E?"Next goal":"Sıradaki hedef"}: <b>${fmt(h)}</b> ${E?"followers":"takipçi"}${gecilen?`<span class="hk">🎉 ${fmt(gecilen)} ${E?"passed!":"geçildi!"}</span>`:""}</span><span><b>${fmt(kalan)}</b> ${E?"to go":"kaldı"} · ${fmt(tot)}/${fmt(h)}</span></span><span class="hb"><i></i></span>`;
    // Çubuk ekrana girince dolsun (ve hedef geçildiyse bir kez konfeti)
    if(hedefIO) hedefIO.disconnect();
    if(!("IntersectionObserver" in window)||AZ){ hedefKutu.classList.add("dolu"); return; }
    hedefIO=new IntersectionObserver(es=>es.forEach(en_=>{ if(!en_.isIntersecting) return; hedefIO.disconnect(); hedefKutu.classList.add("dolu");
      if(gecilen&&!hedefKutu.dataset.kutlandi){ hedefKutu.dataset.kutlandi="1"; const r=hedefKutu.getBoundingClientRect(); setTimeout(()=>konfeti(r.left+r.width/2,r.top+r.height/2,90),700); } }),{threshold:.7});
    hedefIO.observe(hedefKutu);
  }

  function draw(){
    const E=en(), T=E?{views:"views",short:"Short",video:"Video",elle:"entered manually",oto:"updated automatically",fol:"followers, 4 platforms"}
                     :{views:"izlenme",short:"Short",video:"Video",elle:"elle girildi",oto:"otomatik güncellendi",fol:"takipçi, 4 platform"};
    // Hero: toplam takipçi
    const tot=int(I.toplam_takipci), tag=document.querySelector(".photo .tag");
    // Küsuratsız, aşağı yuvarlanmış: 3684 -> "3.600+" (yukarı yuvarlamak abartı olur)
    if(tot&&tag){ const st=tot>=1000?100:tot>=100?10:1, r=Math.floor(tot/st)*st; const b=tag.querySelector("b"); b.textContent=fmt(r)+(r<tot?"+":""); b.title=fmt(tot); }
    // Sosyal medya kartları (Kick, YouTube, Instagram, TikTok sırasıyla)
    const keys={"kick.com":"kick","www.youtube.com":"youtube","www.instagram.com":"instagram","www.tiktok.com":"tiktok"};
    document.querySelectorAll("#kanallar .plat").forEach(a=>{ let host=""; try{ host=new URL(a.href).hostname; }catch(e){}
      const k=keys[host], v=k&&get(TK,k), n=v&&int(v.n), el=a.querySelector(".n"); if(!n||!el) return;
      el.textContent=fmt(n); sayac(el,n); const when=H.date(v.tarih,{day:"numeric",month:"long"});
      el.title=`${v.kaynak==="elle"?T.elle:T.oto}${when?" · "+when:""}`; });
    hedef(tot,E);
    // Yeni çıkanlar (son uzun videolar) ve En çok izlenenler
    const grids=document.querySelectorAll("#videolar .grid4");
    const card=(x,tall)=>{ const u=vidUrl(x), im=thumb(x); if(!u) return "";
      const when=H.ago(x.ts||x.date), meta=[x.views?`${fmt(int(x.views))} ${T.views}`:"",when].filter(Boolean).join(" · ");
      return `<a class="vid" href="${u}" target="_blank" rel="noopener"><div class="th ${tall?"tall":"wide"}"${im?` data-bg="${im}"`:""}>${tall?`<span class="views">${esc(H.compact(x.views))}</span>`:(fd(x.dur)?`<span class="badge br">${fd(x.dur)}</span>`:"")}</div><div class="t">${esc(x.title)||"—"}</div><div class="m">${tall?(x.t==="short"?T.short:T.video):meta}</div></a>`; };
    const yeni=arr(Y.son_videolar).slice(0,4), top=arr(Y.en_cok_izlenen_tum).slice(0,4);
    if(grids[0]&&yeni.length){ grids[0].innerHTML=yeni.map(x=>card(x,false)).join(""); lazyBg(grids[0]); }
    if(grids[1]&&top.length){ grids[1].innerHTML=top.map(x=>card(x,true)).join(""); lazyBg(grids[1]); }
    // Markalar: Havit inceleme izlenmesi
    const havit=[...arr(Y.en_cok_izlenen),...arr(Y.en_cok_izlenen_tum),...arr(Y.en_cok_izlenen_short)].find(x=>x.id==="HwyoyySY8xw");
    const pb=document.getElementById("p1b"); if(pb&&havit&&int(havit.views)) pb.textContent=H.compact(havit.views);
    // Sponsorluk bölümü: kitle özeti (yalnızca istatistik.js'teki gerçek sayılar, aşağı yuvarlanmış)
    const asagi=n=>{ n=int(n); const st=n>=100000?10000:n>=10000?1000:n>=1000?100:n>=100?10:1; return Math.floor(n/st)*st; };
    const set=(id,v)=>{ const e=document.getElementById(id); if(e&&v) e.textContent=v; };
    if(tot) set("sp_top",fmt(asagi(tot))+(asagi(tot)<tot?"+":""));
    const izl=int(Y.toplam_izlenme); if(izl){ const r=asagi(izl); set("sp_izl",H.compact(r)+(r<izl?"+":"")); }
    if(int(Y.video_sayisi)||int(Y.short_sayisi)) set("sp_ic",`${int(Y.video_sayisi)} · ${int(Y.short_sayisi)}`);
    const kar=[...arr(Y.en_cok_izlenen),...arr(Y.en_cok_izlenen_tum)].find(x=>x.id==="5Yxhaj7ohJU"); if(kar&&int(kar.views)) set("sp_o1v",H.compact(kar.views));
    const spp=document.getElementById("sp_plat");
    if(spp){ const L=[["kick","Kick","var(--kick)"],["youtube","YouTube","var(--yt)"],["instagram","Instagram","#ff5c8a"],["tiktok","TikTok","#25f4ee"]].map(([k,ad,c])=>({ad,c,n:int((get(TK,k)||{}).n)})).filter(x=>x.n);
      const mx=Math.max(1,...L.map(x=>x.n));
      spp.innerHTML=L.map(x=>`<div class="sp-bar"><span>${esc(x.ad)}</span><i style="--w:${(x.n/mx*100).toFixed(1)}%;--c:${x.c}"></i><b>${fmt(x.n)}</b></div>`).join(""); }
    H.durumNotu("istatistik",document.querySelector("#kanallar .wrap"));
  }
  try{ draw(); }catch(e){ console.warn("istatistik.js okunamadı",e); }
  document.addEventListener("dil",()=>{ try{ draw(); }catch(e){} });
})();
