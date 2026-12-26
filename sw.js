// Keeps the game on the phone so it opens fast, and quietly fetches a new version when there is one.
const C='bons-and-bogs-1';
let fresh=false;
const same=(a,b)=>{const k=r=>r&&(r.headers.get('etag')||r.headers.get('last-modified'));return k(a)&&k(a)===k(b)};
self.addEventListener('install',()=>self.skipWaiting());
// a new keeper throws the old page away, so a bad one can never get stuck on the phone
self.addEventListener('activate',e=>e.waitUntil((async()=>{const c=await caches.open(C);await c.delete(new URL('./',self.registration.scope).href);await self.clients.claim()})()));
self.addEventListener('message',e=>{if(e.data=='new?'&&fresh)e.source.postMessage('new')});
self.addEventListener('fetch',e=>{
  const q=e.request;if(q.method!=='GET')return;
  const u=new URL(q.url),mine=u.origin===location.origin,page=q.mode==='navigate';
  if(!mine&&!/(^|\.)(cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)$/.test(u.hostname))return;
  const back=page&&/old\.html$/.test(u.pathname),key=page?new URL(back?'old.html':'./',self.registration.scope).href:q;
  e.respondWith((async()=>{
    const c=await caches.open(C),old=await c.match(key);
    if(page)fresh=false;
    if(old&&!mine)return old;
    const get=(async()=>{
      const r=await(mine?fetch(page?key:q,{cache:'no-cache'}):fetch(q));
      if((r.ok||r.type==='opaque')&&!(old&&same(old,r))){
        await c.put(key,r.clone());
        if(old&&page)fresh=!back;if(fresh&&page)for(const w of await self.clients.matchAll())w.postMessage('new');
      }
      return r;
    })();
    if(!old)return get;
    e.waitUntil(get.catch(()=>{}));
    return old;
  })());
});
