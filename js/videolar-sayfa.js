(function(){
  "use strict";
  const TR={home:"← Ana sayfa",home2:"Ana sayfa",links:"Linkler",h1:'Tüm vide<em>o</em>lar',lead:"YouTube videoları, Shorts, Kick yayın tekrarları ve klipler tek yerde. Ara, oyuna ya da türe göre süz.",
    ph:"Video, oyun ya da klip ara…",all:"Hepsi",video:"Videolar",short:"Shorts",yayin:"Yayın tekrarları",klip:"Klipler",games:"Tüm oyunlar",other:"Diğer",
    s_new:"En yeni",s_views:"En çok izlenen",s_old:"En eski",n:"içerik",views:"izlenme",more:"Daha fazla göster",left:"kaldı",upd:"Güncellendi",
    none_h:"Sonuç yok",none_p:"Başka bir kelime dene ya da filtreleri temizle.",clear:"Filtreleri temizle",
    nodata_h:"Şu an veri yok",nodata_p:"Video listesi şu an yüklenemedi. Biraz sonra tekrar dene ya da doğrudan kanallara bak.",
    tag:{video:"Video",short:"Short",yayin:"Yayın",klip:"Klip"},by:"kırpan",search_l:"Ara",game_l:"Oyun",sort_l:"Sıralama"};
  const EN={home:"← Home",home2:"Home",links:"Links",h1:'All vide<em>o</em>s',lead:"YouTube videos, Shorts, Kick past streams and clips in one place. Search, or filter by game and type.",
    ph:"Search videos, games or clips…",all:"All",video:"Videos",short:"Shorts",yayin:"Past streams",klip:"Clips",games:"All games",other:"Other",
    s_new:"Newest",s_views:"Most viewed",s_old:"Oldest",n:"items",views:"views",more:"Show more",left:"left",upd:"Updated",
    none_h:"No results",none_p:"Try another word or clear the filters.",clear:"Clear filters",
    nodata_h:"No data right now",nodata_p:"The video list couldn't be loaded. Try again in a bit, or check the channels directly.",
    tag:{video:"Video",short:"Short",yayin:"Stream",klip:"Clip"},by:"clipped by",search_l:"Search",game_l:"Game",sort_l:"Sort"};
  let L=TR;
  const $=id=>document.getElementById(id);
  const esc=H.esc;
  const safeUrl=H.url; // https + izinli alan adları ya da vod/ resimleri
  const norm=s=>String(s||"").toLocaleLowerCase("tr").normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/ı/g,"i");
  const TYPES=["video","short","yayin","klip"];

  // Veri: eksik ya da bozuk gelirse sayfa durmaz, "Şu an veri yok" gösterir
  let ITEMS=[], UPD="";
  try{
    const D=window.DAVOLTA_ALL;
    if(D&&Array.isArray(D.items)){
      ITEMS=D.items.filter(i=>i&&typeof i==="object"&&TYPES.includes(i.t)&&safeUrl(i.url)).map(i=>{ const str=v=>typeof v==="string"?v.slice(0,200):"";
        const x={t:i.t,url:safeUrl(i.url),img:safeUrl(i.img),title:str(i.title),game:str(i.game).slice(0,60),by:str(i.by).slice(0,40),views:H.int(i.views),dur:H.int(i.dur),date:H.isDate(i.date)?i.date:"",ts:Number.isFinite(H.ms(i.ts))?i.ts:""};
        // Küfür/argo başlık (js/kufur.js): klip ve video gizlenir, yayın tekrarında yalnızca başlık gizlenir
        if(window.DV_KUFUR&&window.DV_KUFUR.var(x.title)){ if(x.t!=="yayin") return null; x.title=x.game; }
        x._s=norm([x.title,x.game,x.by].join(" ")); return x; }).filter(Boolean);
      UPD=typeof D.updated==="string"?D.updated:"";
    }
  }catch(e){ ITEMS=[]; }

  const st={q:"",tur:"",oyun:"",sira:"new",n:24};
  try{ const p=new URLSearchParams(location.search); st.q=(p.get("q")||"").slice(0,80); st.tur=TYPES.includes(p.get("tur"))?p.get("tur"):""; st.oyun=(p.get("oyun")||"").slice(0,80); st.sira=["new","views","old"].includes(p.get("sira"))?p.get("sira"):"new"; }catch(e){}

  const fd=s=>{s=H.int(s); if(!s) return ""; const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60,p=n=>String(n).padStart(2,"0"); return h?`${h}:${p(m)}:${p(x)}`:`${m}:${p(x)}`;};
  const fdate=d=>{ if(!/^\d{4}-\d{2}-\d{2}$/.test(d||"")) return ""; try{ return new Date(d+"T12:00:00").toLocaleDateString(L===EN?"en-GB":"tr-TR",{day:"numeric",month:"short",year:"numeric"}); }catch(e){ return d; } };
  const fnum=n=>H.fmt(H.int(n),0);

  function filtered(){
    const words=norm(st.q).split(/\s+/).filter(Boolean);
    let r=ITEMS.filter(i=>(!st.tur||i.t===st.tur)&&(!st.oyun||(st.oyun==="__other"?!i.game:i.game===st.oyun))&&words.every(w=>i._s.includes(w)));
    if(st.sira==="views") r=[...r].sort((a,b)=>(b.views||0)-(a.views||0));
    else if(st.sira==="old") r=[...r].reverse();
    return r;
  }
  // Son 30 gün: "3 gün önce"; daha eskisi: tarih
  const when=i=>{ const t=H.ms(i.ts||i.date); return Number.isFinite(t)&&Date.now()-t<2592e6?H.ago(i.ts||i.date):fdate(i.date); };
  function card(i,k){
    const img=safeUrl(i.img), dur=fd(i.dur), meta=[i.game?`<span class="g">${esc(i.game)}</span>`:"",i.views?`${fnum(i.views)} ${L.views}`:"",when(i)].filter(Boolean).join(" · ");
    const th=img?`<div class="th"><img src="${esc(img)}" alt="" ${k<4?'fetchpriority="high"':'loading="lazy"'} decoding="async" width="320" height="180">`:`<div class="th ph"><span>KICK</span>`;
    return `<a class="vid" href="${esc(i.url)}" target="_blank" rel="noopener noreferrer">${th}<span class="badge tl ${i.t}">${L.tag[i.t]}</span>${dur?`<span class="badge br">${dur}</span>`:""}</div><div class="t">${esc(i.title)||"—"}</div><div class="m">${meta}${i.t==="klip"&&i.by?` · ${L.by} ${esc(i.by)}`:""}</div></a>`;
  }
  function render(keepN){
    if(!keepN) st.n=24;
    const grid=$("grid"), btn=$("daha");
    if(!ITEMS.length){
      grid.innerHTML=`<div class="empty"><b>${L.nodata_h}</b>${L.nodata_p}<br><br><a class="more" href="https://www.youtube.com/@davoltaa/videos" target="_blank" rel="noopener noreferrer">YouTube →</a> &nbsp; <a class="more" href="https://kick.com/davoltaa/videos" target="_blank" rel="noopener noreferrer">Kick →</a></div>`;
      btn.hidden=true; $("say").textContent=""; return;
    }
    const r=filtered();
    $("say").textContent=`${fnum(r.length)} ${L.n}`;
    if(!r.length){ grid.innerHTML=`<div class="empty"><b>${L.none_h}</b>${L.none_p}<br><br><button type="button" class="btn" id="temizle">${L.clear}</button></div>`; $("temizle").onclick=()=>{st.q="";st.tur="";st.oyun="";$("q").value="";$("oyun").value="";sync();}; btn.hidden=true; return; }
    grid.innerHTML=r.slice(0,st.n).map(card).join("");
    const left=r.length-st.n; btn.hidden=left<=0; btn.textContent=`${L.more} (${fnum(left)} ${L.left})`;
  }
  function chips(){
    if(!ITEMS.length){ $("tur").innerHTML=""; return; }
    const c={"":ITEMS.length}; TYPES.forEach(t=>c[t]=ITEMS.filter(i=>i.t===t).length);
    $("tur").innerHTML=["",...TYPES].filter(t=>t===""||c[t]).map(t=>`<button type="button" class="chip${st.tur===t?" on":""}" data-t="${t}" aria-pressed="${st.tur===t}">${t?L[t]:L.all} <small>${c[t]}</small></button>`).join("");
  }
  function games(){
    const m=new Map(); let other=0; ITEMS.forEach(i=>{ if(i.game) m.set(i.game,(m.get(i.game)||0)+1); else other++; });
    const list=[...m].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]));
    if(st.oyun&&st.oyun!=="__other"&&!m.has(st.oyun)) st.oyun="";
    $("oyun").innerHTML=`<option value="">${L.games}</option>`+list.map(([g,n])=>`<option value="${esc(g)}">${esc(g)} (${n})</option>`).join("")+(other?`<option value="__other">${L.other} (${other})</option>`:"");
    $("oyun").value=st.oyun;
  }
  function sync(keepN){
    try{ const p=new URLSearchParams(); if(st.q)p.set("q",st.q); if(st.tur)p.set("tur",st.tur); if(st.oyun)p.set("oyun",st.oyun); if(st.sira!=="new")p.set("sira",st.sira);
      history.replaceState(null,"",location.pathname+(p.toString()?"?"+p:"")); }catch(e){}
    chips(); render(keepN);
  }
  function setLang(l){
    L=l==="en"?EN:TR; document.documentElement.lang=l;
    document.querySelectorAll("[data-i18n]").forEach(e=>{ const v=L[e.dataset.i18n]; if(v) e.innerHTML=v; });
    $("q").placeholder=L.ph; $("q").setAttribute("aria-label",L.search_l);
    const so=$("sira").options; so[0].text=L.s_new; so[1].text=L.s_views; so[2].text=L.s_old;
    $("upd").textContent=UPD?`⟳ ${L.upd}: ${fdate(UPD)}`:"";
    document.querySelectorAll(".lang button").forEach(b=>b.classList.toggle("on",b.dataset.lang===l));
    try{localStorage.setItem("lang",l)}catch(e){}
    games(); chips(); render(true); H.durumNotu("videolar",document.querySelector(".info"));
  }

  // kırık küçük resim: sessizce kaldır (satır içi onerror yok, CSP uyumlu)
  $("grid").addEventListener("error",e=>{ if(e.target&&e.target.tagName==="IMG") e.target.remove(); },true);
  $("q").value=st.q; $("sira").value=st.sira;
  let t; $("q").addEventListener("input",e=>{ clearTimeout(t); t=setTimeout(()=>{ st.q=e.target.value.slice(0,80); sync(); },150); });
  $("oyun").addEventListener("change",e=>{ st.oyun=e.target.value; sync(); });
  $("sira").addEventListener("change",e=>{ st.sira=e.target.value; sync(); });
  $("tur").addEventListener("click",e=>{ const b=e.target.closest(".chip"); if(!b) return; st.tur=b.dataset.t; sync(); });
  $("daha").addEventListener("click",()=>{ st.n+=24; render(true); });
  document.querySelectorAll(".lang button").forEach(b=>b.addEventListener("click",()=>setLang(b.dataset.lang)));
  let saved=null; try{saved=localStorage.getItem("lang")}catch(e){}
  setLang(saved||((navigator.language||"tr").toLowerCase().startsWith("tr")?"tr":"en"));
  sync(true);
})();
