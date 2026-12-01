// Canlı yayın durumu + sonraki yayına geri sayım. Veri: Worker /canli (Kick API, 45 sn önbellek).
(function(){
  const API="https://davolta-giris.davolta.workers.dev/canli";
  const badge=document.getElementById("heroLive"), big=document.getElementById("liveBig"), info=document.getElementById("liveInfo");
  if(!badge||!big||!info) return;
  const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const lx=document.createElement("span"); lx.className="lx"; badge.appendChild(lx);
  const cd=document.createElement("span"); cd.className="cd"; badge.appendChild(cd);
  const ttl=document.createElement("p"); ttl.className="livet"; ttl.hidden=true; badge.insertAdjacentElement("afterend",ttl);
  badge.addEventListener("click",()=>{ if(badge.classList.contains("on")) document.getElementById("canli").scrollIntoView({behavior:"smooth"}); });
  let S={live:false};
  const en=()=>document.documentElement.lang==="en";
  // Sonraki 22:00 (Türkiye, UTC+3 = 19:00 UTC); ziyaretçinin saat diliminden bağımsız
  function next(){ const S2=window.DV_SLOT&&window.DV_SLOT(); if(S2&&S2.next) return S2.next.ms; const n=new Date(), t=new Date(Date.UTC(n.getUTCFullYear(),n.getUTCMonth(),n.getUTCDate(),19,0,0)); if(n>=t) t.setUTCDate(t.getUTCDate()+1); return t-n; }
  const soon=()=>{ const S2=window.DV_SLOT&&window.DV_SLOT(); if(S2) return S2.prevAgo!=null&&S2.prevAgo<30*60000; const ms=next(); return ms>=86400000-30*60000; }; // 22:00–22:30 arası, yayın henüz açılmadıysa
  function fmt(ms,sec){ const s=Math.floor(ms/1000), h=Math.floor(s/3600), m=Math.floor(s%3600/60), x=s%60, p=n=>String(n).padStart(2,"0");
    if(en()) return h?`${h}h ${p(m)}m${sec?` ${p(x)}s`:""}`:`${m}m${sec?` ${p(x)}s`:""}`;
    return h?`${h} sa ${p(m)} dk${sec?` ${p(x)} sn`:""}`:`${m} dk${sec?` ${p(x)} sn`:""}`; }
  function render(){
    const E=en(), f=n=>Number(n||0).toLocaleString(E?"en-GB":"tr-TR");
    if(S.live){
      badge.classList.add("on"); badge.title=S.title||"";
      lx.innerHTML=`<b>${E?"LIVE NOW":"ŞU AN CANLI"}</b>${S.game?`<span class="g"> · ${esc(S.game)}</span>`:""} · 👁 ${f(S.viewers)}`;
      ttl.hidden=!S.title; ttl.innerHTML=S.title?`<b>${E?"Now":"Şimdi"}:</b> ${esc(S.title)}`:"";
      big.classList.add("on"); big.textContent=E?"LIVE":"CANLI"; big.parentNode.classList.add("on");
      info.innerHTML=`<span class="dot"></span><span>${S.game?esc(S.game)+" · ":""}<b class="t">${f(S.viewers)}</b> ${E?"watching":"izleyici"}</span>${S.title?`<span class="ttl">${esc(S.title)}</span>`:""}`;
      return;
    }
    badge.classList.remove("on"); badge.title=""; ttl.hidden=true; big.classList.remove("on"); big.textContent=((window.DV_SLOT&&window.DV_SLOT())||{next:null}).next?.saat||"22:00"; big.parentNode.classList.remove("on");
    if(soon()){ cd.textContent=E?" · starting soon":" · birazdan başlıyor"; info.innerHTML=`<span>${E?"Starting soon":"Yayın birazdan başlıyor"}</span>`; return; }
    const ms=next();
    cd.textContent=E?` · in ${fmt(ms)}`:` · ${fmt(ms)} sonra`;
    info.innerHTML=`<span>${E?"Next stream in":"Sonraki yayına"}</span><span class="t">${fmt(ms,true)}</span>`;
  }
  async function poll(){ try{ const r=await fetch(API,{cache:"no-store"}); if(r.ok){ const j=await r.json(); S=j&&j.live?j:{live:false}; } }catch(e){ S={live:false}; } render(); }
  window.renderCanli=o=>{ if(o) S=o; render(); };
  document.addEventListener("takvim",()=>render());
  render(); poll(); setInterval(poll,60000); setInterval(()=>{ if(!S.live) render(); },1000);
  document.querySelectorAll(".lang button").forEach(b=>b.addEventListener("click",render));
})();
