'use strict';
/* ===== 2.87.0 The rivals build their parts too (manager career, after ste188)
   Your part is designed, built and fitted: a design done after race N races from N+2, or N+1 on an express build. The AI's package went
   straight on the car for N+1, and cost a tenth less than your two builds. Now every rival goes the same way:
     design   as before (dev2): same hours, same gain, same principal who picks the moment
     build    the finished package waits in t.dev.fbq for a race; the price is yours (2 x PRT.carCost), the last bit from what they can spend
     express  a principal two places or more behind his target pays x1.5 and has it for the next race, if the money is there
     fit      after the next race: car, customers' engine share, news and story pack row (the race it first runs) come then
   What is in the factory when the season ends goes on the car before the winter, as yours does.
   Only with a design office of your own (prtOn): in the driver careers every team already works alike. */
var AIB = { on: true, desp: 2 };
function aibOn(S, t) { return !!(AIB.on && S && !S.worldAI && t && t.dev && !t.spec && typeof prtOn === 'function' && prtOn(S) && prtTeam(S) !== t); }
function aibFit(S, t, x, log) {
  t.car[x.k] = clamp(t.car[x.k] + x.g, 45, typeof partHi === 'function' ? partHi(x.k, S) : 99);
  if (x.k === 'engine' && typeof engShare === 'function') engShare(S, t, x.g);
  if (x.row && typeof upgInit === 'function') { var u = upgInit(S); if (u.cur.s === x.s) { x.row[0] = x.at; u.cur.L.push(x.row); } }
  if (log && x.e) log.push(x.e);
}
/* the packages due: at = the first race they run in; next = the coming race (null: the season is over, everything goes on) */
function aibDue(S, next, log) {
  (S.teams || []).forEach(function (t) {
    var q = t.dev && t.dev.fbq; if (!q || !q.length) return;
    t.dev.fbq = q.filter(function (x) { if (next != null && x.s === S.season && x.at > next) return true; aibFit(S, t, x, log); return false; });
    if (!t.dev.fbq.length) delete t.dev.fbq;
  });
}
(function () {
  if (typeof devPackage !== 'function' || typeof devInSeason !== 'function' || typeof prtOn !== 'function') return;
  var live = 0, p0 = devPackage, d0 = devInSeason;
  devPackage = function (S, t, size, ranks, tops, log, opt) {
    if (!live || !log || !opt || opt.winter || !aibOn(S, t)) return p0.apply(this, arguments);
    var es = typeof engShare === 'function' ? engShare : null, car = Object.assign({}, t.car), n = log.length, L = S.upg && S.upg.cur && S.upg.cur.L, m = L ? L.length : 0, r;
    if (es) engShare = function () { };
    try { r = p0.apply(this, arguments); } finally { if (es) engShare = es; }
    if (!r || !r.k) return r;
    var kn = S.upg && S.upg.cur ? S.upg.cur.L : null, row = null;
    if (kn && kn.length && kn[kn.length - 1][1] === t.id && (kn !== L || kn.length > m)) row = kn.pop();
    var e = log.length > n ? log.splice(n).filter(function (x) { return x.k === r.k && x.g != null; })[0] : null;
    /* the build: your price for both cars, or express when he is well short of his target */
    var cost = typeof finCostOf === 'function' ? finCostOf(size, opt.rush, opt.big) * (typeof leadOn === 'function' && leadOn(S) ? (typeof chnCostMul === 'function' ? chnCostMul(S) : LEAD.costMul) : 1) : 0;
    var both = 2 * PRT.carCost, av = t.fin ? Math.max(0, finAvail(t)) : 1e9, exp = (ranks[t.id] || 0) - (t.dev.target || 0) >= AIB.desp && av >= cost * (both * PRT.express - 1);
    var more = Math.min(av, cost * (both * (exp ? PRT.express : 1) - 1)); if (t.fin) { t.fin.cash -= more; t.fin.spent += more; }
    if (exp) { if (row) { row[0] = live + 1; kn.push(row); } if (e) log.push(e); if (es && r.k === 'engine') es(S, t, r.g); return r; }
    t.car = Object.assign(t.car, car);
    (t.dev.fbq = t.dev.fbq || []).push({ k: r.k, g: r.g, s: S.season, at: live + 2, row: row, e: e });
    return r;
  };
  devInSeason = function (S, round, log) {
    if (S && !S.worldAI) aibDue(S, round + 1, log);   /* the race just run was the wait */
    live = round; try { return d0.apply(this, arguments); } finally { live = 0; }
  };
  if (typeof devWinter === 'function') { var w0 = devWinter; devWinter = function (S) { try { if (S && !S.worldAI) aibDue(S, null, null); } catch (e) { } return w0.apply(this, arguments); }; }
  /* the story pack: what the rivals have in the factory (no number: nobody outside knows it) */
  if (typeof upgText === 'function') { var u0 = upgText; upgText = function (S, t, season) {
    var o = u0.apply(this, arguments), q = season === S.season && t && t.dev && t.dev.fbq;
    return q && q.length ? o + (o ? '\n  ' : '') + 'In the factory (not on the car yet): ' + q.map(function (x) { return (x.e && x.e.pn ? x.e.pn + ' (' + UPG_PN[x.k] + ')' : UPG_PN[x.k] + ' package') + ', races from R' + x.at; }).join('; ') : o;
  }; }
})();
