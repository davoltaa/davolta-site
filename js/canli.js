// Canlı yayın durumu + sonraki yayına geri sayım. Veri: Worker /canli (Kick API, 45 sn önbellek).
(function(){
  const API="https://davolta-giris.davolta.workers.dev/canli";
  const badge=document.getElementById("heroLive"), big=document.getElementById("liveBig"), info=document.getElementById("liveInfo");
  if(!badge||!big||!info) return;
  const esc=H.esc;
  const lx=document.createElement("span"); lx.className="lx"; badge.appendChild(lx);
  const cd=document.createElement("span"); cd.className="cd"; badge.appendChild(cd);
  const ttl=document.createElement("p"); ttl.className="livet"; ttl.hidden=true; badge.insertAdjacentElement("afterend",ttl);
  badge.addEventListener("click",()=>{ if(badge.classList.contains("on")) document.getElementById("canli").scrollIntoView({behavior:"smooth"}); });
  let S={live:false};
  const en=()=>document.documentElement.lang==="en";
  // Sonraki yayın: yönetim takvimi (icerik.js) ya da yayin-saati.js; Türkiye saatiyle, ziyaretçinin saat diliminden bağımsız
  const slot=()=>{ const S2=window.DV_SLOT&&window.DV_SLOT(); return S2&&S2.next?S2:window.DV_YAYIN.slot(); };
  const next=()=>slot().next.ms;
  const soon=()=>{ const p=slot().prevAgo; return p!=null&&p<30*60000; }; // yayın saatinden sonraki 30 dk, yayın henüz açılmadıysa
  function fmt(ms,sec){ const s=Math.floor(ms/1000), h=Math.floor(s/3600), m=Math.floor(s%3600/60), x=s%60, p=n=>String(n).padStart(2,"0");
    if(en()) return h?`${h}h ${p(m)}m${sec?` ${p(x)}s`:""}`:`${m}m${sec?` ${p(x)}s`:""}`;
    return h?`${h} sa ${p(m)} dk${sec?` ${p(x)} sn`:""}`:`${m} dk${sec?` ${p(x)} sn`:""}`; }
  // Canlıyken sekme başlığının başında kırmızı nokta: başka sekmedeyken de yayının açık olduğu görünür
  const baslik=canli=>{ const t=document.title.replace(/^🔴 /,""), y=(canli?"🔴 ":"")+t; if(document.title!==y) document.title=y; };
  function render(){
    const E=en(), f=n=>Number(n||0).toLocaleString(E?"en-GB":"tr-TR");
    baslik(!!S.live);
    if(S.live){
      badge.classList.add("on"); badge.title=S.title||"";
      lx.innerHTML=`<b>${E?"LIVE NOW":"ŞU AN CANLI"}</b>${S.game?`<span class="g"> · ${esc(S.game)}</span>`:""} · 👁 ${f(S.viewers)}`;
      ttl.hidden=!S.title; ttl.innerHTML=S.title?`<b>${E?"Now":"Şimdi"}:</b> ${esc(S.title)}`:"";
      big.classList.add("on"); big.textContent=E?"LIVE":"CANLI"; big.parentNode.classList.add("on");
      info.innerHTML=`<span class="dot"></span><span>${S.game?esc(S.game)+" · ":""}<b class="t">${f(S.viewers)}</b> ${E?"watching":"izleyici"}</span>${S.title?`<span class="ttl">${esc(S.title)}</span>`:""}`;
      return;
    }
    badge.classList.remove("on"); badge.title=""; ttl.hidden=true; big.classList.remove("on"); big.textContent=slot().next.saat; big.parentNode.classList.remove("on");
    // Worker/Kick hatası: "kapalı" demeyelim, nötr kalsın
    if(S.err){ cd.textContent=""; info.innerHTML=`<span>${E?"Stream status unavailable right now":"Yayın durumu şu an alınamadı"}</span>`; return; }
    if(soon()){ cd.textContent=E?" · starting soon":" · birazdan başlıyor"; info.innerHTML=`<span>${E?"Starting soon":"Yayın birazdan başlıyor"}</span>`; return; }
    const ms=next();
    cd.textContent=E?` · in ${fmt(ms)}`:` · ${fmt(ms)} sonra`;
    info.innerHTML=`<span>${E?"Next stream in":"Sonraki yayına"}</span><span class="t">${fmt(ms,true)}</span>`;
  }
  async function poll(){ try{ const r=await fetch(API,{cache:"no-store"}); if(!r.ok){ S={live:false,err:true}; } else { const j=await r.json(); S=j&&j.err===true?{live:false,err:true}:j&&j.live===true?{live:true,title:(window.DV_KUFUR&&window.DV_KUFUR.var(j.title))?"":String(j.title||"").slice(0,140),game:String(j.game||"").slice(0,60),viewers:H.int(j.viewers)}:{live:false}; } }catch(e){ S={live:false,err:true}; } render(); }
  window.renderCanli=o=>{ if(o) S=o; render(); };
  document.addEventListener("takvim",()=>render());
  // Sekme gizliyken sorgu ve saniyelik sayaç durur, geri gelince hemen tazelenir
  let tp=0, tc=0;
  const start=()=>{ if(tp) return; poll(); tp=setInterval(poll,60000); tc=setInterval(()=>{ if(!S.live) render(); },1000); };
  const stop=()=>{ clearInterval(tp); clearInterval(tc); tp=tc=0; };
  render(); if(!document.hidden) start();
  document.addEventListener("visibilitychange",()=>document.hidden?stop():start());
  document.addEventListener("dil",render);
})();
