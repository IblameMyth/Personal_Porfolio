// always fetch from the network, so new uploads show up straight away; offline shows a short notice
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('fetch',e=>{if(e.request.mode==='navigate')e.respondWith(fetch(e.request).catch(()=>new Response('You are offline. Connect to the internet to play music.',{headers:{'Content-Type':'text/plain'}})))});
