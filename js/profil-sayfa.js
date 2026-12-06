// Profil sayfası (profil.html) ana betiği. CSP'de 'unsafe-inline' olmasın diye satır içinden buraya taşındı.
(function(){
  const API="https://davolta-giris.davolta.workers.dev";
  const app=document.getElementById("app");
  const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const lc=s=>String(s||"").trim().toLowerCase();
  const T={
    tr:{back:"← Sıralamaya dön",mrank:"Bu ay",arank:"Genel sıra",follow:"gündür takipte",since:"Takip başlangıcı",lvl:"Seviye",xp:"XP",hrs:"Saat izleme",msg:"Mesaj (bu ay)",gift:"Hediye abonelik",score:"Toplam puan",vip:"VIP",gm:"Ayın hediyecisi",
        sy_h:"Son yayında",kr_yap:"🎮 Karakterini oluştur",kr_duz:"Karakteri düzenle",rz_h:"Rozetler",streak:"yayın",st_ay:"ay",st_yeni:"Yeni",st_takip:"takipte",st_enaz:"en az",st_abone:"abone (yayında görülen)",st_saat:"izleme",st_mesaj:"sohbet mesajı",cn_top:"toplam kazanılan DavCoin",cn_ay:"bu ay kazanılan DavCoin",cn_bas:"DavCoin · 1 Aralık'ta başlıyor",seri:"gün giriş serisi",kb:"🎣 Balık koleksiyonu",km:"⛏️ Maden koleksiyonu",kbul:"bulundu",st_den:"'dan beri",st_not:"Takip ve izleme Botrix'ten (ilk 20). Abonelik ve mesaj, yayın özetlerinden yayın yayın birikir.",sy_chat:"sohbette sıra",sy_msgs:"mesaj",sy_sub:"Abone oldu",sy_resub:". ay aboneliği",sy_gift:"hediye abone",sy_kicks:"KICKs gönderdi",sy_fol:"Yeni takipçi oldu",
        col_h:"İsmimin rengi",col_p:"Seçtiğin renk sitedeki her yerde isminde görünür.",def:"Varsayılan",saved:"Kaydedildi ✓",saving:"Kaydediliyor…",err:"Kaydedilmedi, tekrar dene.",preview:"Önizleme",
        mine_h:"Bu senin profilin mi?",mine_p:"Kick ile giriş yap, isminin rengini kendin seç.",
        none_h:"Henüz veri yok",none_p:"{n} henüz sıralamaya girmemiş. Yayına gel, sohbete katıl; ilk 20'ye girince istatistiklerin burada görünür.",go:"Yayına git",lb:"Sıralamaya bak",
        nou_h:"Kimin profili?",nou_p:"Bir izleyicinin profilini görmek için sitedeki ismine tıkla ya da Kick ile giriş yapıp kendi sayfana bak.",
        kn_h:"🎁 2026 Karnem",kn_h2:"🎁 2026 Karnesi",kn_ac:"Kartımı aç",kn_bak:"Kartına bak",kn_m:"mesaj yazdı",kn_mb:"mesaj yazdın",kn_s:"sohbette sıra",kn_sahip:"kanalın sahibi",kn_g:"yayın gecesine geldi",kn_seri:"en uzun seri",kn_gece:"gece",kn_emo:"en sevdiği emote",kn_p:"Davolta yayınında 2026 özeti. Kartı aç, indir, paylaş.",kn_az:"Bu yıl sohbette pek görünmedin (3 mesajdan az). 2027'de gel, yaz; kartın dolsun!",
        login:"Kick ile giriş",upd:"Veriler Botrix ve Kick'ten, her gün 06:00'da güncellenir.",h:"sa",d:"gün",title:"Profil"},
    en:{back:"← Back to ranking",mrank:"This month",arank:"All-time",follow:"days following",since:"Following since",lvl:"Level",xp:"XP",hrs:"Hours watched",msg:"Messages (month)",gift:"Gifted subs",score:"Total score",vip:"VIP",gm:"Gifter of the month",
        sy_h:"Last stream",kr_yap:"🎮 Create your character",kr_duz:"Edit character",rz_h:"Badges",streak:"streams",st_ay:"months",st_yeni:"New",st_takip:"following",st_enaz:"at least",st_abone:"subscribed (seen on stream)",st_saat:"watched",st_mesaj:"chat messages",cn_top:"DavCoin earned in total",cn_ay:"DavCoin earned this month",cn_bas:"DavCoin · starts 1 Dec",seri:"day login streak",kb:"🎣 Fish collection",km:"⛏️ Mining collection",kbul:"found",st_den:" onward",st_not:"Follow and watch time from Botrix (top 20). Subs and messages add up stream by stream.",sy_chat:"chat rank",sy_msgs:"messages",sy_sub:"Subscribed",sy_resub:" month sub",sy_gift:"gifted subs",sy_kicks:"KICKs sent",sy_fol:"New follower",
        col_h:"My name color",col_p:"The color you pick shows on your name everywhere on the site.",def:"Default",saved:"Saved ✓",saving:"Saving…",err:"Not saved, try again.",preview:"Preview",
        mine_h:"Is this your profile?",mine_p:"Log in with Kick and pick your own name color.",
        none_h:"No data yet",none_p:"{n} isn't in the ranking yet. Come to the stream and chat; once you're in the top 20 your stats show up here.",go:"Go to stream",lb:"See the ranking",
        nou_h:"Whose profile?",nou_p:"Click a viewer's name on the site, or log in with Kick to see your own page.",
        kn_h:"🎁 My 2026",kn_h2:"🎁 Their 2026",kn_ac:"Open my card",kn_bak:"See their card",kn_m:"messages written",kn_mb:"messages written",kn_s:"chat rank",kn_sahip:"channel owner",kn_g:"stream nights joined",kn_seri:"longest streak",kn_gece:"nights",kn_emo:"favorite emote",kn_p:"Their 2026 on Davolta's stream. Download the card, share it.",kn_az:"We barely saw you in chat this year (under 3 messages). Come chat in 2027 and fill your card!",
        login:"Log in with Kick",upd:"Data from Botrix and Kick, updated daily at 06:00.",h:"h",d:"days",title:"Profile"}};
  const t=()=>T[document.documentElement.lang==="en"?"en":"tr"];
  const q=new URLSearchParams(location.search).get("u")||"";
  const valid=/^[A-Za-z0-9_]{2,25}$/.test(q);
  let avatar="", status="";
  function find(name){
    const D=window.DAVOLTA||{}, k=lc(name), eq=x=>lc(x.name)===k;
    const L=D.loyal||[], li=L.findIndex(eq), l=li>=0?L[li]:null;
    const M=(D.periods||{}).month||{}, mt=M.top||[], mi=M.ok?mt.findIndex(eq):-1;
    const g=(D.gifters||[]).find(eq), gm=(D.gifters_month||[])[0];
    const thisMonth=new Date().toISOString().slice(0,7), MU=(window.DAVOLTA_MSG&&window.DAVOLTA_MSG.month===thisMonth&&window.DAVOLTA_MSG.users)||{};
    const mk=Object.keys(MU).find(x=>lc(x)===k);
    const days=l&&l.since&&D.updated?Math.max(0,Math.round((new Date(D.updated+"T12:00:00")-new Date(l.since+"T12:00:00"))/864e5)):null;
    // Son yayının yıldızları
    const S=window.SON_YAYIN, sy={}; let inSy=false;
    if(S){ const ci=(S.en_cok_yazanlar||[]).findIndex(x=>lc(x.kullanici)===k); if(ci>=0){ sy.chat=ci+1; sy.msgs=S.en_cok_yazanlar[ci].sayi; inSy=true; }
      const sb=(S.aboneler||[]).find(x=>lc(x.kullanici)===k); if(sb){ sy.sub=sb.ay||1; inSy=true; }
      const gf=(S.abonelik_hediye_edenler||[]).find(x=>lc(x.kullanici)===k); if(gf){ sy.gift=gf.sayi; inSy=true; }
      const kk=(S.kicks||[]).find(x=>lc(x.kullanici)===k); if(kk){ sy.kicks=kk.sayi; inSy=true; }
      if((S.yeni_takipciler||[]).some(x=>lc(x)===k)){ sy.fol=true; inSy=true; }
      sy.date=S.basladi?new Date(S.basladi*1000):null; }
    const nm=(l&&l.name)||(mi>=0&&mt[mi].name)||(g&&g.name)||mk||name;
    if(!l&&mi<0&&!g&&mk==null&&!inSy) return null;
    return {name:nm, l, arank:li>=0?li+1:null, mrank:mi>=0?mi+1:null, gifts:g?g.n:(l&&l.gifts)||null, msg:mk!=null?MU[mk]:null, days, since:l&&l.since, gm:!!(gm&&lc(gm.name)===k), sy:inSy?sy:null};
  }
  const avImg=(n)=>avatar||("data:image/svg+xml,"+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="#1a2427"/><text x="20" y="27" font-family="sans-serif" font-size="19" font-weight="700" fill="#36e5d3" text-anchor="middle">${esc(String(n||"?")[0].toUpperCase())}</text></svg>`));
  function rozetHtml(name,loc){
    const Z=window.DAVOLTA_ROZET, x=t(), E=document.documentElement.lang==="en"; if(!Z||!Z.users) return "";
    const list=Z.users[lc(name)]||[], st=(Z.stats||{})[lc(name)]||{};
    const fN=n=>Number(n).toLocaleString(loc);
    // Kick istatistikleri: veri varsa yazılır, yoksa hiç gösterilmez (uydurma yok)
    const chips=[];
    if(st.takip_ay!=null) chips.push(`<div class="rzs"><span>📅</span><b>${st.takip_ay<1?x.st_yeni:fN(st.takip_ay)+" "+x.st_ay}</b><small>${x.st_takip}${st.takip_tarih?" · "+new Date(st.takip_tarih+"T12:00:00").toLocaleDateString(loc,{day:"numeric",month:"short",year:"numeric"}):""}</small></div>`);
    if(st.abone_ay!=null) chips.push(`<div class="rzs"><span>⭐</span><b>${x.st_enaz} ${fN(st.abone_ay)} ${x.st_ay}</b><small>${x.st_abone}</small></div>`);
    if(st.saat!=null) chips.push(`<div class="rzs"><span>⏱️</span><b>${fN(st.saat)} ${x.h}</b><small>${x.st_saat}</small></div>`);
    if(st.mesaj!=null) chips.push(`<div class="rzs"><span>💬</span><b>${fN(st.mesaj)}</b><small>${x.st_mesaj}${Z.mesaj_baslangic?" · "+new Date(Z.mesaj_baslangic+"-15").toLocaleDateString(loc,{month:"long",year:"numeric"})+x.st_den:""}</small></div>`);
    if(st.seviye!=null) chips.push(`<div class="rzs"><span>🎮</span><b>${x.lvl} ${fN(st.seviye)}</b><small>Botrix</small></div>`);
    // DavCoin: herkese açık KAZANILAN toplam ve bu ay (bakiye değil). Sayım başlamadan "—".
    const C=window.DV_COIN&&window.DV_COIN.veri(), cb=!!(C&&C.basladi), na=esc(name);
    chips.push(`<div class="rzs"><span>🪙</span><b data-cn="${na}" data-cn-t="top">—</b><small>${cb?x.cn_top:x.cn_bas}</small></div>`);
    if(cb) chips.push(`<div class="rzs"><span>📈</span><b data-cn="${na}">—</b><small>${x.cn_ay}</small></div>`);
    const sr=cb&&C.seri?C.seri[lc(name)]:0; if(sr) chips.push(`<div class="rzs"><span>🔥</span><b>${fN(sr)}</b><small>${x.seri}</small></div>`);
    chips.push(`<div class="rzs" data-duello="${na}" style="display:none"><span>⚔️</span><b>—</b><small></small></div>`);
    if(!list.length&&!chips.length) return "";
    const ex=b=>{ if(!b.x) return ""; if(/^\d{4}-\d{2}$/.test(b.x)) return new Date(b.x+"-15").toLocaleDateString(loc,{month:"long",year:"numeric"}); return b.x+" "+x.streak; };
    return `<div class="sec" data-nopn><h2>${x.rz_h} <small style="font:500 13px var(--body);color:var(--muted)">· ${list.length}</small></h2>
      ${chips.length?`<div class="rzst">${chips.join("")}</div>`:""}
      ${list.length?`<div class="rzg">${list.map(b=>{ const d=Z.defs[b.id]; if(!d) return ""; return `<div class="rzc" title="${esc(E?d.den:d.dtr)}"><span class="ri">${d.i}</span><div><b>${esc(E?d.en:d.tr)}</b><span>${esc(ex(b)||(E?d.den:d.dtr))}</span></div></div>`; }).join("")}</div>`:""}
      <p class="foot" style="text-align:left;margin-top:10px">${x.st_not}</p></div>`;
  }
  // 2026 Karnem (yilsonu.js): sohbet geçmişinden yıl özeti; tam kart yilsonu.html?u=AD sayfasında
  function karneHtml(name,own,loc){
    const Y=window.DAVOLTA_YIL, x=t(); if(!Y||!Y.u) return "";
    const k=Y.u[lc(name)], fN=n=>Number(n).toLocaleString(loc);
    if(!k){ return own&&Y.az&&Y.az.includes(lc(name))?`<div class="sec karne" data-nopn><h2>${x.kn_h}</h2><p>${x.kn_az}</p></div>`:""; }
    const it=[`<div><b>💬 ${fN(k.m)}</b><span>${own?x.kn_mb:x.kn_m}</span></div>`,
      `<div><b>${lc(k.ad)==="davoltaa"?"👑":"#"+fN(k.s)}</b><span>${lc(k.ad)==="davoltaa"?x.kn_sahip:x.kn_s}</span></div>`];
    if(k.g) it.push(`<div><b>🌙 ${fN(k.g)}</b><span>${x.kn_g}</span></div>`);
    if(k.seri>1) it.push(`<div><b>🔥 ${fN(k.seri)} ${x.kn_gece}</b><span>${x.kn_seri}</span></div>`);
    if(k.emo) it.push(`<div><b class="kn-emo">${/^\d+$/.test(k.emo[0])?`<img src="https://files.kick.com/emotes/${k.emo[0]}/fullsize" alt="" width="24" height="24" loading="lazy" referrerpolicy="no-referrer">`:""}${esc(k.emo[1])} <small>×${fN(k.emo[2])}</small></b><span>${x.kn_emo}</span></div>`);
    return `<div class="sec karne" data-nopn><h2>${own?x.kn_h:x.kn_h2}</h2><p>${x.kn_p}</p><div class="sy">${it.join("")}</div>
      <div class="row" style="margin-top:14px"><a class="btn pri" href="yilsonu.html?u=${encodeURIComponent(k.ad)}">${own?x.kn_ac:x.kn_bak} →</a></div></div>`;
  }
  function colorPicker(name){
    const x=t(), cur=window.DV_ISIM.renk(name), P=window.DV_ISIM.PALET;
    return `<div class="sec" id="colsec" data-nopn><h2>${x.col_h}</h2><p>${x.col_p}</p>
      <div class="pal" role="radiogroup" aria-label="${x.col_h}">${P.map(c=>`<button type="button" class="sw${cur===c?" on":""}" style="--c:${c}" data-c="${c}" role="radio" aria-checked="${cur===c}" aria-label="${c}"></button>`).join("")}</div>
      <div class="row"><button type="button" class="btn" data-c="">${x.def}</button><span class="ok" id="colok">${status}</span></div></div>`;
  }
  async function saveColor(name,c){
    const G=window.DV_GIRIS, x=t(); const ok=document.getElementById("colok");
    if(ok) ok.textContent=x.saving;
    try{
      const r=await fetch(API+"/renk",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+G.tok()},body:JSON.stringify({c})});
      if(r.status===401){ G.logout(); return; }
      if(!r.ok) throw 0;
      window.DV_ISIM.set(name,c); status=x.saved; render();
    }catch(e){ status=x.err; render(); }
  }
  function render(){
    const x=t(), loc=document.documentElement.lang==="en"?"en-GB":"tr-TR", f=n=>n==null?"–":Number(n).toLocaleString(loc);
    document.querySelectorAll("[data-t]").forEach(e=>e.textContent=x[e.dataset.t]);
    const G=window.DV_GIRIS, me=G&&G.me(), name=valid?q:(me?me.n:"");
    if(!name){
      document.title=`${x.title} · Davolta`;
      app.innerHTML=`<div class="card"><div class="empty"><h1>${x.nou_h}</h1><p>${x.nou_p}</p><div class="row" style="justify-content:center"><a class="btn pri" href="index.html#topluluk">${x.lb}</a><button type="button" class="btn kick" id="lg">${x.login}</button></div></div></div>`;
      document.getElementById("lg").addEventListener("click",()=>G.login()); return;
    }
    const own=!!(me&&lc(me.n)===lc(name));
    if(own&&me.a&&!avatar) avatar=me.a;
    const c=window.DV_ISIM.renk(name)||"#36e5d3";
    document.documentElement.style.setProperty("--me",c);
    const d=find(name), shown=d?d.name:name;
    document.title=`${shown} · Davolta`;
    if(!d){
      app.innerHTML=`<div class="card"><div class="empty" data-nopn><img class="av" src="${esc(avImg(shown))}" alt="" referrerpolicy="no-referrer"><h1 class="nm">${esc(shown)}</h1><p>${esc(x.none_p).replace("{n}",`<b>${esc(shown)}</b>`)}</p><div class="row" style="justify-content:center"><a class="btn kick" href="index.html#canli">${x.go}</a><a class="btn" href="index.html#topluluk">${x.lb}</a></div></div></div>${karneHtml(shown,own,loc)}${own?colorPicker(shown):""}`;
      bind(shown); return;
    }
    const l=d.l||{}, isVip=lc(shown)==="nerisssaa";
    const chips=[
      isVip?`<span class="chip vip">★ ${x.vip}</span>`:"",
      d.mrank?`<span class="chip gold">${x.mrank} <b>#${d.mrank}</b></span>`:"",
      d.arank?`<span class="chip">${x.arank} <b>#${d.arank}</b></span>`:"",
      d.days!=null?`<span class="chip k"><b>${f(d.days)}</b> ${x.follow}</span>`:"",
      d.gm?`<span class="chip gold">🎁 ${x.gm}</span>`:""].join("");
    const st=(v,lab,hl)=>`<div class="st${hl?" hl":""}"><b>${v}</b><span>${lab}</span></div>`;
    let syHtml="";
    if(d.sy){ const s=d.sy, it=[];
      if(s.chat) it.push(`<div><b>#${s.chat}</b><span>${x.sy_chat} · ${f(s.msgs)} ${x.sy_msgs}</span></div>`);
      if(s.sub) it.push(`<div><b>⭐</b><span>${s.sub>1?s.sub+x.sy_resub:x.sy_sub}</span></div>`);
      if(s.gift) it.push(`<div><b>🎁 ${f(s.gift)}</b><span>${x.sy_gift}</span></div>`);
      if(s.kicks) it.push(`<div><b>${f(s.kicks)}</b><span>${x.sy_kicks}</span></div>`);
      if(s.fol) it.push(`<div><b>💚</b><span>${x.sy_fol}</span></div>`);
      syHtml=`<div class="sec"><h2>${x.sy_h}${s.date?` <small style="font:500 13px var(--body);color:var(--muted)">· ${s.date.toLocaleDateString(loc,{day:"numeric",month:"long"})}</small>`:""}</h2><div class="sy">${it.join("")}</div></div>`; }
    app.innerHTML=`<div class="card" data-nopn>
        <div class="who"><img class="av" src="${esc(avImg(shown))}" alt="" referrerpolicy="no-referrer"><div><h1 class="nm">${esc(shown)}</h1><div class="chips">${chips}</div></div></div>
        <div class="grid">${st(f(l.level),x.lvl,true)}${st(f(l.xp),x.xp)}${st(l.hours!=null?f(l.hours)+` <small style="font-size:16px">${x.h}</small>`:"–",x.hrs)}${st(f(d.msg),x.msg)}${st(f(d.gifts),x.gift)}${st(f(l.score),x.score)}</div>
        ${d.since?`<p class="foot">${x.since}: ${new Date(d.since+"T12:00:00").toLocaleDateString(loc,{day:"numeric",month:"long",year:"numeric"})}</p>`:""}
      </div>${karneHtml(shown,own,loc)}${rozetHtml(shown,loc)}${syHtml}
      ${own?colorPicker(shown):(!me?`<div class="sec"><h2>${x.mine_h}</h2><p>${x.mine_p}</p><div class="row"><button type="button" class="btn kick" id="lg">${x.login}</button></div></div>`:"")}
      <p class="foot">${x.upd}</p>`;
    const lg=document.getElementById("lg"); if(lg) lg.addEventListener("click",()=>G.login());
    if(window.DV_COIN){ DV_COIN.doldur(app); if(!DV_COIN.veri()) DV_COIN.al().then(v=>{ if(v&&v.basladi) render(); }); }
    bind(shown);
    karakterGoster(shown, own);
    koleksiyonGoster(shown);
  }
  // Kamp işleri koleksiyonu (Worker /koleksiyon): bulunanlar sayısıyla, bulunmayanlar "?" (sürpriz kalsın)
  const KEMO={hamsi:"🐟",istavrit:"🐟",uskumru:"🐟",levrek:"🐟",cupra:"🐠",altin_balik:"🐠",neon_balik:"✨",komur:"⚫",demir:"🔩",gumus:"🥈",altin:"🥇",elmas:"💎"};
  const kIkon=(tur,id)=>{ try{ if(window.YOGanimet){ const c=window.YOGanimet.ikon(tur,id,3); if(c) return `<img src="${c.toDataURL()}" alt="" width="36" height="36" style="image-rendering:pixelated;margin:0 auto">`; } }catch(e){} return `<span>${KEMO[id]||"❔"}</span>`; };
  async function koleksiyonGoster(name){
    let k; try{ const r=await fetch(API+"/koleksiyon?u="+encodeURIComponent(lc(name))); if(!r.ok) return; k=await r.json(); }catch(e){ return; }
    if(!k||!k.tablo||document.getElementById("kolsec")) return;
    const x=t(), E=document.documentElement.lang==="en", loc=E?"en-GB":"tr-TR";
    const blok=(tur,baslik)=>{ const l=k.tablo[tur]||[], v=k[tur]||{}, bul=l.filter(e=>v[e.id]).length; if(!bul) return "";
      return `<h3 style="margin:14px 0 8px;font:700 15px var(--display)">${baslik} <small style="font:500 12px var(--body);color:var(--muted)">· ${bul}/${l.length} ${x.kbul}</small></h3><div class="kol">${l.map(e=>v[e.id]
        ?`<div class="ko n${e.nadir}" title="${esc(E?e.en:e.ad)}">${kIkon(tur,e.id)}<b>${esc(E?e.en:e.ad)}</b><small>× ${Number(v[e.id]).toLocaleString(loc)}</small></div>`
        :`<div class="ko yok"><span>❔</span><b>???</b></div>`).join("")}</div>`; };
    const html=blok("balik",x.kb); if(!html) return;   // mağara kaldırıldı: maden koleksiyonu kayıtlı ama gizli
    const sec=document.createElement("div"); sec.className="sec"; sec.id="kolsec"; sec.setAttribute("data-nopn",""); sec.innerHTML=html;
    const once=document.querySelector("#app .sec"); (once||document.querySelector("#app .card")).after(sec);
  }
  // Yayın Odası karakteri (varsa): profil kartında tam boy; kendi profilinde "düzenle" bağlantısı
  async function karakterGoster(name, own){
    if(!window.YOAvatar) return;
    const g=await window.YOAvatar.getir(name); const who=document.querySelector(".card .who"); if(!who||who.querySelector(".yo-prof")) return;
    if(!g){ if(own){ who.insertAdjacentHTML("beforeend",`<a class="yo-prof yo-yok" href="karakter.html">${t().kr_yap}</a>`); } return; }
    const w=document.createElement("div"); w.className="yo-prof"; const c=window.YOAvatar.tamBoy(g); c.style.width="112px"; c.style.height="112px"; w.append(c);
    if(own) w.insertAdjacentHTML("beforeend",`<a href="karakter.html">${t().kr_duz}</a>`);
    who.append(w);
  }
  function bind(name){
    document.querySelectorAll("#colsec [data-c]").forEach(b=>b.addEventListener("click",()=>saveColor(name,b.dataset.c)));
  }
  document.querySelectorAll(".lang button").forEach(b=>{
    b.classList.toggle("on",b.dataset.lang===document.documentElement.lang);
    b.addEventListener("click",()=>{ document.documentElement.lang=b.dataset.lang; try{localStorage.setItem("lang",b.dataset.lang)}catch(e){} document.querySelectorAll(".lang button").forEach(x=>x.classList.toggle("on",x===b)); status=""; render(); });
  });
  document.addEventListener("giris",()=>{ if(window.DV_ISIM) render(); });
  render();
  // Avatar ve renkler gelince yeniden çiz
  const n0=valid?q:((window.DV_GIRIS&&window.DV_GIRIS.me())||{}).n;
  if(n0) fetch(API+"/avatar?u="+encodeURIComponent(n0)).then(r=>r.json()).then(j=>{ if(j.a&&!avatar){ avatar=j.a; render(); } }).catch(()=>{});
  document.addEventListener("renkler",render);
})();
