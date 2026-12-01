// Hız: Kamp / karakter parçaları (yaklaşık 140 KB JS + çizim işi) ilk boyamayı geciktirmesin diye sonradan yüklenir.
// Tetik: ziyaretçi kaydırınca / dokununca, ilgili bölümler ekrana yaklaşınca ya da sayfa yüklendikten sonra tarayıcı boşta kalınca.
// Sıra korunur (async=false). Kamp tarafına yeni dosya eklenirse ana sayfa için buraya eklenmeli.
(function(){
  const L=["yayin-odasi/karakter.js","yayin-odasi/avatar.js","yayin-odasi/sprites/meta.js","yayin-odasi/sahne.js?v=yb11","yayin-odasi/oda.js?v=yb11s","js/sira-karakter.js","js/kamp-saat.js"];
  let bitti, basladi=false;
  const p=new Promise(r=>bitti=r);
  window.dvGec=()=>{ yukle(); return p; };
  function yukle(){
    if(basladi) return; basladi=true; temizle();
    L.forEach((src,i)=>{ const s=document.createElement("script"); s.src=src; s.async=false;
      if(i===L.length-1){ s.onload=s.onerror=()=>bitti(); } document.body.appendChild(s); });
  }
  const olaylar=["scroll","pointerdown","keydown","touchstart"];
  const tetik=()=>yukle();
  olaylar.forEach(e=>addEventListener(e,tetik,{passive:true,once:true}));
  let io=null;
  if("IntersectionObserver" in window){ io=new IntersectionObserver(es=>{ if(es.some(x=>x.isIntersecting)) yukle(); },{rootMargin:"300px 0px"});
    ["yayin-odasi","ayin","topluluk"].forEach(id=>{ const e=document.getElementById(id); if(e) io.observe(e); }); }
  function temizle(){ olaylar.forEach(e=>removeEventListener(e,tetik)); if(io) io.disconnect(); }
  const bos=()=>("requestIdleCallback" in window)?requestIdleCallback(yukle,{timeout:3000}):setTimeout(yukle,1500);
  if(document.readyState==="complete") bos(); else addEventListener("load",bos,{once:true});
})();
