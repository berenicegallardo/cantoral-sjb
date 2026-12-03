const V="cantoral-6d56a75ba9";
const SHELL=["./", "Carlito-Bold.ttf", "Carlito-Italic.ttf", "Carlito-Regular.ttf", "apple-touch-icon.png", "data.enc", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "index.html", "jspdf.umd.min.js", "manifest.webmanifest"];
const FRESH=["data.enc","index.html","./","version.json"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()));});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener("fetch",e=>{
  const r=e.request; if(r.method!=="GET") return;
  const u=new URL(r.url);
  if(u.origin===location.origin){
    const p=u.pathname.split("/").pop()||"./";
    if(r.mode==="navigate"||FRESH.includes(p)){
      e.respondWith(fetch(r.url,{cache:"no-cache",credentials:"same-origin"}).then(res=>{const c=res.clone();caches.open(V).then(ca=>ca.put(r,c));return res;}).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match("./"))));
      return;
    }
    e.respondWith(caches.match(r,{ignoreSearch:true}).then(m=>m||fetch(r)));
    return;
  }
  if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
    e.respondWith(caches.open(V+"-f").then(ca=>ca.match(r).then(m=>m||fetch(r).then(res=>{ca.put(r,res.clone());return res;}))));
  }
});
