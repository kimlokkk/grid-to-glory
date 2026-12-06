'use strict';
/* ===== Smarter power unit choice: plan the rest of the calendar (2.9.4) =====
   Before: the choice looked at this race only (freshest unit at an engine-heavy track, most worn at an engine-light one).
   It could burn a fresh unit early and run worn ones at the big power tracks later, and it took a grid penalty only when
   it ran out, wherever that was.
   Now every option for this race (each fit unit, or a new one) is scored with the rest of the season played out by the old
   rule, and the cheapest is taken (a rollout: never worse than the old rule by its own costs):
     pace lost to wear (seconds over the race, scaled by how much the track needs the engine)
     a higher failure risk on a worn unit (PUS.dnf chance a race at mid-life x PUS.dnfCost seconds)
     a grid penalty: PU.pen places x seconds a place, more where passing is hard (PUS.place)
   So a team takes an unavoidable penalty where passing is easy and the fresh unit pays back, and saves fresh units for the
   power tracks still to come. No random numbers. The engineer's suggestion for the player uses the same plan; the player still chooses. */
var PUS = { off: false, dnf: 0.03, dnfCost: 90, place: [1.0, 4.0] };
function pusRaceCost(c, w, life) {
  var wm = Math.min(PU.maxW, w + 0.5 / life);
  return puLossAt(wm) * (c.pw / 0.55) * laps2(c) + PUS.dnf * (puFailAt(wm) - puFailAt(0.5 / life)) * PUS.dnfCost;
}
function pusPenCost(c) { return PU.pen * (PUS.place[0] + PUS.place[1] * (c.ot == null ? 0.5 : c.ot)); }
/* the old rule on a copy of the pool: index of the unit, or -1 for a new one */
function pusBase(units, c, lean) {
  var pw = c ? c.pw : 0.5, ok = units.map(function (u, i) { return { u: u, i: i }; }).filter(function (x) { return !x.u.f; });
  var fit = ok.filter(function (x) { return x.u.w < 1 - lean; }), free = units.length < PU.units;
  if (!fit.length) { if (free || !ok.filter(function (x) { return x.u.w < PU.stretch; }).length) return -1; fit = ok.filter(function (x) { return x.u.w < PU.stretch; }); }
  if (free && pw >= 0.55 && fit.every(function (x) { return x.u.w > 0.45; })) return -1;
  fit.sort(function (a, b) { return a.u.w - b.u.w; });
  return (pw >= 0.55 ? fit[0] : pw <= 0.4 ? fit[fit.length - 1] : fit[Math.floor((fit.length - 1) / 2)]).i;
}
/* cost of using option i at race r, then the old rule for the rest */
function pusPlay(S, units, i, from, life, lean) {
  var U = units.map(function (u) { return { w: u.w, f: u.f }; }), cost = 0, n = typeof seasonRounds === 'function' ? seasonRounds(S) : S.cal.length;
  for (var r = from; r < n; r++) {
    var c = circuitFor(S, S.cal[r]); if (!c) continue;
    var k = r === from ? i : pusBase(U, c, lean);
    if (k < 0) { if (U.length >= PU.units) cost += pusPenCost(c); U.push({ w: 0, f: 0 }); k = U.length - 1; }
    cost += pusRaceCost(c, U[k].w, life); U[k].w = Math.min(PU.maxW, U[k].w + 1 / life);
  }
  return cost;
}
function pusPlan(S, d, ci) {
  var P = puPool(S, d), t = S.teams[d.team], life = puLife(t), lean = typeof hashS === 'function' ? (hashS('pu|' + (d.team || 0)) - 0.5) * 0.1 : 0;
  var from = S.round || 0; if (!S.cal || S.cal[from] !== ci) return null;
  var opts = [-1]; P.units.forEach(function (u, i) { if (!u.f && u.w < PU.stretch) opts.push(i); });
  var best = null, bc = 1e9;
  opts.forEach(function (i) { var c = pusPlay(S, P.units, i, from, life, lean); if (c < bc - 1e-9) { bc = c; best = i; } });
  return best == null ? null : { i: best };
}
(function () {
  if (typeof puPlan !== 'function') return;
  var p0 = puPlan;
  puPlan = function (S, d, ci) {
    try { if (!PUS.off && !(d && d.pusOld)) { var r = pusPlan(S, d, ci); if (r) return r; } } catch (e) { }   /* pusOld: the old rule, for tests */
    return p0.apply(this, arguments);
  };
})();
