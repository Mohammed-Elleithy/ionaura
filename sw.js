/* Ionaura service worker: keeps the site's versioned files (…?v=…) on this device so a reload does not download them again.
   Pages and all data (Supabase) always come from the network. A new deploy changes the ?v= numbers, so new files are fetched. */
const C='ion-assets-1';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==C)await caches.delete(k);await self.clients.claim();})()));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;let u;try{u=new URL(r.url);}catch(x){return;}
 if(u.origin!==self.location.origin||!u.searchParams.has('v'))return;
 e.respondWith((async()=>{try{const c=await caches.open(C);const hit=await c.match(r);if(hit)return hit;const res=await fetch(r);
   if(res.ok){const cp=res.clone();c.put(r,cp).then(async()=>{for(const k of await c.keys()){const ku=new URL(k.url);if(ku.pathname===u.pathname&&ku.search!==u.search)c.delete(k);}}).catch(()=>{});}
   return res;}catch(x){return fetch(r);}})());});
