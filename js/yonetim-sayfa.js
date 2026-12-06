// Yönetim sayfası (yonetim.html) ana betiği. CSP'de 'unsafe-inline' olmasın diye satır içinden buraya taşındı.
(function(){
  const API="https://davolta-giris.davolta.workers.dev";
  const app=document.getElementById("app");
  const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const f=n=>n==null?"–":Number(n).toLocaleString("tr-TR");
  const G=()=>window.DV_GIRIS;
  const PL=[["kick","Kick","#53fc18"],["yt","YouTube","#ff2b4a"],["ig","Instagram","#e1306c"],["tt","TikTok","#9af5ec"]];
  const GUN=["Pazartesi","Salı","Çarşamba","Perşembe","Cuma","Cumartesi","Pazar"];
  const YAZI={live:"Üstteki canlı rozeti",lead:"Giriş paragrafı (fotoğrafın yanı)",live_h:"Canlı bölümü başlığı",live_sub:"Canlı bölümü alt yazısı",ch_h:"Sosyal medya başlığı",long_h:"Yeni çıkanlar başlığı",top_h:"En çok izlenenler başlığı",vod_h:"Son yayınlar başlığı",clip_h:"Klipler başlığı",cm_h:"Topluluk başlığı",br_h:"Markalar için başlığı",c_h:"İletişim başlığı",c_p:"İletişim yazısı",tag:"Takipçi kutusu yazısı"};
  let D=null, VAR={};

  async function call(path,body){
    const r=await fetch(API+path,{method:body?"POST":"GET",cache:"no-store",headers:Object.assign({Authorization:"Bearer "+(G().tok()||"")},body?{"Content-Type":"application/json"}:{}),body:body?JSON.stringify(body):undefined});
    return {status:r.status, j:await r.json().catch(()=>({}))};
  }
  // Sitedeki mevcut (varsayılan) yazıları oku: TR = HTML'deki metin, EN = EN sözlüğü
  async function varsayilanlar(){
    try{ const html=await (await fetch("index.html",{cache:"no-store"})).text();
      const doc=new DOMParser().parseFromString(html,"text/html");
      for(const k of Object.keys(YAZI)){ const e=doc.querySelector(`[data-i18n="${k}"]`); const m=html.match(new RegExp(`[,{\\s]${k}:"((?:[^"\\\\]|\\\\.)*)"`));
        VAR[k]={tr:e?e.textContent.trim():"",en:m?m[1]:""}; }
    }catch(e){}
  }
  function gate(title,text,btn){
    app.innerHTML=`<div class="card gate"><h1>${title}</h1><p>${text}</p>${btn?`<button class="btn pri" id="gl">Kick ile giriş</button>`:""}</div>`;
    const b=document.getElementById("gl"); if(b) b.addEventListener("click",()=>G().login());
  }
  async function load(){
    if(!G()||!G().me()) return gate("Yönetim paneli","Bu sayfa sadece Davolta içindir. Davoltaa Kick hesabıyla giriş yap.",true);
    app.innerHTML=`<div class="card gate"><p>Yükleniyor…</p></div>`;
    const [{status,j}]=await Promise.all([call("/yonetim/ozet"),varsayilanlar()]);
    if(status===401){ G().logout(); return; }
    if(status===403) return gate("Yetkin yok","Bu panel sadece Davoltaa hesabına açık. Başka bir hesapla giriş yaptın.",false);
    if(!j.ok) return gate("Bir sorun var","Veri alınamadı, sayfayı yenile.",false);
    D=j; render();
  }
  // --- takipçi ---
  function seri(k){ return (D.gecmis||[]).filter(r=>r[k]!=null).map(r=>({d:r.d,v:r[k]})); }
  function son(k){ const s=seri(k); return s.length?s[s.length-1]:null; }
  function fark(k,gun){ const s=seri(k); if(s.length<2) return null; const last=s[s.length-1], lim=new Date(new Date(last.d).getTime()-gun*864e5).toISOString().slice(0,10);
    const base=[...s].reverse().find(x=>x.d<=lim)||s[0]; if(base.d===last.d) return null; return last.v-base.v; }
  function chart(k,name,color){
    const s=seri(k);
    if(s.length<2) return `<div class="ch"><h3>${name}</h3><div class="empty">${s.length?"Grafik için en az 2 günlük kayıt gerekiyor.":"Henüz kayıt yok."} ${(k==="ig"||k==="tt")&&!(D.api||{})[k]?"Elle girdiğin her gün grafiğe bir nokta ekler.":"Her sabah otomatik kaydediliyor."}</div></div>`;
    const W=520,H=150,P={l:44,r:10,t:10,b:22};
    const t0=new Date(s[0].d).getTime(), t1=new Date(s[s.length-1].d).getTime()||t0+1;
    let lo=Math.min(...s.map(x=>x.v)), hi=Math.max(...s.map(x=>x.v)); if(hi===lo){ hi+=1; lo=Math.max(0,lo-1); }
    const pad=(hi-lo)*.15; lo=Math.max(0,lo-pad); hi=hi+pad;
    const X=t=>P.l+(t-t0)/(t1-t0||1)*(W-P.l-P.r), Y=v=>P.t+(1-(v-lo)/(hi-lo))*(H-P.t-P.b);
    const pts=s.map(x=>[X(new Date(x.d).getTime()),Y(x.v)]);
    const path=pts.map((p,i)=>(i?"L":"M")+p[0].toFixed(1)+","+p[1].toFixed(1)).join("");
    const ticks=[lo,(lo+hi)/2,hi].map(v=>`<line x1="${P.l}" x2="${W-P.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="#24373a" stroke-width="1"/><text x="${P.l-6}" y="${Y(v)+4}" text-anchor="end" fill="#9db1b1" font-size="11">${f(Math.round(v))}</text>`).join("");
    const dl=d=>new Date(d+"T12:00:00").toLocaleDateString("tr-TR",{day:"numeric",month:"short"});
    return `<div class="ch" data-k="${k}"><h3>${name}</h3><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="${name} takipçi grafiği">${ticks}
      <path d="${path}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
      <text x="${P.l}" y="${H-4}" fill="#9db1b1" font-size="11">${dl(s[0].d)}</text><text x="${W-P.r}" y="${H-4}" fill="#9db1b1" font-size="11" text-anchor="end">${dl(s[s.length-1].d)}</text>
      <line class="cx" x1="0" x2="0" y1="${P.t}" y2="${H-P.b}" stroke="#9db1b1" stroke-width="1" stroke-dasharray="3 3" style="display:none" vector-effect="non-scaling-stroke"/>
      <circle class="dot" r="4" fill="${color}" stroke="#141b1e" stroke-width="2" style="display:none"/></svg><div class="tip"></div></div>`;
  }
  function hover(){
    document.querySelectorAll(".ch[data-k]").forEach(box=>{
      const k=box.dataset.k, s=seri(k), svg=box.querySelector("svg"), tip=box.querySelector(".tip"), cx=svg.querySelector(".cx"), dot=svg.querySelector(".dot");
      const W=520,P={l:44,r:10,t:10,b:22},H=150; const t0=new Date(s[0].d).getTime(), t1=new Date(s[s.length-1].d).getTime();
      let lo=Math.min(...s.map(x=>x.v)), hi=Math.max(...s.map(x=>x.v)); if(hi===lo){hi+=1;lo=Math.max(0,lo-1);} const pad=(hi-lo)*.15; lo=Math.max(0,lo-pad); hi+=pad;
      const X=t=>P.l+(t-t0)/(t1-t0||1)*(W-P.l-P.r), Y=v=>P.t+(1-(v-lo)/(hi-lo))*(H-P.t-P.b);
      svg.addEventListener("mousemove",e=>{ const r=svg.getBoundingClientRect(), x=(e.clientX-r.left)/r.width*W;
        let best=s[0]; for(const p of s) if(Math.abs(X(new Date(p.d).getTime())-x)<Math.abs(X(new Date(best.d).getTime())-x)) best=p;
        const px=X(new Date(best.d).getTime()), py=Y(best.v);
        cx.setAttribute("x1",px); cx.setAttribute("x2",px); cx.style.display=""; dot.setAttribute("cx",px); dot.setAttribute("cy",py); dot.style.display="";
        tip.style.display="block"; tip.style.left=(px/W*r.width+12)+"px"; tip.style.top=(py/H*r.height+28)+"px";
        tip.innerHTML=`${new Date(best.d+"T12:00:00").toLocaleDateString("tr-TR",{day:"numeric",month:"long"})} · <b>${f(best.v)}</b>`; });
      svg.addEventListener("mouseleave",()=>{ cx.style.display="none"; dot.style.display="none"; tip.style.display="none"; });
    });
  }
  // --- içerik ---
  function takvim(){ const g=((D.icerik||{}).takvim||{}).gunler||[]; return GUN.map((n,i)=>Object.assign({acik:true,saat:(window.DV_YAYIN?window.DV_YAYIN.saat():"21:00"),not:""},g[i]||{})); }
  function render(){
    const kp=PL.map(([k,n,c])=>{ const l=son(k), w=fark(k,7), m=fark(k,30); const fd=x=>x==null?"":`<b class="${x<0?"neg":""}">${x>0?"+":""}${f(x)}</b>`;
      // IG/TikTok: resmî API bağlı değilse ve son kayıt 7 günden eskiyse uyar; hiç kayıt yoksa sitedeki son bilinen değeri (tohum) göster
      const api=(D.api||{})[k], tohum=(D.tohum||{})[k], gun=l?Math.floor((new Date(D.bugun)-new Date(l.d))/864e5):null;
      const uyari=(k==="ig"||k==="tt")&&!api&&(gun==null||gun>7)?`<div class="d" style="color:#ffb454">${gun==null?"Hiç kayıt yok":gun+" gündür güncellenmedi"} · elle gir ↓</div>`:"";
      const deger=l?f(l.v):(tohum?`<span title="Sitede gösterilen son bilinen değer (${tohum.d})">≈${f(tohum.n)}</span>`:"–");
      return `<div class="kpi"><div class="l"><span style="width:8px;height:8px;border-radius:50%;background:${c}"></span>${n}${(k==="ig"||k==="tt")?`<small style="margin-left:auto;opacity:.7">${api?"otomatik":"elle"}</small>`:""}</div><div class="v">${deger}</div><div class="d">${l?(w!=null?`7 gün ${fd(w)}`:"")+(m!=null?` · 30 gün ${fd(m)}`:"")||"son kayıt "+new Date(l.d+"T12:00:00").toLocaleDateString("tr-TR",{day:"numeric",month:"short"}):(tohum?"son bilinen · "+new Date(tohum.d+"T12:00:00").toLocaleDateString("tr-TR",{day:"numeric",month:"short"}):"elle gir ↓")}</div>${uyari}</div>`; }).join("");
    const tk=takvim(), yz=(D.icerik||{}).yazilar||{};
    app.innerHTML=`
    <section class="card"><h2>Takipçiler</h2><div class="sub">Kick ve YouTube her sabah otomatik kaydediliyor. Instagram ve TikTok sadece resmî API anahtarı bağlanınca otomatik gelir (${(D.api||{}).ig?"Instagram bağlı":"Instagram bağlı değil"} · ${(D.api||{}).tt?"TikTok bağlı":"TikTok bağlı değil"}); bağlı değilse sayıyı aşağıdan elle gir, girdiğin günün kaydına eklenir. Bildirim abonesi: <b>${f(D.push)}</b></div>
      <div class="kpis">${kp}</div>
      <div class="charts">${PL.map(([k,n,c])=>chart(k,n,c)).join("")}</div>
      <form class="manual" id="mf"><label class="f">Tarih<input type="date" id="md" value="${D.bugun}" max="${D.bugun}"></label>
        <label class="f">YouTube<input type="number" min="0" id="myt" placeholder="${f((son("yt")||{}).v)}"></label>
        <label class="f">Instagram<input type="number" min="0" id="mig" placeholder="${f((son("ig")||{}).v)}"></label>
        <label class="f">TikTok<input type="number" min="0" id="mtt" placeholder="${f((son("tt")||{}).v)}"></label>
        <button class="btn pri" type="submit">Kaydet</button><span class="ok" id="mok"></span></form>
    </section>
    <section class="card"><h2>Yayın takvimi</h2><div class="sub">Sitede "sonraki yayına" geri sayımı ve haftalık program buradan gelir. Kapalı günler atlanır.</div>
      <table class="tk"><thead><tr><th>Gün</th><th>Yayın</th><th>Saat (TR)</th><th class="nt">Not (ör. oyun adı)</th></tr></thead><tbody>
      ${tk.map((d,i)=>`<tr><td>${GUN[i]}</td><td><label class="sw"><input type="checkbox" data-g="${i}" data-f="acik" ${d.acik?"checked":""} aria-label="${GUN[i]} yayın var"><span></span></label></td><td><input type="time" data-g="${i}" data-f="saat" value="${esc(d.saat)}"></td><td class="nt"><input type="text" maxlength="60" data-g="${i}" data-f="not" value="${esc(d.not)}" placeholder="—"></td></tr>`).join("")}
      </tbody></table>
      <label class="f" style="margin-top:12px">Genel not (sitede takvimin altında görünür)<input type="text" id="tnot" maxlength="160" value="${esc(((D.icerik||{}).takvim||{}).not||"")}" placeholder="ör. Bu hafta Cuma yayın yok, Cumartesi özel yayın!"></label>
    </section>
    <section class="card"><h2>Sitedeki yazılar</h2><div class="sub">Boş bırakılan kutuda sitedeki mevcut yazı kalır (soluk yazı = şu anki hali).</div>
      <div class="yz">${Object.entries(YAZI).map(([k,lab])=>{ const v=yz[k]||{}, d=VAR[k]||{}; return `<div class="it"><h3>${lab}<small>${k}</small></h3><div class="two">
        <div><textarea data-y="${k}" data-l="tr" maxlength="400" placeholder="${esc(d.tr)}">${esc(v.tr||"")}</textarea><div class="ph">Türkçe</div></div>
        <div><textarea data-y="${k}" data-l="en" maxlength="400" placeholder="${esc(d.en)}">${esc(v.en||"")}</textarea><div class="ph">İngilizce</div></div></div></div>`; }).join("")}</div>
    </section>
    <div class="row" style="position:sticky;bottom:14px;background:rgba(13,18,20,.9);backdrop-filter:blur(8px);border:1px solid var(--line);border-radius:14px;padding:12px 16px">
      <button class="btn pri" id="save">Takvimi ve yazıları kaydet</button><span class="ok" id="sok">Kaydedince site 1 dakika içinde güncellenir.</span></div>`;
    hover();
    document.getElementById("mf").addEventListener("submit",async e=>{ e.preventDefault(); const ok=document.getElementById("mok"); const v=id=>{const x=document.getElementById(id).value; return x===""?null:+x;};
      const body={d:document.getElementById("md").value,yt:v("myt"),ig:v("mig"),tt:v("mtt")}; if(body.yt==null&&body.ig==null&&body.tt==null){ ok.textContent="Bir sayı gir."; ok.className="ok err"; return; }
      const r=await call("/yonetim/takipci",body); if(r.j.ok){ ok.textContent="Kaydedildi ✓"; ok.className="ok"; const {j}=await call("/yonetim/ozet"); if(j.ok){ D=j; render(); document.getElementById("mok").textContent="Kaydedildi ✓"; } } else { ok.textContent="Olmadı"; ok.className="ok err"; } });
    document.getElementById("save").addEventListener("click",async()=>{ const b=document.getElementById("save"), ok=document.getElementById("sok"); b.disabled=true;
      const gunler=takvim().map(()=>({}));
      document.querySelectorAll("[data-g]").forEach(e=>{ const g=gunler[+e.dataset.g]; g[e.dataset.f]=e.type==="checkbox"?e.checked:e.value; });
      const yazilar={}; document.querySelectorAll("[data-y]").forEach(t=>{ const k=t.dataset.y; yazilar[k]=yazilar[k]||{}; yazilar[k][t.dataset.l]=t.value; });
      const r=await call("/icerik",{takvim:{gunler,not:document.getElementById("tnot").value},yazilar}); b.disabled=false;
      if(r.j.ok){ D.icerik=r.j.icerik; ok.textContent="Kaydedildi ✓ Site 1 dakika içinde güncellenir."; ok.className="ok"; } else { ok.textContent="Kaydedilemedi, tekrar dene."; ok.className="ok err"; } });
  }
  document.addEventListener("giris",()=>{ if(!D||!G().me()) load(); });
  load();
})();
