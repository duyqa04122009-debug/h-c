// Ưu tiên lấy bản mới từ mạng, mất mạng thì dùng bản đã lưu
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(caches.open('tu-de').then(async c=>{
    try{const r=await fetch(e.request,{cache:'no-cache'});if(r.ok)c.put(e.request,r.clone());return r}
    catch(err){return (await c.match(e.request,{ignoreSearch:true}))||Response.error()}
  }));
});
