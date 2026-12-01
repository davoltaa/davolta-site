// "Bildirim al" butonu: Davolta yayına girince tarayıcı bildirimi (Web Push).
// Giriş gerekmez. Abonelik Worker'da (KV) tutulur; bildirimi sw.js gösterir.
(function(){
  const API="https://davolta-giris.davolta.workers.dev";
  const KEY="BCgfsEFkCl0oE9q80Z3FKKIA7N8v9PXRG_ePM3JaYA21VSVM2CwNyaS8uBy61qa4Pm5tKHpJuAoOhcTS-9K3SCM";
  const row=document.querySelector("#canli .side .row"); if(!row) return;
  const T={tr:{on:"🔔 Bildirim al",off:"🔕 Bildirimi kapat",wait:"…",okmsg:"Bildirimler açık. Yayın başlayınca haber vereceğiz.",offmsg:"Bildirimler kapatıldı.",quiet:"İzin penceresi kapandı. Adres çubuğundaki 🔔 zil simgesine tıklayıp İzin ver de, sonra tekrar bas.",denied:"Tarayıcı bildirim iznini engellemiş. Adres çubuğundaki kilit simgesinden izin verebilirsin.",ios:"iPhone/iPad'de: önce Paylaş → Ana Ekrana Ekle, sonra siteyi ana ekrandan açıp buraya bas.",nosup:"Bu tarayıcı bildirimleri desteklemiyor.",err:"Olmadı, tekrar dene."},
           en:{on:"🔔 Get notified",off:"🔕 Turn off alerts",wait:"…",okmsg:"Notifications on. We'll ping you when the stream starts.",offmsg:"Notifications turned off.",quiet:"The permission prompt closed. Click the 🔔 bell in the address bar, choose Allow, then tap again.",denied:"Your browser blocked notifications. Allow them from the lock icon in the address bar.",ios:"On iPhone/iPad: Share → Add to Home Screen first, then open the site from there and tap this.",nosup:"This browser doesn't support notifications.",err:"Didn't work, try again."}};
  const t=()=>T[document.documentElement.lang==="en"?"en":"tr"];
  const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
  const standalone=window.matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
  const sup="serviceWorker" in navigator&&"PushManager" in window&&"Notification" in window;
  const btn=document.createElement("button"); btn.type="button"; btn.className="btn ghost"; btn.id="bildirimBtn";
  const note=document.createElement("div"); note.className="bd-note"; note.setAttribute("aria-live","polite");
  row.appendChild(btn); row.insertAdjacentElement("afterend",note);
  const st=document.createElement("style");
  st.textContent=".bd-note{flex-basis:100%;font-size:12.5px;color:var(--muted);margin-top:-4px}.bd-note:empty{display:none}#bildirimBtn.on{border-color:rgba(54,229,211,.5);color:var(--accent2)}";
  document.head.appendChild(st);
  let on=false, msg="";
  const b64=s=>{const p="=".repeat((4-s.length%4)%4),r=atob((s+p).replace(/-/g,"+").replace(/_/g,"/"));return Uint8Array.from(r,c=>c.charCodeAt(0));};
  const post=(p,sub)=>fetch(API+p,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({sub})});
  function render(){ const x=t(); btn.textContent=on?x.off:x.on; btn.classList.toggle("on",on);
    note.textContent=msg||(ios&&!standalone?x.ios:(!sup?x.nosup:"")); }
  async function reg(){ return (await navigator.serviceWorker.getRegistration("/"))||navigator.serviceWorker.register("/sw.js",{scope:"/"}); }
  async function init(){
    if(!sup) return render();
    try{ const r=await navigator.serviceWorker.getRegistration("/"); const s=r&&await r.pushManager.getSubscription(); on=!!s;
      if(s) post("/bildirim/abone",s).catch(()=>{}); // aboneliği tazele
    }catch(e){}
    render();
  }
  btn.onclick=async()=>{
    const x=t();
    if(ios&&!standalone){ msg=x.ios; return render(); }
    if(!sup){ msg=x.nosup; return render(); }
    btn.disabled=true; btn.textContent=x.wait;
    try{
      const r=await reg(); await navigator.serviceWorker.ready;
      if(on){ const s=await r.pushManager.getSubscription(); if(s){ await post("/bildirim/iptal",s).catch(()=>{}); await s.unsubscribe(); } on=false; msg=x.offmsg; }
      else{
        const perm=await Notification.requestPermission();
        if(perm==="default"){ msg=x.quiet; }
        else if(perm!=="granted"){ msg=x.denied; }
        else{ const s=await r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64(KEY)});
          const res=await post("/bildirim/abone",s); if(!res.ok) throw 0;
          on=true; msg=x.okmsg; post("/bildirim/dene",s).catch(()=>{}); }
      }
    }catch(e){ msg=x.err; }
    btn.disabled=false; render();
  };
  document.querySelectorAll(".lang button").forEach(b=>b.addEventListener("click",()=>{ msg=""; setTimeout(render,0); }));
  init();
})();
