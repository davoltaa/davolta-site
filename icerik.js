// Yönetim panelinden gelen içerik: yayın takvimi + düzenlenmiş yazılar (Worker /icerik, KV).
// Veri gelmezse site olduğu gibi kalır (varsayılan saat: yayin-saati.js).
(function(){
  const API="https://davolta-giris.davolta.workers.dev";
  const TR=3*3600*1000, GUNK={tr:["Pzt","Sal","Çar","Per","Cum","Cmt","Paz"],en:["Mon","Tue","Wed","Thu","Fri","Sat","Sun"]};
  const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  // Takvime göre sonraki/son yayın (Türkiye saati, ziyaretçinin saat diliminden bağımsız)
  function slots(){
    const g=(window.DV_TAKVIM&&window.DV_TAKVIM.gunler)||null; if(!g||g.length!==7) return window.DV_YAYIN?window.DV_YAYIN.slot():null;
    const now=Date.now(), trNow=new Date(now+TR), out=[];
    for(let d=-2; d<=8; d++){
      const day=new Date(Date.UTC(trNow.getUTCFullYear(),trNow.getUTCMonth(),trNow.getUTCDate()+d));
      const wd=(day.getUTCDay()+6)%7, x=g[wd]; if(!x||!x.acik) continue;
      const sa=x.saat||(window.DV_YAYIN?window.DV_YAYIN.saat():"21:00"), [h,m]=sa.split(":").map(Number);
      out.push({t:Date.UTC(day.getUTCFullYear(),day.getUTCMonth(),day.getUTCDate(),h,m)-TR, saat:sa, wd});
    }
    const nx=out.find(s=>s.t>now), pv=[...out].reverse().find(s=>s.t<=now);
    return {next:nx?{ms:nx.t-now,saat:nx.saat,wd:nx.wd}:null, prevAgo:pv?now-pv.t:null};
  }
  window.DV_SLOT=slots;
  function yazilar(Y){
    if(!Y||typeof setLang!=="function") return;
    let ch=false;
    for(const [k,v] of Object.entries(Y)){
      document.querySelectorAll(`[data-i18n="${k}"]`).forEach(e=>{ if(v.tr){ e.dataset.tr=esc(v.tr); ch=true; } });
      try{ if(v.en&&typeof EN==="object"){ EN[k]=esc(v.en); ch=true; } }catch(e){}
    }
    if(ch) setLang(document.documentElement.lang||"tr");
  }
  function hafta(T){
    const side=document.querySelector("#canli .side"); if(!side||!T||!T.gunler) return;
    let box=document.getElementById("tkWeek");
    if(!box){ box=document.createElement("div"); box.id="tkWeek"; box.className="tk-week"; const cl=side.querySelector(".clock"); (cl||side).insertAdjacentElement(cl?"afterend":"afterbegin",box);
      const st=document.createElement("style"); st.textContent=".tk-week{flex-basis:100%;display:flex;flex-wrap:wrap;gap:6px;align-items:center}.tk-week span{font-size:12px;padding:4px 9px;border-radius:999px;border:1px solid var(--line);background:var(--bg3);color:var(--text)}.tk-week span.off{opacity:.38;text-decoration:line-through}.tk-week span.today{border-color:var(--accent);color:var(--accent2);box-shadow:0 0 12px rgba(54,229,211,.2)}.tk-week span small{color:var(--muted);margin-left:4px}.tk-week p{flex-basis:100%;font-size:12.5px;color:var(--accent2)}"; document.head.appendChild(st); }
    const L=document.documentElement.lang==="en"?"en":"tr", today=(new Date(Date.now()+TR).getUTCDay()+6)%7;
    box.innerHTML=T.gunler.map((d,i)=>`<span class="${d.acik?"":"off"}${i===today?" today":""}" title="${esc(d.not||"")}">${GUNK[L][i]}${d.acik?`<small>${esc(d.saat)}</small>`:""}</span>`).join("")+(T.not?`<p>${esc(T.not)}</p>`:"");
  }
  fetch(API+"/icerik").then(r=>r.ok?r.json():null).then(c=>{
    if(!c) return;
    if(c.takvim){ window.DV_TAKVIM=c.takvim; hafta(c.takvim); document.dispatchEvent(new Event("takvim")); }
    yazilar(c.yazilar);
    document.querySelectorAll(".lang button").forEach(b=>b.addEventListener("click",()=>setTimeout(()=>hafta(window.DV_TAKVIM),0)));
  }).catch(()=>{});
})();
