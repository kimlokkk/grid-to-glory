'use strict';
/* ===== 2.39.0 Named parts for every team. The AI keeps its one-project model (dev2); its packages now carry a part name
   from the same list the manager designs from (prt129 PRT.parts), so the news and your own team's reports speak one
   language in both careers. Only words: the rating, the gain and every random number are unchanged (the name comes from
   a hash of team, season, round and rating, never from rnd()).
   Big package: the biggest part of that rating (floor, suspension, gearbox, power unit). Rushed: the smallest. Else any
   part of that rating. ===== */
function apnPick(tid, s, r, k, big, rush) {
  if (typeof PRT === 'undefined') return null;
  var L = PRT.parts.filter(function (x) { return x[2] === k; }); if (!L.length) return null;
  L = L.slice().sort(function (a, b) { return a[3] - b[3]; });
  if (big) return L[L.length - 1][1].toLowerCase();
  if (rush) return L[0][1].toLowerCase();
  var u = typeof hash01 === 'function' ? hash01(tid * 131 + s * 17 + r * 7 + k.length, 23) : 0;
  return L[Math.min(L.length - 1, Math.floor(u * L.length))][1].toLowerCase();
}
(function () {
  /* the package log entry gets its part name */
  if (typeof devPackage === 'function') {
    var p0 = devPackage; devPackage = function (S, t, size, ranks, tops, log, opt) {
      var n = log ? log.length : 0, r = p0.apply(this, arguments);
      if (log && log.length > n) { var e = log[log.length - 1]; if (e && e.k && !e.pn) e.pn = apnPick(t.id, S.season, S.round, e.k, e.big, e.rush); }
      return r;
    };
  }
  /* rumours and upgrade news carry it too */
  if (typeof pushNews === 'function') {
    var n0 = pushNews; pushNews = function (S, o) {
      if (o && (o.k === 'upg' || o.k === 'upgf' || o.k === 'rumour') && !o.pn && o.p && o.t != null) o.pn = apnPick(o.t, S.season, S.round, o.p, o.big, o.rush);
      return n0.apply(this, arguments);
    };
  }
})();
