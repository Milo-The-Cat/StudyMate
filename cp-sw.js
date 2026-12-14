/* StudyMate Control Panel service worker v3: only here so the browser offers "Install app".
   It never answers or caches any request, so the page always comes straight from the network. */
self.addEventListener('install',function(){self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil((self.caches?caches.keys().then(function(ks){return Promise.all(ks.map(function(k){return caches.delete(k)}))}):Promise.resolve()).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(){});
