// "En sıkı izleyiciler" tablosu: her satırın arka planında o kişinin piksel karakteri + kişiye özel renk.
// Karakteri olan: Worker /karakterler (tek toplu istek). Olmayan: Kick adından üretilen sabit görünüş, daha soluk.
// Gerekli: yayin-odasi/karakter.js (YOKarakter). Yoksa tablo eskisi gibi kalır.
(function(){
  const YK=window.YOKarakter, tb=document.getElementById("loyal");
  if(!YK||!tb||!YK.kare||!YK.ANIM) return;
  const API="https://davolta-giris.davolta.workers.dev/karakterler?u=";
  const lc=s=>String(s||"").trim().toLowerCase();
  const veri=new Map(); let istendi=false;
  const resim=new Map();
  function png(g,soluk){
    const k=JSON.stringify(g)+soluk; if(resim.has(k)) return resim.get(k);
    const c=document.createElement("canvas"); c.width=32; c.height=32; const x=c.getContext("2d");
    try{ YK.kare(g,YK.ANIM.bekle[0]).yaz(x,0,0); }catch(e){ resim.set(k,""); return ""; }
    if(soluk){ x.globalCompositeOperation="destination-in"; x.fillStyle="rgba(0,0,0,.5)"; x.fillRect(0,0,32,32); }
    const u=c.toDataURL("image/png"); resim.set(k,u); return u;
  }
  const ton=ad=>{ let h=0; for(const ch of ad) h=(h*31+ch.charCodeAt(0))>>>0; return h%360; };
  function adlar(){ return [...tb.querySelectorAll("tr")].map(tr=>{ const td=tr.querySelector("td.n"); if(!td) return null; const pn=td.querySelector(".pn"); return {tr,ad:lc(pn?(pn.dataset.u||pn.textContent):td.textContent)}; }).filter(x=>x&&x.ad); }
  function uygula(){
    adlar().forEach(({tr,ad},i)=>{
      if(tr.dataset.kar===ad) return;
      const g=veri.get(ad), kendi=!!g;
      let u=""; try{ u=png(kendi?g:YK.kullanicidan(ad),!kendi); }catch(e){}
      if(!u) return;
      tr.dataset.kar=ad; tr.classList.add("kar-sat"); tr.classList.toggle("kar-kendi",kendi);
      tr.style.setProperty("--kar",`url("${u}")`); tr.style.setProperty("--ton",ton(ad));
    });
  }
  async function getir(){
    const L=adlar().map(x=>x.ad).filter(a=>!veri.has(a)).slice(0,40);
    if(L.length&&!istendi){ istendi=true;
      try{ const r=await fetch(API+encodeURIComponent(L.join(","))); const j=r.ok?await r.json():{};
        const it=(j&&typeof j.items==="object"&&j.items)||{}; L.forEach(a=>veri.set(a,Object.prototype.hasOwnProperty.call(it,a)?it[a]:null)); }
      catch(e){ L.forEach(a=>veri.set(a,null)); }
      istendi=false; }
    uygula();
  }
  // Tablo ekrana yaklaşınca bir kez çek; dil değişip tablo yeniden çizilince yeniden uygula
  let zam=null; const sonra=()=>{ clearTimeout(zam); zam=setTimeout(getir,150); };
  const io=new IntersectionObserver(es=>{ if(es.some(e=>e.isIntersecting)){ io.disconnect(); getir(); new MutationObserver(sonra).observe(tb,{childList:true}); } },{rootMargin:"500px 0px"});
  io.observe(tb);
})();
