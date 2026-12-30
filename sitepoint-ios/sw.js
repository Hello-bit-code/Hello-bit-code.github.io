const version='sitepoint-ios-1.4.4-r1'
const files=['index.html','icon.png','manifest.webmanifest','pdfdata.js'].map(f=>new URL(f,self.registration.scope).href)
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(version)
 await cache.addAll(files.map(f=>new Request(f,{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('sitepoint-ios-')&&k!==version)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const r=event.request,u=new URL(r.url)
 if(r.method!=='GET'||!u.href.startsWith(self.registration.scope))return
 u.search='';u.hash=''
 const target=u.href===self.registration.scope?files[0]:u.href
 if(!files.includes(target))return
 event.respondWith(caches.open(version).then(async cache=>(await cache.match(target))||fetch(r)))
})
