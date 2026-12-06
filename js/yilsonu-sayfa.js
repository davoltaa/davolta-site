// Yıl sonu kartı (yilsonu.html). Veri: yilsonu.js (window.DAVOLTA_YIL), Kick sohbet geçmişinden yilsonu.py üretir.
// Kart tarayıcıda canvas ile çizilir (1080x1920, hikâye boyutu); paylaş / indir / link.
(function(){
  const Y=window.DAVOLTA_YIL;
  const $=id=>document.getElementById(id);
  const lc=s=>String(s||"").trim().toLowerCase();
  const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const T={
    tr:{back:"← Ana sayfa",ust:"2026 bitiyor",h1:"Davolta yayınında <span>2026'n</span>",
        alt:"Kaç mesaj yazdın, kaç yayına geldin, en sevdiğin emote ne? Kick adını yaz, kartın hazır. Hikâyende paylaş.",
        lbl:"Kick kullanıcı adın",ph:"Kick kullanıcı adın",btn:"Kartımı göster",paylas:"Paylaş",indir:"Resmi indir",kopyala:"Linki kopyala",baska:"Başka birine bak",
        kh:"Kanalın 2026'sı",k10:"Sohbetin en çok yazan 10 kişisi",
        yok:"\"{n}\" adıyla 2026'da sohbette yazan birini bulamadım. Kick adını doğru yazdığından emin ol.",
        az:"{n}, bu yıl sohbette pek görünmedin (3 mesajdan az). 2027'de gel, yaz; kartın dolsun!",
        gecersiz:"Kick adı harf, rakam ve _ olur (2-25 karakter).",
        kopyalandi:"Link kopyalandı ✓",indirildi:"Resim indirildi ✓",
        kmesaj:"mesaj",kkisi:"kişi sohbete yazdı",kgece:"yayın gecesi",ktakip:"yeni takipçi (KickBot'un selamladığı)",kengece:"en hareketli gece",kemo:"kanalın emotesi",
        kaynak:"Veri: Kick'in kendi sohbet geçmişi, {ilk} – {son}. Bot mesajları sayılmaz. Bir gece, o gece en az 30 mesaj yazıldıysa \"yayın gecesi\" sayılır.",
        // kart
        c_ust:"2026 KARNESİ",c_mesaj:"mesaj yazdın",c_sira:"sohbette {s}. sıradasın",c_yayinci:"kanalın sahibi",
        c_gece:"yayın gecesine geldin",c_seri:"üst üste en uzun seri",c_ilk:"ilk mesajın",c_saat:"en çok yazdığın saat",c_ay:"en çok yazdığın ay",
        c_emo:"en sevdiğin emote",c_et:"en çok seslendiğin",c_soz:"ilk sözün",c_yayin:"Her akşam {saat} · kick.com/davoltaa",c_site:"davoltamedia.com/yilsonu",
        c_x:"kez",c_gecek:"gece",
        p:{bir:"Sohbetin 1 Numarası",kursu:"Sohbetin Kürsüsü",seri:"Hiç Kaçırmayan",gece:"Gece Bekçisi",emo:"Emote Ustası",eski:"Eskilerden",sadik:"Sadık İzleyici",yeni:"Yeni Gelen Yıldız",renk:"Sohbetin Renk Katanı",sahip:"Kanalın Sahibi"},
        paylasMetin:"Davolta yayınında 2026'm. Seninki nasıl?"},
    en:{back:"← Home",ust:"2026 is ending",h1:"Your <span>2026</span> on Davolta's stream",
        alt:"How many messages did you write, how many streams did you join, what's your favorite emote? Type your Kick name and get your card. Share it on your story.",
        lbl:"Your Kick username",ph:"Your Kick username",btn:"Show my card",paylas:"Share",indir:"Download image",kopyala:"Copy link",baska:"Look up someone else",
        kh:"The channel's 2026",k10:"Top 10 chatters",
        yok:"Couldn't find anyone named \"{n}\" in the 2026 chat. Check your Kick name.",
        az:"{n}, we barely saw you in chat this year (under 3 messages). Come chat in 2027 and fill your card!",
        gecersiz:"Kick names use letters, digits and _ (2-25 characters).",
        kopyalandi:"Link copied ✓",indirildi:"Image downloaded ✓",
        kmesaj:"messages",kkisi:"people chatted",kgece:"stream nights",ktakip:"new followers (greeted by KickBot)",kengece:"busiest night",kemo:"the channel's emote",
        kaynak:"Data: Kick's own chat history, {ilk} – {son}. Bot messages are excluded. A night counts as a \"stream night\" if at least 30 messages were written.",
        c_ust:"MY 2026",c_mesaj:"messages written",c_sira:"#{s} in chat",c_yayinci:"channel owner",
        c_gece:"stream nights joined",c_seri:"longest streak",c_ilk:"first message",c_saat:"favorite hour",c_ay:"busiest month",
        c_emo:"favorite emote",c_et:"talked to the most",c_soz:"first words",c_yayin:"Every night {saat} (TR) · kick.com/davoltaa",c_site:"davoltamedia.com/yilsonu",
        c_x:"times",c_gecek:"nights",
        p:{bir:"Chat's Number One",kursu:"Chat Podium",seri:"Never Misses",gece:"Night Watch",emo:"Emote Master",eski:"Old Guard",sadik:"Loyal Viewer",yeni:"Rising Newcomer",renk:"Chat's Spark",sahip:"Channel Owner"},
        paylasMetin:"My 2026 on Davolta's stream. What's yours?"}
  };
  const L=()=>document.documentElement.lang==="en"?"en":"tr";
  const t=()=>T[L()];
  const loc=()=>L()==="en"?"en-GB":"tr-TR";
  const fN=n=>Number(n).toLocaleString(loc());
  const fD=(d,o)=>new Date(d+"T12:00:00").toLocaleDateString(loc(),o||{day:"numeric",month:"long"});
  const ayAd=m=>new Date(Date.UTC(2026,m-1,15)).toLocaleDateString(loc(),{month:"long"});
  const saat=()=>{ const P=window.DV_YAYIN&&window.DV_YAYIN.PLAN; return P&&P.length?P[P.length-1][1]:"21:00"; };

  // ---- dil
  function dil(){
    const x=t();
    document.querySelectorAll("[data-t]").forEach(e=>{ const v=x[e.dataset.t]; if(v!=null) e.innerHTML=v; });
    document.querySelectorAll("[data-tp]").forEach(e=>{ const v=x[e.dataset.tp]; if(v!=null) e.placeholder=v; });
    document.querySelectorAll(".lang button").forEach(b=>b.classList.toggle("on",b.dataset.lang===L()));
    document.title=(L()==="en"?"My 2026":"2026 Karnem")+" · Davolta";
  }
  document.querySelectorAll(".lang button").forEach(b=>b.addEventListener("click",()=>{
    document.documentElement.lang=b.dataset.lang; try{localStorage.setItem("lang",b.dataset.lang)}catch(e){}
    dil(); kanal(); if(simdiki) ciz(simdiki);
  }));

  // ---- kişi bul
  function bul(ad){ const U=(Y&&Y.u)||{}; return U[lc(ad)]||null; }
  function unvan(k){
    const p=t().p;
    if(lc(k.ad)==="davoltaa") return p.sahip;
    if(k.s===1) return p.bir;
    if(k.s&&k.s<=3) return p.kursu;
    if(k.seri>=10) return p.seri;
    if(k.gy>=0.6&&k.m>=30) return p.gece;
    if(k.se>=0.4&&k.m>=20) return p.emo;
    if(k.ilk<"2026-04-01") return p.eski;
    if(k.g>=10) return p.sadik;
    if(k.ilk>="2026-11-01") return p.yeni;
    return p.renk;
  }

  // ---- canvas yardımcıları
  const W=1080,H=1920;
  const cv=$("kart"), cx=cv.getContext("2d");
  const F=(w,s,f)=>`${w} ${s}px ${f==="b"?'Onest, system-ui, sans-serif':'"Bricolage Grotesque", Onest, system-ui, sans-serif'}`;
  function rr(x,y,w,h,r){ cx.beginPath(); cx.moveTo(x+r,y); cx.arcTo(x+w,y,x+w,y+h,r); cx.arcTo(x+w,y+h,x,y+h,r); cx.arcTo(x,y+h,x,y,r); cx.arcTo(x,y,x+w,y,r); cx.closePath(); }
  function sigdir(txt,maxW,boy,agirlik,aile){ let s=boy; cx.font=F(agirlik,s,aile); while(cx.measureText(txt).width>maxW&&s>20){ s-=2; cx.font=F(agirlik,s,aile); } return s; }
  function kes(txt,maxW){ if(cx.measureText(txt).width<=maxW) return txt; let s=txt; while(s.length>1&&cx.measureText(s+"…").width>maxW) s=s.slice(0,-1); return s+"…"; }
  function tohum(str){ let h=2166136261; for(const c of str) h=Math.imul(h^c.charCodeAt(0),16777619); return ()=>((h=Math.imul(h^(h>>>15),2246822507),h=Math.imul(h^(h>>>13),3266489909),(h^=h>>>16)>>>0)/4294967296); }
  function yaz(txt,x,y,font,renk,hiza){ cx.font=font; cx.fillStyle=renk; cx.textAlign=hiza||"center"; cx.fillText(txt,x,y); }

  function emoteYukle(id){
    return new Promise(res=>{
      if(!id||!/^\d+$/.test(id)) return res(null);
      const im=new Image(); im.crossOrigin="anonymous"; let bitti=false;
      const son=v=>{ if(!bitti){ bitti=true; res(v); } };
      im.onload=()=>son(im); im.onerror=()=>son(null); setTimeout(()=>son(null),4000);
      im.src="https://files.kick.com/emotes/"+id+"/fullsize";
    });
  }

  let simdiki=null, cizimNo=0, emoteResmi=null, emoteId=null;
  async function ciz(k){
    const no=++cizimNo, x=t();
    if(k.emo&&k.emo[0]!==emoteId){ emoteId=k.emo[0]; emoteResmi=await emoteYukle(k.emo[0]); }
    if(!k.emo){ emoteId=null; emoteResmi=null; }
    try{ await Promise.all([document.fonts.load(F("800",120)),document.fonts.load(F("700",40,"b")),document.fonts.load(F("500",40,"b"))]); }catch(e){}
    if(no!==cizimNo) return;
    const r=tohum(lc(k.ad));
    // zemin
    let g=cx.createLinearGradient(0,0,0,H); g.addColorStop(0,"#0a1a1c"); g.addColorStop(.55,"#0d1214"); g.addColorStop(1,"#0b1012");
    cx.fillStyle=g; cx.fillRect(0,0,W,H);
    const isik=(x0,y0,rad,renk)=>{ const rg=cx.createRadialGradient(x0,y0,0,x0,y0,rad); rg.addColorStop(0,renk); rg.addColorStop(1,"rgba(0,0,0,0)"); cx.fillStyle=rg; cx.fillRect(0,0,W,H); };
    isik(860,180,640,"rgba(54,229,211,.20)"); isik(120,1500,700,"rgba(231,180,90,.10)"); isik(1000,1200,500,"rgba(54,229,211,.07)");
    cx.strokeStyle="rgba(154,245,236,.035)"; cx.lineWidth=1;
    for(let i=0;i<=W;i+=60){ cx.beginPath(); cx.moveTo(i,0); cx.lineTo(i,H); cx.stroke(); }
    for(let i=0;i<=H;i+=60){ cx.beginPath(); cx.moveTo(0,i); cx.lineTo(W,i); cx.stroke(); }
    for(let i=0;i<90;i++){ const sx=r()*W, sy=r()*H, sr=1+r()*3.2; cx.fillStyle=`rgba(234,243,243,${.08+r()*.28})`; cx.beginPath(); cx.arc(sx,sy,sr,0,7); cx.fill(); }
    // logo
    cx.textAlign="center"; cx.font=F("800",56);
    const parca=["DAV","O","LTA"], gen=parca.map(p=>cx.measureText(p).width), top=gen.reduce((a,b)=>a+b,0)+16;
    let lx=W/2-top/2; cx.textAlign="left";
    parca.forEach((p,i)=>{ cx.fillStyle=i===1?"#36e5d3":"#eaf3f3"; cx.shadowColor=i===1?"rgba(54,229,211,.9)":"transparent"; cx.shadowBlur=i===1?28:0; cx.fillText(p,lx,140); lx+=gen[i]+8; });
    cx.shadowBlur=0;
    // başlık şeridi
    cx.font=F("700",30,"b"); const ust=x.c_ust.split("").join(String.fromCharCode(8202));
    yaz(ust,W/2,212,F("700",30,"b"),"#e7b45a");
    // isim
    const ns=sigdir(k.ad,920,124,"800");
    cx.shadowColor="rgba(54,229,211,.35)"; cx.shadowBlur=30;
    yaz(k.ad,W/2,370,F("800",ns),"#ffffff"); cx.shadowBlur=0;
    // unvan
    const un=unvan(k); cx.font=F("700",40,"b"); const uw=cx.measureText(un).width+70;
    rr(W/2-uw/2,410,uw,74,37); cx.fillStyle="rgba(231,180,90,.12)"; cx.fill(); cx.strokeStyle="rgba(231,180,90,.75)"; cx.lineWidth=3; cx.stroke();
    yaz(un,W/2,460,F("700",40,"b"),"#f2cf8c");
    // ana sayı
    cx.shadowColor="rgba(54,229,211,.55)"; cx.shadowBlur=50;
    yaz(fN(k.m),W/2,720,F("800",sigdir(fN(k.m),900,230,"800")),"#36e5d3"); cx.shadowBlur=0;
    const altSatir=x.c_mesaj+" · "+(lc(k.ad)==="davoltaa"?x.c_yayinci:x.c_sira.replace("{s}",k.s));
    yaz(altSatir,W/2,790,F("500",sigdir(altSatir,940,42,"500","b"),"b"),"#9db1b1");
    // 2x2 kutu
    const kutular=[
      [fN(k.g),x.c_gece],
      [k.seri>0?fN(k.seri)+" "+x.c_gecek:"—",x.c_seri],
      [fD(k.ilk),x.c_ilk],
      [String(k.saat).padStart(2,"0")+":00",x.c_saat]
    ];
    kutular.forEach((kt,i)=>{
      const bx=70+(i%2)*480, by=860+Math.floor(i/2)*250, bw=460, bh=226;
      rr(bx,by,bw,bh,30); cx.fillStyle="rgba(255,255,255,.045)"; cx.fill(); cx.strokeStyle="rgba(154,245,236,.16)"; cx.lineWidth=2; cx.stroke();
      yaz(kt[0],bx+bw/2,by+118,F("800",sigdir(kt[0],bw-50,84,"800")),"#eaf3f3");
      yaz(kt[1],bx+bw/2,by+178,F("500",sigdir(kt[1],bw-40,32,"500","b"),"b"),"#9db1b1");
    });
    // emote / ay satırı
    let y=1380;
    rr(70,y,940,170,30); cx.fillStyle="rgba(54,229,211,.07)"; cx.fill(); cx.strokeStyle="rgba(54,229,211,.35)"; cx.lineWidth=2; cx.stroke();
    if(k.emo){
      let tx=110;
      if(emoteResmi){ const s=110, oran=emoteResmi.width/emoteResmi.height||1, ew=Math.min(170,s*oran); cx.drawImage(emoteResmi,110,y+30,ew,s); tx=110+ew+30; }
      cx.textAlign="left";
      yaz(x.c_emo,tx,y+66,F("500",32,"b"),"#9db1b1","left");
      cx.font=F("800",56); const en=kes(k.emo[1],1000-tx-200);
      yaz(en,tx,y+132,F("800",56),"#eaf3f3","left");
      yaz("×"+fN(k.emo[2]),970,y+132,F("800",56),"#36e5d3","right");
    } else {
      yaz(x.c_ay,W/2,y+66,F("500",32,"b"),"#9db1b1");
      yaz(ayAd(k.ay),W/2,y+132,F("800",60),"#eaf3f3");
    }
    // seslendiği kişi / ilk söz
    y=1610;
    const temiz=k.ilk_c&&!(window.DV_KUFUR&&window.DV_KUFUR.var&&window.DV_KUFUR.var(k.ilk_c));
    const satirlar=[];
    if(k.et) satirlar.push([x.c_et,"@"+k.et[0]]);
    if(temiz) satirlar.push([x.c_soz,"“"+k.ilk_c+"”"]);
    if(!satirlar.length) satirlar.push([x.c_ay,ayAd(k.ay)]);
    satirlar.slice(0,2).forEach((s,i)=>{
      const yy=y+i*84;
      cx.font=F("500",34,"b"); const lw=cx.measureText(s[0]+"  ").width;
      cx.font=F("700",40,"b"); const vk=kes(s[1],900-lw);
      const tw=lw+cx.measureText(vk).width, sx=W/2-tw/2;
      yaz(s[0],sx,yy,F("500",34,"b"),"#9db1b1","left");
      yaz(vk,sx+lw,yy,F("700",40,"b"),"#eaf3f3","left");
    });
    // alt bilgi
    cx.strokeStyle="rgba(154,245,236,.18)"; cx.lineWidth=2; cx.beginPath(); cx.moveTo(140,1782); cx.lineTo(940,1782); cx.stroke();
    const yy=x.c_yayin.replace("{saat}",saat());
    yaz(yy,W/2,1840,F("700",sigdir(yy,900,40,"700","b"),"b"),"#53fc18");
    yaz(x.c_site,W/2,1890,F("500",30,"b"),"#9db1b1");
  }

  // ---- göster
  function goster(ad,kaydir){
    const x=t(), h=$("hata"); h.textContent="";
    ad=String(ad||"").trim().replace(/^@/,"");
    if(!/^[A-Za-z0-9_]{2,25}$/.test(ad)){ h.textContent=x.gecersiz; return; }
    const k=bul(ad);
    if(!k){
      h.textContent=(Y&&Y.az&&Y.az.includes(lc(ad))?x.az:x.yok).replace("{n}",ad);
      $("sonuc").hidden=true; return;
    }
    simdiki=k; $("sonuc").hidden=false;
    const kk=document.querySelector(".kart-kutu"); kk.style.animation="none"; void kk.offsetWidth; kk.style.animation="";
    ciz(k);
    const u=new URL(location.href); u.searchParams.set("u",k.ad); history.replaceState(null,"",u.pathname+u.search);
    if(kaydir) $("sonuc").scrollIntoView({behavior:"smooth",block:"start"});
  }
  const dosyaAdi=()=>"davolta-2026-"+(simdiki?simdiki.ad:"kart")+".png";
  const blob=()=>new Promise((res,rej)=>{ try{ cv.toBlob(b=>b?res(b):rej(new Error("bos")),"image/png"); }catch(e){ rej(e); } });
  async function blobGuvenli(){
    try{ return await blob(); }
    catch(e){ emoteResmi=null; await ciz(simdiki); return await blob(); } // emote canvas'ı kirlettiyse emote'suz çiz
  }
  const link=()=>location.origin+"/yilsonu.html?u="+encodeURIComponent(simdiki?simdiki.ad:"");
  function bilgi(m){ const n=$("kopyalandi"); n.textContent=m; clearTimeout(bilgi.z); bilgi.z=setTimeout(()=>n.textContent="",2600); }
  async function indir(){
    const b=await blobGuvenli(), a=document.createElement("a");
    a.href=URL.createObjectURL(b); a.download=dosyaAdi(); document.body.appendChild(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href),4000); bilgi(t().indirildi);
  }
  $("paylas").addEventListener("click",async()=>{
    if(!simdiki) return;
    try{
      const b=await blobGuvenli(), f=new File([b],dosyaAdi(),{type:"image/png"});
      if(navigator.canShare&&navigator.canShare({files:[f]})){ await navigator.share({files:[f],text:t().paylasMetin+" "+link()}); return; }
      if(navigator.share){ await navigator.share({title:"Davolta 2026",text:t().paylasMetin,url:link()}); return; }
    }catch(e){ if(e&&e.name==="AbortError") return; }
    indir();
  });
  $("indir").addEventListener("click",()=>{ if(simdiki) indir(); });
  $("kopyala").addEventListener("click",async()=>{
    if(!simdiki) return;
    try{ await navigator.clipboard.writeText(link()); bilgi(t().kopyalandi); }catch(e){ prompt("Link:",link()); }
  });
  $("baska").addEventListener("click",()=>{ $("ad").value=""; $("ad").focus(); window.scrollTo({top:0,behavior:"smooth"}); });
  $("ara").addEventListener("submit",e=>{ e.preventDefault(); goster($("ad").value,true); });

  // ---- kanal bölümü
  function kanal(){
    if(!Y||!Y.kanal) return;
    const K=Y.kanal, x=t(), kut=[];
    kut.push(`<div class="kutu"><b>${fN(K.mesaj)}</b><small>${esc(x.kmesaj)}</small></div>`);
    kut.push(`<div class="kutu"><b>${fN(K.kisi)}</b><small>${esc(x.kkisi)}</small></div>`);
    kut.push(`<div class="kutu"><b>${fN(K.gece)}</b><small>${esc(x.kgece)}</small></div>`);
    if(K.takip) kut.push(`<div class="kutu"><b>${fN(K.takip)}</b><small>${esc(x.ktakip)}</small></div>`);
    if(K.en_gece&&K.en_gece.tarih) kut.push(`<div class="kutu"><b>${esc(fD(K.en_gece.tarih))}</b><small>${esc(x.kengece)} · ${fN(K.en_gece.mesaj)} ${esc(x.kmesaj)}</small></div>`);
    if(K.emo&&/^\d+$/.test(K.emo[0])) kut.push(`<div class="kutu"><b><img src="https://files.kick.com/emotes/${K.emo[0]}/fullsize" alt="" loading="lazy">${esc(K.emo[1])}</b><small>${esc(x.kemo)} · ${fN(K.emo[2])}×</small></div>`);
    $("kutular").innerHTML=kut.join("");
    $("ilk10").innerHTML=(K.ilk10||[]).map(u=>`<li><button type="button" data-ad="${esc(u.ad)}">${esc(u.ad)}</button><span>${fN(u.m)}</span></li>`).join("");
    $("kaynak").textContent=x.kaynak.replace("{ilk}",fD(Y.ilk_veri,{day:"numeric",month:"long",year:"numeric"})).replace("{son}",fD(Y.guncel.slice(0,10),{day:"numeric",month:"long",year:"numeric"}));
    $("kanal").hidden=false;
  }
  $("ilk10").addEventListener("click",e=>{ const b=e.target.closest("button[data-ad]"); if(b){ $("ad").value=b.dataset.ad; goster(b.dataset.ad,true); } });

  // ---- başlangıç
  dil(); kanal();
  if(!Y){ $("hata").textContent="Veri yüklenemedi."; return; }
  const q=new URLSearchParams(location.search).get("u");
  let ben=null;
  try{ const tk=localStorage.getItem("kgiris"); if(tk){ const b=tk.split(".")[0].replace(/-/g,"+").replace(/_/g,"/"); const j=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(b+"===".slice((b.length+3)%4)),c=>c.charCodeAt(0)))); if(j&&j.n&&(!j.exp||j.exp>Date.now()/1000)) ben=j.n; } }catch(e){}
  if(q){ $("ad").value=q; goster(q,false); }
  else if(ben){ $("ad").value=ben; }
})();
