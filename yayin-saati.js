// YAYIN SAATİ: sitedeki tek ayar burası (Türkiye saati).
// Tarih geldikçe listedeki sıradaki saat geçerli olur; son satır kalıcı saattir.
// Yönetim panelinden haftalık takvim kaydedilirse geri sayımda o öncelikli (icerik.js).
// Sayfada saat yazan yerler <span data-saat></span> ile işaretli, buradan doldurulur.
(function(){
  const PLAN=[
    ["2026-12-05","22:00"],   // YOL_PLANI geçişi: 5–8 Aralık
    ["2026-12-09","21:30"],   // 9–12 Aralık
    ["2026-12-13","21:00"]    // 13 Aralık'tan sonra kalıcı
  ];
  const TR=3*3600*1000;
  const saatTarih=d=>{ let s=PLAN[0][1]; for(const [g,h] of PLAN) if(g<=d) s=h; return s; };
  const saat=t=>saatTarih(new Date((t==null?Date.now():t)+TR).toISOString().slice(0,10));
  // Takvim yoksa: her gün yayın var, saat o günün plan saati. Sonraki yayın + son yayından geçen süre.
  function slot(){
    const now=Date.now(), b=new Date(now+TR), out=[];
    for(let d=-2; d<=3; d++){
      const day=Date.UTC(b.getUTCFullYear(),b.getUTCMonth(),b.getUTCDate()+d);
      const s=saatTarih(new Date(day).toISOString().slice(0,10)), [h,m]=s.split(":").map(Number);
      out.push({t:day+(h*60+m)*60000-TR, saat:s});
    }
    const nx=out.find(x=>x.t>now), pv=[...out].reverse().find(x=>x.t<=now);
    return {next:nx?{ms:nx.t-now,saat:nx.saat}:null, prevAgo:pv?now-pv.t:null};
  }
  function doldur(){
    const S=(window.DV_SLOT&&window.DV_SLOT())||slot(), s=(S.next&&S.next.saat)||saat();
    document.querySelectorAll("[data-saat]").forEach(e=>{ if(e.textContent!==s) e.textContent=s; });
  }
  window.DV_YAYIN={PLAN,saat,slot,doldur};
  doldur();
  document.addEventListener("dil",doldur);
  document.addEventListener("takvim",doldur);
})();
