// Oylama bölümü: sıradaki oyun adayı (öner + oy ver) ve ayın klibi (oy ver + kürsü).
// Veri: Worker (giris/oylama.js) + Cloudflare KV. Yazmak için Kick ile giriş gerekir.
(function(){
  const API="https://davolta-giris.davolta.workers.dev";
  const sec=document.getElementById("oylama"); if(!sec) return;
  const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const T={
    tr:{h:"Sen karar ver.",sub:"Sıradaki oyunu öner, oy ver; ayın en iyi klibini seç.",nav:"Oylama",
        cand:"Sıradaki oyun adayı",votes:"oy",by:"öneren",none:"Henüz öneri yok. İlk oyunu sen öner!",list:"Öneriler",vote:"Oy ver",voted:"Oyun burada ✓",
        ph:"Oyun adı yaz…",send:"Öner",login:"Öneri ve oy için Kick ile giriş yap",loginb:"Kick ile giriş",
        ok:"Önerin eklendi, oyun da ona gitti.",err:{uzunluk:"Oyun adı 2–60 karakter olsun.",link:"Link ekleme, sadece oyun adı.",kufur:"Bu ifade olmaz kanka 🙂",sinir:"12 saatte bir öneri yapabilirsin.",var:"Bu oyun zaten listede, ona oy ver!",dolu:"Liste dolu, yayıncı biraz temizlesin.",giris:"Önce Kick ile giriş yap.",def:"Olmadı, tekrar dene."},
        del:"Bu öneri silinsin mi?",clip_h:"Ayın klibi",clip_s:"Bu ayın Kick kliplerine oy ver. Kazanan ay sonunda kürsüye çıkar.",open:"oylama açık",until:"son gün",closed:"bitti",
        noclip:"Bu ay henüz klip yok. Yayında güzel bir an yakalarsan klip al!",pod:"kürsüsü",watch:"İzle",clipby:"klipleyen",mine:"Oyun bu klipte ✓",cv:"oy"},
    en:{h:"You decide.",sub:"Suggest the next game, vote, and pick the clip of the month.",nav:"Voting",
        cand:"Next game candidate",votes:"votes",by:"suggested by",none:"No suggestions yet. Be the first!",list:"Suggestions",vote:"Vote",voted:"Your vote ✓",
        ph:"Type a game name…",send:"Suggest",login:"Log in with Kick to suggest and vote",loginb:"Log in with Kick",
        ok:"Added, and your vote went to it.",err:{uzunluk:"Game name should be 2–60 characters.",link:"No links, just the game name.",kufur:"Let's keep it clean 🙂",sinir:"You can suggest once every 12 hours.",var:"That game is already listed, vote for it!",dolu:"The list is full for now.",giris:"Log in with Kick first.",def:"Didn't work, try again."},
        del:"Delete this suggestion?",clip_h:"Clip of the month",clip_s:"Vote for this month's Kick clips. The winner takes the podium at month end.",open:"voting open",until:"until",closed:"finished",
        noclip:"No clips this month yet. Catch a great moment on stream and clip it!",pod:"podium",watch:"Watch",clipby:"clipped by",mine:"Your vote ✓",cv:"votes"}};
  const L=()=>document.documentElement.lang==="en"?"en":"tr", t=()=>T[L()], loc=()=>L()==="en"?"en-GB":"tr-TR";
  const G=()=>window.DV_GIRIS, tok=()=>G()&&G().tok&&G().tok(), me=()=>G()&&G().me&&G().me();
  const f=n=>Number(n||0).toLocaleString(loc());
  const ayAd=ay=>new Date(ay+"-15").toLocaleDateString(loc(),{month:"long",year:"numeric"});
  let O={items:[],mine:null,admin:false}, K={rounds:[],finished:null}, tab=0, msg="", msgErr=false, busy=false;

  sec.innerHTML=`<div class="wrap"><div class="head"><h2 id="oy_h"></h2><p id="oy_sub" class="oy-s"></p></div>
    <div class="oy-wrap"><div class="oy-card" id="oyGame"></div><div class="oy-card" id="oyClip"></div></div></div>`;

  async function call(path,body){
    const r=await fetch(API+path,{method:body?"POST":"GET",cache:"no-store",headers:Object.assign({},tok()?{Authorization:"Bearer "+tok()}:{},body?{"Content-Type":"application/json"}:{}),body:body?JSON.stringify(body):undefined});
    const j=await r.json().catch(()=>({})); if(r.status===401&&body&&G()) G().logout(); return {ok:r.ok,j};
  }
  async function load(){
    const [a,b]=await Promise.all([call("/oyunlar").catch(()=>null),call("/klipler").catch(()=>null)]);
    if(a&&a.ok) O=a.j; if(b&&b.ok){ K=b.j; if(tab>=K.rounds.length) tab=0; }
    render();
  }
  function needLogin(){ if(!me()){ G()&&G().login(); return true; } return false; }

  function renderGame(){
    const x=t(), box=document.getElementById("oyGame"), items=O.items||[], top=items[0], max=Math.max(1,...items.map(i=>i.votes));
    const cand=top?`<div><small>${x.cand}</small><div class="g">${esc(top.ad)}</div><div class="m">${x.by} <b>${esc(top.by)}</b></div></div><div class="v">${f(top.votes)}<span>${x.votes}</span></div>`
                  :`<div><small>${x.cand}</small><div class="g">?</div><div class="m">${x.none}</div></div>`;
    const list=items.length?`<ul class="oy-list">${items.map(i=>`<li style="--w:${Math.round(i.votes/max*100)}%"><i></i><div class="n"><b>${esc(i.ad)}</b><small>${x.by} <span>${esc(i.by)}</span></small></div><span class="c">${f(i.votes)}</span><button type="button" class="oy-b${O.mine===i.id?" on":""}" data-oy="${esc(i.id)}">${O.mine===i.id?x.voted:x.vote}</button>${O.admin?`<button type="button" class="oy-del" data-del="${esc(i.id)}" title="Sil">🗑</button>`:""}</li>`).join("")}</ul>`
      :`<div class="oy-empty">${x.none}</div>`;
    const form=me()?`<form class="oy-form" id="oyForm" autocomplete="off"><input id="oyIn" maxlength="60" placeholder="${x.ph}" aria-label="${x.ph}"><button type="submit">${x.send}</button></form>`
      :`<div class="oy-form"><button type="button" id="oyLogin" style="flex:1;padding:11px">${x.loginb}</button></div><div class="oy-s" style="margin-top:6px">${x.login}</div>`;
    box.innerHTML=`<h3>${x.cand}</h3><div class="oy-game"><div class="oy-cand">${cand}</div><div><div class="oy-s" style="margin-bottom:8px">${x.list} · ${items.length}</div>${list}${form}<div class="oy-msg${msgErr?" err":""}">${esc(msg)}</div></div></div>`;
    box.querySelectorAll("[data-oy]").forEach(b=>b.onclick=async()=>{ if(needLogin()||busy) return; busy=true; const id=b.dataset.oy, un=O.mine===id; const r=await call("/oy",{id:un?"":id}); busy=false; if(r.ok){ O.mine=r.j.id; await load(); } });
    box.querySelectorAll("[data-del]").forEach(b=>b.onclick=async()=>{ if(!confirmDel(b)) return; await call("/oyun-sil",{id:b.dataset.del}); await load(); });
    const fm=document.getElementById("oyForm");
    if(fm) fm.onsubmit=async e=>{ e.preventDefault(); if(busy) return; const v=document.getElementById("oyIn").value.trim(); if(!v) return; busy=true; const r=await call("/oyun",{ad:v}); busy=false;
      if(r.ok){ msg=x.ok; msgErr=false; await load(); } else { msg=x.err[r.j.err]||x.err.def; msgErr=true; renderGame(); } };
    const lb=document.getElementById("oyLogin"); if(lb) lb.onclick=()=>G()&&G().login();
  }
  // Silme onayı: tarayıcı confirm() yerine iki tık (ilk tık kırmızı olur)
  function confirmDel(b){ if(b.dataset.arm){ return true; } b.dataset.arm="1"; b.textContent="✓?"; b.style.color="#ff5c7a"; b.title=t().del; setTimeout(()=>{ if(b.isConnected){ delete b.dataset.arm; b.textContent="🗑"; b.style.color=""; } },3000); return false; }

  const clipUrl=c=>"https://kick.com/davoltaa/clips/"+encodeURIComponent(c.id);
  const dur=s=>`${Math.floor(s/60)}:${String(Math.round(s%60)).padStart(2,"0")}`;
  function renderClip(){
    const x=t(), box=document.getElementById("oyClip"), R=K.rounds||[], cur=R[tab];
    let pod="";
    const F=K.finished;
    if(F&&F.clips&&F.clips.length&&F.clips[0].votes>0){
      const p=F.clips.slice(0,3), ord=[p[1],p[0],p[2]];
      pod=`<div class="oy-pod-h">🏆 ${esc(ayAd(F.ay))} ${x.pod}</div><div class="oy-pod">${ord.map((c,i)=>{ if(!c) return "<div></div>"; const r=[2,1,3][i];
        return `<div class="p r${r}"><a class="th" href="${clipUrl(c)}" target="_blank" rel="noopener" data-kbg="${esc(c.thumb)}" aria-label="${esc(c.title)}"></a><div class="pt">${esc(c.title||"—")}</div><div class="pm">${x.clipby} <span>${esc(c.by)}</span> · ${f(c.votes)} ${x.cv}</div><div class="blk">${r}</div></div>`; }).join("")}</div>`;
    }
    const tabs=R.map((r,i)=>`<button type="button" data-tab="${i}" class="${i===tab?"on":""}">${esc(ayAd(r.ay))} · ${r.open?(i===0?x.open:`${x.until} ${new Date(r.until).toLocaleDateString(loc(),{day:"numeric",month:"long"})}`):x.closed}</button>`).join("");
    const clips=cur&&cur.clips.length?`<div class="oy-clips">${cur.clips.map((c,i)=>`<div class="oy-clip${i===0&&c.votes>0?" top":""}"><a class="th" href="${clipUrl(c)}" target="_blank" rel="noopener" data-kbg="${esc(c.thumb)}" ><span class="du">${dur(c.dur)}</span><span class="oy-sr">${x.watch}: ${esc(c.title)}</span></a>
        <div class="bd"><div class="tt">${esc(c.title||"—")}</div><div class="mt">${x.clipby} <span>${esc(c.by)}</span> · ${new Date(c.at).toLocaleDateString(loc(),{day:"numeric",month:"short"})}</div>
        <div class="ft"><b>${f(c.votes)} <small style="font:500 12px var(--body);color:var(--muted)">${x.cv}</small></b>${cur.open?`<button type="button" class="oy-b${cur.mine===c.id?" on":""}" data-clip="${esc(c.id)}">${cur.mine===c.id?x.mine:x.vote}</button>`:""}</div></div></div>`).join("")}</div>`
      :`<div class="oy-empty">${x.noclip}</div>`;
    box.innerHTML=`<h3>🎬 ${x.clip_h}</h3><div class="oy-s">${x.clip_s}</div>${pod?`<div style="margin-top:16px">${pod}</div>`:""}<div class="oy-tabs">${tabs}</div>${clips}${!me()?`<div class="oy-s" style="margin-top:10px">${x.login}</div>`:""}`;
    bgs(box);
    box.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{ tab=+b.dataset.tab; renderClip(); });
    box.querySelectorAll("[data-clip]").forEach(b=>b.onclick=async()=>{ if(needLogin()||busy) return; busy=true; const id=b.dataset.clip, un=cur.mine===id; const r=await call("/klip-oy",{ay:cur.ay,id:un?"":id}); busy=false; if(r.ok) await load(); });
  }
  function bgs(root){ root.querySelectorAll("[data-kbg]").forEach(e=>{ const u=e.getAttribute("data-kbg"); if(/^https:\/\/[a-z0-9.-]+\.kick\.com\/[^'"()\\\s<>]+$/i.test(u)) e.style.backgroundImage='url("'+u+'")'; e.removeAttribute("data-kbg"); }); }
  function render(){
    const x=t();
    document.getElementById("oy_h").textContent=x.h; document.getElementById("oy_sub").textContent=x.sub;
    document.querySelectorAll("[data-oy-nav]").forEach(a=>a.textContent=x.nav);
    renderGame(); renderClip();
  }
  // Varsayılan sekme: oyu olan/klibi olan ilk açık tur (ay başında geçen ayın kliplerine düş)
  render();
  load().then(()=>{ const i=(K.rounds||[]).findIndex(r=>r.clips.length); if(i>0&&!(K.rounds[0].clips.length)) { tab=i; renderClip(); } });
  document.querySelectorAll(".lang button").forEach(b=>b.addEventListener("click",()=>setTimeout(render,0)));
  document.addEventListener("giris",()=>{ if(document.getElementById("oyGame")) load(); });
})();
