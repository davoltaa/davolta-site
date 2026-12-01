// Elle yazılmış sayılar yerine istatistik.js (window.DAVOLTA_ISTAT, her gün 06:00 TR):
// hero toplam takipçi, sosyal medya kartları, "Yeni çıkanlar", "En çok izlenenler", markalar bölümündeki inceleme izlenmesi.
// Veri yoksa HTML'deki eski sabit değerler kalır. Dil değişince yeniden çizilir.
(function(){
  const I=window.DAVOLTA_ISTAT; if(!I||typeof I!=="object") return;
  const {esc,int,fmt,en,get,arr}=H;
  const Y=get(I,"youtube")||{}, TK=get(I,"takipci")||{};
  const vidUrl=x=>{ const id=H.id(x.id,/^[\w-]{11}$/); return id?(x.t==="short"?`https://www.youtube.com/shorts/${id}`:`https://www.youtube.com/watch?v=${id}`):""; };
  const thumb=x=>{ const id=H.id(x.id,/^[\w-]{11}$/); return id?`https://i.ytimg.com/vi/${id}/hqdefault.jpg`:""; };
  const fd=s=>{ s=int(s); if(!s) return ""; const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60,p=n=>String(n).padStart(2,"0"); return h?`${h}:${p(m)}:${p(x)}`:`${m}:${p(x)}`; };

  function draw(){
    const E=en(), T=E?{views:"views",short:"Short",video:"Video",elle:"entered manually",oto:"updated automatically",fol:"followers, 4 platforms"}
                     :{views:"izlenme",short:"Short",video:"Video",elle:"elle girildi",oto:"otomatik güncellendi",fol:"takipçi, 4 platform"};
    // Hero: toplam takipçi
    const tot=int(I.toplam_takipci), tag=document.querySelector(".photo .tag");
    // Küsuratsız, aşağı yuvarlanmış: 3684 -> "3.600+" (yukarı yuvarlamak abartı olur)
    if(tot&&tag){ const st=tot>=1000?100:tot>=100?10:1, r=Math.floor(tot/st)*st; const b=tag.querySelector("b"); b.textContent=fmt(r)+(r<tot?"+":""); b.title=fmt(tot); }
    // Sosyal medya kartları (Kick, YouTube, Instagram, TikTok sırasıyla)
    const keys={"kick.com":"kick","www.youtube.com":"youtube","www.instagram.com":"instagram","www.tiktok.com":"tiktok"};
    document.querySelectorAll("#kanallar .plat").forEach(a=>{ let host=""; try{ host=new URL(a.href).hostname; }catch(e){}
      const k=keys[host], v=k&&get(TK,k), n=v&&int(v.n), el=a.querySelector(".n"); if(!n||!el) return;
      el.textContent=fmt(n); const when=H.date(v.tarih,{day:"numeric",month:"long"});
      el.title=`${v.kaynak==="elle"?T.elle:T.oto}${when?" · "+when:""}`; });
    // Yeni çıkanlar (son uzun videolar) ve En çok izlenenler
    const grids=document.querySelectorAll("#videolar .grid4");
    const card=(x,tall)=>{ const u=vidUrl(x), im=thumb(x); if(!u) return "";
      const when=H.ago(x.ts||x.date), meta=[x.views?`${fmt(int(x.views))} ${T.views}`:"",when].filter(Boolean).join(" · ");
      return `<a class="vid" href="${u}" target="_blank" rel="noopener"><div class="th ${tall?"tall":"wide"}"${im?` data-bg="${im}"`:""}>${tall?`<span class="views">${esc(H.compact(x.views))}</span>`:(fd(x.dur)?`<span class="badge br">${fd(x.dur)}</span>`:"")}</div><div class="t">${esc(x.title)||"—"}</div><div class="m">${tall?(x.t==="short"?T.short:T.video):meta}</div></a>`; };
    const yeni=arr(Y.son_videolar).slice(0,4), top=arr(Y.en_cok_izlenen_tum).slice(0,4);
    if(grids[0]&&yeni.length){ grids[0].innerHTML=yeni.map(x=>card(x,false)).join(""); lazyBg(grids[0]); }
    if(grids[1]&&top.length){ grids[1].innerHTML=top.map(x=>card(x,true)).join(""); lazyBg(grids[1]); }
    // Markalar: Havit inceleme izlenmesi
    const havit=[...arr(Y.en_cok_izlenen),...arr(Y.en_cok_izlenen_tum),...arr(Y.en_cok_izlenen_short)].find(x=>x.id==="HwyoyySY8xw");
    const pb=document.getElementById("p1b"); if(pb&&havit&&int(havit.views)) pb.textContent=H.compact(havit.views);
    H.durumNotu("istatistik",document.querySelector("#kanallar .wrap"));
  }
  try{ draw(); }catch(e){ console.warn("istatistik.js okunamadı",e); }
  document.addEventListener("dil",()=>{ try{ draw(); }catch(e){} });
})();
