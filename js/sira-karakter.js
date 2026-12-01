// "En sıkı izleyiciler": tablo satırları ve 1-2-3 kartları kişinin kendi rengi + (varsa) kendi piksel karakteriyle.
// Renk: kişinin sitede seçtiği isim rengi (DV_ISIM.renk); seçmemişse addan sabit bir ton.
// Karakter: Worker /karakterler (tek toplu istek). Karakter oluşturmamış kişide arka plan karakteri YOK.
// Gerekli: yayin-odasi/karakter.js (YOKarakter); yoksa yalnızca renkler uygulanır.
(function(){
  const YK=window.YOKarakter, tb=document.getElementById("loyal"), pod=document.getElementById("podium");
  if(!tb&&!pod) return;
  const API="https://davolta-giris.davolta.workers.dev/karakterler?u=";
  const lc=s=>String(s||"").trim().toLowerCase();
  const veri=new Map(), resim=new Map(); let istendi=false;
  function png(g){
    if(!YK||!YK.kare||!YK.ANIM) return "";
    const k=JSON.stringify(g); if(resim.has(k)) return resim.get(k);
    let u=""; try{ const c=document.createElement("canvas"); c.width=32; c.height=32; YK.kare(g,YK.ANIM.bekle[0]).yaz(c.getContext("2d"),0,0); u=c.toDataURL("image/png"); }catch(e){}
    resim.set(k,u); return u;
  }
  const ton=ad=>{ let h=0; for(const ch of ad) h=(h*31+ch.charCodeAt(0))>>>0; return h%360; };
  const secilen=ad=>{ const r=window.DV_ISIM&&window.DV_ISIM.renk&&window.DV_ISIM.renk(ad); return /^#[0-9a-f]{6}$/i.test(r||"")?r:""; };
  const adOf=el=>{ if(!el) return ""; const pn=el.querySelector(".pn"); return lc(pn?(pn.dataset.u||pn.textContent):el.textContent); };
  function hedefler(){
    const L=[];
    if(tb) tb.querySelectorAll("tr").forEach(tr=>{ const ad=adOf(tr.querySelector("td.n")); if(ad) L.push({el:tr,ad,tur:"sat"}); });
    if(pod) pod.querySelectorAll(".pod").forEach(p=>{ const ad=adOf(p.querySelector(".nm")); if(ad) L.push({el:p,ad,tur:"pod"}); });
    return L;
  }
  function uygula(){
    hedefler().forEach(({el,ad,tur})=>{
      const sec=secilen(ad), g=veri.get(ad), u=g?png(g):"", anah=ad+"|"+sec+"|"+(u?1:0);
      if(el.dataset.kar===anah) return; el.dataset.kar=anah;
      el.classList.add(tur==="sat"?"kar-sat":"kar-pod"); el.classList.toggle("kar-kendi",!!u); el.classList.toggle("kar-secti",!!sec);
      el.style.setProperty("--renk",sec||`hsl(${ton(ad)} 85% 60%)`);
      if(u) el.style.setProperty("--kar",`url("${u}")`); else el.style.removeProperty("--kar");
    });
  }
  async function getir(){ uygula();
    const L=[...new Set(hedefler().map(x=>x.ad))].filter(a=>!veri.has(a)).slice(0,40);
    if(L.length&&!istendi&&YK){ istendi=true;
      try{ const r=await fetch(API+encodeURIComponent(L.join(","))); const j=r.ok?await r.json():{};
        const it=(j&&typeof j.items==="object"&&j.items)||{}; L.forEach(a=>veri.set(a,Object.prototype.hasOwnProperty.call(it,a)?it[a]:null)); }
      catch(e){ L.forEach(a=>veri.set(a,null)); }
      istendi=false; }
    uygula();
  }
  // Bölüm ekrana yaklaşınca bir kez çek; yeniden çizimde (dil) ve renkler gelince tekrar uygula
  let zam=null; const sonra=()=>{ clearTimeout(zam); zam=setTimeout(getir,150); };
  const io=new IntersectionObserver(es=>{ if(es.some(e=>e.isIntersecting)){ io.disconnect(); getir();
    const mo=new MutationObserver(sonra); [tb,pod].forEach(x=>x&&mo.observe(x,{childList:true,subtree:true,attributes:true,attributeFilter:["style"]}));
    setTimeout(uygula,2500); } },{rootMargin:"500px 0px"});
  [tb,pod].forEach(x=>x&&io.observe(x));
})();
