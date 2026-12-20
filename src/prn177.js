'use strict';
/* ===== 2.79.0 Your new parts in the news and the story pack, once and when they are on the car (manager, prt129)
   Before: every car fitted with a part made its own news item, so a part on both cars read "Matthews gets it first" and
   "Thornton gets it first"; and the story pack logged the part (car63 S.upg) when the wind tunnel finished, before it was
   built, under its rating only ("R5 +11.7 aero") while it could still be in the factory.
   Now:
     news         one item a part, when the first car gets it ("Thornton gets it first"); a part fitted to both cars for the
                  same race reads "Both cars have it."; the second car's fit makes no news
     story pack   the part is logged when it is first fitted, under its name and the race each car first runs it
                  ("R3 +9.3 aero front wing (Thornton from R3, Matthews from R4)"); designs not on a car yet are listed as
                  "In the factory" with the tunnel estimate
   The AI's packages are unchanged (they go straight on the car). */
var PRN = { on: true };
function prnTeam(S) { return typeof prtOn === 'function' && prtOn(S) && typeof prtTeam === 'function' ? prtTeam(S) : null; }
/* the wind tunnel verdict is not an upgrade yet: take back the row car63 logged for it */
(function () {
  if (typeof prtFinish !== 'function') return; var f0 = prtFinish;
  prtFinish = function (S, t, st) {
    var u = PRN.on && S && S.upg && S.upg.cur, L = u ? S.upg.cur.L : null, n = L ? L.length : 0;
    var r = f0.apply(this, arguments);
    try {
      if (L && S.upg.cur.L === L) { for (var i = L.length - 1; i >= n; i--) if (L[i][1] === t.id && !L[i][5]) L.splice(i, 1); }
    } catch (e) { }
    return r;
  };
})();
/* fitting: one news item a part, and the story pack row when it first goes on a car */
(function () {
  if (typeof prtFit !== 'function') return; var f0 = prtFit;
  prtFit = function (S, t, it, car, fr) {
    if (!PRN.on) return f0.apply(this, arguments);
    var st = S.mgr && S.mgr.prt, prev = st && st.fit ? st.fit.filter(function (f) { return f.id === it.id; }) : [], first = !prev.length, n0 = pushNews, mine = null;
    if (!first && typeof pushNews === 'function') pushNews = function (S2, o) { if (o && o.kick === 'UPGRADE' && o.t === t.id) return o; return n0.apply(this, arguments); };
    try { f0.apply(this, arguments); } finally { pushNews = n0; }
    try {
      var ds = mwMine(S, t), nm = ds[car] ? lastName(ds[car]) : 'Car ' + (car + 1);
      if (first) { it.prnNews = S.newsId || 0; }
      else if (prev[0].fr === fr) {
        mine = (S.news || []).filter(function (x) { return x && x.id === it.prnNews && x.kick === 'UPGRADE'; })[0];
        if (mine) { mine.sub = 'Both cars have it.'; if (mine.story) mine.story.sub = mine.sub; }
      }
      if (S.mode === 'pro' && !S.worldAI && !t.spec && typeof upgInit === 'function') {
        var u = upgInit(S), L = u.cur.L, row = L.filter(function (x) { return x[1] === t.id && x[5] && x[5].id === it.id && x[5].s === S.season; })[0];
        if (!row) { row = [fr, t.id, it.k, +it.g.toFixed(1), (it.rush ? 'r' : '') + (it.big ? 'b' : '') + (it.g < 0 ? 'f' : ''), { id: it.id, s: S.season, p: it.p, c: {} }]; L.push(row); if (L.length > 400) u.cur.L = L.slice(-400); }
        row[5].c[nm] = fr;
      }
    } catch (e) { }
  };
})();
/* the story pack line: names and cars for your parts, and what is still in the factory */
(function () {
  if (typeof upgText !== 'function') return; var u0 = upgText;
  upgText = function (S, t, season) {
    if (!PRN.on) return u0.apply(this, arguments);
    var me = prnTeam(S) === t, L = upgList(S, season).filter(function (x) { return x[1] === t.id; }), out = '';
    if (L.length) {
      var ok = L.filter(function (x) { return x[3] >= 0; }), fail = L.length - ok.length, sum = ok.reduce(function (a, x) { return a + x[3]; }, 0);
      out = 'Upgrades in S' + season + ' (' + L.length + ' packages, ' + fail + ' failed, +' + sum.toFixed(1) + ' total): ' + L.map(function (x) {
        var e = x[5], part = e && typeof prtPart === 'function' && prtPart(e.p);
        var s = (x[0] ? 'R' + x[0] : 'winter') + ' ' + (x[3] >= 0 ? '+' + x[3] : x[3]) + ' ' + UPG_PN[x[2]] + (part ? ' ' + part.n.toLowerCase() : '') + (x[4].indexOf('b') >= 0 ? ' (major)' : x[4].indexOf('r') >= 0 ? ' (rushed)' : '') + (x[4].indexOf('f') >= 0 ? ' (failed)' : '');
        if (e && e.c) { var cs = Object.keys(e.c); if (cs.length) s += ' (' + cs.map(function (k) { return k + ' from R' + e.c[k]; }).join(', ') + ')'; }
        return s;
      }).join(', ');
    }
    if (me && season === S.season && S.mgr && S.mgr.prt) {
      var st = S.mgr.prt, onCar = {}, seen = {}, wait = [];
      (st.fit || []).forEach(function (f) { onCar[f.id] = 1; });
      (st.ready || []).concat((st.q || []).map(function (x) { return (st.made || {})[x.id]; })).forEach(function (it) { if (it && !onCar[it.id] && !seen[it.id]) { seen[it.id] = 1; wait.push(it); } });
      if (wait.length) out += (out ? '\n  ' : '') + 'In the factory (not on a car yet): ' + wait.map(function (it) { var p = prtPart(it.p); return (p ? p.n.toLowerCase() : it.k) + ', tunnel estimate +' + it.est.toFixed(1) + ' ' + UPG_PN[it.k] + (it.cars[0] || it.cars[1] ? ' (being built)' : ''); }).join('; ');
    }
    return out;
  };
})();
