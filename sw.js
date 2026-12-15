// Scope the cache to this installation, even on a shared project host.
const prefix='dr97:'+self.registration.scope+':',version=prefix+'b0f1d696efc0ea11';
const pages=['index.html','dox.html','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(version).then(cache=>cache.addAll(pages.map(p=>new Request(new URL(p,self.registration.scope),{cache:'reload'})))))
});
self.addEventListener('activate',event=>{
 event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==version).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))
});
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return;
 const url=new URL(event.request.url);url.hash='';url.search='';
 const path=url.href===self.registration.scope?'index.html':pages.find(p=>new URL(p,self.registration.scope).href===url.href);
 if(!path)return;
 event.respondWith(caches.open(version).then(cache=>cache.match(new URL(path,self.registration.scope).href)).then(hit=>hit||fetch(event.request)))
})
