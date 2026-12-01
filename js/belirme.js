(function(){
  if(matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.documentElement.classList.add("js");
  const groups=[".hero .wrap > div:first-child > *",".hero .photo","section .head",".plats > *",".grid4 > *",".grid2 > *",".livebox > *",".podium > *",".comm > *",".offer > *",".proof > div",".contact .wrap > *",".clipcols h3",".note"];
  groups.forEach(sel=>{ const els=[...document.querySelectorAll(sel)]; els.forEach((e,i)=>{ e.classList.add("rv"); e.style.setProperty("--d",(Math.min(i,7)*0.08)+"s"); }); });
  const io=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target);} }),{threshold:.15,rootMargin:"0px 0px -40px 0px"});
  document.querySelectorAll(".rv, .ayin").forEach(e=>io.observe(e));
})();
