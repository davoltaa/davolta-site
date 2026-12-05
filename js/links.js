// Linkler sayfası: TR/EN + engellemesiz yazı tipi
document.querySelectorAll("link[data-font]").forEach(l=>{ const on=()=>{ l.media="all"; }; if(l.sheet) on(); else l.addEventListener("load",on); });
const EN={sub:"Gaming streamer · content creator",live:"Live every day at <span data-saat>21:00</span> (TRT) on Kick",kick:"Live streams · kick.com/davoltaa",yt:"Shorts and videos · @davoltaa",site_t:"Our site",site:"Camp, games, rankings · davoltamedia.com",dc:"Community server",don:"Donate",don_s:"Support the stream · Bynogame",biz:"Business"};
const els=[...document.querySelectorAll("[data-i18n]")];els.forEach(e=>e.dataset.tr=e.innerHTML);
function setLang(l){document.documentElement.lang=l;els.forEach(e=>e.innerHTML=(l==="en"&&EN[e.dataset.i18n])?EN[e.dataset.i18n]:e.dataset.tr);
document.querySelectorAll(".lang button").forEach(b=>{b.classList.toggle("on",b.dataset.lang===l);b.setAttribute("aria-pressed",b.dataset.lang===l);});try{localStorage.setItem("lang",l)}catch(e){}document.dispatchEvent(new CustomEvent("dil",{detail:l}));}
document.querySelectorAll(".lang button").forEach(b=>b.addEventListener("click",()=>setLang(b.dataset.lang)));
let s=null;try{s=localStorage.getItem("lang")}catch(e){}
setLang(s||((navigator.language||"tr").toLowerCase().startsWith("tr")?"tr":"en"));
