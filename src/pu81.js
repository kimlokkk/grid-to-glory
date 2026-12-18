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
var PUS = { off: false, dnf: 0.03, dnfCost: 90, place: [1.0, 4.0], risk: true, heat: 1.2, caps: [0, 1.0, 0.9], stake: [0.5, 8, 2.5], ppr: [18, 15, 12, 10, 8, 6, 4, 2, 1, 0.5] };
/* 2.18.0 (from the player's S14 save: Galli, four breakdowns in a row): the failure risk was a flat 3% a race for every team and a DNF
   cost 90 s for everyone, so a below-average reliability team with a front-runner ran units past 100% wear to save a free one.
   Now (PUS.risk) the chance is the team's own: (100 - rel) x mechK x laps x heat (front-runners push, engines run hot), and the
   DNF cost scales with the points the driver stands to lose (stake: 0.5 + points a race / 8, 0.5-2.5; this season's rate from
   round 4, before that the car's pace rank). Pace loss and grid penalties stay in seconds. No random numbers. */
function pusRisk(S, d) {
  if (!PUS.risk || !d || !S.teams[d.team]) return null;
  var t = S.teams[d.team], r = S.round || 0, ppr;
  if (r >= 4) ppr = (d.pts || 0) / r;
  else { var rk = typeof teamPaceRank === 'function' ? teamPaceRank(S, t.id) : 5; ppr = PUS.ppr[clamp(rk, 1, PUS.ppr.length) - 1]; }
  var k = typeof P2 !== 'undefined' && P2.mechK ? (100 - (typeof relEffOf === 'function' ? relEffOf(t) : t.car.rel)) * P2.mechK * ((typeof heatOn === 'function' && heatOn(S)) ? PUS.heat : 1) : PUS.dnf / 25;
  return { k: k, stake: clamp(PUS.stake[0] + ppr / PUS.stake[1], PUS.stake[0], PUS.stake[2]) };
}
function pusRaceCost(c, w, life, x) {
  var wm = Math.min(PU.maxW, w + 0.5 / life), df = puFailAt(wm) - puFailAt(0.5 / life);
  if (x) return puLossAt(wm) * (c.pw / 0.55) * laps2(c) + Math.min(0.9, x.k * laps2(c)) * df * PUS.dnfCost * x.stake;
  return puLossAt(wm) * (c.pw / 0.55) * laps2(c) + PUS.dnf * df * PUS.dnfCost;
}
function pusPenCost(c) { return PU.pen * (PUS.place[0] + PUS.place[1] * (c.ot == null ? 0.5 : c.ot)); }
/* the old rule on a copy of the pool: index of the unit, or -1 for a new one */
function pusBase(units, c, lean, cap) {
  var pw = c ? c.pw : 0.5, st = cap || PU.stretch, ok = units.map(function (u, i) { return { u: u, i: i }; }).filter(function (x) { return !x.u.f; });
  var fit = ok.filter(function (x) { return x.u.w < Math.min(1 - lean, st); }), free = units.length < PU.units;
  if (!fit.length) { if (free || !ok.filter(function (x) { return x.u.w < st; }).length) return -1; fit = ok.filter(function (x) { return x.u.w < st; }); }
  if (free && pw >= 0.55 && fit.every(function (x) { return x.u.w > 0.45; })) return -1;
  fit.sort(function (a, b) { return a.u.w - b.u.w; });
  return (pw >= 0.55 ? fit[0] : pw <= 0.4 ? fit[fit.length - 1] : fit[Math.floor((fit.length - 1) / 2)]).i;
}
/* cost of using option i at race r, then the old rule for the rest */
function pusPlay(S, units, i, from, life, lean, x, cap) {
  var U = units.map(function (u) { return { w: u.w, f: u.f }; }), cost = 0, n = typeof seasonRounds === 'function' ? seasonRounds(S) : S.cal.length;
  for (var r = from; r < n; r++) {
    var c = circuitFor(S, S.cal[r]); if (!c) continue;
    var k = r === from ? i : pusBase(U, c, lean, cap);
    if (k < 0) { if (U.length >= PU.units) cost += pusPenCost(c); U.push({ w: 0, f: 0 }); k = U.length - 1; }
    cost += pusRaceCost(c, U[k].w, life, x); U[k].w = Math.min(PU.maxW, U[k].w + 1 / life);
  }
  return cost;
}
function pusPlan(S, d, ci) {
  var P = puPool(S, d), t = S.teams[d.team], life = puLife(t), lean = typeof hashS === 'function' ? (hashS('pu|' + (d.team || 0)) - 0.5) * 0.1 : 0;
  var from = S.round || 0; if (!S.cal || S.cal[from] !== ci) return null;
  var opts = [-1]; P.units.forEach(function (u, i) { if (!u.f && u.w < PU.stretch) opts.push(i); });
  var best = null, bc = 1e9;
  /* with the real risk, also play the season out with a stricter wear limit (a new unit, and a penalty where it is cheapest, before
     a unit is stretched): the old rule only fitted a new one past 115%, so every plan it could see ran a worn unit */
  var x = pusRisk(S, d), caps = x ? PUS.caps : [0];
  opts.forEach(function (i) { caps.forEach(function (cp) { var c = pusPlay(S, P.units, i, from, life, lean, x, cp || null); if (c < bc - 1e-9) { bc = c; best = i; } }); });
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
/* the rule in the story pack (not when ST.compact) */
(function () {
  if (typeof tkoPackText !== 'function') return; var tp0 = tkoPackText;
  tkoPackText = function (S) { var t = tp0.apply(this, arguments); try { if (PUS.risk && !(typeof ST !== 'undefined' && ST.compact) && typeof puOn === 'function' && puOn(S)) t += (t ? '\n' : '') + 'Power unit rule: 4 units a season, a 5th costs a 10-place grid penalty. Teams plan the rest of the calendar; a less reliable car and a driver with more points to lose fit a new unit (and take a penalty where passing is easiest) rather than race a worn-out one.'; } catch (e) { } return t; };
})();

