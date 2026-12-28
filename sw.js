const V="cantoral-dc3208104b", FONTS="cantoral-fuentes";
const SHELL=["./", "Carlito-Bold.ttf", "Carlito-Italic.ttf", "Carlito-Regular.ttf", "apple-touch-icon.png", "data.enc", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "index.html", "jspdf.umd.min.js", "manifest.webmanifest"];
const base=new URL("./",self.location).href;
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()));});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!==FONTS).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
const withTimeout=(p,ms)=>new Promise((ok,no)=>{const t=setTimeout(()=>no(new Error("tiempo")),ms);p.then(v=>{clearTimeout(t);ok(v);},x=>{clearTimeout(t);no(x);});});
const keyOf=u=>{const p=u.pathname.split("/").pop(); return (p===""||p==="index.html")?base:new URL(p,base).href;};
function refresh(key){ return fetch(key,{cache:"no-cache",credentials:"same-origin"}).then(res=>{ if(res.ok){ const c=res.clone(); caches.open(V).then(ca=>ca.put(key,c)); } return res; }); }
self.addEventListener("fetch",e=>{
  const r=e.request; if(r.method!=="GET") return;
  const u=new URL(r.url);
  if(u.origin===location.origin){
    const p=u.pathname.split("/").pop();
    if(p==="version.json"){ e.respondWith(withTimeout(fetch(r),8000).catch(()=>new Response("{}",{headers:{"Content-Type":"application/json"}}))); return; }
    const key=keyOf(u);
    if(p==="data.enc"&&u.searchParams.has("fresh")){ e.respondWith(withTimeout(refresh(key),10000).catch(()=>caches.match(key))); return; }
    /* lo guardado primero: la app abre aunque no haya internet; se actualiza por detrás */
    e.respondWith(caches.match(key).then(m=>{ const net=refresh(key).catch(()=>null);
      if(m){ e.waitUntil(net); return m; }
      return withTimeout(net,10000).then(x=>x||caches.match(base)).catch(()=>caches.match(base)); }));
    return;
  }
  if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
    e.respondWith(caches.open(FONTS).then(ca=>ca.match(r).then(m=>m||withTimeout(fetch(r),6000).then(res=>{ca.put(r,res.clone());return res;}))));
  }
});
