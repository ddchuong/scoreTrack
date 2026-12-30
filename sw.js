// Bump on every deploy (deploy.ps1 does this) so old caches are purged.
const CACHE_NAME='scoretrack-v202612301810';
const APP_SHELL=['./','./index.html','./holiday-themes.js','./manifest.json','./icon-192.png','./apple-touch-icon.png'];
const LIB_CACHE='scoretrack-lib-1';
const LIB_URL='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.121.0/dist/umd/supabase.js';

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE_NAME).then(c=>Promise.all(APP_SHELL.map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>{})))));
  self.skipWaiting();
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('scoretrack-v')&&k!==CACHE_NAME).map(k=>caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const url=new URL(e.request.url);
  if(e.request.url===LIB_URL){
    e.respondWith((async()=>{const c=await caches.open(LIB_CACHE),hit=await c.match(LIB_URL);if(hit)return hit;
      const res=await fetch(e.request);if(res&&res.status===200)e.waitUntil(c.put(LIB_URL,res.clone()));return res})());
    return;
  }
  if(url.origin!==self.location.origin||/\/sw\.js$/.test(url.pathname))return;
  // Stale-while-revalidate
  e.respondWith((async()=>{
    const cache=await caches.open(CACHE_NAME),cached=await cache.match(e.request,{ignoreSearch:true});
    const netP=fetch(e.request).then(r=>{if(r&&r.status===200)cache.put(e.request,r.clone());return r}).catch(()=>null);
    if(cached){e.waitUntil(netP);return cached}
    const net=await netP;if(net)return net;
    if(e.request.mode==='navigate')return (await cache.match('./index.html'))||Response.error();
    return Response.error();
  })());
});
