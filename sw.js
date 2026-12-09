/* Ekatra offline shell. Put this file next to index.html on the web server.
   - The page itself: network first, so updates arrive at once; the saved copy is used only when offline or the network is slow (4 s).
   - Libraries and fonts from the CDN: saved after the first visit and served from the device.
   - Supabase data and logins are never cached. */
const V='ekatra-shell-v12';
const CDN=/^https:\/\/(cdn\.jsdelivr\.net|unpkg\.com|cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)\//;
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(['./'])).catch(()=>{}));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('ekatra-shell-')&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=r.url;
 if(/supabase\.co/.test(u))return;
 if(r.mode==='navigate'||(new URL(u).origin===location.origin&&/\/(index\.html)?(\?.*)?$/.test(new URL(u).pathname))){
  e.respondWith((async()=>{const c=await caches.open(V);
   const net=fetch(r).then(res=>{if(res.ok)c.put('./',res.clone());return res});
   const slow=new Promise(ok=>setTimeout(ok,4000)).then(()=>c.match('./'));
   try{const res=await Promise.race([net,slow]);if(res)return res;return await net}catch{return(await c.match('./'))||Response.error()}})());return}
 if(CDN.test(u)){e.respondWith(caches.open(V).then(async c=>{const hit=await c.match(r);if(hit)return hit;const res=await fetch(r);if(res.ok||res.type==='opaque')c.put(r,res.clone());return res}))}
});
