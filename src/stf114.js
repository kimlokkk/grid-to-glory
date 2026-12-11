'use strict';
/* ===== Staff ratings that answer to results (3.0-a, part 1) =====
   Before: a principal's or director's rating followed only the age curve (leadAgeP: grow toward potential, hold, decline after 58).
   A director whose new car was a dud kept rising; one who lifted a back-marker to the front got nothing for it. And a former
   driver became a principal rated on his titles and wins (exTPJoin), so an eight-time champion would start as the best on the grid.
   Now (player: "driver tak semestinya a good tp"; "guna rule yang sama untuk semua TP dan TD"):
   1. Every winter, the age curve runs as before, then the season's results nudge the rating of the people in charge:
        director   places the car climbed on pace during the season (start of season to the last race), and, in a season that
                   began with new rules, places the new car gained over the old one (his concept), at 0.7;
        principal  places the team finished above where its car was on average (the constructors' table against the car),
                   and half of the director's in-season climb (he decides what to build and when).
      STF.k rating points (0-100 scale) per place, never more than STF.max either way. A rating pushed past the person's
      potential lifts the potential with it (up to 96). Car ranks are zero-sum, so the grid as a whole neither inflates nor deflates.
   2. A former driver who joins the pool from now on starts as a rookie principal: feedback, consistency and F1 seasons help a
      little, titles and wins not at all. His titles and wins become reputation instead: teams look at him harder when they
      choose (up to STF.repMax rating points in their ranking), and it fades every winter. Former drivers already running teams
      keep their ratings (the world treats them as proven).
   No game dice: nudges are rules, the rookie spread comes from fixed hashes. */
var STF = { v: 1, off: false, k: 1.2, max: 5, regK: 0.7, tpDev: 0.5, potCap: 96, rep: { title: 10, win: 0.5, winMax: 60, season: 1.5 }, repMax: 12, repK: 0.12, repFade: 0.85, rookie: { base: 28, fb: 0.22, cons: 0.15, season: 0.27, sd: 5, lo: 20, hi: 50, pot: [14, 34], potHi: 92 } };
function stfOn(S, yr) { return !!(!STF.off && S && S.mode === 'pro' && S.stf && S.stf.v >= 1 && (yr != null ? yr : S.season) >= S.stf.from && S.teams && S.teams[0] && !S.teams[0].spec && !S.worldAI && typeof leadOn === 'function' && leadOn(S, yr)); }
function stfMigrate(g, fresh) {
  if (!g || g.mode !== 'pro' || !g.teams || (g.teams[0] && g.teams[0].spec) || g.stf) return g;
  g.stf = { v: STF.v, from: fresh ? (g.season || 1) : (g.season || 1) + 1, prev: null, snap: null };
  return g;
}
/* place of each team in a list of values (1 = highest) */
function stfRanks(vals) { var idx = vals.map(function (v, i) { return i; }).sort(function (a, b) { return vals[b] - vals[a] || a - b; }), r = []; idx.forEach(function (i, n) { r[i] = n + 1; }); return r; }
/* the season just ended, read before the winter changes anything: pace rank at the start, at the end, on average, and the constructors' place */
function stfSeason(S) {
  var ts = S.teams, end = stfRanks(ts.map(function (t) { return teamPace(t); })), pts = (S.rgTrend && S.rgTrend.season === S.season && S.rgTrend.pts) || [];
  var start = S.rgStart && S.rgStart.season === S.season && S.rgStart.cars && typeof rgPace === 'function' ? stfRanks(S.rgStart.cars.map(rgPace)) : pts.length ? stfRanks(pts[0].p) : end;
  var avg = ts.map(function (t, i) { if (!pts.length) return (start[i] + end[i]) / 2; return pts.reduce(function (a, x) { return a + stfRanks(x.p)[i]; }, 0) / pts.length; });
  var wcc = {}; teamStandings(S).forEach(function (t, i) { wcc[t.id] = i + 1; });
  var reg = !!(S.regLast && S.regLast.season === S.season), prev = S.stf.prev && S.stf.prev.s === S.season - 1 ? S.stf.prev.end : null;
  return { s: S.season, start: start, end: end, avg: avg, wcc: ts.map(function (t) { return wcc[t.id]; }), reg: reg, prevEnd: prev };
}
/* the season's score, in places, for the person in charge of team id */
function stfScore(sn, kind, id) {
  if (!sn || sn.start[id] == null) return 0;
  var dev = sn.start[id] - sn.end[id], concept = sn.reg && sn.prevEnd ? sn.prevEnd[id] - sn.start[id] : 0;
  if (kind === 'td') return dev + STF.regK * concept;
  return (sn.avg[id] - sn.wcc[id]) + STF.tpDev * dev;
}
/* the person must have run the team through that season */
function stfServed(p, id, s) { var h = (p.hist || []).filter(function (x) { return x.t === id; }).slice(-1)[0]; return !!(h && h.s <= s && (h.e == null || h.e >= s)); }
function stfNudge(S, p, kind, r) {
  var sn = S.stf && S.stf.snap; if (!sn) return r;
  var t = S.teams.filter(function (x) { return x.dev && (kind === 'td' ? x.dev.tdp === p : x.dev.tp === p); })[0]; if (!t || !stfServed(p, t.id, sn.s)) return r;
  var sc = stfScore(sn, kind, t.id), d = clamp(STF.k * sc, -STF.max, STF.max); if (!d) return r;
  var r2 = clamp(r + d, 4, 96);
  if (r2 > (p.pot || 0)) p.pot = Math.min(STF.potCap, Math.round(r2));
  p.skill = leadMul(kind, r2);
  p.stfLog = (p.stfLog || []).concat([{ s: sn.s, t: t.id, sc: Math.round(sc * 10) / 10, d: Math.round(d * 10) / 10 }]).slice(-12);
  return r2;
}
/* reputation: what a famous name is worth when a team chooses (fades each winter) */
function stfRep(S, p) { return p && p.rep && stfOn(S, S.season + 1) ? Math.min(STF.repMax, p.rep * STF.repK) : 0; }
function stfRepOf(ti, w, seasons) { return clamp(Math.round(ti * STF.rep.title + Math.min(w, STF.rep.winMax) * STF.rep.win + seasons * STF.rep.season), 0, 100); }
/* a former driver joining as a principal: a rookie rating, his record as reputation */
function stfRookie(S, p, x) {
  var R = STF.rookie, fb = x && x.fb != null ? x.fb : 70, cons = x && x.cons != null ? x.cons : 70, seasons = (p.exd && p.exd.ns) || 0;
  var r = clamp(Math.round(R.base + Math.max(0, fb - 70) * R.fb + Math.max(0, cons - 70) * R.cons + Math.min(seasons, 15) * R.season + hgauss(p.name + '|tpr2') * R.sd), R.lo, R.hi);
  p.skill = leadMul('tp', r); p.pot = clamp(Math.round(r + R.pot[0] + hashS(p.name + '|tpp2') * (R.pot[1] - R.pot[0])), r, R.potHi);
  p.rep = stfRepOf((p.exd && p.exd.ti) || 0, (p.exd && p.exd.w) || 0, seasons); p.rookie = 1;
  return r;
}
(function () {
  if (typeof newProCareer === 'function') { var np0 = newProCareer; newProCareer = function () { var g = np0.apply(this, arguments); try { stfMigrate(g, true); } catch (e) { } return g; }; }
  if (typeof migrate === 'function') { var m0 = migrate; migrate = function () { var g = m0.apply(this, arguments); try { stfMigrate(g, false); } catch (e) { } return g; }; }
  /* read the season before the winter starts moving cars and people */
  if (typeof startNewSeason === 'function') { var s0 = startNewSeason; startNewSeason = function (S) {
    try { if (S && S.stf) { S.stf.snap = stfOn(S, S.season + 1) ? stfSeason(S) : null; } } catch (e) { if (S && S.stf) S.stf.snap = null; }
    var r = s0.apply(this, arguments);
    try { if (S && S.stf) { var sn = S.stf.snap; S.stf.prev = sn ? { s: sn.s, end: sn.end } : { s: S.season - 1, end: stfRanks(S.teams.map(function (t) { return teamPace(t); })) }; S.stf.snap = null; } } catch (e) { }
    return r; }; }
  /* the age curve first, then the season's nudge; reputation fades */
  if (typeof leadAgeP === 'function') { var a0 = leadAgeP; leadAgeP = function (p, kind, N) {
    var r = a0.apply(this, arguments);
    try { if (typeof S !== 'undefined' && stfOn(S, N)) { if (p.rep && p.status !== 'free') p.rep = Math.round(p.rep * STF.repFade * 10) / 10; r = stfNudge(S, p, kind, r); } } catch (e) { }
    return r; }; }
  /* former drivers who join from now on: rookie principals with a reputation */
  if (typeof exTPJoin === 'function') { var x0 = exTPJoin; exTPJoin = function (S, N) {
    var out = x0.apply(this, arguments);
    try { if (stfOn(S, N)) out.forEach(function (p) { var x = (S.retired || []).filter(function (r) { return r.name === p.name; })[0]; stfRookie(S, p, x); }); } catch (e) { }
    return out; }; }
})();
