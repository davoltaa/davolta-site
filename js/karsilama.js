// İlk ziyaret karşılama kartı + hero "neler yapabilirsin" kartları.
// Kart bir kez çıkar; kapatılınca (ya da düğmeye basılınca) localStorage'da hatırlanır.
// Giriş yapmış ve karakteri olan kullanıcıya hiç çıkmaz. Köşede durur, sayfayı kapatmaz.
(function(){
  const KEY="dv_hosgeldin_v1";
  const en=()=>document.documentElement.lang==="en";
  const T=()=>en()?{t:"Welcome to the camp!",p:"Connect with Kick, create your character, take your spot in the camp and level up your character.",b:"Create my character",k:"Later",x:"Close"}
                  :{t:"Kampa hoş geldin!",p:"Kick üzerinden bağlan, karakterini oluştur. Kamp alanında yerini al, karakterini geliştir.",b:"Karakterimi oluştur",k:"Sonra",x:"Kapat"};

  // Pikselli (günlük oyun tahmini) bağlantıları: js/tahmin-kart.js #gunluk-oyun'u doldurunca görünür
  // (data-hazir niteliği ya da "tahmin-hazir" olayı); sayfa yayına girmeden ölü bağlantı göstermez.
  const gun=document.getElementById("gunluk-oyun"), tl=[...document.querySelectorAll("[data-tahmin]")];
  const tBak=()=>{ const ok=!!(gun&&(gun.hasAttribute("data-hazir")||gun.children.length)); tl.forEach(a=>a.hidden=!ok); };
  if(tl.length){ tBak(); if(gun) new MutationObserver(tBak).observe(gun,{childList:true,attributes:true,attributeFilter:["data-hazir"]}); document.addEventListener("tahmin-hazir",tBak); }

  let gorulmus=false; try{ gorulmus=!!localStorage.getItem(KEY); }catch(e){ return; }
  if(gorulmus) return;
  const hatirla=()=>{ try{ localStorage.setItem(KEY,String(Date.now())); }catch(e){} };

  async function karakterVarMi(){
    const G=window.DV_GIRIS, me=G&&G.me&&G.me(); if(!me) return false;
    try{ if(window.dvGec) await window.dvGec(); const A=window.YOAvatar; return !!(A&&await A.getir(String(me.n||""))); }catch(e){ return false; }
  }
  let kart=null;
  function ciz(){ if(!kart) return; const t=T();
    kart.querySelector(".hos-t").textContent=t.t; kart.querySelector(".hos-p").textContent=t.p;
    kart.querySelector(".hos-b").textContent=t.b; kart.querySelector(".hos-k").textContent=t.k;
    const x=kart.querySelector(".hos-x"); x.setAttribute("aria-label",t.x); x.title=t.x; kart.setAttribute("aria-label",t.t); }
  function kapat(){ hatirla(); if(!kart) return; kart.classList.remove("acik"); setTimeout(()=>{ kart&&kart.remove(); kart=null; },400); }
  async function goster(){
    if(document.querySelector(".dvp:not([hidden])")) return setTimeout(goster,4000); // oynatıcı açıksa bekle
    if(await karakterVarMi()) return;
    kart=document.createElement("aside"); kart.className="hos"; kart.setAttribute("role","dialog");
    kart.innerHTML=`<span class="hos-ates" aria-hidden="true"><i></i><i></i><i></i></span><div class="hos-m"><b class="hos-t"></b><p class="hos-p"></p><div class="hos-d"><a class="btn kick hos-b" href="karakter.html"></a><button type="button" class="hos-k"></button></div></div><button type="button" class="hos-x">✕</button>`;
    document.body.appendChild(kart); ciz();
    kart.querySelector(".hos-b").addEventListener("click",hatirla);
    kart.querySelector(".hos-k").addEventListener("click",kapat);
    kart.querySelector(".hos-x").addEventListener("click",kapat);
    document.addEventListener("keydown",e=>{ if(e.key==="Escape"&&kart&&kart.contains(document.activeElement)) kapat(); });
    requestAnimationFrame(()=>requestAnimationFrame(()=>kart&&kart.classList.add("acik")));
  }
  document.addEventListener("dil",ciz);
  // Sayfa açılır açılmaz değil, ziyaretçi biraz baktıktan sonra
  const bas=()=>setTimeout(goster,3500);
  if(document.readyState==="complete") bas(); else addEventListener("load",bas,{once:true});
})();
