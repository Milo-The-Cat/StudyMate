/* StudyMate service worker: offline app shell */
var CACHE='syllabus-v2';
var SHELL=['./','index.html','manifest.webmanifest','icon-192.png?v=2','icon-512.png?v=2'];
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){return Promise.all(SHELL.map(function(u){return c.add(u).catch(function(){})}))}).then(function(){return self.skipWaiting()}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==CACHE}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}));
});
self.addEventListener('fetch',function(e){
  var r=e.request;
  if(r.method!=='GET')return;
  var u=new URL(r.url);
  if(u.origin===location.origin){
    /* network first, fall back to the saved copy when offline */
    e.respondWith(fetch(r).then(function(res){
      if(res&&res.ok){var cp=res.clone();caches.open(CACHE).then(function(c){c.put(r,cp)})}
      return res;
    }).catch(function(){return caches.match(r).then(function(m){return m||caches.match('index.html')})}));
  }else if(u.hostname==='cdn.jsdelivr.net'){
    /* library script: saved after first load */
    e.respondWith(caches.match(r).then(function(m){return m||fetch(r).then(function(res){
      if(res&&res.ok){var cp=res.clone();caches.open(CACHE).then(function(c){c.put(r,cp)})}
      return res;
    })}));
  }
});
self.addEventListener('notificationclick',function(e){
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(cs){
    for(var i=0;i<cs.length;i++){if('focus' in cs[i])return cs[i].focus()}
    return self.clients.openWindow('./');
  }));
});
self.addEventListener('push',function(e){
  var d={};try{d=e.data?e.data.json():{}}catch(x){}
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(cs){
    var seen=cs.some(function(c){return c.visibilityState==='visible'&&c.focused});
    var o={body:d.body||'Time to study',icon:'icon-192.png?v=2',badge:'icon-192.png?v=2',tag:d.tag||'daily-reminder',data:{url:d.url||'./'}};
    if(d.chat&&seen){o.silent=true}else{o.renotify=true;o.vibrate=[200,100,200];if(!d.chat)o.requireInteraction=true}
    return self.registration.showNotification(d.title||'StudyMate',o);
  }));
});
