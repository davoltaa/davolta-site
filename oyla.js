// Oylama bölümü: sıradaki oyun adayı (Kick'ten oyun seç + oy ver) ve ayın klibi (oy ver + kürsü).
// Veri: Worker (giris/oylama.js) + Cloudflare D1 (anında tutarlı). Yazmak için Kick ile giriş gerekir.
// Oy verme/geri çekme önce ekranda hemen uygulanır (iyimser), sonra sunucunun döndürdüğü güncel listeyle düzeltilir.
(function(){
  const API="https://davolta-giris.davolta.workers.dev";
  const sec=document.getElementById("oylama"); if(!sec) return;
  const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const T={
    tr:{h:"Sen karar ver.",sub:"Sıradaki oyunu öner, oy ver; ayın en iyi klibini seç.",nav:"Oylama",
        delt:"Sil",cand:"Sıradaki oyun adayı",votes:"oy",by:"öneren",none:"Henüz öneri yok. İlk oyunu sen öner!",list:"Öneriler",vote:"Oy ver",voted:"Oyu geri al",yours:"✓ Oy verdin",
        ph:"Kick'te oyun ara… (ör. Phasmophobia)",searching:"Aranıyor…",noresult:"Kick'te böyle bir oyun bulunamadı.",pick:"Öner",inlist:"Listede",login:"Öneri ve oy için Kick ile giriş yap",loginb:"Kick ile giriş",
        ok:"Önerin eklendi, oy hakkını da ona kullandın.",okvar:"Bu oyun zaten listedeydi, oy hakkını ona kullandın.",err:{sec:"Listeden bir oyun seç.",sinir:"12 saatte bir yeni oyun önerebilirsin. Listedeki oyunlara oy verebilirsin.",yok:"Bu oyun Kick'te bulunamadı.",dolu:"Liste dolu, yayıncı biraz temizlesin.",giris:"Önce Kick ile giriş yap.",def:"Olmadı, tekrar dene."},
        del:"Bu öneri silinsin mi?",clip_h:"Ayın klibi",clip_s:"Kliplere oy ver. Sıralama oy sayısına göre; ay bitince ilk 3 kürsüye çıkar.",open:"oylama açık",until:"son gün",closed:"bitti",
        noclip:"Bu ay henüz klip yok. Yayında güzel bir an yakalarsan klip al!",pod:"kürsüsü",watch:"İzle",clipby:"klipleyen",cv:"oy",tie:"berabere",rankn:n=>n+"."},
    en:{h:"You decide.",sub:"Suggest the next game, vote, and pick the clip of the month.",nav:"Voting",
        delt:"Delete",cand:"Next game candidate",votes:"votes",by:"suggested by",none:"No suggestions yet. Be the first!",list:"Suggestions",vote:"Vote",voted:"Take back vote",yours:"✓ Your vote",
        ph:"Search games on Kick… (e.g. Phasmophobia)",searching:"Searching…",noresult:"No game found on Kick.",pick:"Suggest",inlist:"Listed",login:"Log in with Kick to suggest and vote",loginb:"Log in with Kick",
        ok:"Added, and your vote went to it.",okvar:"Already listed, your vote went to it.",err:{sec:"Pick a game from the list.",sinir:"You can suggest a new game once every 12 hours. You can still vote.",yok:"Game not found on Kick.",dolu:"The list is full for now.",giris:"Log in with Kick first.",def:"Didn't work, try again."},
        del:"Delete this suggestion?",clip_h:"Clip of the month",clip_s:"Vote for clips. Ranked by votes; the top 3 take the podium at month end.",open:"voting open",until:"until",closed:"finished",
        noclip:"No clips this month yet. Catch a great moment on stream and clip it!",pod:"podium",watch:"Watch",clipby:"clipped by",cv:"votes",tie:"tied",rankn:n=>"#"+n}};
  const L=()=>document.documentElement.lang==="en"?"en":"tr", pl=(n,w)=>L()==="en"&&n===1?w.replace(/s$/,""):w, t=()=>T[L()], loc=()=>L()==="en"?"en-GB":"tr-TR";
  const G=()=>window.DV_GIRIS, tok=()=>G()&&G().tok&&G().tok(), me=()=>G()&&G().me&&G().me();
  const f=n=>Number(n||0).toLocaleString(loc());
  const ayAd=ay=>new Date(ay+"-15").toLocaleDateString(loc(),{month:"long",year:"numeric"});
  const okImg=u=>/^https:\/\/[a-z0-9.-]+\.kick\.com\/[^'"()\\\s<>]+$/i.test(u||"");
  let O={items:[],mine:null,admin:false}, K={rounds:[],finished:null}, tab=0, msg="", msgErr=false, busy=false;
  // Ayın klibi: küfür/argo başlıklı klipler listede gösterilmez (js/kufur.js)
  const kfr=c=>!(c&&window.DV_KUFUR&&window.DV_KUFUR.var(c.title));
  function temizK(k){ if(k&&Array.isArray(k.rounds)) k.rounds.forEach(r=>{ if(r&&Array.isArray(r.clips)) r.clips=r.clips.filter(kfr); }); if(k&&k.finished&&Array.isArray(k.finished.clips)) k.finished.clips=k.finished.clips.filter(kfr); return k; }
  let q="", res=[], searching=false, sTimer=null, sSeq=0;

  sec.innerHTML=`<div class="wrap"><div class="head"><h2 id="oy_h"></h2><p id="oy_sub" class="oy-s"></p></div>
    <div class="oy-wrap"><div class="oy-card" id="oyGame"></div><div class="oy-card" id="oyClip"></div></div></div>`;

  async function call(path,body){
    const r=await fetch(API+path,{method:body?"POST":"GET",cache:"no-store",headers:Object.assign({},tok()?{Authorization:"Bearer "+tok()}:{},body?{"Content-Type":"application/json"}:{}),body:body?JSON.stringify(body):undefined});
    const j=await r.json().catch(()=>({})); if(r.status===401&&body&&G()) G().logout(); return {ok:r.ok,j};
  }
  async function load(){
    const [a,b]=await Promise.all([call("/oyunlar").catch(()=>null),call("/klipler").catch(()=>null)]);
    if(a&&a.ok) O=a.j; if(b&&b.ok){ K=temizK(b.j); if(tab>=K.rounds.length) tab=0; }
    render();
  }
  const takeGames=j=>{ if(j&&Array.isArray(j.items)) O={items:j.items,mine:j.mine,admin:j.admin,me:j.me}; };
  function needLogin(){ if(!me()){ G()&&G().login(); return true; } return false; }
  // Kapak: Kick görseli yoksa baş harfli yer tutucu
  const cover=(img,ad,cls)=>okImg(img)?`<span class="${cls}" data-kbg="${esc(img)}"></span>`:`<span class="${cls} ph">${esc(String(ad||"?").trim()[0]||"?")}</span>`;

  // ---- Oyunlar ----
  function oyIyimser(id){ // ekranda hemen uygula
    const prev=O.mine; if(prev===id) return;
    O.items=O.items.map(i=>({...i,votes:i.votes+(i.id===id?1:0)-(i.id===prev?1:0)}));
    O.mine=id;
  }
  function renderGame(keepFocus){
    const x=t(), box=document.getElementById("oyGame"), items=O.items||[], top=items[0], max=Math.max(1,...items.map(i=>i.votes));
    const cand=top?`<div class="oy-cand-bg">${cover(top.img,top.ad,"cv")}</div><div><small>${x.cand}</small><div class="g">${esc(top.ad)}</div><div class="m">${x.by} <b>${esc(top.by)}</b></div></div><div class="v">${f(top.votes)}<span>${pl(top.votes,x.votes)}</span></div>`
                  :`<div><small>${x.cand}</small><div class="g">?</div><div class="m">${x.none}</div></div>`;
    const list=items.length?`<ul class="oy-list">${items.map(i=>`<li style="--w:${Math.round(i.votes/max*100)}%"><i></i>${cover(i.img,i.ad,"oy-cov")}<div class="n"><b>${esc(i.ad)}</b><small>${x.by} <span>${esc(i.by)}</span></small></div><span class="c">${f(i.votes)}</span><button type="button" class="oy-b${O.mine===i.id?" on":""}" data-oy="${esc(i.id)}">${O.mine===i.id?x.voted:x.vote}</button>${O.admin?`<button type="button" class="oy-del" data-del="${esc(i.id)}" title="${x.delt}">🗑</button>`:""}</li>`).join("")}</ul>`
      :`<div class="oy-empty">${x.none}</div>`;
    const listed=new Set(items.map(i=>i.kid).filter(Boolean));
    const results=q.length>=2?`<div class="oy-res" role="listbox">${searching&&!res.length?`<div class="oy-s" style="padding:10px">${x.searching}</div>`:res.length?res.map(r=>`<button type="button" class="oy-ri" data-kid="${r.id}" role="option">${cover(r.img,r.name,"oy-rc")}<span>${esc(r.name)}</span><em>${listed.has(r.id)?x.inlist:x.pick}</em></button>`).join(""):`<div class="oy-s" style="padding:10px">${x.noresult}</div>`}</div>`:"";
    const form=me()?`<div class="oy-search"><input id="oyIn" type="search" maxlength="40" placeholder="${x.ph}" aria-label="${x.ph}" value="${esc(q)}" autocomplete="off">${results}</div>`
      :`<div class="oy-form"><button type="button" id="oyLogin" style="flex:1;padding:11px">${x.loginb}</button></div><div class="oy-s" style="margin-top:6px">${x.login}</div>`;
    box.innerHTML=`<h3>${x.cand}</h3><div class="oy-game"><div class="oy-cand">${cand}</div><div><div class="oy-s" style="margin-bottom:8px">${x.list} · ${items.length}</div>${list}${form}<div class="oy-msg${msgErr?" err":""}">${esc(msg)}</div></div></div>`;
    bgs(box);
    box.querySelectorAll("[data-oy]").forEach(b=>b.onclick=async()=>{ if(needLogin()||busy) return; busy=true; const id=b.dataset.oy, un=O.mine===id;
      const snap=JSON.parse(JSON.stringify(O)); oyIyimser(un?null:id); renderGame();
      const r=await call("/oy",{id:un?"":id}); busy=false; if(r.ok) takeGames(r.j); else O=snap; renderGame(); });
    box.querySelectorAll("[data-del]").forEach(b=>b.onclick=async()=>{ if(!confirmDel(b)) return; const r=await call("/oyun-sil",{id:b.dataset.del}); if(r.ok){ takeGames(r.j); renderGame(); } });
    box.querySelectorAll("[data-kid]").forEach(b=>b.onclick=async()=>{ if(busy) return; busy=true; b.disabled=true;
      const r=await call("/oyun",{kid:+b.dataset.kid}); busy=false;
      if(r.ok){ takeGames(r.j); msg=r.j.var?x.okvar:x.ok; msgErr=false; q=""; res=[]; } else { msg=x.err[r.j.err]||x.err.def; msgErr=true; }
      renderGame(); });
    const inp=document.getElementById("oyIn");
    if(inp){ inp.oninput=()=>{ q=inp.value.trim(); msg=""; clearTimeout(sTimer); if(q.length<2){ res=[]; renderGame(true); return; } searching=true; sTimer=setTimeout(ara,250); };
      if(keepFocus){ inp.focus(); inp.setSelectionRange(inp.value.length,inp.value.length); } }
    const lb=document.getElementById("oyLogin"); if(lb) lb.onclick=()=>G()&&G().login();
  }
  async function ara(){ const my=++sSeq, qq=q; const r=await call("/kategori?q="+encodeURIComponent(qq)).catch(()=>null); if(my!==sSeq) return; searching=false; res=(r&&r.ok&&r.j.items)||[]; renderGame(true); }
  // Silme onayı: tarayıcı confirm() yerine iki tık (ilk tık kırmızı olur)
  function confirmDel(b){ if(b.dataset.arm){ return true; } b.dataset.arm="1"; b.textContent="✓?"; b.style.color="#ff5c7a"; b.title=t().del; setTimeout(()=>{ if(b.isConnected){ delete b.dataset.arm; b.textContent="🗑"; b.style.color=""; } },3000); return false; }

  // ---- Klipler ----
  const clipUrl=c=>"https://kick.com/davoltaa/clips/"+encodeURIComponent(c.id);
  const dur=s=>`${Math.floor(s/60)}:${String(Math.round(s%60)).padStart(2,"0")}`;
  function klipIyimser(cur,id){
    const prev=cur.mine; if(prev===id) return;
    cur.clips.forEach(c=>{ c.votes+=(c.id===id?1:0)-(c.id===prev?1:0); });
    cur.mine=id;
    cur.clips.sort((a,b)=>b.votes-a.votes||(a.at<b.at?-1:1));
    let rank=0,last=-1; cur.clips.forEach((c,i)=>{ if(c.votes!==last){ rank=i+1; last=c.votes; } c.rank=c.votes>0?rank:null; });
  }
  function renderClip(){
    const x=t(), box=document.getElementById("oyClip"), R=K.rounds||[], cur=R[tab];
    let pod="";
    const F=K.finished;
    if(F&&F.clips&&F.clips.length&&F.clips[0].votes>0){
      const p=F.clips.slice(0,3), ord=[p[1],p[0],p[2]];
      pod=`<div class="oy-pod-h">🏆 ${esc(ayAd(F.ay))} ${x.pod}</div><div class="oy-pod">${ord.map((c,i)=>{ if(!c) return "<div></div>"; const r=c.rank||[2,1,3][i];
        return `<div class="p r${Math.min(r,3)}"><a class="th" href="${clipUrl(c)}" target="_blank" rel="noopener" data-kbg="${esc(c.thumb)}" aria-label="${esc(c.title)}"></a><div class="pt">${esc(c.title||"—")}</div><div class="pm">${x.clipby} <span>${esc(c.by)}</span> · ${f(c.votes)} ${pl(c.votes,x.cv)}</div><div class="blk">${r}</div></div>`; }).join("")}</div>`;
    }
    const tabs=R.map((r,i)=>`<button type="button" data-tab="${i}" class="${i===tab?"on":""}">${esc(ayAd(r.ay))} · ${r.open?(i===0?x.open:`${x.until} ${new Date(r.until).toLocaleDateString(loc(),{day:"numeric",month:"long"})}`):x.closed}</button>`).join("");
    const ties=cur?cur.clips.reduce((m,c)=>{ if(c.rank) m[c.rank]=(m[c.rank]||0)+1; return m; },{}):{};
    const clips=cur&&cur.clips.length?`<div class="oy-clips">${cur.clips.map(c=>{ const rk=c.rank&&c.rank<=3?c.rank:0, mine=cur.mine===c.id;
        return `<div class="oy-clip${rk?" r"+rk:""}"><a class="th" href="${clipUrl(c)}" target="_blank" rel="noopener" data-kbg="${esc(c.thumb)}">${c.rank?`<span class="rk">${x.rankn(c.rank)}${ties[c.rank]>1?` <small>${x.tie}</small>`:""}</span>`:""}${mine?`<span class="me">${x.yours}</span>`:""}<span class="du">${dur(c.dur)}</span><span class="oy-sr">${x.watch}: ${esc(c.title)}</span></a>
        <div class="bd"><div class="tt">${esc(c.title||"—")}</div><div class="mt">${x.clipby} <span>${esc(c.by)}</span> · ${new Date(c.at).toLocaleDateString(loc(),{day:"numeric",month:"short"})}</div>
        <div class="ft"><b>${f(c.votes)} <small style="font:500 12px var(--body);color:var(--muted)">${pl(c.votes,x.cv)}</small></b>${cur.open?`<button type="button" class="oy-b${mine?" on":""}" data-clip="${esc(c.id)}">${mine?x.voted:x.vote}</button>`:""}</div></div></div>`; }).join("")}</div>`
      :`<div class="oy-empty">${x.noclip}</div>`;
    box.innerHTML=`<h3>🎬 ${x.clip_h}</h3><div class="oy-s">${x.clip_s}</div>${pod?`<div style="margin-top:16px">${pod}</div>`:""}<div class="oy-tabs">${tabs}</div>${clips}${!me()?`<div class="oy-s" style="margin-top:10px">${x.login}</div>`:""}`;
    bgs(box);
    box.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{ tab=+b.dataset.tab; renderClip(); });
    box.querySelectorAll("[data-clip]").forEach(b=>b.onclick=async()=>{ if(needLogin()||busy) return; busy=true; const id=b.dataset.clip, un=cur.mine===id;
      const snap=JSON.parse(JSON.stringify(K)); klipIyimser(cur,un?null:id); renderClip();
      const r=await call("/klip-oy",{ay:cur.ay,id:un?"":id}); busy=false;
      if(r.ok&&r.j.rounds){ K=temizK({rounds:r.j.rounds,finished:r.j.finished}); if(tab>=K.rounds.length) tab=0; } else if(!r.ok) K=snap;
      renderClip(); });
  }
  function bgs(root){ root.querySelectorAll("[data-kbg]").forEach(e=>{ const u=e.getAttribute("data-kbg"); if(okImg(u)) e.style.backgroundImage='url("'+u+'")'; e.removeAttribute("data-kbg"); }); }
  function render(){
    const x=t();
    document.getElementById("oy_h").textContent=x.h; document.getElementById("oy_sub").textContent=x.sub;
    document.querySelectorAll("[data-oy-nav]").forEach(a=>a.textContent=x.nav);
    renderGame(); renderClip();
  }
  // Varsayılan sekme: bu ayın klibi yoksa açık olan geçen ayın turu
  render();
  load().then(()=>{ const i=(K.rounds||[]).findIndex(r=>r.clips.length); if(i>0&&!(K.rounds[0].clips.length)) { tab=i; renderClip(); } });
  document.addEventListener("dil",()=>render()); // dil.js her dil değişiminde "dil" olayı yollar
  document.addEventListener("giris",()=>{ if(document.getElementById("oyGame")) load(); });
})();
