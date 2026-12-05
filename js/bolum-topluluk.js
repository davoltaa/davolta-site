// Ayın en aktifleri (kürsü), topluluk tablosu, hediyeciler ve son yayınlar.
// Veri: data.js (window.DAVOLTA), mesajlar.js (DAVOLTA_MSG), vods.js (DAVOLTA_VODS). Dil değişince yeniden çizilir.
(function(){
  const {esc,num,int,fmt,en,date,get,arr}=H, $=id=>document.getElementById(id);
  const D0=window.DAVOLTA, DOK=!!(D0&&typeof D0==="object"&&H.arr(D0.loyal).length);
  const D=DOK?D0:{};
  const LOYAL=arr(D.loyal), GIFT=arr(D.gifters), GMON=arr(D.gifters_month);
  const name=x=>String(x&&x.name||"").slice(0,40);

  const T={tr:{crown:"Bir numara",place:"sıra",lvl:"Seviye",hrs:"saat izleme",gft:"hediye abone",h:"sa",d:"gün",sub:"abone",gm:"Bu ayın hediyecisi",gmNone:"Henüz yok, ilk sen ol",
      st:["saat izlendi (ilk 20)","XP kazanıldı","hediye abonelik","Kick takipçisi","sohbet mesajı"],
      month:"Bu ayın en aktifleri.",subT:"İzleme + sohbet + hediye abonelik, hepsi tek puanda.",wait:"Bu ayın sayımı {g} 06:00'da başlıyor. O zamana kadar tüm zamanların sıralaması görünüyor.",
      live:" Yayın sırasında dakikada bir güncellenir.",hS:"saat",pts:"puan",dF:"gündür takipte",m:"mesaj",rest:"Diğerleri (4–20)",none:"Bu ay henüz kimse yok. Yayına gel, ilk sen ol!",
      views:"izlenme",dur:(h,m)=>`${h} sa ${m} dk`,upd:"Güncellendi"},
    en:{crown:"Most loyal",place:"place",lvl:"Level",hrs:"hours watched",gft:"gifted subs",h:"h",d:"days",sub:"subs",gm:"Gifter of the month",gmNone:"Nobody yet, be the first",
      st:["hours watched (top 20)","XP earned","gifted subs","Kick followers","chat messages"],
      month:"Most active this month.",subT:"Watch time + chat + gifted subs, all in one score.",wait:"This month's count starts {g} at 06:00 (TRT). All-time ranking until then.",
      live:" Updates every minute during the stream.",hS:"hours",pts:"pts",dF:"days following",m:"msgs",rest:"Everyone else (4–20)",none:"Nobody yet this month. Join the stream and be first!",
      views:"views",dur:(h,m)=>`${h}h ${m}m`,upd:"Updated"}};
  const L=()=>T[en()?"en":"tr"];

  // Mesaj sayıları (bu ay)
  const thisMonth=H.trMonth(), M=window.DAVOLTA_MSG;
  const MSG=(M&&typeof M==="object"&&M.month===thisMonth&&M.users&&typeof M.users==="object")?M.users:{};
  const msgN=n=>{ const v=get(MSG,n)??get(MSG,String(n||"").toLowerCase()); return v==null?null:int(v); };
  const msg=n=>{ const v=msgN(n); return v==null?"–":fmt(v); };
  const today=new Date((H.isDate(D.updated)?D.updated:new Date().toISOString().slice(0,10))+"T12:00:00");
  const days=d=>H.isDate(d)?Math.max(0,Math.round((today-new Date(d+"T12:00:00"))/864e5)):null;

  function topluluk(){
    const t=L();
    if(!DOK){ $("podium").innerHTML=veriYok(); ["sumstrip","loyal","gifters","gmonth"].forEach(id=>{ const e=$(id); if(e) e.textContent=""; });
      const c=document.querySelector("#topluluk .comm"); if(c) c.style.display="none"; return; }
    $("podium").innerHTML=LOYAL.slice(0,3).map((x,i)=>`<div class="pod${i===0?" first":""}"><div class="rank">${i+1}. <span>${i===0?t.crown:t.place}</span></div><div class="nm">${esc(name(x))}</div><div class="lv">${t.lvl} ${int(x.level)}</div><div class="stats"><div><b>${fmt(x.hours)}</b><span>${t.hrs}</span></div><div><b>${fmt(int(x.xp))}</b><span>XP</span></div>${int(x.gifts)?`<div><b>${int(x.gifts)}</b><span>${t.gft}</span></div>`:""}</div></div>`).join("");
    $("loyal").innerHTML=LOYAL.map((x,i)=>{ const dd=days(x.since);
      return `<tr><td class="r">${i+1}</td><td class="n">${esc(name(x))}</td><td class="num">${int(x.level)}</td><td class="num">${fmt(x.hours)} ${t.h}</td><td class="num hide-s">${fmt(int(x.xp))}</td><td class="num hide-s">${msg(x.name)}</td><td class="num hide-s">${int(x.gifts)||"–"}</td><td class="num hide-s">${dd!=null?`${dd} ${t.d}`:"–"}</td><td class="num cn hide-s" data-cn="${esc(name(x))}">—</td><td class="num"><b>${fmt(x.score)}</b><small class="cn-m" data-cn="${esc(name(x))}" data-cn-s>—</small></td></tr>`; }).join("");
    const sum=k=>LOYAL.reduce((a,x)=>a+num(x[k]),0), msgTot=Object.keys(MSG).reduce((a,k)=>a+int(MSG[k]),0);
    $("sumstrip").innerHTML=[[fmt(Math.round(sum("hours"))),t.st[0]],[fmt(int(sum("xp"))),t.st[1]],[fmt(GIFT.reduce((a,g)=>a+int(g.n),0)),t.st[2]],[fmt(int(D.kick_followers)),t.st[3]],[msgTot?fmt(msgTot):"–",t.st[4]]]
      .map(([b,sp])=>`<div><b>${b}</b><span>${sp}</span></div>`).join("");
    $("gifters").innerHTML=GIFT.map(g=>`<li><b>${esc(name(g))}</b><span>${int(g.n)} ${t.sub}</span></li>`).join("");
    const m=GMON[0];
    $("gmonth").innerHTML=`<small>${t.gm}</small>`+(m?`<b>${esc(name(m))}</b> · ${int(m.n)} ${t.sub}`:`<span>${t.gmNone}</span>`);
    H.durumNotu("data",$("topluluk").querySelector(".wrap"));
    H.durumNotu("mesajlar",$("topluluk").querySelector(".wrap"));
    if(window.DV_COIN) DV_COIN.doldur($("topluluk"));
    const n=$("cnoteUpd"); if(n) n.textContent=H.isDate(D.updated)?`⟳ ${t.upd}: ${date(D.updated,{day:"numeric",month:"long",year:"numeric"})}`:"";
  }

  // Ayın kürsüsü
  const fig=hue=>`<svg viewBox="0 0 120 120" aria-hidden="true"><defs><linearGradient id="g${hue}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="hsl(${hue} 70% 62%)"/><stop offset="1" stop-color="hsl(${hue} 60% 38%)"/></linearGradient></defs><circle cx="60" cy="60" r="58" fill="#0f1a1c" stroke="rgba(54,229,211,.5)" stroke-width="2"/><path d="M22 112c4-22 20-34 38-34s34 12 38 34" fill="url(#g${hue})"/><circle cx="60" cy="48" r="22" fill="url(#g${hue})"/><path d="M36 48a24 24 0 0 1 48 0" fill="none" stroke="#36e5d3" stroke-width="5" stroke-linecap="round"/><rect x="30" y="44" width="9" height="16" rx="4" fill="#36e5d3"/><rect x="81" y="44" width="9" height="16" rx="4" fill="#36e5d3"/><rect x="50" y="44" width="20" height="7" rx="3" fill="#0f1a1c"/></svg>`;
  const hues=[42,195,22], order=[1,0,2];
  // Canlı sıralama: Worker /ayin (bu ay, tüm yayınlar; puan = aktif dk×2 + mesaj + hediye abone×50 + abonelik×20).
  // Cevap gelmezse data.js'teki (guncelle.py) aylık veriye / tüm zamanlara düşer.
  let CANLI=null, canliImza="";
  function canliCek(){ if(document.visibilityState!=="visible"&&CANLI) return;
    fetch("https://davolta-giris.davolta.workers.dev/ayin",{cache:"no-store"}).then(r=>r.ok?r.json():null).then(j=>{
      if(!j||!j.ok||j.ay!==thisMonth||!Array.isArray(j.top)) return; const im=JSON.stringify(j.top); if(im===canliImza) return;
      const ilk=!CANLI; CANLI=j; canliImza=im; safe(()=>ayin(!ilk),"stage"); }).catch(()=>{}); }
  function ayinCanli(t,sessiz){
    const rows=CANLI.top.map(x=>({name:String(x.name||"").slice(0,40),puan:int(x.puan),saat:num(x.saat),mesaj:int(x.mesaj),hediye:int(x.hediye)}));
    $("ay_sub").textContent=t.subT+t.live;
    $("stage").innerHTML='<span class="spark" style="left:8%;top:30%"></span><span class="spark" style="left:92%;top:18%"></span><span class="spark" style="left:70%;top:6%"></span><span class="spark" style="left:24%;top:4%"></span>'+
      (rows.length?order.map(i=>{ const x=rows[i]; if(!x) return "<div></div>";
        return `<div class="spot r${i+1}"><div class="who">${i===0?'<span class="crown" aria-hidden="true">👑</span>':""}${fig(hues[i])}<div class="nm">${esc(x.name)}</div><span class="cn-rz" data-cn="${esc(x.name)}" data-cn-s>—</span></div><div class="block"><span class="rk">${i+1}</span><span class="cnt"><b data-to="${x.puan}">0</b> ${t.pts}</span><span class="cnt sm">${fmt(x.saat)} ${t.h} · ${fmt(x.mesaj)} ${t.m}${x.hediye?` · ${x.hediye} 🎁`:""}</span></div></div>`; }).join("")
      :`<div class="empty">${t.none}</div>`);
    const rest=rows.slice(3,20);
    $("rest").style.display=rest.length?"":"none"; $("rest_s").textContent=t.rest;
    $("rest_l").innerHTML=rest.map(x=>`<li><b>${esc(x.name)}</b><span>${fmt(x.saat)} ${t.h} · ${fmt(x.mesaj)} ${t.m}${x.hediye?` · ${x.hediye} 🎁`:""} · 🪙 <span data-cn="${esc(x.name)}">—</span></span><em>${fmt(x.puan)} ${t.pts}</em></li>`).join("");
    if(window.DV_COIN) DV_COIN.doldur($("ayin"));
    const sec=$("ayin");
    if(sessiz){ sec.querySelectorAll("b[data-to]").forEach(b=>b.textContent=fmt(num(b.dataset.to),0)); sec.querySelectorAll(".spot").forEach(sp=>sp.classList.add("done")); }
    else if(sec.classList.contains("in")) countAyin(true);
  }
  function ayin(sessiz){
    const t=L(); $("ay_h").textContent=t.month;
    if(CANLI) return ayinCanli(t,sessiz===true);
    if(!DOK){ $("stage").innerHTML=veriYok(); $("rest").style.display="none"; $("ay_sub").textContent=""; return; }
    const P=get(D.periods,"month"), ok=!!(P&&P.ok), rows=ok?arr(P.top):LOYAL;
    const trs=new Date(Date.now()+3*3600e3), sabah=trs.getUTCDate()>1&&trs.getUTCHours()<6; // ayın 2'si 00-06 TR: "bu sabah"
    $("ay_sub").textContent=ok?t.subT:t.wait.replace("{g}",sabah?(en()?"this morning":"bu sabah"):(en()?"tomorrow":"yarın sabah"));
    $("stage").innerHTML='<span class="spark" style="left:8%;top:30%"></span><span class="spark" style="left:92%;top:18%"></span><span class="spark" style="left:70%;top:6%"></span><span class="spark" style="left:24%;top:4%"></span>'+
      (rows.length?order.map(i=>{ const x=rows[i]; if(!x) return "<div></div>";
        return `<div class="spot r${i+1}"><div class="who">${i===0?'<span class="crown" aria-hidden="true">👑</span>':""}${fig(hues[i])}<div class="nm">${esc(name(x))}</div><span class="cn-rz" data-cn="${esc(name(x))}" data-cn-s>—</span></div><div class="block"><span class="rk">${i+1}</span><span class="cnt"><b data-to="${int(x.xp)}">0</b> XP</span><span class="cnt sm"><b data-to="${int(x.hours)}">0</b> ${t.h}${int(x.gifts)?` · ${int(x.gifts)} 🎁`:""}</span></div></div>`; }).join("")
      :`<div class="empty">${t.none}</div>`);
    const rest=rows.slice(3,20);
    $("rest").style.display=rest.length?"":"none"; $("rest_s").textContent=t.rest;
    $("rest_l").innerHTML=rest.map(x=>{ const dd=days(x.since), mm=msgN(x.name);
      return `<li><b>${esc(name(x))} <small class="lvl">Lv ${int(x.level)}</small></b><span>${fmt(x.hours)} ${t.h} · ${fmt(int(x.xp))} XP${mm!=null?` · ${fmt(mm)} ${t.m}`:""}${int(x.gifts)?` · ${int(x.gifts)} 🎁`:""}${dd!=null?` · ${dd} ${t.dF}`:""} · 🪙 <span data-cn="${esc(name(x))}">—</span></span><em>${fmt(x.score)} ${t.pts}</em></li>`; }).join("");
    if(window.DV_COIN) DV_COIN.doldur($("ayin"));
    const sec=$("ayin"); if(sec.classList.contains("in")) countAyin(true);
  }
  // Sayma animasyonu: basamak yükselirken XP ve saat sıfırdan artar
  const DELAY={1:700,2:400,3:150}, DUR=1100;
  function countAyin(again){ const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches, sec=$("ayin");
    if(again&&!reduce){ sec.classList.remove("in"); void sec.offsetWidth; sec.classList.add("in"); }
    sec.querySelectorAll(".spot").forEach(sp=>{ const r=+(sp.className.match(/r(\d)/)||[0,1])[1]; sp.classList.remove("done");
      sp.querySelectorAll("b[data-to]").forEach(b=>{ const to=num(b.dataset.to), show=v=>b.textContent=fmt(Math.round(v),0);
        if(reduce){ show(to); return; } show(0); const start=performance.now()+DELAY[r];
        const step=now=>{ const k=Math.min(1,Math.max(0,(now-start)/DUR)); show(to*(1-Math.pow(1-k,3))); if(k<1) requestAnimationFrame(step); };
        requestAnimationFrame(step); });
      setTimeout(()=>sp.classList.add("done"),reduce?0:DELAY[r]+DUR); }); }
  window.countAyin=countAyin;

  // Son yayınlar
  const VODS=arr(window.DAVOLTA_VODS).filter(v=>H.id(v.uuid,/^[0-9a-f-]{36}$/i));
  function vods(){ const el=$("vods"); if(!el) return; const t=L();
    if(!VODS.length){ el.innerHTML=veriYok(); return; }
    el.innerHTML=VODS.map(v=>{ const s=int(v.dur), h=Math.floor(s/3600), mi=Math.round(s%3600/60), img=/^vod\/[\w-]+\.(jpg|webp)$/.test(v.img||"")?v.img:"", t0=H.ms(v.baslangic), d=Number.isFinite(t0)&&Date.now()-t0<6048e5?H.ago(v.baslangic):date(v.start);
      return `<a class="vid vodc" href="https://kick.com/davoltaa/videos/${v.uuid}" target="_blank" rel="noopener"><div class="th wide"${img?` data-bg="${img}"`:""}>${v.game?`<span class="badge bl">${esc(v.game)}</span>`:""}<span class="badge br">${t.dur(h,mi)}</span></div><div class="t">${esc(window.DV_KUFUR&&window.DV_KUFUR.var(v.title)?(v.game||""):v.title)||"—"}</div><div class="m">${d?d+" · ":""}${fmt(int(v.views))} ${t.views}</div></a>`; }).join("");
    lazyBg(el); H.durumNotu("vods",el.parentElement); }

  const safe=(f,box)=>{ try{ f(); }catch(e){ console.warn("bölüm çizilemedi",e); const b=$(box); if(b) b.innerHTML=veriYok(); } };
  const all=()=>{ safe(topluluk,"podium"); safe(ayin,"stage"); safe(vods,"vods"); };
  const cn=$("cnote"); if(cn&&!$("cnoteUpd")){ const p=document.createElement("p"); p.className="note"; p.id="cnoteUpd"; p.style.marginTop="4px"; cn.after(p); }
  all();
  document.addEventListener("dil",all);
  canliCek(); setInterval(canliCek,60000); document.addEventListener("visibilitychange",()=>{ if(document.visibilityState==="visible") canliCek(); });
  new IntersectionObserver((es,o)=>es.forEach(e=>{ if(e.isIntersecting){ countAyin(); o.disconnect(); } }),{threshold:.3}).observe($("ayin"));
  // eski adlar (başka betikler çağırıyor olabilir)
  window.renderAyin=ayin; window.renderVods=vods;
})();
