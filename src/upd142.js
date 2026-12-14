'use strict';
/* ===== 2.46.0: play offline, hear about updates, a shorter What's new =====
   - sw.js (repo root, beside index.html) keeps a copy of the game: an online start loads the newest build, an offline one the saved copy.
   - The page asks version.json (written by build.sh, never cached) on start, when it comes back to the front (at most every
     UPD.gap minutes) and every UPD.every minutes. A newer version shows a bar: Update saves, takes the new page and reloads;
     Later hides it until the next start. A race in progress is kept: the page saves it on reload (fnl13 pagehide).
   - What's new: the newest UPD.open versions, the older ones folded, Close at the top and the bottom. */
var UPD = { v: 1, off: false, gap: 10, every: 30, open: 3, url: 'version.json', seen: null, later: null, last: 0 };
function updNewer(a, b) {   /* is version a newer than b */
  var x = String(a || '').split('.').map(Number), y = String(b || '').split('.').map(Number);
  for (var i = 0; i < 3; i++) { var p = x[i] || 0, q = y[i] || 0; if (p !== q) return p > q; }
  return false;
}
function updWeb() { return typeof location !== 'undefined' && /^https?:$/.test(location.protocol); }
function updBar(ver) {
  var b = document.getElementById('updbar');
  if (!ver) { if (b) b.remove(); return; }
  if (!b) { b = document.createElement('div'); b.id = 'updbar'; b.className = 'updbar'; document.body.appendChild(b); }
  b.innerHTML = '<div class="updtx"><b>Update ready: v' + esc(ver) + '</b><span>You are on v' + esc(APEX.ver) + '. Your game is saved before it reloads.</span></div>' +
    '<button class="btn pri" data-upd="go">Update</button><button class="btn" data-upd="later">Later</button>';
}
function updCheck(force) {
  if (UPD.off || !updWeb() || typeof fetch !== 'function') return Promise.resolve(null);
  var now = Date.now(); if (!force && now - UPD.last < UPD.gap * 60000) return Promise.resolve(null); UPD.last = now;
  return fetch(UPD.url + '?t=' + now, { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
    var v = j && j.ver; if (!v || !updNewer(v, APEX.ver)) return null;
    UPD.seen = v; if (UPD.later !== v) updBar(v); return v;
  }).catch(function () { return null; });
}
function updGo() {
  try { if (typeof save === 'function' && S && S.drivers) save(); } catch (e) { }
  try { if (typeof storeFlush === 'function') storeFlush(); } catch (e) { }
  var b = document.getElementById('updbar'); if (b) b.innerHTML = '<div class="updtx"><b>Updating…</b></div>';
  var fresh = (typeof caches !== 'undefined' ? caches.open('gtg-page-v1').then(function (c) { return c.add(new Request('./', { cache: 'reload' })); }) : Promise.resolve()).catch(function () { });
  var done = false, go = function () { if (done) return; done = true; location.reload(); };
  fresh.then(function () { setTimeout(go, 300); }); setTimeout(go, 8000);
}
if (typeof document !== 'undefined') {
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest && e.target.closest('[data-upd]'); if (!t) return;
    if (t.getAttribute('data-upd') === 'go') updGo(); else { UPD.later = UPD.seen; updBar(null); }
  });
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') updCheck(false); });
  if (updWeb()) {
    if (typeof navigator !== 'undefined' && navigator.serviceWorker) window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () { }); });
    setTimeout(function () { updCheck(true); }, 4000);
    setInterval(function () { updCheck(true); }, UPD.every * 60000);
  }
}
/* What's new: the newest few open, the rest folded; Close at the top and the bottom */
chlogHTML = function () {
  var row = function (c) {
    return '<div><div class="row sp"><b>v' + c.v + '</b><span class="mono dim">' + c.d + ' · ' + (c.date || APEX.date) + '</span></div><ul style="margin:6px 0 0;padding-left:18px">' + c.l.map(function (x) { return '<li class="dim" style="font-size:13px;margin:3px 0">' + esc(x) + '</li>'; }).join('') + '</ul></div>';
  };
  var top = CHANGELOG.slice(0, UPD.open), rest = CHANGELOG.slice(UPD.open);
  return '<div class="stack"><div class="chhead"><h3>What\'s new</h3><button class="chx" data-act="mclose" aria-label="Close">✕</button></div>' + top.map(row).join('') +
    (rest.length ? '<details class="chold"><summary>Older versions (' + rest.length + ')</summary><div class="stack" style="margin-top:10px">' + rest.map(row).join('') + '</div></details>' : '') +
    '<button class="btn" data-act="mclose">Close</button></div>';
};
if (typeof A !== 'undefined') A['chlog'] = function () { showModal(chlogHTML()); };
