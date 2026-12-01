// Son yayının yıldızları: veri yildizlar.js (window.SON_YAYIN, kick-oyun yayın bitince yazar ve GitHub'a yollar).
// Veri yoksa ya da bozuksa bölüm gizli kalır. Dil değişince yeniden çizilir.
(function(){
  const {esc,int,fmt,en}=H, sec=document.getElementById("yildizlar");
  const list=a=>Array.isArray(a)?a:[];
  const who=x=>String(x&&x.kullanici||"").slice(0,40);
  function draw(){
    const S=window.SON_YAYIN;
    if(!S||typeof S!=="object"||!H.num(S.basladi)){ sec.hidden=true; return; }
    const ab=list(S.aboneler), ki=list(S.kicks), fl=list(S.yeni_takipciler).filter(u=>typeof u==="string"), top=list(S.en_cok_yazanlar).filter(u=>u&&typeof u==="object");
    if(!(int(S.toplam_mesaj)||ab.length||ki.length||fl.length)){ sec.hidden=true; return; }
    sec.hidden=false;
    const E=en(), T=E?{msg:"messages",ppl:"chatters",h:"h",m:"min",stream:"stream",subs:"Subscribers",gift:"gifted",nw:"new",mo:"month",kicks:"KICKs",tot:"total",don:"Donations",coins:"coins",fol:"New followers",more:"more",nochat:"No chat this time.",people:"people"}
                     :{msg:"mesaj",ppl:"sohbetçi",h:"sa",m:"dk",stream:"yayın",subs:"Aboneler",gift:"hediye",nw:"yeni abone",mo:"ay",kicks:"KICKs",tot:"toplam",don:"Bağışlar",coins:"jeton",fol:"Yeni takipçiler",more:"kişi daha",nochat:"Bu yayında sohbet kaydı yok.",people:"kişi"};
    const d=new Date(H.num(S.basladi)*1000), dm=int(S.sure_dk);
    const dur=dm>=60?`${Math.floor(dm/60)} ${T.h} ${dm%60} ${T.m}`:`${dm} ${T.m}`;
    document.getElementById("sy_meta").innerHTML=`${esc(d.toLocaleDateString(H.loc(),{day:"numeric",month:"long"}))} · <b>${dur}</b> ${T.stream} · <b>${fmt(int(S.toplam_mesaj))}</b> ${T.msg} · <b>${fmt(int(S.sohbetci_sayisi))}</b> ${T.ppl}`;
    const max=Math.max(1,int(top[0]&&top[0].sayi));
    document.getElementById("sy_chat_n").textContent="";
    document.getElementById("sy_chat").innerHTML=top.length?top.map((u,i)=>`<li style="--w:${Math.max(8,Math.min(100,Math.round(int(u.sayi)/max*100)))}%"><i></i><span class="k">${i===0?"👑":i+1}</span><span class="u">${esc(who(u))}</span><span class="c">${fmt(int(u.sayi))}<span>${T.msg}</span></span></li>`).join("")
      :`<li><span></span><span class="none">${T.nochat}</span></li>`;
    const box=(h,body,small="")=>`<div class="box"><h3><span>${h}</span>${small?`<small>${small}</small>`:""}</h3>${body}</div>`;
    const side=[];
    const subs=[...list(S.abonelik_hediye_edenler).map(g=>`<li><b>${esc(who(g))}</b><span>🎁 ${int(g.sayi)} ${T.gift}</span></li>`),
                ...ab.map(a=>`<li><b>${esc(who(a))}</b><span>${int(a.ay)>1?`${int(a.ay)}. ${T.mo}`:T.nw}</span></li>`)];
    if(subs.length) side.push(box(T.subs,`<ol class="plain">${subs.slice(0,8).join("")}</ol>`));
    if(ki.length) side.push(box(T.kicks,`<ol class="plain">${ki.slice(0,6).map(k=>`<li><b>${esc(who(k))}</b><span>${fmt(int(k.sayi))}</span></li>`).join("")}</ol>`,`${T.tot} ${fmt(int(S.kicks_toplam))}`));
    const don=[...list(S.bynogame).map(b=>`<li><b>${esc(who(b))}</b><span>${fmt(H.num(b.tl))} ₺</span></li>`),...list(S.tiktok_hediye).map(b=>`<li><b>${esc(who(b))}</b><span>${fmt(int(b.sayi))} ${T.coins}</span></li>`)];
    if(don.length) side.push(box(T.don,`<ol class="plain">${don.slice(0,6).join("")}</ol>`));
    if(fl.length) side.push(box(T.fol,`<div class="chips2">${fl.slice(0,12).map(u=>`<span>${esc(u.slice(0,40))}</span>`).join("")}${fl.length>12?`<span>+${fl.length-12} ${T.more}</span>`:""}</div>`,`${fl.length} ${T.people}`));
    document.getElementById("sy_side").innerHTML=side.join("");
    H.durumNotu("yildizlar",sec.querySelector(".wrap"));
  }
  window.renderSY=function(){ try{ draw(); }catch(e){ sec.hidden=true; console.warn("yildizlar.js okunamadı",e); } };
  renderSY();
  document.addEventListener("dil",renderSY);
  if(!sec.hidden) new IntersectionObserver((es,o)=>es.forEach(e=>{ if(e.isIntersecting){ sec.classList.add("in"); o.disconnect(); } }),{threshold:.25}).observe(sec);
})();
