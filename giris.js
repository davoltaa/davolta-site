// Kick ile giriş: arka uç Cloudflare Worker (giris/worker.js). Şifre buraya gelmez; sadece ad + avatar.
// index.html ve profil.html birlikte kullanır. Gerekli: #kgBtn, #kgPan.
(function(){
  const API="https://davolta-giris.davolta.workers.dev", KEY="kgiris"; let mem=null;
  const put=v=>{mem=v; try{v?localStorage.setItem(KEY,v):localStorage.removeItem(KEY)}catch(e){}};
  const btn=document.getElementById("kgBtn"), pan=document.getElementById("kgPan");
  if(!btn||!pan) return;
  const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const dec=t=>{try{const b=t.split(".")[0].replace(/-/g,"+").replace(/_/g,"/");return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(b+"===".slice((b.length+3)%4)),c=>c.charCodeAt(0))));}catch(e){return null;}};
  const T={tr:{login:"Kick ile giriş",sub:"Kick hesabınla bağlısın",mrank:"Bu ay sıran",arank:"Genel sıran",lvl:"Seviye",xp:"XP",hrs:"Saat izleme",msg:"Mesaj (bu ay)",gift:"Hediye abone",days:"Gündür takipte",none_h:"Henüz sıralamada değilsin",none_p:"Yayına gel, sohbete katıl; ilk 20'ye girince burada görünürsün.",go:"Yayına git",out:"Çıkış",upd:"Veriler her gün 06:00'da güncellenir",err:"Giriş olmadı, bir daha dener misin?",prof:"Profil sayfam →",
              info_h:"Kick ile giriş",info_p:"Sadece Kick kullanıcı adın ve avatarın alınır. Şifren bize hiç gelmez.",info_mail:"Kick'in onay ekranında \"e-posta\" izni de yazar: bu, Kick'in tek okuma izninin parçası. E-postanı kullanmıyor, hiçbir yere kaydetmiyoruz.",info_go:"Kick ile devam et"},
           en:{login:"Log in with Kick",sub:"Connected with Kick",mrank:"This month",arank:"All-time",lvl:"Level",xp:"XP",hrs:"Hours watched",msg:"Messages (month)",gift:"Gifted subs",days:"Days following",none_h:"You're not ranked yet",none_p:"Come to the stream and chat; once you're in the top 20 you'll show up here.",go:"Go to stream",out:"Log out",upd:"Data updates daily at 06:00",err:"Login didn't work, mind trying again?",prof:"My profile page →",
              info_h:"Log in with Kick",info_p:"We only take your Kick username and avatar. Your password never reaches us.",info_mail:"Kick's consent screen also lists \"email\": it is part of Kick's single read permission. We don't use your email or store it anywhere.",info_go:"Continue with Kick"}};
  const t=()=>T[document.documentElement.lang==="en"?"en":"tr"];
  // Girişten dönüş
  const h=location.hash; let fresh=false;
  if(h.startsWith("#kick=")){
    const q=new URLSearchParams(h.slice(1)), tk=q.get("kick")||"", n=q.get("n")||"";
    let want=null; try{ want=sessionStorage.getItem("kg_n"); sessionStorage.removeItem("kg_n"); }catch(e){}
    if(tk&&n&&want&&n===want){ put(tk); fresh=true; }
    history.replaceState(null,"",location.pathname+location.search);
  }
  else if(h.startsWith("#kick_err")){ history.replaceState(null,"",location.pathname+location.search); setTimeout(()=>{const d=document.createElement("div");d.className="kg-toast";d.textContent=t().err;document.body.appendChild(d);setTimeout(()=>d.remove(),5000);},300); }
  const tok=()=>{try{return localStorage.getItem(KEY)||mem}catch(e){return mem}};
  const me=()=>{const x=tok()&&dec(tok()); return x&&x.n&&(!x.exp||x.exp>Date.now()/1000)?x:null;};
  const av=u=>/^https:\/\//.test(u.a||"")?u.a:"data:image/svg+xml,"+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="#1a2427"/><text x="20" y="27" font-family="sans-serif" font-size="19" font-weight="700" fill="#36e5d3" text-anchor="middle">${esc(String(u.n||"?")[0].toUpperCase())}</text></svg>`);
  const profUrl=n=>"profil.html?u="+encodeURIComponent(n);
  const onIndex=!!document.getElementById("canli");
  function stats(name){
    const D=window.DAVOLTA||{}, k=String(name).toLowerCase(), eq=x=>String(x.name||"").toLowerCase()===k;
    const L=(D.loyal||[]), li=L.findIndex(eq), l=li>=0?L[li]:null;
    const M=(D.periods||{}).month||{}, mi=M.ok?(M.top||[]).findIndex(eq):-1;
    const g=(D.gifters||[]).find(eq);
    const thisMonth=new Date(Date.now()+3*3600e3).toISOString().slice(0,7)/* TR saati */, MU=(window.DAVOLTA_MSG&&window.DAVOLTA_MSG.month===thisMonth&&window.DAVOLTA_MSG.users)||{};
    const mk=Object.keys(MU).find(x=>x.toLowerCase()===k);
    const days=l&&l.since&&D.updated?Math.max(0,Math.round((new Date(D.updated+"T12:00:00")-new Date(l.since+"T12:00:00"))/864e5)):null;
    if(!l&&mi<0&&!g&&mk==null) return null;
    return {mrank:mi>=0?mi+1:null, arank:li>=0?li+1:null, level:l?l.level:null, xp:l?l.xp:null, hours:l?l.hours:null, msg:mk!=null?MU[mk]:null, gifts:g?g.n:(l&&l.gifts)||null, days, since:l?l.since:null};
  }
  window.renderGiris=function(){
    const u=me(), x=t(), loc=document.documentElement.lang==="en"?"en-GB":"tr-TR", f=n=>n==null?"–":Number(n).toLocaleString(loc);
    if(!u){ btn.classList.remove("in"); btn.innerHTML=`<span class="kg-k">K</span><span class="kg-tx">${x.login}</span>`; btn.title=x.login; pan.hidden=true; document.dispatchEvent(new Event("giris")); return; }
    btn.classList.add("in"); btn.title=u.n;
    btn.innerHTML=`<img class="kg-av" src="${esc(av(u))}" alt="" referrerpolicy="no-referrer"><span class="kg-nm">${esc(u.n)}</span>`;
    const s=stats(u.n);
    const body=s?`<div class="kg-rk"><div><b>${s.mrank?"#"+s.mrank:"–"}</b><span>${x.mrank}</span></div><div><b>${s.arank?"#"+s.arank:"–"}</b><span>${x.arank}</span></div></div>
      <div class="kg-gr"><div><b>${f(s.level)}</b><span>${x.lvl}</span></div><div><b>${f(s.xp)}</b><span>${x.xp}</span></div><div><b>${f(s.hours)}</b><span>${x.hrs}</span></div>
      <div><b>${f(s.msg)}</b><span>${x.msg}</span></div><div><b>${f(s.gifts)}</b><span>${x.gift}</span></div><div><b>${f(s.days)}</b><span>${x.days}</span></div></div>`
      :`<div class="kg-none"><b>${x.none_h}</b>${x.none_p}<br><a href="${onIndex?"#canli":"index.html#canli"}">${x.go}</a></div>`;
    pan.innerHTML=`<div class="kg-hd"><img src="${esc(av(u))}" alt="" referrerpolicy="no-referrer"><div><b>${esc(u.n)}</b><small>${x.sub}</small></div></div>${body}<a class="kg-prof" href="${profUrl(u.n)}">${x.prof}</a><div class="kg-ft"><span>${x.upd}</span><button type="button" id="kgOut">${x.out}</button></div>`;
    document.getElementById("kgOut").onclick=e=>{e.stopPropagation(); cikis();};
    const go=pan.querySelector(".kg-none a"); if(go) go.onclick=()=>{pan.hidden=true;};
    document.dispatchEvent(new Event("giris"));
  };
  function cikis(){ const t=tok(); if(t) fetch(API+"/cikis",{method:"POST",headers:{Authorization:"Bearer "+t}}).catch(()=>{}); put(null); renderGiris(); }
  function git(){
    const n=Array.from(crypto.getRandomValues(new Uint8Array(18)),b=>b.toString(16).padStart(2,"0")).join("");
    try{ sessionStorage.setItem("kg_n",n); }catch(e){}
    location.href=API+"/login?r="+encodeURIComponent(location.origin)+"&p="+encodeURIComponent(location.pathname+location.search)+"&n="+n;
  }
  function bilgi(){
    const x=t();
    pan.innerHTML=`<div class="kg-hd"><span class="kg-k" style="width:40px;height:40px;font-size:20px;border-radius:12px">K</span><div><b>${x.info_h}</b><small>${x.info_p}</small></div></div><p class="kg-info">🔒 ${x.info_mail}</p><button type="button" class="kg-go" id="kgGo">${x.info_go}</button>`;
    document.getElementById("kgGo").onclick=e=>{ e.stopPropagation(); git(); };
    pan.hidden=false;
  }
  btn.onclick=e=>{ e.stopPropagation(); if(!me()){ if(pan.hidden) bilgi(); else pan.hidden=true; return; } pan.hidden=!pan.hidden; };
  document.addEventListener("click",e=>{ if(!pan.hidden&&!pan.contains(e.target)) pan.hidden=true; });
  document.addEventListener("keydown",e=>{ if(e.key==="Escape") pan.hidden=true; });
  document.querySelectorAll(".lang button").forEach(b=>b.addEventListener("click",()=>renderGiris()));
  // Profil sayfası gibi başka betikler için
  window.DV_GIRIS={me, tok, stats, av, login:()=>{ if(!me()) setTimeout(()=>{ bilgi(); window.scrollTo({top:0,behavior:"smooth"}); },0); }, logout:()=>{ put(null); renderGiris(); }};
  renderGiris();
  if(fresh&&me()&&onIndex) pan.hidden=false; // ilk girişte paneli aç (ana sayfada)
  // Nabız: giriş yapmış kişi sitedeyken (sekme görünürken) dakikada bir "buradayım" der → kampta aktif görünür
  function nabiz(){ if(!me()||document.hidden) return; fetch(API+"/nabiz",{method:"POST",headers:{Authorization:"Bearer "+tok()}}).then(r=>r.ok?r.json():null).then(j=>{ if(j) document.dispatchEvent(new CustomEvent("dv-nabiz",{detail:j})); }).catch(()=>{}); }
  setTimeout(nabiz,800); setInterval(nabiz,40000); document.addEventListener("visibilitychange",()=>{ if(!document.hidden) nabiz(); });
  // Sitenin son sekmesi kapanınca kamptan anında çık (diğer sekmeler açıksa nabızları geri getirir)
  window.addEventListener("pagehide",()=>{ if(me()&&navigator.sendBeacon) navigator.sendBeacon(API+"/ayril", new Blob([tok()],{type:"text/plain"})); });
  // Günlük giriş ödülü: günde bir kez (TR günü) sunucuya sor; tutarı ve seriyi sunucu belirler. Alındıysa küçük bildirim.
  function gunluk(){
    const u=me(); if(!u||document.hidden) return;
    const gun=new Date(Date.now()+3*3600e3).toISOString().slice(0,10), k="kg_gun_"+u.id;
    try{ if(localStorage.getItem(k)===gun) return; }catch(e){}
    fetch(API+"/gunluk",{method:"POST",headers:{Authorization:"Bearer "+tok()}}).then(r=>r.ok?r.json():null).then(j=>{
      if(!j||!j.ok||j.baslamadi) return;
      try{ localStorage.setItem(k,gun); }catch(e){}
      if(!j.alindi) return;
      const en=document.documentElement.lang==="en", el=document.createElement("div"); el.className="kg-odul"; el.setAttribute("role","status");
      el.innerHTML=`<b>${en?"Daily reward":"Günlük ödül"}: +${j.miktar} 🪙</b><span>${en?"streak":"seri"}: ${j.seri} ${en?(j.seri>1?"days":"day"):"gün"} 🔥${j.seri<7?` · ${en?"come back tomorrow for more":"yarın gel, ödül artsın"}`:""}</span>`;
      document.body.append(el); requestAnimationFrame(()=>el.classList.add("on"));
      setTimeout(()=>{ el.classList.remove("on"); setTimeout(()=>el.remove(),400); },6500);
    }).catch(()=>{});
  }
  setTimeout(gunluk,1500); document.addEventListener("visibilitychange",()=>{ if(!document.hidden) gunluk(); }); document.addEventListener("giris",()=>setTimeout(gunluk,500));
  // Oturum belgesini arka uçta doğrulat (sahteyse çıkış yap)
  if(tok()) fetch(API+"/me",{headers:{Authorization:"Bearer "+tok()}}).then(r=>{ if(r.status===401){ put(null); renderGiris(); } }).catch(()=>{});
  // Anonim ziyaret sayacı (ziyaret.js: OBS/yönetim sayfalarını kendisi atlar)
  try{ const zs=document.createElement("script"); zs.src="ziyaret.js"; zs.defer=true; document.head.appendChild(zs); }catch(e){}
})();
