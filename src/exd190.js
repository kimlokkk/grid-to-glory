'use strict';
/* ===== 2.88.0 Former drivers have to earn the top jobs =====
   Player: "dah jadi trending pulak ex driver jadi tp, sampai orang technical and management takde tempat".
   Measured on the player's save (S27, 4 runs to S39): 7 to 10 of the 10 principals were former drivers, and 5 to 9 of the directors by
   the end. Why: most retired drivers applied the winter after they stopped, the pool only makes a career person when it is short, and
   a famous name got up to 20 (old team) + 12 (reputation) rating points when a team chose. A first version capped the number per
   grid; the player: "macam tak natural". So no quota: the causes are fixed instead, from the next winter market.
   1. Few want it: EXD.want of the retired drivers (a fixed trait of the person) go for a job in charge; the rest do something else.
   2. They learn first: EXD.learn winters in smaller jobs before they are candidates, one a winter at most in each job.
   3. A name opens the door, it does not get the job: ties to an old team and reputation count at EXD.name.
   4. No job after EXD.wait winters: he moves on (television, a team of his own) instead of waiting for years.
   5. At least EXD.pool career people are waiting when the market opens.
   6. A contract that ends is judged on results, for every principal: below the board's target he is kept less often (EXD.miss a place),
      and so is one when a clearly better one is free (EXD.better: from 8 rating points, at 20 points x0.2).
   7. Everyone else has a background (race engineer, strategist, team manager, ...): dossier, director market, news, story pack. Words only.
   The player's own principal is outside all of this. */
var EXD = { on: true, want: { tp: 0.15, td: 0.25 }, learn: [3, 6], ageMax: 50, name: 0.3, wait: 2, pool: 7, miss: 0.25, missMin: 0.25, better: [8, 20, 0.2],
  bg: { tp: ['race engineer', 'head of strategy', 'technical director', 'team manager', 'sporting director', 'commercial director', 'factory manager', 'chief engineer'],
    td: ['aerodynamicist', 'chief designer', 'race engineer', 'engine engineer', 'head of vehicle dynamics', 'simulation engineer'] } };
function exdOn(S) { return !!(EXD.on && S && S.mode === 'pro' && S.lead && !S.worldAI && S.teams && S.teams[0] && !S.teams[0].spec && typeof leadPool === 'function'); }
function exdIs(p) { return !!(p && p.exd && !p.me); }
function exdSeat(t, kind) { return t.dev ? (kind === 'td' ? t.dev.tdp : t.dev.tp) : null; }
function exdWants(name, kind) { return hashS(name + '|boss|' + kind) < EXD.want[kind]; }
function exdBg(p, kind) { if (!p || p.exd || p.me) return ''; var L = EXD.bg[kind]; return L ? L[Math.floor(hashS(p.name + '|bg|' + kind) * L.length) % L.length] : ''; }
function exdCap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
(function () {
  var rk = null, best = 0;   /* set while the market runs: the season's places, the best principal free */
  if (typeof leadMarket === 'function') { var m0 = leadMarket; leadMarket = function (S, N) {
    if (!exdOn(S)) return m0.apply(this, arguments);
    if (!leadPool(S).fresh) ['tp', 'td'].forEach(function (k) { var P = leadPool(S); P[k] = P[k].filter(function (q) {
      if (!exdIs(q) || (q.idle || 0) < EXD.wait) return true;
      q.status = 'retired'; P.ret.push({ n: q.name, k: k, nat: q.nat, age: q.age, s: N, r: Math.round(leadRating(k, q.skill)), h: (q.hist || []).map(function (x) { return [x.s, x.e == null ? N - 1 : x.e, x.t]; }) }); return false;
    }); });
    /* career people are waiting before the market opens */
    if (!leadPool(S).fresh) ['tp', 'td'].forEach(function (k) {
      var P = leadPool(S)[k], u = {}, n = P.filter(function (q) { return !q.exd && !q.me; }).length;
      S.teams.forEach(function (t) { ['tp', 'td'].forEach(function (z) { var q = exdSeat(t, z); if (q) u[q.name] = 1; }); }); leadPool(S).tp.concat(leadPool(S).td).forEach(function (q) { u[q.name] = 1; });
      for (; n < EXD.pool; n++) P.push(leadNewPerson(S, k, u, true));
    });
    best = leadPool(S).tp.reduce(function (m, q) { return q.me ? m : Math.max(m, leadRating('tp', q.skill)); }, 0);
    rk = typeof devRank === 'function' ? devRank(S) : null;
    try { return m0.apply(this, arguments); } finally { rk = null; }
  }; }
  /* a contract that ends: results count */
  if (typeof tpsKeep === 'function') { var k0 = tpsKeep; tpsKeep = function (S, t, p) {
    var v = k0.apply(this, arguments); if (!rk || !exdOn(S) || !p || p.me) return v;
    var d = t.dev.target ? rk[t.id] - t.dev.target : 0, g = best - leadRating('tp', p.skill), B = EXD.better;
    if (d > 0) v *= Math.max(EXD.missMin, 1 - EXD.miss * d);
    return g > B[0] ? v * (1 - (1 - B[2]) * Math.min(1, (g - B[0]) / (B[1] - B[0]))) : v;
  }; }
  /* a name opens the door */
  if (typeof leadFill === 'function') { var f0 = leadFill; leadFill = function (S, N, kind, pool) {
    if (!exdOn(S)) return f0.apply(this, arguments);
    var B = pool.filter(function (c) { return exdIs(c.p) && c.p.exBond; }).map(function (c) { return [c.p, c.p.exBond]; });
    B.forEach(function (x) { var b = {}; Object.keys(x[1]).forEach(function (k) { b[k] = x[1][k] * EXD.name; }); x[0].exBond = b; });
    try { return f0.apply(this, arguments); } finally { B.forEach(function (x) { x[0].exBond = x[1]; }); }
  }; }
  if (typeof stfRep === 'function') { var r0 = stfRep; stfRep = function (S, p) { var v = r0.apply(this, arguments); return exdOn(S) && exdIs(p) ? v * EXD.name : v; }; }
  /* who applies, and when */
  var gate = function (S, kind, C, fn) {
    var all = S.retired, o = [C.gapMin, C.gapMax, C.ageMax, C.max]; if (!all) return fn();
    S.retired = all.filter(function (x) { return exdWants(x.name, kind); }); C.gapMin = EXD.learn[0]; C.gapMax = EXD.learn[1]; C.ageMax = EXD.ageMax; C.max = 1;
    try { return fn(); } finally { S.retired = all; C.gapMin = o[0]; C.gapMax = o[1]; C.ageMax = o[2]; C.max = o[3]; }
  };
  if (typeof exTPJoin === 'function') { var j0 = exTPJoin; exTPJoin = function (S, N) { return exdOn(S) ? gate(S, 'tp', EXTP, function () { return j0(S, N); }) : j0.apply(this, arguments); }; }
  if (typeof uxExTD === 'function') { var d0 = uxExTD; uxExTD = function (S, N) { return exdOn(S) ? gate(S, 'td', UX.exTD, function () { return d0(S, N); }) : d0.apply(this, arguments); }; }
  /* where the others come from */
  if (typeof uxTDChips === 'function') { var c0 = uxTDChips; uxTDChips = function (q) { var c = c0.apply(this, arguments), b = EXD.on ? exdBg(q, 'td') : ''; return b ? c.concat(exdCap(b)) : c; }; }
  if (typeof tpsNewsLine === 'function') { var n0 = tpsNewsLine; tpsNewsLine = function (S, t, p) { var b = exdOn(S) ? exdBg(p, 'tp') : ''; return n0.apply(this, arguments) + (b ? ' Background: ' + b + '.' : ''); }; }
  if (typeof spPerson === 'function') { var s0 = spPerson; spPerson = function (S, p, kind) { var o = s0.apply(this, arguments), b = !exdOn(S) ? '' : exdIs(p) ? 'former F1 driver' : exdBg(p, kind); return b ? o + ' · background: ' + b : o; }; }
  if (typeof leadStaffHTML === 'function') { var l0 = leadStaffHTML; leadStaffHTML = function (r) {
    var h = l0.apply(this, arguments), f = h && exdOn(S) ? leadFind(S, r.k, r.team, r.pid) : null, b = f ? exdBg(f.p, r.k) : ''; if (!b) return h;
    var at = esc(' from ' + natName(f.p.nat) + '. '), i = h.indexOf(at); return i < 0 ? h : h.slice(0, i + at.length) + 'Background: ' + esc(b) + '. ' + h.slice(i + at.length);
  }; }
})();
