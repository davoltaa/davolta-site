(function(){
  const D0=window.DAVOLTA, DOK=!!(D0&&Array.isArray(D0.loyal)&&D0.loyal.length);
  if(!DOK){ // Botrix/Kick verisi yok: bölümler boş kalmasın
    document.getElementById("podium").innerHTML=veriYok(); ["sumstrip","loyal","gifters","gmonth","rest_l"].forEach(id=>{const e=document.getElementById(id); if(e) e.innerHTML="";});
    const comm=document.querySelector("#topluluk .comm"); if(comm) comm.style.display="none";
    document.getElementById("stage").innerHTML=veriYok(); document.getElementById("rest").style.display="none"; document.getElementById("ay_sub").textContent="";
    window.renderAyin=function(){ document.getElementById("stage").innerHTML=veriYok(); };
  }
  const D=DOK?D0:{loyal:[],gifters:[],gifters_month:[],periods:{}};
  if(!Array.isArray(D.gifters)) D.gifters=[]; if(!Array.isArray(D.gifters_month)) D.gifters_month=[];
  const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const fmt=n=>Number(n||0).toLocaleString("tr-TR");
  try{ if(DOK){
  const p=D.loyal.slice(0,3), labels=["1.","2.","3."];
  document.getElementById("podium").innerHTML=p.map((x,i)=>`<div class="pod${i===0?" first":""}"><div class="rank">${labels[i]} <span data-i18n="${i===0?"crown":"r"+i}">${i===0?"Bir numara":"sıra"}</span></div><div class="nm">${esc(x.name)}</div><div class="lv"><span data-i18n="lvl">Seviye</span> ${x.level}</div><div class="stats"><div><b>${fmt(x.hours)}</b><span data-i18n="hrs">saat izleme</span></div><div><b>${fmt(x.xp)}</b><span>XP</span></div>${x.gifts?`<div><b>${x.gifts}</b><span data-i18n="gft">hediye abone</span></div>`:""}</div></div>`).join("");
  } }catch(e){ console.warn("data.js okunamadı",e); document.getElementById("podium").innerHTML=veriYok(); }
  const DAY=86400000, today=new Date((D.updated||new Date().toISOString().slice(0,10))+"T12:00:00");
  const days=d=>d?Math.max(0,Math.round((today-new Date(d+"T12:00:00"))/DAY)):null;
  const thisMonth=new Date().toISOString().slice(0,7);
  const MSG=(window.DAVOLTA_MSG&&window.DAVOLTA_MSG.month===thisMonth&&window.DAVOLTA_MSG.users)||{};
  const msg=n=>{const v=MSG[n]??MSG[(n||"").toLowerCase()]; return v==null?"–":fmt(v);};
  try{ if(DOK){
  document.getElementById("loyal").innerHTML=D.loyal.map((x,i)=>`<tr><td class="r">${i+1}</td><td class="n">${esc(x.name)}</td><td class="num">${x.level}</td><td class="num">${fmt(x.hours)} <span data-i18n="h_s">sa</span></td><td class="num hide-s">${fmt(x.xp)}</td><td class="num hide-s">${msg(x.name)}</td><td class="num hide-s">${x.gifts||"–"}</td><td class="num hide-s">${days(x.since)!=null?days(x.since)+" <span data-i18n=\"d_s\">gün</span>":"–"}</td><td class="num"><b>${fmt(x.score)}</b></td></tr>`).join("");
  const L20=D.loyal||[], sum=k=>L20.reduce((a,x)=>a+(+x[k]||0),0), msgTot=Object.values(MSG).reduce((a,v)=>a+(+v||0),0);
  const ST=document.documentElement.lang==="en"?["hours watched (top 20)","XP earned","gifted subs","Kick followers","chat messages"]:["saat izlendi (ilk 20)","XP kazanıldı","hediye abonelik","Kick takipçisi","sohbet mesajı"];
  document.getElementById("sumstrip").innerHTML=[[fmt(Math.round(sum("hours"))),ST[0]],[fmt(sum("xp")),ST[1]],[fmt((D.gifters||[]).reduce((a,g)=>a+g.n,0)),ST[2]],[fmt(D.kick_followers||0),ST[3]],[msgTot?fmt(msgTot):"–",ST[4]]].map(([b,sp])=>`<div><b>${b}</b><span>${sp}</span></div>`).join("");
  document.getElementById("gifters").innerHTML=D.gifters.map(g=>`<li><b>${esc(g.name)}</b><span>${g.n} <span data-i18n="sub_s">abone</span></span></li>`).join("");
  const m=D.gifters_month[0];
  document.getElementById("gmonth").innerHTML=m?`<small data-i18n="gm">Bu ayın hediyecisi</small><b>${esc(m.name)}</b> · ${m.n} <span data-i18n="sub_s">abone</span>`:`<small data-i18n="gm">Bu ayın hediyecisi</small><span data-i18n="gm_none">Henüz yok, ilk sen ol</span>`;
  } }catch(e){ console.warn("topluluk tablosu",e); const comm=document.querySelector("#topluluk .comm"); if(comm) comm.innerHTML=veriYok(); }

  // dönem kürsüsü (bugün / hafta / ay)
  const fig=(hue)=>`<svg viewBox="0 0 120 120" aria-hidden="true"><defs><linearGradient id="g${hue}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="hsl(${hue} 70% 62%)"/><stop offset="1" stop-color="hsl(${hue} 60% 38%)"/></linearGradient></defs><circle cx="60" cy="60" r="58" fill="#0f1a1c" stroke="rgba(54,229,211,.5)" stroke-width="2"/><path d="M22 112c4-22 20-34 38-34s34 12 38 34" fill="url(#g${hue})"/><circle cx="60" cy="48" r="22" fill="url(#g${hue})"/><path d="M36 48a24 24 0 0 1 48 0" fill="none" stroke="#36e5d3" stroke-width="5" stroke-linecap="round"/><rect x="30" y="44" width="9" height="16" rx="4" fill="#36e5d3"/><rect x="81" y="44" width="9" height="16" rx="4" fill="#36e5d3"/><rect x="50" y="44" width="20" height="7" rx="3" fill="#0f1a1c"/></svg>`;
  const T={tr:{day:"Bugünün en aktifleri.",week:"Bu haftanın en aktifleri.",month:"Bu ayın en aktifleri.",tday:"Bugün",tweek:"Bu hafta",tmonth:"Bu ay",sub:"İzleme + sohbet + hediye abonelik, hepsi tek puanda.",
      wait:{day:"Günlük sayım her sabah 06:00'da yenilenir. İlk sayım hazır olana kadar tüm zamanların sıralaması görünüyor.",week:"Haftalık sayım birkaç gün içinde dolacak. Şimdilik tüm zamanların sıralaması.",month:"Aylık sayım 1 Aralık'ta başlıyor. Şimdilik tüm zamanların sıralaması."},
      h:"sa",pts:"puan",d:"gündür takipte",m:"mesaj",rest:"Diğerleri (4–20)",none:"Bu dönemde henüz kimse yok. Yayına gel, ilk sen ol!"},
    en:{day:"Most active today.",week:"Most active this week.",month:"Most active this month.",tday:"Today",tweek:"This week",tmonth:"This month",sub:"Watch time + chat + gifted subs, all in one score.",
      wait:{day:"Daily ranking refreshes every morning at 06:00 (TRT). All-time ranking until the first count is ready.",week:"Weekly ranking fills up in a few days. All-time ranking for now.",month:"Monthly counting starts on December 1. All-time ranking for now."},
      h:"h",pts:"pts",d:"days following",m:"msgs",rest:"Everyone else (4–20)",none:"Nobody yet for this period. Join the stream and be first!"}};
  const hues=[42,195,22], order=[1,0,2]; let cur="month";
  const L=()=>T[document.documentElement.lang==="en"?"en":"tr"];
  if(DOK) window.renderAyin=function(p){ cur=p||cur; const t=L(), P=(D.periods||{})[cur]||{ok:false,top:D.loyal||[]}, rows=P.top||[];
    document.getElementById("ay_h").textContent=t[cur];
    document.getElementById("ay_sub").textContent=P.ok?t.sub:t.wait[cur];
    const st=document.getElementById("stage");
    st.innerHTML='<span class="spark" style="left:8%;top:30%"></span><span class="spark" style="left:92%;top:18%"></span><span class="spark" style="left:70%;top:6%"></span><span class="spark" style="left:24%;top:4%"></span>'+
      (rows.length? order.map(i=>{const x=rows[i]; if(!x) return `<div></div>`;
       return `<div class="spot r${i+1}"><div class="who">${i===0?'<span class="crown">👑</span>':''}${fig(hues[i])}<div class="nm">${esc(x.name)}</div></div><div class="block"><span class="rk">${i+1}</span><span class="cnt"><b data-to="${x.xp}" data-dec="0">0</b> XP</span><span class="cnt sm"><b data-to="${x.hours}" data-dec="0">0</b> ${t.h}${x.gifts?` · ${x.gifts} 🎁`:''}</span></div></div>`}).join("") : `<div class="empty">${t.none}</div>`);
    const rest=rows.slice(3,20);
    document.getElementById("rest").style.display=rest.length?"":"none";
    document.getElementById("rest_s").textContent=t.rest;
    const dd=x=>{const n=days(x.since); return n!=null?` · ${n} ${t.d}`:"";};
    document.getElementById("rest_l").innerHTML=rest.map(x=>`<li><b>${esc(x.name)} <small class="lvl">Lv ${x.level}</small></b><span>${fmt(x.hours)} ${t.h} · ${fmt(x.xp)} XP${msg(x.name)!=="–"?` · ${msg(x.name)} ${t.m}`:""}${x.gifts?` · ${x.gifts} 🎁`:""}${dd(x)}</span><em>${fmt(x.score)} ${t.pts}</em></li>`).join("");
    const sec=document.getElementById("ayin"); if(sec.classList.contains("in")){ sec.classList.remove("in"); void sec.offsetWidth; sec.classList.add("in"); if(window.countAyin) countAyin(); }
  };
  // sayma animasyonu: basamak yükselirken XP ve saat sıfırdan artar, isim en son çıkar
  const DELAY={1:700,2:400,3:150}, DUR=1100;
  window.countAyin=function(){ const sec=document.getElementById("ayin"); const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
    sec.querySelectorAll(".spot").forEach(sp=>{ const r=+sp.className.match(/r(\d)/)[1]; sp.classList.remove("done");
      sp.querySelectorAll("b[data-to]").forEach(b=>{ const to=+b.dataset.to, dec=+b.dataset.dec;
        const show=v=>b.textContent=v.toLocaleString("tr-TR",{minimumFractionDigits:dec,maximumFractionDigits:dec});
        if(reduce){show(to);return;} show(0); const start=performance.now()+DELAY[r];
        const step=now=>{ const k=Math.min(1,Math.max(0,(now-start)/DUR)); show(to*(1-Math.pow(1-k,3))); if(k<1) requestAnimationFrame(step); };
        requestAnimationFrame(step); });
      setTimeout(()=>sp.classList.add("done"), reduce?0:DELAY[r]+DUR); }); };
  const sec0=document.getElementById("ayin");
  if(DOK){ new IntersectionObserver((es,o)=>es.forEach(e=>{ if(e.isIntersecting){ countAyin(); o.disconnect(); } }),{threshold:.3}).observe(sec0);
    try{ renderAyin("month"); }catch(e){ console.warn("kürsü",e); document.getElementById("stage").innerHTML=veriYok(); } }

  // son yayınlar (vods.js)
  (function(){ const V=(Array.isArray(window.DAVOLTA_VODS)?window.DAVOLTA_VODS:[]).filter(v=>v&&/^[\w-]+$/.test(v.uuid||"")); const el=document.getElementById("vods"); if(!el) return;
    const en=()=>document.documentElement.lang==="en";
    const mon=["Oca","Şub","Mar","Nis","May","Haz","Tem","Ağu","Eyl","Eki","Kas","Ara"], monE=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    window.renderVods=function(){ const E=en();
      if(!V.length){ el.innerHTML=veriYok(); return; }
      el.innerHTML=V.map(v=>{ const [y,m,d]=String(v.start||"").split("-"); v.dur=+v.dur||0; v.views=+v.views||0; const h=Math.floor(v.dur/3600), mi=Math.round(v.dur%3600/60);
        const date=E?`${monE[+m-1]} ${+d}`:`${+d} ${mon[+m-1]}`, dur=E?`${h}h ${mi}m`:`${h} sa ${mi} dk`, w=E?`${v.views} views`:`${v.views} izlenme`;
        return `<a class="vid vodc" href="https://kick.com/davoltaa/videos/${v.uuid}" target="_blank" rel="noopener"><div class="th wide"${/^vod\/[\w-]+\.(jpg|webp)$/.test(v.img||"")?` data-bg="${v.img}"`:""}><span class="badge bl">${esc(v.game)}</span><span class="badge br">${dur}</span></div><div class="t">${esc(v.title)||"—"}</div><div class="m">${m?date+" · ":""}${w}</div></a>`; }).join(""); if(window.lazyBg) lazyBg(el); };
    try{ renderVods(); }catch(e){ console.warn("vods.js",e); el.innerHTML=veriYok(); } })();
  if(typeof D.updated==="string"){ const d=D.updated.split("-"); document.getElementById("cnote").insertAdjacentHTML("afterend",`<p class="note" style="margin-top:4px">⟳ ${esc(d[2])}.${esc(d[1])}.${esc(d[0])}</p>`); }
})();
