/* Grid to Glory offline cache (2.46.0).
   The game page: network first (so an online start always gets the newest build), the saved copy when offline
   or when the network is slow. Fonts: the saved copy first. art3-*.js (pictures of the manager screens): the saved copy
   first (src/p3a194.js p3Keep saves it; the address carries the version), offline any saved version. version.json: never cached (the update check). */
var CACHE = 'gtg-page-v1', FONTS = 'gtg-fonts-v1', ART = 'gtg-art-v1', WAIT = 4000;
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.add(new Request('./', { cache: 'reload' })); }).catch(function () { }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== CACHE && k !== FONTS && k !== ART; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
function page(req) {
  return caches.open(CACHE).then(function (c) {
    var net = fetch(req).then(function (r) { if (r && r.ok) c.put('./', r.clone()); return r; });
    var slow = new Promise(function (res) { setTimeout(res, WAIT); }).then(function () { return c.match('./'); });
    return Promise.race([net.catch(function () { return null; }), slow]).then(function (r) {
      return r || net.catch(function () { return null; }).then(function (r2) { return r2 || c.match('./'); }).then(function (r3) { return r3 || Response.error(); });
    });
  });
}
self.addEventListener('fetch', function (e) {
  var req = e.request; if (req.method !== 'GET') return;
  var u = new URL(req.url);
  if (u.origin === location.origin) {
    if (/version\.json$/.test(u.pathname)) return;
    if (/\/art3-[a-z]+\.js$/.test(u.pathname)) {
      e.respondWith(caches.open(ART).then(function (c) { return c.match(u.href).then(function (hit) {
        return hit || fetch(req).catch(function () { return c.match(u.href, { ignoreSearch: true }).then(function (old) { return old || Response.error(); }); });
      }); }));
      return;
    }
    if (req.mode === 'navigate' || /\/(index\.html)?$/.test(u.pathname)) e.respondWith(page(req));
    return;
  }
  if (/(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {
    e.respondWith(caches.open(FONTS).then(function (c) { return c.match(req).then(function (hit) {
      return hit || fetch(req).then(function (r) { if (r && (r.ok || r.type === 'opaque')) c.put(req, r.clone()); return r; });
    }); }));
  }
});
