/* page aur data: pehle net, na mile to phone ka. photo, jhande: pehle phone ka */
const C='mr-5',CORE=['./','index.html','core.js','lang.js','hi.json','snap.json','manifest.webmanifest','icon/192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||(u.origin!==location.origin&&!/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)))return;
 const keep=r=>{if(r.ok||r.type==='opaque'){const c=r.clone();caches.open(C).then(x=>x.put(u.origin===location.origin?u.origin+u.pathname:e.request,c))}return r},old=()=>caches.match(e.request,{ignoreSearch:true});
 e.respondWith(/\.(jpg|svg|png|woff2)$/.test(u.pathname)||u.origin!==location.origin?old().then(r=>r||fetch(e.request).then(keep)):fetch(e.request.url,{cache:'no-store'}).then(keep).catch(()=>old().then(r=>r||Response.error())))});
