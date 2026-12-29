const CACHE='webnovel-static-1.1.0';
const STATIC=['./','./index.html','./style.css','./app.mjs','./vault.mjs','./story.mjs','./logic.mjs','./model.mjs','./workbench.mjs','./onboarding.mjs','./home.mjs','./formats.mjs','./skills.json','./icon.svg','./manifest.webmanifest'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(STATIC))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k))))));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==self.location.origin||!STATIC.some(p=>new URL(p,self.registration.scope).href===u.href))return;e.respondWith(caches.match(e.request).then(c=>c||fetch(e.request)));});

