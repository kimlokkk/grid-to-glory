/* ===== 2.79.4: the facilities news tells your year, with the numbers =====
   The winter news for your team compared the level after this season's builds with the level after the winter's ageing,
   rounded: a principal who rebuilt the wind tunnel (+1) and the simulator (+0.5) in S26 read "facilities age: down to level
   3 of 5" (3.71 rounded to 4, then 3.48 to 3), when the year had taken the team from 3.2 to 3.5.
   Now the winter replaces that item for your team with the year: the level at the start of the season (worked back from
   the end: + the winter ageing − the board's winter spending − your projects), what you built, the ageing every team
   takes, and each part now. AI teams' news is unchanged.
   Player: "aku pulak baru je upgrade facilities". ===== */
var FCN = { on: true };
(function () {
  if (typeof fac4Team === 'function') {
    var f0 = fac4Team;
    fac4Team = function (S, t) {
      var r = f0.apply(this, arguments);
      try {
        var me = typeof offMyTeam === 'function' ? offMyTeam(S) : null;
        if (FCN.on && me && t === me && t.fac && t.fac.p && t.fac.inv && t.fac.inv.parts) {
          var st = S.mgr && S.mgr.fbl, built = { wt: 0, sim: 0, fab: 0 };
          ((st && st.log) || []).forEach(function (e) { if (e.s === S.season && built[e.k] != null && FBL.sz[e.sz]) built[e.k] += FBL.sz[e.sz].add; });
          var p = t.fac.p, dep = t.fac.inv.parts.dep || {}, add = t.fac.inv.parts.add || {}, s0 = {};
          ['wt', 'sim', 'fab'].forEach(function (k) { s0[k] = clamp(p[k] + (dep[k] || 0) - (add[k] || 0) - built[k], 1, 5); });
          S.mgr.fcn = { s: S.season + 1, t: t.id, start: s0, end: { wt: p.wt, sim: p.sim, fab: p.fab }, dep: dep, add: add, built: built };
        }
      } catch (e) { }
      return r;
    };
  }
  if (typeof A !== 'undefined' && A['mgr-winter']) {
    var w0 = A['mgr-winter'];
    A['mgr-winter'] = function () {
      var s0 = S && S.season, out = w0.apply(this, arguments);
      try {
        var f = S.mgr && S.mgr.fcn, t = f && S.teams[f.t];
        if (FCN.on && f && t && f.s === S.season && S.season === s0 + 1 && typeof pushNews === 'function') {
          S.news = (S.news || []).filter(function (n) { return !(n && n.k === 'fac' && n.t === t.id && n.s === S.season); });
          var avg = function (o) { return (o.wt + o.sim + o.fab) / 3; }, a = avg(f.start), b = avg(f.end), d = b - a, one = function (x) { return x.toFixed(1); };
          var nm = { wt: 'wind tunnel', sim: 'simulator', fab: 'factory' }, ks = ['wt', 'sim', 'fab'];
          var builds = ks.filter(function (k) { return f.built[k] > 0; }).map(function (k) { return nm[k] + ' +' + one(f.built[k]); });
          var auto = ks.reduce(function (x, k) { return x + (f.add[k] || 0); }, 0), age = ks.reduce(function (x, k) { return x + (f.dep[k] || 0); }, 0) / 3;
          var head = t.name + '\'s facilities ' + (d > 0.05 ? 'climb: level ' + one(a) + ' → ' + one(b) + ' over the year' : d < -0.05 ? 'age: level ' + one(a) + ' → ' + one(b) + ' over the year' : 'hold at level ' + one(b));
          var sub = (builds.length ? 'Built this year: ' + builds.join(', ') + '. ' : 'Nothing built this year. ') + (auto > 0.01 ? 'The board\'s winter plan added +' + one(auto) + '. ' : '') +
            'The winter aged every part by about ' + age.toFixed(2) + ', as it does for every team. Now: ' + ks.map(function (k) { return nm[k] + ' ' + one(f.end[k]); }).join(' · ') + ' (level ' + one(b) + ' of 5).';
          pushNews(S, { k: 'garage', kick: 'FACTORY', t: t.id, s: S.season, r: 0, head: head, sub: sub });
          if (typeof save === 'function') save();
          if (typeof render === 'function') render();
        }
      } catch (e) { }
      return out;
    };
  }
})();
