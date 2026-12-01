// Son yayının yıldızları: veri yildizlar.js (kick-oyun yayın bitince yazar ve GitHub'a yollar)
window.renderSY=function(){ const sec=document.getElementById("yildizlar"); try{ renderSY0(); }catch(e){ sec.hidden=true; console.warn("yildizlar.js okunamadı",e); } };
function renderSY0(){
  const S=window.SON_YAYIN, sec=document.getElementById("yildizlar");
  if(!S||typeof S!=="object"||!S.basladi){ sec.hidden=true; return; }
  ["aboneler","kicks","yeni_takipciler","en_cok_yazanlar","abonelik_hediye_edenler","bynogame","tiktok_hediye"].forEach(k=>{ if(!Array.isArray(S[k])) S[k]=[]; });
  if(!(S.toplam_mesaj||S.aboneler.length||S.kicks.length||S.yeni_takipciler.length)){ sec.hidden=true; return; }
  sec.hidden=false;
  const en=document.documentElement.lang==="en", loc=en?"en-GB":"tr-TR";
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const f=n=>Number(n||0).toLocaleString(loc);
  const T=en?{msg:"messages",ppl:"chatters",h:"h",m:"min",stream:"stream",subs:"Subscribers",gift:"gifted",nw:"new",mo:"month",kicks:"KICKs",tot:"total",don:"Donations",coins:"coins",fol:"New followers",more:"more",nochat:"No chat this time.",people:"people"}
               :{msg:"mesaj",ppl:"sohbetçi",h:"sa",m:"dk",stream:"yayın",subs:"Aboneler",gift:"hediye",nw:"yeni abone",mo:"ay",kicks:"KICKs",tot:"toplam",don:"Bağışlar",coins:"jeton",fol:"Yeni takipçiler",more:"kişi daha",nochat:"Bu yayında sohbet kaydı yok.",people:"kişi"};
  const d=new Date(S.basladi*1000), dm=S.sure_dk||0;
  const dur=dm>=60?`${Math.floor(dm/60)} ${T.h} ${dm%60} ${T.m}`:`${dm} ${T.m}`;
  document.getElementById("sy_meta").innerHTML=`${d.toLocaleDateString(loc,{day:"numeric",month:"long"})} · <b>${dur}</b> ${T.stream} · <b>${f(S.toplam_mesaj)}</b> ${T.msg} · <b>${f(S.sohbetci_sayisi)}</b> ${T.ppl}`;
  const top=S.en_cok_yazanlar||[], max=top[0]?top[0].sayi:1;
  document.getElementById("sy_chat_n").textContent="";
  document.getElementById("sy_chat").innerHTML=top.length?top.map((u,i)=>`<li style="--w:${Math.max(8,Math.round(u.sayi/max*100))}%"><i></i><span class="k">${i===0?"👑":i+1}</span><span class="u">${esc(u.kullanici)}</span><span class="c">${f(u.sayi)}<span>${T.msg}</span></span></li>`).join(""):`<li><span></span><span class="none">${T.nochat}</span></li>`;
  const box=(h,body,small="")=>`<div class="box"><h3><span>${h}</span>${small?`<small>${small}</small>`:""}</h3>${body}</div>`;
  const side=[];
  const subs=[...(S.abonelik_hediye_edenler||[]).map(g=>`<li><b>${esc(g.kullanici)}</b><span>🎁 ${g.sayi} ${T.gift}</span></li>`),
              ...(S.aboneler||[]).map(a=>`<li><b>${esc(a.kullanici)}</b><span>${a.ay>1?`${a.ay}. ${T.mo}`:T.nw}</span></li>`)];
  if(subs.length) side.push(box(T.subs,`<ol class="plain">${subs.slice(0,8).join("")}</ol>`));
  if((S.kicks||[]).length) side.push(box(T.kicks,`<ol class="plain">${S.kicks.slice(0,6).map(k=>`<li><b>${esc(k.kullanici)}</b><span>${f(k.sayi)}</span></li>`).join("")}</ol>`,`${T.tot} ${f(S.kicks_toplam)}`));
  const don=[...(S.bynogame||[]).map(b=>`<li><b>${esc(b.kullanici)}</b><span>${f(b.tl)} ₺</span></li>`),...(S.tiktok_hediye||[]).map(b=>`<li><b>${esc(b.kullanici)}</b><span>${f(b.sayi)} ${T.coins}</span></li>`)];
  if(don.length) side.push(box(T.don,`<ol class="plain">${don.slice(0,6).join("")}</ol>`));
  const fl=S.yeni_takipciler||[];
  if(fl.length) side.push(box(T.fol,`<div class="chips2">${fl.slice(0,12).map(u=>`<span>${esc(u)}</span>`).join("")}${fl.length>12?`<span>+${fl.length-12} ${T.more}</span>`:""}</div>`,`${fl.length} ${T.people}`));
  document.getElementById("sy_side").innerHTML=side.join("");
}
renderSY();
(function(){const s=document.getElementById("yildizlar"); if(!s.hidden) new IntersectionObserver((es,o)=>es.forEach(e=>{if(e.isIntersecting){s.classList.add("in");o.disconnect();}}),{threshold:.25}).observe(s);})();
