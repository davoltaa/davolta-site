// Kick'te en son alınan klipler (klipler.js -> window.DAVOLTA_CLIPS). Veri yoksa "Şu an veri yok".
(function(){
  const box=document.getElementById("kclips"); if(!box) return;
  const {esc,int}=H;
  // Küfür/argo içeren başlıklı klipler gösterilmez (js/kufur.js)
  const C=H.arr(window.DAVOLTA_CLIPS).filter(c=>H.id(c.id,/^clip_[A-Za-z0-9]+$/)&&!(window.DV_KUFUR&&window.DV_KUFUR.var(c.title)));
  const fd=s=>{ s=int(s); return Math.floor(s/60)+":"+String(s%60).padStart(2,"0"); };
  function draw(){
    if(!C.length){ box.innerHTML=veriYok(); return; }
    box.innerHTML=C.slice(0,4).map(c=>{ const th=H.url(c.thumb);
      return `<a class="vid" href="https://kick.com/davoltaa/clips/${c.id}" target="_blank" rel="noopener"><div class="th wide"${th?` data-bg="${esc(th)}"`:""}><span class="badge br">${fd(c.dur)}</span></div><div class="t">${esc(c.title)||"—"}</div><div class="m">${[c.game,c.by].filter(Boolean).map(esc).concat(H.ago(c.zaman||c.at)||[]).join(" · ")}</div></a>`; }).join("");
    lazyBg(box); H.durumNotu("klipler",box.parentElement);
    // "Tüm Kick klipleri (118)": sayı istatistik.js'ten
    const n=H.int(H.get(H.get(window.DAVOLTA_ISTAT,"kick"),"klip_sayisi")), a=document.querySelector('[data-i18n="all_kclips"]');
    if(a&&n) a.textContent=H.en()?`All ${H.fmt(n)} Kick clips →`:`${H.fmt(n)} Kick klibinin hepsi →`;
  }
  try{ draw(); }catch(e){ console.warn("klipler.js",e); box.innerHTML=veriYok(); }
  document.addEventListener("dil",()=>{ try{ draw(); }catch(e){ box.innerHTML=veriYok(); } });
})();
