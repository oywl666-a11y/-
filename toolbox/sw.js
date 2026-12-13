const base = self.registration.scope;
const prefix = 'board-toolbox:' + base + ':';
const name = prefix + '267a4a64b2ed3dac';
const page = base + 'index.html';
self.addEventListener('install', event => event.waitUntil((async()=>{
  const response = await fetch(page,{cache:'reload'});
  if (!response.ok || !(await response.clone().text()).includes('单板工具箱')) throw Error('Invalid toolbox');
  await (await caches.open(name)).put(page,response);
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  await Promise.all((await caches.keys()).filter(k=>k.startsWith(prefix)&&k!==name).map(k=>caches.delete(k)));
  await self.clients.claim();
})()));
self.addEventListener('fetch', event=>{
  const req = event.request;
  const url = new URL(req.url);
  url.search = url.hash = '';
  if(req.method !== 'GET' || req.mode !== 'navigate' || ![base,page].includes(url.href)) return;
  event.respondWith((async()=>{
    const saved = await caches.match(page,{cacheName:name});
    if (!saved) return fetch(req);
    if (!self.navigator.onLine) return saved;
    try {
      const fresh = await fetch(req,{cache:'no-cache',signal:AbortSignal.timeout(3500)});
      return fresh.ok ? fresh : saved;
    } catch { return saved; }
  })());
});