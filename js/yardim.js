// Hız: küçük resimler (data-bg) ve Kick iframe'leri (data-src) ekrana yaklaşınca yüklenir
window.lazyBg=function(root){
  const els=(root||document).querySelectorAll("[data-bg],iframe[data-src]");
  const load=e=>{ if(e.dataset.bg){ e.style.backgroundImage="url("+JSON.stringify(e.dataset.bg)+")"; delete e.dataset.bg; } else if(e.dataset.src){ e.src=e.dataset.src; delete e.dataset.src; } };
  if(!("IntersectionObserver" in window)){ els.forEach(load); return; }
  const io=window.__lazyIO||(window.__lazyIO=new IntersectionObserver(es=>es.forEach(x=>{ if(x.isIntersecting){ load(x.target); window.__lazyIO.unobserve(x.target); } }),{rootMargin:"600px 0px"}));
  els.forEach(e=>io.observe(e));
};
// Veri gelmezse bölümde gösterilen kutu
window.veriYok=function(kind){ const en=document.documentElement.lang==="en";
  const h=en?"No data right now":"Şu an veri yok", p=en?"This part couldn't be loaded. It'll be back shortly.":"Bu bölüm şu an yüklenemedi, birazdan geri gelir.";
  return `<div class="nodata"><b>${h}</b><span>${p}</span></div>`; };

// Tüm betikler çalıştıktan sonra tembel yüklemeyi başlat
document.addEventListener("DOMContentLoaded",()=>window.lazyBg());
