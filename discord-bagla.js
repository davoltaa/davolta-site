// Discord'u bağla: Kick ile giriş panelinde (#kgPan) "Discord'u bağla" satırı.
// Kick abonesi olan kişi bir kez bağlar → Davolta Discord'unda "Abone" rolü otomatik gelir, abonelik bitince gider.
// Arka uç: giris/discord.js (Worker). Discord ayarlanmamışsa satır hiç görünmez. giris.js yükler.
(function(){
  const API="https://davolta-giris.davolta.workers.dev";
  const en=()=>document.documentElement.lang==="en";
  const T={tr:{bagla:"Discord'u bağla",aciklama:"Abonelere Discord'da ⭐ Abone rolü otomatik gelir.",bagli:"Discord",rolVar:"⭐ Abone rolün var",rolBekle:"Abone rolün birazdan gelecek",aboneDegil:"Kick'te abone olunca rol otomatik gelir",kopar:"Bağı kaldır",sunucu:"Sunucuya git",
      ok:"Discord bağlandı ✓ Sunucuya da eklendin.",abone:"Discord bağlandı ✓ ⭐ Abone rolün verildi!",bekle:"Discord bağlandı ✓ Abone rolün birkaç dakika içinde gelir.",sunucu_h:"Discord bağlandı ama sunucuya eklenemedin. Davet linkiyle gir, rol kendiliğinden gelir.",iptal:"Discord bağlama iptal edildi.",sure:"Süre doldu, bir daha dener misin?",hata:"Discord bağlanamadı, bir daha dener misin?"},
    en:{bagla:"Connect Discord",aciklama:"Subscribers get the ⭐ Sub role on Discord automatically.",bagli:"Discord",rolVar:"⭐ You have the Sub role",rolBekle:"Your Sub role is on its way",aboneDegil:"Subscribe on Kick and the role comes automatically",kopar:"Disconnect",sunucu:"Open server",
      ok:"Discord connected ✓ You joined the server too.",abone:"Discord connected ✓ ⭐ Sub role given!",bekle:"Discord connected ✓ Your Sub role arrives in a few minutes.",sunucu_h:"Discord connected but couldn't add you to the server. Join with the invite link and the role will follow.",iptal:"Discord connection cancelled.",sure:"Took too long, mind trying again?",hata:"Couldn't connect Discord, mind trying again?"}};
  const t=()=>T[en()?"en":"tr"];
  const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const toast=m=>{const d=document.createElement("div");d.className="kg-toast";d.textContent=m;document.body.appendChild(d);setTimeout(()=>d.remove(),6000);};
  // Discord'dan dönüş
  const h=location.hash;
  if(h.startsWith("#discord=")){
    const s=h.slice(9); history.replaceState(null,"",location.pathname+location.search);
    const x=t(); setTimeout(()=>toast(s==="sunucu"?x.sunucu_h:(x[s]||x.hata)),400);
  }
  let durum=null, zaman=0, yukleniyor=false;
  async function yukle(zorla){
    const G=window.DV_GIRIS; if(!G||!G.me()) { durum=null; return; }
    if(!zorla&&durum&&Date.now()-zaman<60000) return;
    if(yukleniyor) return; yukleniyor=true;
    try{ const r=await fetch(API+"/discord/durum",{headers:{Authorization:"Bearer "+G.tok()}}); durum=r.ok?await r.json():null; zaman=Date.now(); }catch(e){ durum=null; }
    yukleniyor=false; ciz();
  }
  function ciz(){
    const pan=document.getElementById("kgPan"), G=window.DV_GIRIS; if(!pan||!G||!G.me()) return;
    let el=pan.querySelector(".kg-dc");
    if(!durum||!durum.ayarli){ if(el) el.remove(); return; }
    if(!el){ el=document.createElement("div"); el.className="kg-dc"; const ft=pan.querySelector(".kg-ft"); ft?pan.insertBefore(el,ft):pan.appendChild(el); }
    const x=t();
    if(!durum.bagli){
      el.innerHTML=`<button type="button" class="kg-dc-btn" data-dc="bagla">${x.bagla}</button><small>${x.aciklama}</small>`;
    } else {
      const alt=durum.rol?x.rolVar:durum.abone?x.rolBekle:x.aboneDegil;
      el.innerHTML=`<div class="kg-dc-row"><span class="kg-dc-ad">${x.bagli}: <b>${esc(durum.ad)}</b> ✓</span><button type="button" data-dc="kopar">${x.kopar}</button></div><small${durum.rol?' class="on"':""}>${alt}</small>${/^https:\/\/discord\.(gg|com)\//.test(durum.davet||"")?`<a class="kg-dc-git" href="${esc(durum.davet)}" target="_blank" rel="noopener">${x.sunucu} →</a>`:""}`;
    }
  }
  document.addEventListener("click",async e=>{
    const b=e.target.closest&&e.target.closest("[data-dc]"); if(!b) return;
    e.stopPropagation(); const G=window.DV_GIRIS; if(!G||!G.me()) return;
    b.disabled=true;
    try{
      if(b.dataset.dc==="bagla"){
        const r=await fetch(API+"/discord/bilet",{method:"POST",headers:{Authorization:"Bearer "+G.tok(),"Content-Type":"application/json"},body:JSON.stringify({p:location.pathname+location.search})});
        const j=r.ok?await r.json():null;
        if(j&&j.url&&j.url.startsWith(API+"/")) { location.href=j.url; return; }
        toast(t().hata);
      } else if(b.dataset.dc==="kopar"){
        await fetch(API+"/discord/kopar",{method:"POST",headers:{Authorization:"Bearer "+G.tok()}});
        await yukle(true);
      }
    }catch(err){ toast(t().hata); }
    b.disabled=false;
  },true);
  document.addEventListener("giris",()=>{ ciz(); yukle(false); });
  yukle(false);
})();
