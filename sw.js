/* Ionaura service worker.
   1. Versioned files (…?v=…) are kept on this device, so a reload does not download them again.
   2. The app page and every file it needs are kept as one matching set, so Ionaura opens without internet.
   Data (Supabase) is never stored here. The page itself always comes from the network when there is one. */
const C='ion-assets-1',P='ion-page-1',F='ion-fonts-1',PAGE='/index.html';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(![C,P,F].includes(k))await caches.delete(k);await self.clients.claim();})()));
let busy=null;
const keep=async()=>{const res=await fetch(PAGE,{cache:'no-cache'});if(!res.ok)return;const html=await res.clone().text();
 const want=[...html.matchAll(/(?:src|href)="(?!https?:|\/\/)([^"]+\?v=\d+)"/g)].map(m=>new URL(m[1],self.location.origin+'/').href);if(want.length<20)return;
 const base=want.length,ver=want[0].slice(want[0].indexOf('?v=')),ex=(html.match(/name="offline-files" content="([^"]+)"/)||[])[1];if(ex)for(const f of ex.split(' '))want.push(new URL(f+ver,self.location.origin+'/').href);
 const c=await caches.open(C);
 for(const u of want){if(await c.match(u))continue;const r=await fetch(u);if(!r.ok){if(want.indexOf(u)>=base)continue;return;}await c.put(u,r);}
 await(await caches.open(P)).put(PAGE,res);
 const W=new Set(want);for(const k of await c.keys())if(!W.has(k.url))await c.delete(k);};
self.addEventListener('message',e=>{if(e.data==='keep'){busy=busy||keep().catch(()=>{}).finally(()=>{busy=null;});e.waitUntil(busy);}});
const slow=(p,ms)=>new Promise((ok,no)=>{const t=setTimeout(()=>no(new Error('slow')),ms);p.then(v=>{clearTimeout(t);ok(v);},x=>{clearTimeout(t);no(x);});});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;let u;try{u=new URL(r.url);}catch(x){return;}
 if(r.mode==='navigate'&&u.origin===self.location.origin&&(u.pathname==='/'||u.pathname===PAGE)){
  e.respondWith((async()=>{const net=fetch(r);const old=await(await caches.open(P)).match(PAGE);if(!old)return net;try{return await slow(net,6000);}catch(x){net.catch(()=>{});return old;}})());return;}
 if(u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com'){
  e.respondWith((async()=>{const c=await caches.open(F);const hit=await c.match(r.url);if(hit)return hit;const res=await fetch(r);if(res.ok||res.type==='opaque')c.put(r.url,res.clone()).catch(()=>{});return res;})());return;}
 if(u.origin!==self.location.origin||!u.searchParams.has('v')||u.pathname.startsWith('/demo/'))return;
 e.respondWith((async()=>{let c=null;try{c=await caches.open(C);const hit=await c.match(r);if(hit)return hit;}catch(x){}
  const res=await fetch(r);if(c&&res.ok)c.put(r,res.clone()).catch(()=>{});return res;})());});
