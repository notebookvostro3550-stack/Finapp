/* Finapp · service worker: abre offline e traz versão nova quando há internet */
const V='finapp-v5',SHELL=['./','index.html','manifest.json','icons/atual-192.png','icons/atual-512.png','icons/atual-maskable-512.png','icons/atual-apple-180.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>Promise.all(SHELL.map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);if(u.origin!==location.origin)return; // Google, fontes etc. passam direto
  // pagina principal (abrir o app ou baixar o HTML): sempre a versao mais nova da internet; guarda copia para uso offline
  const pagina=r.mode==='navigate'||u.pathname.endsWith('/')||u.pathname.endsWith('.html');
  if(pagina){
    e.respondWith(fetch(u.origin+u.pathname+u.search,{cache:'no-store'}).then(res=>{if(res.ok){const a=res.clone(),b=res.clone();caches.open(V).then(c=>{c.put('index.html',a);c.put('./',b)})}return res}).catch(()=>caches.match('index.html').then(m=>m||caches.match('./'))));
    return}
  // icones, manifesto etc.: usa a copia guardada e atualiza em segundo plano
  e.respondWith(caches.match(r).then(m=>{const net=fetch(r,{cache:'no-cache'}).then(res=>{if(res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res});return m||net}))
});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{for(const c of l){if('focus' in c)return c.focus()}return self.clients.openWindow('./')}))});
