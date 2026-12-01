// Üst menü: sekmenin üzerine gelince (ya da klavyeyle odaklanınca) altında küçük piksel animasyon.
// Tek bir açılır kutu; içine o sekmenin SVG'si yazılır (her girişte animasyon baştan başlar).
// Sekme metnine dokunmaz (dil.js / oyla.js metni değiştirebilir). Görsel dosyası yok, hepsi satır içi SVG.
// Hareket azaltma açıksa ya da fare yoksa (dokunmatik) hover kısmı hiç çalışmaz; klavye odağı yine çalışır.
(function(){
  const nav=document.querySelector(".top .nav"); if(!nav) return;
  if(matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  // Piksel haritası -> <rect>: aynı renkli yatay diziler tek dikdörtgen
  const P=(x,y,rows,cols)=>{ let s="";
    rows.forEach((r,j)=>{ let i=0; while(i<r.length){ const c=cols[r[i]]; let k=i+1; while(k<r.length&&r[k]===r[i]) k++;
      if(c) s+=`<rect x="${x+i}" y="${y+j}" width="${k-i}" height="1" fill="${c}"/>`; i=k; } });
    return s; };
  const R=(x,y,w,h,f,extra="")=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"${extra}/>`;
  const svg=b=>`<svg viewBox="0 0 30 20" aria-hidden="true" focusable="false">${b}</svg>`;
  const TX="#eaf3f3", AC="#36e5d3", RED="#ff2b4a", GOLD="#e7b45a", MOR="#9b8cff", PEM="#ff7ab6", KOY="#1a2427", GRI="#9db1b1";

  const CIZ={
    // Canlı: yanıp sönen kırmızı nokta + LIVE
    canli:()=>svg(
      `<circle class="na-halo" cx="6" cy="10" r="3.2" fill="none" stroke="${RED}" stroke-width="1"/>`+
      `<circle class="na-blink" cx="6" cy="10" r="2.6" fill="${RED}"/>`+
      P(13,8,["#   ### # # ###","#    #  # # #  ","#    #  # # ## ","#    #  # # #  ","### ###  #  ###"],{"#":TX})),
    // Kamp: çadır + çıtırdayan ateş + kıvılcım + yıldız
    kamp:()=>svg(
      `<g class="na-star">${R(4,2,1,1,TX)}</g><g class="na-star" style="--d:.8s">${R(12,4,1,1,TX)}</g>`+
      P(1,10,["      a      ","     aab     ","    aaabb    ","   aaa.bbb   ","  aaa...bbb  "," aaaa...bbbb ","aaaaa...bbbbb"],{a:AC,b:"#1f8f86",".":"#0d1214"})+
      R(0,17,30,1,"#24373a")+
      `<g class="na-fire">${P(19,8,["   o   ","  oo   ","  ooo o"," ooyoo "," oyyyo ","ooyyyoo"," oyyyo "],{o:"#ff8a2a",y:"#ffd75a"})}</g>`+
      P(18,15,[" bbbbbbb ","bbb   bbb"],{b:"#8a5a3a"})+
      `<g class="na-spark">${R(21,6,1,1,"#ffd75a")}</g><g class="na-spark" style="--d:.6s">${R(24,5,1,1,"#ff8a2a")}</g>`),
    // Topluluk: sırayla beliren küçük insanlar
    topluluk:()=>svg(R(0,17,30,1,"#24373a")+[[2,AC],[9,GOLD],[16,PEM],[23,MOR]].map(([x,c],i)=>
      `<g class="na-kisi" style="--d:${(i*.15).toFixed(2)}s">${P(x,11,[" hh "," hh ","bbbb","bbbb","bbbb","l  l"],{h:"#f1c9a5",b:c,l:"#5c6f72"})}</g>`).join("")),
    // Oylama: oy ekranı, çubuklar dolar, kazanana tik
    oylama:()=>svg(
      `<rect x="1.5" y="1.5" width="27" height="17" fill="#0d1214" stroke="${AC}"/>`+
      [[4,16,AC],[8,10,GOLD],[12,6,MOR]].map(([y,w,c],i)=>R(4,y,17,3,KOY)+
        `<rect class="na-bar" style="--d:${i*.15}s" x="4" y="${y}" width="${w}" height="3" fill="${c}"/>`).join("")+
      `<g class="na-tik">${P(22,3,["    g","   g ","g g  "," g   "],{g:"#53fc18"})}</g>`),
    // İçerik: alt alta kayan video kartları
    icerik:()=>{ const renk=[RED,AC,GOLD]; let s="";
      for(let i=0;i<6;i++){ const y=1+i*6;
        s+=R(2,y,26,5,KOY)+R(2,y,7,5,renk[i%3])+P(5,y+1,["# ","##","# "],{"#":"#fff"})+R(11,y+1,14,1,GRI)+R(11,y+3,9,1,"#3c5558"); }
      return svg(`<defs><clipPath id="na-kes"><rect x="0" y="1" width="30" height="18"/></clipPath></defs><g clip-path="url(#na-kes)"><g class="na-akis">${s}</g></g>`); },
    // İş birliği: kâğıda imza atan kalem
    isbirligi:()=>svg(
      `<path d="M5 1h12l3 3v15H5z" fill="${TX}"/><path d="M17 1v3h3" fill="#c9d3d6"/>`+
      R(7,4,9,1,GRI)+R(7,6,10,1,GRI)+R(7,8,7,1,GRI)+R(7,16,11,1,"#c9d3d6")+
      `<polyline class="na-imza" pathLength="1" points="7,14 8,12 9,15 10,12 11,14 13,12 15,14 16,13 18,13" fill="none" stroke="#2b59c3" stroke-width="1"/>`+
      `<g class="na-kalem">${P(0,0,["     e","    ye","   yy ","  yy  "," yy   ","k     "],{e:PEM,y:GOLD,k:"#0d1214"})}</g>`),
    // Linkler: alt alta kayarak gelen bağlantı satırları
    linkler:()=>svg([[2,"#53fc18",10],[6,RED,8],[10,AC,12],[14,GOLD,7]].map(([y,c,w],i)=>
      `<g class="na-satir" style="--d:${(i*.12).toFixed(2)}s">${R(3,y,3,3,c)+R(8,y,16,3,KOY)+R(9,y+1,w,1,GRI)+P(25,y,["# "," #","# "],{"#":GRI})}</g>`).join(""))
  };
  const TUR={"#canli":"canli","#yayin-odasi":"kamp","#ayin":"topluluk","#topluluk":"topluluk","#oylama":"oylama","#videolar":"icerik","#markalar":"isbirligi","links.html":"linkler"};

  const kutu=document.createElement("span"); kutu.className="na-pop"; kutu.setAttribute("aria-hidden","true");
  nav.appendChild(kutu);
  let simdiki=null;
  function ac(a){ const t=TUR[a.getAttribute("href")]; if(!t) return kapa();
    if(simdiki!==a){ kutu.innerHTML=CIZ[t](); simdiki=a; }
    kutu.style.left=(a.offsetLeft+a.offsetWidth/2)+"px"; kutu.classList.add("on"); }
  function kapa(){ kutu.classList.remove("on"); simdiki=null; }

  const fare=matchMedia("(hover: hover) and (pointer: fine)");
  nav.addEventListener("mouseover",e=>{ if(!fare.matches) return; const a=e.target.closest("a[href]"); if(a&&nav.contains(a)) ac(a); });
  nav.addEventListener("mouseout",e=>{ const a=e.target.closest("a[href]"); if(a&&!a.contains(e.relatedTarget)&&simdiki===a&&document.activeElement!==a) kapa(); });
  nav.addEventListener("focusin",e=>{ const a=e.target.closest("a[href]"); if(a&&a.matches(":focus-visible")) ac(a); else kapa(); });
  nav.addEventListener("focusout",()=>kapa());
  nav.addEventListener("click",()=>kapa());
})();
