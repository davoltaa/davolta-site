// Ortak yardımcılar (ana sayfa + videolar sayfası). Dış veri HTML'e girmeden önce buradan geçer.
(function(){
  const H={};
  // Metni HTML'e güvenli koy
  H.esc=s=>String(s??"").replace(/[&<>"'`]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;","`":"&#96;"}[c]));
  // Sayıya zorla (NaN, Infinity, metin -> 0)
  H.num=n=>{ const v=typeof n==="number"?n:parseFloat(n); return Number.isFinite(v)?v:0; };
  H.int=n=>Math.max(0,Math.round(H.num(n)));
  H.en=()=>document.documentElement.lang==="en";
  H.loc=()=>H.en()?"en-GB":"tr-TR";
  H.fmt=(n,dec)=>H.num(n).toLocaleString(H.loc(),dec==null?{maximumFractionDigits:1}:{minimumFractionDigits:dec,maximumFractionDigits:dec});
  H.isDate=d=>typeof d==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(d);
  H.date=(d,o)=>{ if(!H.isDate(d)) return ""; try{ return new Date(d+"T12:00:00").toLocaleDateString(H.loc(),o||{day:"numeric",month:"short"}); }catch(e){ return ""; } };
  // Yalnızca nesnenin kendi anahtarı ("__proto__", "constructor" tuzaklarını eler)
  H.get=(o,k)=>o&&typeof o==="object"&&Object.prototype.hasOwnProperty.call(o,k)?o[k]:undefined;
  H.arr=a=>Array.isArray(a)?a.filter(x=>x&&typeof x==="object"):[];
  // URL beyaz listesi: yalnızca https + izinli alan adları ya da sitedeki vod/ resimleri
  const HOSTS=["kick.com","clips.kick.com","files.kick.com","web.kick.com","player.kick.com","i.ytimg.com","www.youtube.com","kickbot.com","clips.kickbot.com","kickbot-clip.s3.us-west-004.backblazeb2.com"];
  H.url=u=>{
    u=String(u||"");
    if(/^vod\/[\w-]+\.(jpg|webp)$/.test(u)) return u;
    if(/["'<>()\s\\`]/.test(u)) return "";
    try{ const x=new URL(u); if(x.protocol==="https:"&&HOSTS.includes(x.hostname)) return x.href; }catch(e){}
    return "";
  };
  H.id=(s,re)=>re.test(String(s??""))?String(s):"";
  // Türkiye saatiyle bu ay (YYYY-MM): ayın 1'i 00-03 arası UTC'de hâlâ önceki ay
  H.trMonth=()=>new Date(Date.now()+3*3600e3).toISOString().slice(0,7);
  // ISO zaman ya da YYYY-MM-DD -> ms (geçersizse NaN)
  H.ms=v=>{ if(typeof v!=="string") return NaN; if(H.isDate(v)) v+="T12:00:00+03:00"; return /^\d{4}-\d{2}-\d{2}T[\d:.]+(Z|[+-]\d{2}:\d{2})$/.test(v)?Date.parse(v):NaN; };
  // "2 gün önce" / "dün" / "3 hours ago": tarayıcı o an hesaplar
  H.ago=v=>{ const t=H.ms(v); if(!Number.isFinite(t)) return ""; const s=(t-Date.now())/1000, rtf=new Intl.RelativeTimeFormat(H.loc(),{numeric:"auto"});
    const U=[["year",31536e3],["month",2592e3],["week",604800],["day",86400],["hour",3600],["minute",60]];
    const rtA=new Intl.RelativeTimeFormat(H.loc(),{numeric:"always"});
    for(const [u,n] of U){ if(Math.abs(s)>=n){ const v=Math.round(s/n); return (Math.abs(v)<=1?rtf:rtA).format(v,u); } } return rtf.format(0,"minute"); };
  // 53000 -> "53 B" / "53K"
  H.compact=n=>{ try{ return new Intl.NumberFormat(H.loc(),{notation:"compact",maximumFractionDigits:1}).format(H.num(n)); }catch(e){ return H.fmt(n); } };
  // Veri dosyası durumu (window.DAVOLTA_DURUM[k]): eski/hata ise bölüme küçük not
  H.durumNotu=(k,host)=>{ if(!host) return; const D=H.get(window.DAVOLTA_DURUM,k); let el=host.querySelector(`.veri-notu[data-k="${k}"]`);
    if(!D||!/^(eski|hata)$/.test(D.durum)){ if(el) el.remove(); return; }
    if(!el){ el=document.createElement("p"); el.className="note veri-notu"; el.dataset.k=k; el.setAttribute("role","status"); host.appendChild(el); }
    const a=H.ago(D.guncellendi); el.textContent=H.en()?`⚠ Source unavailable right now${a?`, data last updated ${a}`:""}.`:`⚠ Kaynağa şu an ulaşılamıyor${a?`, veriler ${a} güncellendi`:""}.`; };
  window.H=H;

  // Veri gelmezse bölümde gösterilen kutu
  window.veriYok=function(){ const en=H.en();
    return `<div class="nodata" role="status"><b>${en?"No data right now":"Şu an veri yok"}</b><span>${en?"This part couldn't be loaded. It'll be back shortly.":"Bu bölüm şu an yüklenemedi, birazdan geri gelir."}</span></div>`; };

  // Hız: küçük resimler (data-bg) ve Kick iframe'leri (data-src) ekrana yaklaşınca yüklenir
  let io=null;
  const load=e=>{
    if(e.dataset.bg!=null){ const u=H.url(e.dataset.bg); if(u) e.style.backgroundImage=`url("${u}")`; delete e.dataset.bg; }
    else if(e.dataset.src!=null){ const u=H.url(e.dataset.src); if(u) e.src=u; delete e.dataset.src; }
  };
  window.lazyBg=function(root){
    const els=(root||document).querySelectorAll("[data-bg],iframe[data-src]");
    if(!("IntersectionObserver" in window)){ els.forEach(load); return; }
    io=io||new IntersectionObserver(es=>es.forEach(x=>{ if(x.isIntersecting){ load(x.target); io.unobserve(x.target); } }),{rootMargin:"600px 0px"});
    els.forEach(e=>io.observe(e));
  };

  // Engellemesiz yazı tipi: <link data-font media="print"> yüklenince etkinleşir (satır içi onload yok, CSP uyumlu)
  // İlk boyamadan SONRA etkinleşir: önce sistem yazı tipiyle hemen görünür, yazı tipleri gelince değişir (FCP 4 sn -> 1,7 sn)
  const fontAc=()=>requestAnimationFrame(()=>setTimeout(()=>document.querySelectorAll("link[data-font]").forEach(l=>{ const on=()=>{ l.media="all"; }; if(l.sheet) on(); else l.addEventListener("load",on); }),0));
  if(document.readyState==="complete") fontAc(); else addEventListener("load",fontAc,{once:true});

  document.addEventListener("DOMContentLoaded",()=>window.lazyBg());
})();
