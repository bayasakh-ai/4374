const version='jim4374-__HASH__'
const files=['./','./index.html','./manifest.webmanifest','./192.png','./512.png','./icon.svg']
self.addEventListener('install',e=>e.waitUntil(caches.open(version).then(c=>c.addAll(files))))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('jim4374-')&&k!==version).map(k=>caches.delete(k))))))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!files.some(f=>new URL(f,self.location.href).href===e.request.url))return
 e.respondWith(caches.open(version).then(c=>c.match(e.request)).then(r=>r||fetch(e.request)))
})
