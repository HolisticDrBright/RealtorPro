const key='vb-tour-v1'
const allowed=['./','./index.html','./tour.js','./tour.webmanifest','../field.css','../images/favicon.svg','../images/apple-touch-icon.png'].map(s=>new URL(s,self.location).href)
self.addEventListener('install',e=>e.waitUntil(caches.open(key).then(c=>c.addAll(allowed))))
self.addEventListener('fetch',e=>{if(e.request.method==='GET'&&allowed.includes(e.request.url))e.respondWith(fetch(e.request).catch(()=>caches.open(key).then(c=>c.match(e.request))))})