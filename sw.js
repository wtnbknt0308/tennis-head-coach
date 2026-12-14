const CACHE = 'sakusen-v18';
const ASSETS = ['./','./index.html','./manifest.json','./icon-180.png','./icon-512.png'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ASSETS); }).then(function(){return self.skipWaiting();})); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (keys) { return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function(){return self.clients.claim();})); });
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  var url = decodeURIComponent(e.request.url);
  // 部活予定表は常に最新版を取りに行き、オフライン時だけ保存済みの版を使う
  if (url.indexOf('部活予定表') !== -1) {
    e.respondWith(fetch(e.request).then(function (res) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, copy); }); return res; }).catch(function () { return caches.match(e.request); }));
    return;
  }
  e.respondWith(caches.match(e.request).then(function (cached) { return cached || fetch(e.request).then(function (res) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, copy); }); return res; }).catch(function () { return caches.match('./index.html'); }); }));
});
