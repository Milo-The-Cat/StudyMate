/* StudyMate Control Panel service worker v2: lets the browser offer "Install app". Always loads the page fresh (no old copy), no offline caching. */
self.addEventListener('install',function(){self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim())});
self.addEventListener('fetch',function(e){if(e.request.mode==='navigate')e.respondWith(fetch(e.request.url,{cache:'no-store'}).catch(function(){return fetch(e.request)}))});
