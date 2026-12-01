// İsimler: sitedeki her izleyici adını profil sayfasına bağlar ve seçtiği neon rengi uygular.
// Renkler Worker /renkler ucundan gelir (Cloudflare KV). Nerisssaa'nın VIP pembesi varsayılan.
(function(){
  const API="https://davolta-giris.davolta.workers.dev";
  const PALET=["#36e5d3","#9af5ec","#53fc18","#b6ff5c","#ffd25a","#ff9a4d","#ff5c7a","#ff7ad9","#c38bff","#7aa8ff","#5cd2ff","#f2f6f7"];
  const DEF={nerisssaa:"#ff7ad9"};
  let RENK=Object.assign({},DEF);
  const lc=s=>String(s||"").trim().toLowerCase();
  function known(){
    const K=new Set(), add=n=>{ if(n&&typeof n==="string") K.add(lc(n)); };
    const D=window.DAVOLTA||{};
    (D.loyal||[]).forEach(x=>add(x.name)); (D.gifters||[]).forEach(x=>add(x.name)); (D.gifters_month||[]).forEach(x=>add(x.name));
    Object.values(D.periods||{}).forEach(p=>(p.top||[]).forEach(x=>add(x.name)));
    const M=window.DAVOLTA_MSG; if(M&&M.users) Object.keys(M.users).forEach(add);
    const S=window.SON_YAYIN;
    if(S){ ["en_cok_yazanlar","aboneler","abonelik_hediye_edenler","kicks"].forEach(k=>(S[k]||[]).forEach(x=>add(x.kullanici))); (S.yeni_takipciler||[]).forEach(add); }
    const me=window.DV_GIRIS&&window.DV_GIRIS.me(); if(me) add(me.n);
    K.delete("davolta"); K.delete("davoltaa");
    return K;
  }
  const SKIP="SCRIPT,STYLE,BUTTON,TEXTAREA,INPUT,SELECT,OPTION,TITLE,NOSCRIPT,svg";
  function paint(){
    const K=known(); if(!K.size) return;
    const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{acceptNode(n){
      const t=lc(n.nodeValue); if(!t||t.length>25||!K.has(t)) return NodeFilter.FILTER_REJECT;
      const p=n.parentElement; if(!p||p.closest(SKIP+",.pn,[data-nopn]")) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT; }});
    const list=[]; while(w.nextNode()) list.push(w.currentNode);
    list.forEach(n=>{
      const raw=n.nodeValue, name=raw.trim(), inLink=!!n.parentElement.closest("a");
      const el=document.createElement(inLink?"span":"a");
      el.className="pn"; el.dataset.u=lc(name); el.textContent=name;
      if(!inLink) el.href="profil.html?u="+encodeURIComponent(name);
      const pre=raw.slice(0,raw.indexOf(name)), post=raw.slice(raw.indexOf(name)+name.length);
      const frag=document.createDocumentFragment();
      if(pre) frag.appendChild(document.createTextNode(pre)); frag.appendChild(el); if(post) frag.appendChild(document.createTextNode(post));
      n.parentNode.replaceChild(frag,n);
    });
    color();
  }
  // Rozet simgeleri: aynı aileden en yükseği, en fazla 2 tane
  function rozetler(n){
    const Z=window.DAVOLTA_ROZET; if(!Z||!Z.users) return [];
    const seen=new Set(), out=[];
    (Z.users[lc(n)]||[]).forEach(b=>{ const d=Z.defs[b.id]; if(!d||seen.has(d.f)) return; seen.add(d.f); out.push({...b,d}); });
    return out;
  }
  const en=()=>document.documentElement.lang==="en";
  function rz(e){
    const old=e.querySelector(".rz"); if(old) old.remove();
    const list=rozetler(e.dataset.u).slice(0,2); if(!list.length) return;
    const s=document.createElement("span"); s.className="rz"; s.setAttribute("aria-hidden","true");
    s.title=list.map(b=>(en()?b.d.en:b.d.tr)).join(" · ");
    s.textContent=list.map(b=>b.d.i).join("");
    e.appendChild(s);
  }
  function color(){
    document.querySelectorAll(".pn").forEach(e=>{
      if(!e.closest("[data-norz]")&&e.dataset.rzl!==document.documentElement.lang){ e.dataset.rzl=document.documentElement.lang; rz(e); }
      const c=RENK[e.dataset.u];
      if(c){ e.style.color=c; e.style.textShadow=`0 0 14px ${c}73`; e.classList.add("pc"); }
      else { e.style.color=""; e.style.textShadow=""; e.classList.remove("pc"); }
    });
  }
  window.DV_ISIM={API, PALET, renk:n=>RENK[lc(n)]||"", paint, rozetler,
    set(n,c){ const k=lc(n); if(c) RENK[k]=c; else if(DEF[k]) RENK[k]=DEF[k]; else delete RENK[k]; color(); }};
  // CSS (isim bağlantıları)
  const st=document.createElement("style");
  st.textContent=".pn{color:inherit;text-decoration:none;border-radius:4px;transition:text-shadow .2s,opacity .2s}a.pn:hover{text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:1px}.vip .pn:not(.pc){color:inherit}.pn .rz{margin-left:.3em;font-size:.82em;letter-spacing:.05em;text-shadow:none;filter:saturate(1.1);display:inline-block;text-decoration:none;vertical-align:.04em}";
  document.head.appendChild(st);
  const run=()=>{ paint(); new MutationObserver(()=>{ clearTimeout(window.__pnT); window.__pnT=setTimeout(paint,80); }).observe(document.body,{childList:true,subtree:true,characterData:true}); };
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",run); else run();
  document.addEventListener("giris",()=>setTimeout(paint,0));
  document.querySelectorAll(".lang button").forEach(b=>b.addEventListener("click",()=>setTimeout(color,0)));
  fetch(API+"/renkler").then(r=>r.ok?r.json():{}).then(m=>{ RENK=Object.assign({},DEF,m||{}); color(); document.dispatchEvent(new Event("renkler")); }).catch(()=>{});
})();

// DavCoin kazanç tablosu (herkese açık, Worker /coinler, 5 dk önbellek). Tek istek, sayfa başına bir kez.
// Sayfada data-cn="kickadi" taşıyan her öğeye bu ay kazanılan coin yazılır (data-cn-t="top" → toplam).
// Sayım 1 Aralık 2026'da başladı (coinler her sabah 07:00'de yazılır); o zamana kadar ve veri gelmezse "—" kalır (asla uydurma 0 yok).
(function(){
  const API="https://davolta-giris.davolta.workers.dev", lc=s=>String(s||"").trim().toLowerCase();
  let V=null, P=null;
  const al=()=>P||(P=fetch(API+"/coinler").then(r=>r.ok?r.json():null).catch(()=>null).then(j=>{ V=j&&j.items?j:null; doldur(); return V; }));
  const deger=(ad,top)=>{ if(!V||!V.basladi) return null; const x=V.items[lc(ad)]; return x?x[top?0:1]:0; };
  function doldur(kok){
    const en=document.documentElement.lang==="en", loc=en?"en-US":"tr-TR";
    (kok||document).querySelectorAll("[data-cn]").forEach(el=>{
      const top=el.dataset.cnT==="top", v=deger(el.dataset.cn,top);
      el.textContent=v==null?"—":v.toLocaleString(loc)+(el.dataset.cnS!=null?" 🪙":"");
      el.title=v==null?(en?"DavCoin counting starts 1 Dec 2026":"DavCoin sayımı 1 Aralık 2026'da başlıyor"):(top?(en?"DavCoin earned in total":"Toplam kazanılan DavCoin"):(en?"DavCoin earned this month":"Bu ay kazanılan DavCoin"));
    });
  }
  window.DV_COIN={al,doldur,deger,veri:()=>V};
  al();
})();
